# Design

VitalPair looks like the fridge door of two people: they read the day on it, leave each
other notes, keep score with magnets and pin what is at stake. The decision, and the ones it
replaced, are in [ADR 0012](../adr/0012-the-fridge-as-the-visual-language.md).

## Where things are

| What                       | Where                                                                                                   |
| -------------------------- | ------------------------------------------------------------------------------------------------------- |
| The pieces, as code        | `frontend/src/components/fridge/`                                                                       |
| Their colours and drawings | `frontend/src/components/fridge/fridge.css` and `magnets.ts`                                            |
| Every piece in every state | `/design/pieces` in a development build (`npm run dev`), never in production                            |
| Voice and tone             | [voice-and-tone.md](voice-and-tone.md)                                                                  |
| Screens already decided    | [screens/](screens/), one file per screen: the proposal chosen, why, and what changed while building it |
| History                    | `mockups/` and `briefing-marca.md` describe earlier palettes and are kept as a record, not as reference |

## The pieces, and the one job each has

| Piece              | Job                                                                                                                   |
| ------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `TapeTitle`/`Tape` | The situation in one sentence. Always the screen's heading. Black fact, red action, green celebration                 |
| `MagnetNumber`     | Points, and only points. Never calories or weight                                                                     |
| `LinedPaper`       | Every list. What adds up on the right, the total in pen under the lines                                               |
| `Note`             | What one person says to the other. Yellow is the partner, pink is you, white is the fridge itself: notices and errors |
| `PressButton`      | The one action of a screen                                                                                            |
| `Sticker`          | Choosing among options. With `hint`, a wide card with a second line that explains the choice                          |
| `HangTag`          | Opening something                                                                                                     |
| `LabelField`       | Typing, as on a label maker. `unit` prints the measure at the end and reads it with the field                         |
| `Stepper`          | Amounts, in the measure people use at home                                                                            |
| `StepDots`         | How far along a sequence of questions somebody is, named in words for screen readers                                  |
| `TearOff`          | A choice made once a day, like the day's workout                                                                      |
| `Voucher`          | What is at stake this season                                                                                          |
| `Magnet`           | Holds paper; also the badges a person earns                                                                           |
| `Penguin`          | Warmth. Carries no information; at most once per screen                                                               |

A screen that needs something this list does not have adds a piece here first, with its
test, and only then uses it.

## Rules that the code enforces

- Paper leans at most three degrees. `tilt()` clamps anything more.
- Every text colour clears 4.5:1 on the surface it sits on, in both themes
  (`fridge.contrast.test.ts` reads the stylesheet itself).
- A score is a whole, non-negative number.
- Every button is a real `<button>`, at least 44 px tall, `type="button"` unless told
  otherwise. A hang tag that opens another screen is a real link instead (`HangTag to=`).
- With reduced motion, nothing animates.

## Rules that review enforces

- At most six things on each half of the door.
- Nothing moves on its own: motion only answers a touch.
- Inside the fridge and in long text, everything is straight and short.
- Paper stays light in the dark theme, because paper is where people read.
- Red belongs to the pen: the action button, the red tape, totals. Never to food, weight or a
  person, and never to say someone is losing.
- Two people are told apart by more than colour: the note says who signed it, the label says
  whose magnets are whose.

## During the migration

Screens move one pull request at a time. A screen that has not moved still uses
`frontend/src/components/ui` and the tokens in `frontend/src/index.css`; do not mix the two
sets on one screen.
