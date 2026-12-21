import { useQuery } from '@tanstack/react-query'
import { type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import type { Badge, BadgeCategory, EarnedBadge, Streak, WeekRow } from '../../types/gamification'

import { gamificationQueries } from './queries'
import { isReachable } from './reachable'

import { profileQueries } from '@/features/profile/queries'
import { fmtShortDate } from '@/shared/format/date'

/**
 * Conquistas, medalhas e sequências (streaks), dados reais.
 * O placar/temporada vive em /season; missões em /missions.
 */
/** A ordem em que as famílias aparecem: do que a pessoa faz todo dia ao que é raro. */
const CATEGORY_ORDER: BadgeCategory[] = ['NUTRITION', 'WORKOUT', 'CONSISTENCY', 'WEIGHT', 'SOCIAL']

export function GamificationPage() {
  const { t } = useTranslation()
  const streaksQuery = useQuery(gamificationQueries.streaks())
  const earnedQuery = useQuery(gamificationQueries.earned())
  const competitionQuery = useQuery(gamificationQueries.competition())
  const catalogQuery = useQuery(gamificationQueries.catalog())
  // Only the goal is read. While it is unknown, or if it fails, the whole catalog shows.
  const goal = useQuery(profileQueries.profile()).data?.goal

  const streaks: Streak[] = streaksQuery.data ?? []
  const earned: EarnedBadge[] = earnedQuery.data ?? []
  const catalog: Badge[] = catalogQuery.data ?? []
  /*
    Fora do if de erro acima, de propósito: as semanas anteriores são um extra desta tela, e
    se o placar não carregar as medalhas e as sequências continuam valendo. Uma tela inteira
    em branco por causa da seção menos importante dela seria pior que a seção faltando.
  */
  const weeks: WeekRow[] = competitionQuery.data?.history ?? []

  if (streaksQuery.isPending || earnedQuery.isPending || catalogQuery.isPending)
    return <p className="text-muted">{t('common.loading')}</p>
  // The screen is the three lists together, so any of them failing leaves a page that
  // would quietly claim the person has no badges. Better to say it did not load.
  if (streaksQuery.isError || earnedQuery.isError || catalogQuery.isError)
    return (
      <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 font-semibold text-danger">
        {t('gamification.loadError')}
      </p>
    )

  /*
    Quando cada medalha foi conquistada, pelo código.

    A tela reduzia isto a um conjunto de códigos e jogava o `earnedAt` fora, embora a API
    sempre o tenha mandado. Uma medalha sem data é um fato sem história: "16 de set." é o que
    a transforma em lembrança.
  */
  const earnedAtByCode = new Map(earned.map((e) => [e.badge.code, e.earnedAt]))
  /*
    Conquistadas primeiro, depois pela ordem das famílias.

    A tela é sobre o que a pessoa já fez: com as bloqueadas no meio, quem tinha três medalhas
    precisava caçar quais eram as verdes. O desempate por família mantém juntas as que se
    parecem.
  */
  // An earned badge always stays, even if the goal changed since: it is part of the story.
  const visible = catalog.filter((b) => earnedAtByCode.has(b.code) || isReachable(b, goal))
  const ordered = [...visible].sort((a, b) => {
    const mine = Number(earnedAtByCode.has(b.code)) - Number(earnedAtByCode.has(a.code))
    if (mine !== 0) return mine
    return CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category)
  })

  return (
    <div className="space-y-7">
      <header>
        <h1 className="font-display text-[28px] font-semibold tracking-tight text-ink">
          {t('gamification.title')}
        </h1>
        <p className="mt-1 text-sm font-bold text-muted">{t('gamification.subtitle')}</p>
      </header>

      {/* Sequências (streaks) */}
      <section>
        <h2 className="mb-3 font-display text-base font-semibold text-ink">
          {t('gamification.streaks')}
        </h2>
        {streaks.length === 0 ? (
          <EmptyStreaks />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {streaks.map((s) => (
              <StreakCard key={s.type} streak={s} />
            ))}
          </div>
        )}
      </section>

      {/* Medalhas */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-ink">
            {t('gamification.badges')}
          </h2>
          <span className="text-xs font-extrabold text-muted">
            {t('gamification.badgeCount', { earned: earnedAtByCode.size, total: visible.length })}
          </span>
        </div>

        {catalog.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-hair bg-surface px-5 py-6 text-center text-sm font-semibold text-muted">
            {t('gamification.badgesEmpty')}
          </p>
        ) : (
          /*
            Uma grade só, densa, com a categoria escrita em cada medalha.

            O agrupamento por seção vinha de um catálogo imaginado com vinte medalhas, em que
            uma malha única viraria uma parede. São cinco, espalhadas em cinco categorias:
            cada seção abria uma linha de três colunas para pôr uma medalha nela, e dois
            terços de cada faixa ficavam vazios. A pessoa rolava muito para ver pouco.

            A família continua legível, só que dentro do cartão, onde ela pertence ao objeto
            em vez de virar um cabeçalho que ocupa uma linha inteira. Em ordem: primeiro as
            conquistadas, porque a tela é sobre o que a pessoa já fez.
          */
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {ordered.map((badge) => (
              <BadgeTile key={badge.code} badge={badge} earnedAt={earnedAtByCode.get(badge.code)} />
            ))}
          </div>
        )}
      </section>

      {weeks.length > 0 && <WeekHistory weeks={weeks} />}
    </div>
  )
}

