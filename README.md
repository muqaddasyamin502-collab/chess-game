# Mate Mode

A polished, responsive chess and strategy arcade built by Muqaddas Yamin with React, Vite, Tailwind CSS, and Chess.js. It works as a static frontend, so it is ready for Vercel without a backend.

## What is included

- Complete Chess.js move validation: castling, en passant, promotion, check, checkmate, stalemate, repetition, 50-move rule, and insufficient material.
- Local Player vs Player and Player vs Computer modes.
- Easy, Medium, and Hard legal-move AI with a minimax fallback engine.
- Timers, move sounds, captured pieces, animated last-move highlighting, check highlighting, live move commentary, AI Coach hints, move history, PGN copy, undo, restart, match stats, saved player identities, and per-player notes.
- Responsive dark UI with accessible button labels and board coordinates.
- A dedicated Checkmate Arcade Game Room with Tic-Tac-Toe (AI/PvP) and Memory Match.

The AI is fully client-side: Easy uses legal-move selection, while Medium and Hard use minimax search with material evaluation. The Coach button uses the stronger search to suggest a legal move without changing the game. This keeps the app fast, private, and deployable as a static site.

## Architecture

`src/hooks/useChessGame.js` owns the game state and connects the Chess.js position to clocks, undo, persistence, promotion, and AI. `src/components/` contains small UI pieces for the board, timers, history, and promotion dialog. `src/utils/` contains the board helpers and AI. `src/App.jsx` composes the page and `src/index.css` contains the responsive visual system (with Tailwind loaded for utility support).

## Run in VS Code

1. Install Node.js 18 or newer from [nodejs.org](https://nodejs.org/).
2. Open this folder in VS Code.
3. In the VS Code terminal, run:

```bash
npm install
npm run dev
```

4. Open the local URL Vite prints, usually `http://localhost:5173`.

To verify a production build:

```bash
npm run build
npm run preview
```

## Deploy to Vercel

1. Create a GitHub repository and push this project to it.
2. In Vercel, choose **Add New → Project**, then import the repository.
3. Vercel detects Vite automatically. Use `npm run build` as the build command and `dist` as the output directory if it asks.
4. Click **Deploy**. No environment variables or database are required.

You can also deploy with the Vercel CLI after installing it: `vercel` for a preview or `vercel --prod` for production.
