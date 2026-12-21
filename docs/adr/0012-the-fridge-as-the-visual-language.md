# ADR 0012: Make a couple's fridge door the visual language, built as its own set of pieces

- **Status**: Proposed
- **Date**: 2026-12-21
- **Deciders**: Alisson Souto
- **Supersedes**: nothing (the previous palette, "Arena", was never recorded in an ADR)
- **Superseded by**: nothing

## Context

The interface was built twice on the same skeleton: white rounded cards on a pale ground, a
progress ring, a big number with a caption. The second pass ("Arena", September 2026) changed
the colours and kept the skeleton. In December 2026 four rounds of proposals were shown to the
owner as working pages; the three that kept card-and-dashboard layouts were refused as
indistinguishable from generated interfaces. The fourth round dropped the dashboard and made
each screen a real object from the life of two people. The owner chose the fridge door.

The product is a contest between two people who live with each other's habits. A fridge door
is where such people already leave each other notes, keep score and pin what is at stake, so
the metaphor carries the product's premise instead of decorating it.

Measured while building the pieces:

- Production build before and after this change: the entry chunk went from 286.56 kB to
  286.57 kB (three translated words); no font file and no catalogue code reaches the screens
  that do not use the pieces.
- With the prototype open and nothing being touched, the page's main thread was busy 0.01% of
  the time (Chrome performance metrics over two seconds).

## Decision

The interface is a couple's fridge door. Its vocabulary is a closed set of pieces in
`frontend/src/components/fridge/`, each a real object with one job: tape for the situation
(always the screen's heading), magnet numbers for points only, lined paper for lists, notes
for what one person says to the other, three buttons (press, sticker, hang tag), a
label-maker field, a stepper in household measures, a tear-off flyer for a once-a-day choice,
the voucher for the stake, magnets that double as badges.

The pieces carry their rules in code, not only in the guide:

- Paper leans at most three degrees; `tilt()` clamps anything beyond it.
- Each tape tone has one meaning (fact, action, celebration).
- Points are never shown negative or fractional.
- A torn strip reports once, after it has fallen, even on a double tap.
- Every text colour is measured against the surface it sits on, in both themes
  (`fridge.contrast.test.ts`).

Styles are plain CSS in `fridge.css`, scoped under `.fr-surface`, and fonts (Shantell Sans,
Rubik 800, Overpass 700) are self-hosted from `@fontsource`. Both load only with the first
piece a screen imports.

Screens move to the fridge one at a time. Until a screen moves, it keeps `components/ui` and
the Arena tokens in `index.css`; nothing is migrated by this decision alone.

## Alternatives considered

### Keep Arena and polish it

Rejected by the owner after seeing it beside the alternatives: the problem was the skeleton,
not the paint.

### Calm dashboard with one animated centrepiece

Spheres, a tide, a braided line or a ring on white cards. Built and shown; refused as
"screaming that it was made by AI". It is the look generated interfaces converge on.

### The other three objects

A paragraph you edit, an apartment building with one window per day, matchsticks on a bar
table. All four were built and shown. The building came closest; the fridge was chosen. The
building's idea of a lit window per won day survives as the season calendar on the fridge's
side.

### Tailwind utilities instead of a stylesheet

The pieces are drawn with masks, layered gradients and keyframes. As utility classes they
would be unreadable in the markup, and their tokens would have to live in the global theme
next to the palette they are replacing. A scoped stylesheet keeps the two apart until the
migration ends.

### Fonts from Google Fonts, like the old palette

Self-hosting removes a third party from every page view (the visitor's address no longer
reaches Google), needs no change to the content security policy, and lets the fonts arrive
only with the pieces.

## Consequences

### What this makes easier

A new screen is assembled from known pieces with known rules, so two screens cannot invent two
different buttons. The rules a reviewer would otherwise have to remember are tests.

### What this makes harder

Illustrated pieces cost more to maintain than flat boxes: a new magnet or food is a drawing,
not an icon from a library. Handwriting is harder to read in long passages, which is why long
text and anything inside the fridge stays straight and short. Two visual systems coexist until
the last screen moves, so the old tokens cannot be deleted yet.

### What has to change

Each screen, one pull request at a time, starting with the ones a new customer meets first.
`docs/design/README.md` describes the fridge; the mockups in `docs/design/mockups/` describe
the old palette and are kept as history only.

## Verification

```bash
cd frontend
npx vitest run src/components/fridge   # the rules above, as tests
npm run build && grep -l "design/pieces" dist/assets/*.js   # prints nothing: the catalogue is dev-only
```

In development, `/design/pieces` shows every piece in every state.
