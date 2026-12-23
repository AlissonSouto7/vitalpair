# Screen: entering the app

Sign-up, sign-in, password recovery, activation and the invite door. Proposals and the one
chosen: [artifact](https://claude.ai/artifact/PueGfZqQNkWMZMUiLykNK5) (owner access).

## Decision (2026-12-22)

**D, "Escolha primeiro".** The door opens on two hang tags, "Já tenho conta" and "Primeira
vez", with Google underneath. A visitor who arrives through an invite reads the inviter's note
first: the title says who sent it ("Alisson te convidou"), the note is signed by them, and the
tags become "Aceitar e criar conta" and "Já tenho conta / entrar e aceitar".

Why: the invite is what brings new people in, so it takes the centre of the screen. The cost,
accepted: one more tap for everybody, including someone who only wants to sign in.

Rejected: A (everything on the door at once), B and C (removed during review).

## Layout

Two doors side by side with a handle between them: the left says what the product is, the
right holds the form. Below 900 px of width the left door keeps only its top row (the way home
and the name) and the form fills the rest, with its action at the bottom. Built from the fridge
pieces only; `components/auth/EntryShell.tsx` and `entry.css` lay them out.

| Route                                                  | Screen                                                                      |
| ------------------------------------------------------ | --------------------------------------------------------------------------- |
| `/start`                                               | The door: two tags and Google                                               |
| `/invite/:code`                                        | The door with the invite; signed in, it accepts on the spot                 |
| `/register`                                            | Name, e-mail, password; then "Olha o seu e-mail" on the same route          |
| `/login`                                               | E-mail and password, with a note for 401, 403 (send the link again) and 429 |
| `/forgot-password`, `/reset-password`, `/verify-email` | Recovery and activation, each with its spent-link state                     |

## Copy

Two people of any kind, never a couple: no romance, no "seu par". Examples use "Alisson" or
nothing personal. Texts live in `frontend/src/locales/auth.ts` in four languages.

## Changed while building

- **Google's button keeps Google's text.** Its branding rules do not allow "Aceitar com o
  Google"; the invite door shows "Continuar com o Google" and still accepts the invite.
- **"Convite K7Q29FMX, enviado hoje" lost "enviado hoje".** The preview endpoint does not say
  when the code was created.
- **"Aceito" became "é aceito ao entrar".** The proposal said the invite was already accepted
  after activating. It is accepted at the first sign-in, so the screens say that.
- **The landing links straight to `/login` and `/register`.** Its buttons already make the
  choice the door asks for; the door is reached from "Voltar" on those screens and from every
  invite link. Kept when the landing moved to the fridge ([landing.md](landing.md)).
