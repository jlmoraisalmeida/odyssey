# The Odyssey — Reading Companion

A completely standalone, mobile-first Progressive Web App (PWA) companion for reading or listening to Homer’s *The Odyssey* (Books 1–24) with **strict zero spoilers**.

Completely separate from **Red Book** — no map, no movie bridge, no shared Firebase project, and no shared `localStorage` keys.

## Features

- **Dashboard:** Progress ring across all 24 Books, remaining audio runtime estimate, current story arc badge, **"Where Was I?"** 3+ day resume banner, Next-Up hero card, and reading momentum stats.
- **Journey:** Vertical timeline organized into four narrative parts (*The Telemachy*, *Calypso & the Phaeacians*, *The Great Wanderings*, *The Return to Ithaca*), with filters for key turning points and high-impact Books, plus Spoiler Shield locking.
- **Two-State Book Guide:** **Before You Read** (hook, key context, watch-outs) and **After You Read** (recap, thematic connection, newly unlocked Codex entries).
- **Codex:** Strictly spoiler-gated glossary (`firstIntroducedChapter <= highestUnlocked`) covering People, Gods / Immortals, Places, and Lore & Relics, plus a lightweight text-only **Voyage So Far** stop strip.
- **Private Local Storage:** All progress is stored locally in your browser under `odyssey_companion_progress_v1` — no account required.

## Local Development

```bash
npm install
npm run dev       # http://localhost:5174
npm run build     # Typecheck + production build
npm start         # Serve production build via server.js
```