/* ---------- subcomponentes ---------- */

/**
 * As semanas já encerradas do placar.
 *
 * A tabela acumulava uma linha por semana desde que a feature subiu, e só a semana corrente
 * era lida: toda semana fechada era gravada e jogada fora. Medido antes da correção: 30
 * linhas em 5 semanas distintas, nenhuma visível em tela.
 *
 * Azul para a tua vitória e bordô para a do par, como a tela de temporada já faz: perder
 * para quem treina contigo não é um erro, e vermelho seria dizer que é.
 */
function WeekHistory({ weeks }: { weeks: WeekRow[] }) {
  const { t, i18n } = useTranslation()
  return (
    <section className="card">
      <h2 className="mb-3 font-display text-base font-semibold text-ink">
        {t('gamification.weekHistory')}
      </h2>
      <ul className="space-y-2">
        {weeks.map((w) => {
          const label =
            w.outcome === 'TIED'
              ? t('gamification.weekTied')
              : w.outcome === 'WON'
                ? t('gamification.weekWon')
                : t('gamification.weekLost')
          const cls =
            w.outcome === 'TIED'
              ? 'bg-track text-muted'
              : w.outcome === 'WON'
                ? 'bg-you-soft text-you-ink'
                : 'bg-pair-soft text-pair-ink'
          return (
            <li
              key={w.weekStart}
              className="flex items-center gap-3 rounded-2xl border border-hair bg-surface px-4 py-3"
            >
              <span className="min-w-0 flex-1 text-[13px] font-bold text-muted">
                {t('gamification.weekOf', { date: fmtShortDate(w.weekStart, i18n.language) })}
              </span>
              <span className="flex items-baseline gap-1 font-display text-[15px] font-semibold">
                {/* Teu número na tua cor, o dele na dele: os dois lados ficam legíveis sem
                    depender de ordem nem de legenda. */}
                <span className="text-you-ink">{w.yours}</span>
                <span className="text-faint">·</span>
                <span className="text-pair-ink">{w.theirs}</span>
              </span>
              <span
                className={`shrink-0 rounded-lg px-2 py-1 text-[10.5px] font-extrabold uppercase tracking-[0.06em] ${cls}`}
              >
                {label}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function StreakCard({ streak }: { streak: Streak }) {
  const { t } = useTranslation()
  const alive = streak.currentCount > 0
  return (
    <div
      className={`flex items-center gap-4 rounded-2xl border p-4 ${
        alive ? 'border-brand-soft bg-brand-soft' : 'border-hair bg-surface'
      }`}
    >
      <span
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
          alive ? 'bg-brand' : 'bg-track'
        }`}
      >
        <FlameIcon className={`h-6 w-6 ${alive ? 'fill-white' : 'fill-muted'}`} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-extrabold uppercase tracking-wide text-muted">
          {t(`gamification.streakLabel.${streak.type}`)}
        </p>
        <p className="font-display text-2xl font-semibold leading-tight text-ink">
          {t(streak.currentCount === 1 ? 'gamification.dayOne' : 'gamification.dayOther', {
            n: streak.currentCount,
          })}
        </p>
        <p className="text-[11px] font-bold text-faint">
          {t('gamification.record', { count: streak.longestCount })}
        </p>
        {/*
          O aviso de que hoje é o dia. Âmbar, e não vermelho: é pendência que ainda dá pra
          resolver, não perda consumada. O servidor é quem decide, porque a conta depende do
          fuso da pessoa; aqui só se mostra o que ele respondeu.
        */}
        {streak.breaksToday && (
          <p className="mt-1.5 flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-[11px] font-extrabold text-warn">
            <ClockIcon className="h-3.5 w-3.5 shrink-0 fill-current" />
            {t('gamification.breaksToday')}
          </p>
        )}
      </div>
    </div>
  )
}

function EmptyStreaks() {
  const { t } = useTranslation()
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-dashed border-hair bg-surface px-5 py-5">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-track">
        <FlameIcon className="h-6 w-6 fill-muted" />
      </span>
      <p className="text-sm font-semibold text-muted">{t('gamification.streaksEmpty')}</p>
    </div>
  )
}

function BadgeTile({ badge, earnedAt }: { badge: Badge; earnedAt?: string }) {
  const { t, i18n } = useTranslation()
  // Ter a data É ter a medalha: a API só manda `earnedAt` para as conquistadas, então uma
  // flag separada seria a mesma informação contada duas vezes, com chance de divergir.
  const unlocked = earnedAt != null
  const Icon = BADGE_ICON[badge.code] ?? CATEGORY_ICON[badge.category] ?? TrophyIcon
  /*
    O catálogo chega do servidor com nome e descrição gravados em pt-BR no banco, então numa
    tela em inglês a medalha aparecia como "Primeira refeição". O `code` é estável, então a
    tradução acontece aqui pela chave.

    `defaultValue` é o texto do próprio servidor: se ele criar uma medalha que este bundle
    ainda não conhece, ela aparece em português em vez de mostrar a chave crua na tela.
  */
  const name = t(`gamification.badge.${badge.code}.name`, { defaultValue: badge.name })
  const description = t(`gamification.badge.${badge.code}.description`, {
    defaultValue: badge.description,
  })
  return (
    <div
      className={`rounded-2xl border p-4 transition ${
        unlocked ? 'border-success-soft bg-success-soft' : 'border-hair bg-surface'
      }`}
    >
      <div className="mb-2.5 flex items-start justify-between gap-2">
        <span
          className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
            unlocked ? 'bg-success' : 'bg-track'
          }`}
        >
          <Icon className={`h-[22px] w-[22px] ${unlocked ? 'fill-on-fill' : 'fill-muted'}`} />
        </span>
        {/*
          A família, no canto do próprio cartão. Era um cabeçalho de seção que abria uma
          linha inteira de grade para uma ou duas medalhas; aqui ela pertence ao objeto e
          não custa espaço nenhum.
        */}
        <span className="mt-0.5 shrink-0 text-[9.5px] font-extrabold uppercase tracking-[0.1em] text-faint">
          {t(`gamification.category.${badge.category}`)}
        </span>
      </div>
      <p className={`text-sm font-extrabold ${unlocked ? 'text-success-ink' : 'text-muted'}`}>
        {name}
      </p>
      <p
        className={`mt-0.5 text-[11.5px] font-semibold ${unlocked ? 'text-ink/70' : 'text-faint'}`}
      >
        {description}
      </p>
      {/*
        A data só existe para as conquistadas. Num cartão bloqueado, um "ainda não" seria uma
        linha de nada repetida em toda a grade.
      */}
      {earnedAt && (
        <p className="mt-2 text-[10.5px] font-extrabold uppercase tracking-[0.08em] text-success-ink/80">
          {t('gamification.earnedOn', { date: fmtShortDate(earnedAt.slice(0, 10), i18n.language) })}
        </p>
      )}
    </div>
  )
}

/* ---------- ícones SVG preenchidos ---------- */

/** Tempo correndo: o aviso de que a sequência quebra hoje. */
function ClockIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 5h-2v6l5 3 1-1.7-4-2.3z" />
    </svg>
  )
}

function FlameIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <path d="M13.5 2c.6 2.5-.4 4.2-1.7 5.7-1.3 1.6-2.8 3-2.8 5.3a4 4 0 008 0c0-1-.3-1.8-.7-2.5.9.6 1.5 1.6 1.7 3A7 7 0 015 14c0-3.8 2.3-5.5 4.2-7.4C10.8 5 12.4 3.6 13.5 2z" />
    </svg>
  )
}

function TrophyIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <path d="M7 4h10v2h3v3a4 4 0 01-4 4 5 5 0 01-3 2v2h3v3H8v-3h3v-2a5 5 0 01-3-2 4 4 0 01-4-4V6h3zm0 4H6v1a2 2 0 002 2zm10 0v3a2 2 0 002-2V8z" />
    </svg>
  )
}

function ForkKnifeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <path d="M7 2v7a2 2 0 002 2v11h2V11a2 2 0 002-2V2h-1.5v6h-1V2h-1v6h-1V2zm9 0c-1.7 0-3 2-3 5s1.3 4.5 2 4.5V22h2V2z" />
    </svg>
  )
}

function DumbbellIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <path d="M3 10.5h2V9a1.5 1.5 0 013 0v6a1.5 1.5 0 01-3 0v-1.5H3zm18 0h-2V9a1.5 1.5 0 00-3 0v6a1.5 1.5 0 003 0v-1.5h2zM7.5 11h9v2h-9z" />
    </svg>
  )
}

function CalendarCheckIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <path d="M7 2v2H5a2 2 0 00-2 2v13a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2h-2V2h-2v2H9V2zm12 7v10H5V9zm-8.3 8.5L7 13.8 8.4 12.4l2.3 2.3 4.9-4.9 1.4 1.4z" />
    </svg>
  )
}

function UsersIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <path d="M8 7a3 3 0 116 0 3 3 0 01-6 0zm9 1.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5zM3 19c0-3 2.7-5 8-5s8 2 8 5v1H3zm16.5-1H21v-1c0-2-1-3.4-2.8-4.2 2 .6 3 2 3 4.2v1z" />
    </svg>
  )
}

/** Balança com a seta para baixo: a escada do peso em movimento, além do primeiro degrau. */
function ScaleArrowIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <path d="M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2zm7 2.5-3 3h2v3h2v-3h2l-3-3zM7 14v2h10v-2H7z" />
    </svg>
  )
}

/** Âncora: ficou onde estava, que para quem escolheu manter o peso é a conquista. */
function AnchorIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <path d="M12 2a2.5 2.5 0 00-1 4.8V9H9v2h2v6.9A6 6 0 015.1 13H7l-3-3.5L1 13h2.1A8 8 0 0012 21a8 8 0 008.9-8H23l-3-3.5L17 13h1.9A6 6 0 0113 17.9V11h2V9h-2V6.8A2.5 2.5 0 0012 2zm0 2a.5.5 0 110 1 .5.5 0 010-1z" />
    </svg>
  )
}

function ScaleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <path d="M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2zm7 3a3 3 0 00-2.8 4H7v2h10v-2h-2.2A3 3 0 0012 6zm0 2a1 1 0 110 2 1 1 0 010-2z" />
    </svg>
  )
}

/**
 * O ícone de uma medalha específica, quando a família não basta.
 *
 * As quatro de PESO caíam todas no ícone da categoria, então "Primeiro quilo" e "Sete
 * quilos" ficavam idênticos na grade e só o texto distinguia um marco do outro. O banco tem
 * uma coluna `icon`, mas ela guarda nomes do Font Awesome ("fa-trophy"), que este produto
 * não usa: o redesign pede ícones próprios. O `code` é estável, então o mapa é por ele,
 * igual ao que a tela já faz para traduzir nome e descrição.
 */
const BADGE_ICON: Record<string, (props: { className?: string }) => ReactNode> = {
  WEIGHT_FIRST_KILO: ScaleIcon,
  WEIGHT_THREE_KILOS: ScaleArrowIcon,
  WEIGHT_SEVEN_KILOS: TrophyIcon,
  WEIGHT_STEADY: AnchorIcon,
}

const CATEGORY_ICON: Record<BadgeCategory, (props: { className?: string }) => ReactNode> = {
  NUTRITION: ForkKnifeIcon,
  WORKOUT: DumbbellIcon,
  CONSISTENCY: CalendarCheckIcon,
  SOCIAL: UsersIcon,
  WEIGHT: ScaleIcon,
}
