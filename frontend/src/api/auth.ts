import { useAuthStore } from '../store/authStore'
import type { ApiResponse } from '../types/api'
import type { LoginPayload, RegisterPayload, TokenResponse } from '../types/auth'

import { api } from './client'

/**
 * Starts a registration. Returns nothing: the server answers the same way whether or not
 * the address already has an account, so that the endpoint cannot be used to find out who
 * is registered. What happens next arrives by e-mail.
 */
export async function register(payload: RegisterPayload): Promise<void> {
  await api.post<ApiResponse<void>>('/auth/register', payload)
}

export async function login(payload: LoginPayload): Promise<TokenResponse> {
  const res = await api.post<ApiResponse<TokenResponse>>('/auth/login', payload)
  return res.data.data
}

export async function googleLogin(idToken: string): Promise<TokenResponse> {
  const res = await api.post<ApiResponse<TokenResponse>>('/auth/oauth2/google', { idToken })
  return res.data.data
}

/** Ends the session server-side. The refresh cookie identifies it and is cleared in the response. */
export async function logout(): Promise<void> {
  await api.post('/auth/logout')
}

export async function forgotPassword(email: string): Promise<void> {
  await api.post('/auth/forgot-password', { email })
}

export async function resetPassword(token: string, newPassword: string): Promise<void> {
  await api.post('/auth/reset-password', { token, newPassword })
}

/**
 * Confirma o e-mail pelo token do link.
 *
 * Devolve `true` em vez de nada porque quem chama é um `useQuery`, e o TanStack Query v5
 * trata uma queryFn que resolve `undefined` como falha. A API respondia 200, a confirmação
 * acontecia no banco, e a tela mostrava o erro assim mesmo.
 */
export async function verifyEmail(token: string): Promise<true> {
  await api.post('/auth/verify-email', { token })
  return true
}

export async function resendVerification(email: string): Promise<void> {
  await api.post('/auth/resend-verification', { email })
}

/**
 * Re-issues the access token so it reflects a change the server made, such as the tenant
 * id after joining a pair. The refresh token travels in the cookie, so there is nothing to
 * read or send here.
 */
export async function refreshSession(): Promise<void> {
  const res = await api.post<ApiResponse<TokenResponse>>('/auth/refresh')
  const data = res.data.data
  useAuthStore.getState().setSession({ accessToken: data.accessToken, userId: data.userId })
}
