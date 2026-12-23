# Screen: landing

The public page at `/`, the only screen a stranger sees before deciding. Proposals and the one
chosen: [artifact](https://claude.ai/artifact/M85zL2zfhEvwuAHSYfpHSF) (owner access).

## Decision (2026-12-23)

**The top of D, "Experimente", with the rest of A, "Mostruário".** The first screen is an
example board the visitor can play with: logging a meal or a workout moves their magnets, and
a second log of the same kind adds nothing, the rule the backend applies. Below it come the
sections of A, in the order the doubts come up: how it works, the points, the price, the
questions, and one last way in.

Why: the board shows the product working instead of describing it, and the rule it teaches
("only the first log of the day scores") is the one people would otherwise get wrong. The
sections below answer what the board cannot.

Rejected: B (one day told hour by hour: long before the product is clear), C (the rules on one
sheet: too little for somebody who knows nothing yet), and A's own top (a still door, less
memorable than one you can touch).

## Read by people with no context

Before and after building, the page was shown as screenshots to agents playing first-time
visitors with no other context: somebody invited by a colleague on a phone, and somebody who
found it by search on a laptop. What they misread, and what changed:

| They read                                                   | Changed to                                                                                      |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| "Alisson" on the board: the owner? a real user?             | "Outra pessoa", and the board is labelled "Exemplo"                                             |
| "Saúde em dupla": a health plan, or an app for couples      | "Comida e treino, valendo um jantar"                                                            |
| White cards that look like notes, not buttons               | A red "Experimente" tape and "Toque ou clique num cartão"                                       |
| Pink after the tap looks like an error                      | The card says "Feito: +10" and why a second one does not count                                  |
| "O jogo inteiro é grátis" next to a paid plan with no price | "Usar é grátis"; the paid plan says it is not on sale yet and the price comes before any charge |
| "Temporada", "missão", "a aposta fica na porta"             | The season is defined in the first paragraph; the challenge has an example; no door metaphor    |
| "Register breakfast, get the points, why log the rest?"     | The points text says the rest of the day counts towards the calorie goal                        |
| "What does the other person see?"                           | A question in the FAQ, answered from the API: what you log and the points; weight stays private |

Not changed, and why: the price has no number because none has been decided; "Outra pessoa"
stays impersonal on purpose; logging food still means searching for it, which is the product,
not the page.

## Layout

One column of bands on the door, at most 1180 px wide. The bar on top follows the page down
with the sections (wide screens only), "Entrar" and "Criar conta". Below 900 px of width every
band is one column and the board sits under the pitch. Built from the fridge pieces only;
`features/landing/landing.css` places them.

The page has three ways in, all links to `/register`: the bar, the pitch and the last band. The
"one PressButton per screen" rule is read per screen height here: the page is several screens
tall and the action has to be in reach at the end.

## Copy

Impersonal and short: "você" and "outra pessoa", no romance, no slang. Texts live in
`frontend/src/locales/landing.ts` in four languages; every number comes from
`features/landing/facts.ts`.

## Changed while building

- **The calendar day is an example.** The board reads "Exemplo · dia 12 de 30" and never
  claims to be anybody's real season.
- **The language switch is four links in the foot.** The old selector belongs to the previous
  design system; the page already opens in the browser's language.
- **No theme switch on the page.** It follows the theme saved in the app or the system's.
