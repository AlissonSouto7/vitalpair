/**
 * The numbers the landing states about the game. They mirror the backend, which is the only
 * place that applies them: change one there and change it here, or the page lies.
 *
 * - meal, workout, streak: `GamificationEventListener` (MEAL_POINTS, ACTIVITY_POINTS,
 *   STREAK_BONUS every STREAK_MILESTONE days; only the first log of the day scores)
 * - weekly challenge: the `weekly_missions` rewards seeded by V15
 * - season: `SEASON_DAYS` in the season package
 */
export const GAME = {
  seasonDays: 30,
  mealPoints: 10,
  workoutPoints: 15,
  streakDays: 7,
  streakBonus: 50,
  challengeMin: 35,
  challengeMax: 60,
} as const
