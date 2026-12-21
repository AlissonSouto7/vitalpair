import type { Badge } from '@/types/gamification'
import type { Goal } from '@/types/profile'

/**
 * As medalhas de peso que cada objetivo permite conquistar.
 *
 * A regra espelha `WeightMilestone` no servidor, que é quem concede: a escada de 1, 3 e 7
 * quilos mede a distância andada na direção do objetivo, e "firme no lugar" premia o
 * contrário, não ter se movido. Elas se excluem.
 *
 * Não é uma segunda implementação da regra, e sim a pergunta mais fraca que a tela precisa
 * fazer: "esta medalha pode um dia ser minha?". Quanto a pessoa andou continua sendo conta
 * do servidor.
 */
const LADDER = ['WEIGHT_FIRST_KILO', 'WEIGHT_THREE_KILOS', 'WEIGHT_SEVEN_KILOS']
const STEADY = 'WEIGHT_STEADY'

/**
 * Se a medalha faz sentido para o objetivo de quem está olhando.
 *
 * O catálogo é global e a tela mostrava os nove cartões para todo mundo, então quem quer
 * perder peso via "Firme no lugar", que premia manter e que ela nunca vai poder ganhar, ao
 * lado das que faltam de verdade. Um catálogo que mistura "ainda não consegui" com "nunca
 * vou conseguir" não é um catálogo, é ruído.
 *
 * Fora da família PESO nada é escondido: as de comida, treino, constância e dupla valem
 * para qualquer objetivo.
 *
 * @param goal o objetivo da pessoa, ou null enquanto o perfil não respondeu
 */
export function isReachable(badge: Badge, goal: Goal | null | undefined): boolean {
  if (badge.category !== 'WEIGHT') return true

  // Sem objetivo, mostra tudo. Esconder metade do catálogo porque uma consulta ainda não
  // voltou faria a grade piscar e encolher na frente da pessoa.
  if (goal == null) return true

  switch (goal) {
    case 'LOSE_WEIGHT':
    case 'GAIN_MUSCLE':
      return LADDER.includes(badge.code)
    case 'MAINTAIN':
      return badge.code === STEADY
    case 'IMPROVE_FITNESS':
      // Nenhuma medalha de peso é concedida: o aplicativo não sabe para que lado torcer.
      return false
  }
}
