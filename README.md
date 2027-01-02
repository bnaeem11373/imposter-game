# Imposter

Pass-the-phone and online party game. Crew members get a secret word. Imposters do not. Talk, then vote. Every imposter has to be named or the crew loses.

**Play it:** https://bnaeem11373.github.io/imposter-game/

## Play

- One phone: add names, pass the phone, reveal each role, discuss, vote.
- Online: the host shares a 4-character room code. Camera and mic are optional. Your character shows when the camera is off.
- Characters: 25 outfits, each in 8 colors. Names are in `src/game/hoodies.ts` and `src/game/i18n.ts`, the drawings in `src/components/game/outfits.tsx`. Everyone in a game has their own color until all 8 are used. Choices are remembered on the phone (`src/game/looks.ts`), and online they travel with the player list, so phones on an older version just show the plain hoodie.
- Languages: English, Urdu, and Arabic.
- Accounts are optional. Sign in with Google, pick a unique handle, and add friends by handle.

## Run it locally

```bash
npm install
npm run dev
```

Open port 8080.

`npm run build:pages` builds the static site in `dist-pages`. GitHub Pages serves the files at the top of `main`, so copy `index.html`, `404.html`, the icons and manifest if they changed, and the new files in `assets/` there and commit them. Pushing source alone does not change the live game.

## Accounts

The character a signed-in player picks is saved with the account (`outfit`, `hood`). Without an account it stays on the phone.

Friends can be invited to a room. An invite is a row in `imposter_invites`, shown in the game for 15 minutes and removed when it is answered, the game starts or the sender leaves. Nothing is sent to a phone while the game is closed.

Accounts live in the same Supabase project as Safarpolis and Saap Seedhi, so one Google login is shared by all three games. The tables and rules are in `supabase/migrations`.

- Deleting an Imposter account deletes only its `imposter_profiles` row (friend links go with it). Never delete the login from here: the database does that when the last of the three accounts is gone (`server/supabase/migrations/0005_separate_accounts.sql` in the `wayfarer` repository).
- Sign out with `scope: "local"`, or the player is signed out of the other games too.
- If the login is ever deleted another way, the Imposter account is kept and comes back when the same Google account signs in.
- Privacy: `public/privacy.html`, `terms.html` and `support.html` say what the game does, and `STORE-LISTING.md` has the same answers for the App Store and Google Play. If the game starts to store or send something new, change all of them. Reports go to `safety_reports` (`0006_safety.sql` in the `wayfarer` repository). Fonts are served from here, so phones contact no font service.

## Sound

`src/game/cues.ts` draws the sound of each animation, timed to the keyframes in `src/styles.css`. Change one and change the other: `npm run test:game` fails if the main times drift apart. Crew and imposters must always hear the same thing before the reveal.
