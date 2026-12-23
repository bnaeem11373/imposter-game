# Imposter Remote Game

A simple Progressive Web App (PWA) for playing a social deduction "Imposter" game remotely with video and audio.

Players join a room via code, see/hear each other via WebRTC (PeerJS), get secret roles (one Imposter doesn't know the word), then discuss and vote.

## Features
- Installable on phone (Add to Home Screen)
- Camera + microphone access
- Room codes
- Mesh video chat (works best for 2–6 players)
- Basic role assignment (Imposter vs Crew + secret word)
- Fully client-side — host on GitHub Pages for free

## Setup & Hosting on GitHub Pages

1. Create a new GitHub repository (public).
2. Upload these files to the root of the repo (or `gh-pages` branch).
3. Go to **Settings → Pages** and set source to the branch that contains the files (usually `main` / `master` or `gh-pages`).
4. Your site will be live at `https://YOURUSERNAME.github.io/YOURREPO/`

### Notes
- Camera/mic only works over HTTPS (GitHub Pages provides this).
- PeerJS uses their free signaling server — no backend needed.
- For more players or better quality, consider adding a TURN server or switching to an SFU later.
- Icons: replace `icon-192.png` and `icon-512.png` with real ones (or generate them).

## How to Play
1. One person clicks **Create Room** and shares the code.
2. Others enter the code and **Join**.
3. Allow camera/mic.
4. Host clicks **Start Game**.
5. Everyone sees their role privately.
6. Discuss via video, then figure out who the Imposter is!

## Customize
- Edit the `words` array in `app.js` for different categories.
- Add voting, timers, multiple imposters, etc.
- Improve the mesh logic for reliability.

Have fun! 🕵️
