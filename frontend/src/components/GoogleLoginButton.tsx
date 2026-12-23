import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'

import { googleLogin } from '../api/auth'
import { joinInviteAfterSignIn } from '../features/auth/afterSignIn'
import { useAuthStore } from '../store/authStore'

interface GoogleAccounts {
  accounts: {
    id: {
      initialize: (config: {
        client_id: string
        callback: (res: { credential: string }) => void
      }) => void
      renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void
    }
  }
}

declare global {
  interface Window {
    google?: { accounts: GoogleAccounts['accounts'] }
  }
}

/** Google's button speaks these; anything else falls back to its own guess. */
const GOOGLE_LOCALE: Record<string, string> = { pt: 'pt-BR', en: 'en', es: 'es', fr: 'fr' }

/**
 * Google's own button. Its text and look are Google's, by their branding rules, so the
 * screen cannot reword it ("Aceitar com o Google" is not one of the texts it offers).
 *
 * @param invite code to accept once signed in, from the invite link
 */
export function GoogleLoginButton({
  onError,
  invite = null,
}: {
  onError?: (message: string) => void
  invite?: string | null
}) {
  const { t, i18n } = useTranslation()
  const containerRef = useRef<HTMLDivElement>(null)
  /*
    O `t` vive num ref porque o efeito não pode depender dele. Incluí-lo nas deps faria o
    efeito rodar a cada troca de idioma e reinicializar o widget do Google, que é um script
    externo: o botão pisca e o estado dele se perde. E deixá-lo fora das deps sem o ref
    congelaria a mensagem de erro no idioma em que a tela montou. O ref é lido só quando o
    login falha, então pega sempre a tradução atual.
  */
  const tRef = useRef(t)
  // A escrita vai num efeito próprio, e não no corpo do componente, porque mexer num ref
  // durante o render é o que quebra o render concorrente (o React pode descartar a passada).
  useEffect(() => {
    tRef.current = t
  }, [t])
  const navigate = useNavigate()
  const setSession = useAuthStore((s) => s.setSession)
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

  // Read once, when the widget is built: a language change must not rebuild it (see tRef).
  const localeRef = useRef(GOOGLE_LOCALE[i18n.language.slice(0, 2)] ?? 'pt-BR')

  useEffect(() => {
    if (!clientId) return
    let attempts = 0
    let timer: ReturnType<typeof setTimeout> | undefined

    // The script loads asynchronously, so it is polled for a few seconds. The pending retry is
    // cancelled on unmount, or it would keep firing for a screen that is gone.
    function tryInit() {
      if (!window.google || !containerRef.current) {
        if (attempts++ < 40) timer = setTimeout(tryInit, 100)
        return
      }
      window.google.accounts.id.initialize({
        client_id: clientId!,
        // Google's callback signature returns void, so an async function here is a
        // promise nobody can await. Safe because the body catches everything itself:
        // there is no rejection to escape. Wrapped rather than left implicit so the
        // guarantee is visible at the call site.
        callback: (res) => {
          void (async () => {
            try {
              const token = await googleLogin(res.credential)
              setSession({ accessToken: token.accessToken, userId: token.userId })
              void navigate(await joinInviteAfterSignIn(invite))
            } catch {
              onError?.(tRef.current('auth.errorGoogle'))
            }
          })()
        },
      })
      window.google.accounts.id.renderButton(containerRef.current, {
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'pill',
        width: Math.min(containerRef.current.offsetWidth || 320, 400),
        locale: localeRef.current,
      })
    }

    tryInit()
    return () => clearTimeout(timer)
  }, [clientId, navigate, setSession, onError, invite])

  if (!clientId) return null
  return <div ref={containerRef} className="google-button" />
}
