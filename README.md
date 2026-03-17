# ChessVision Line Player

A polished React-based chess line viewer that replays every line from `qgd-turn8-compressed.txt` on an interactive board.

## Overview

This project loads a plain-text opening file where each line represents a separate chess variation, validates the SAN move sequence with `chess.js`, and replays the lines one by one with playback controls and board telemetry.

## Features

- Sequential replay of all valid lines in `qgd-turn8-compressed.txt`
- Automatic skipping of empty or invalid lines
- Adjustable playback delay and independent piece animation duration
- Play, pause, next/previous move, next/previous line, restart, and board flip controls
- Line start and line end pauses for easier visual scanning
- Subtle last-move highlighting on source and destination squares
- Keyboard navigation while paused

## Tech Stack

- React
- Vite
- `chess.js`
- `react-chessboard`

## Getting Started

```bash
python3 -m venv .venv
source .venv/bin/activate
npm install
npm run dev
```

Open the local Vite URL shown in the terminal, typically `http://localhost:5173`.

## Production Build

```bash
npm run build
npm run preview
```

## Project Structure

```text
.
|-- public/
|   `-- qgd-turn8-compressed.txt
|-- src/
|   |-- components/
|   |-- hooks/
|   |-- lib/
|   |-- App.jsx
|   |-- main.jsx
|   `-- styles.css
|-- index.html
|-- package.json
`-- vite.config.js
```

## Notes

- The source data file is read from `public/qgd-turn8-compressed.txt`.
- Move parsing is resilient by design: invalid lines are reported internally and skipped without crashing the UI.
