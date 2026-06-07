# Browser Tetris

A clean, modern Tetris game that runs entirely in the browser. No installs, no build tools — just open and play.

Built with vanilla **HTML**, **CSS**, and **JavaScript** on a `<canvas>` element.

---

## Features

- Classic 10×20 playfield with all 7 standard tetrominoes
- Smooth piece movement, rotation, and automatic gravity
- Line clearing with live score tracking (+100 per line)
- Modern glassmorphism UI with rounded blocks and gradient styling
- Game over screen with **Esc** to restart
- Zero dependencies — works offline after the first load

## Controls

| Key | Action |
|-----|--------|
| `←` `→` | Move piece left / right |
| `↓` | Soft drop |
| `↑` | Rotate piece |
| `Esc` | Restart (after game over) |

## Getting Started

### Play locally

1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
   ```
2. Open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari).

That's it — no `npm install`, no server required.

### Play online (GitHub Pages)

If GitHub Pages is enabled for this repo, visit:

```
https://YOUR_USERNAME.github.io/YOUR_REPO/
```

## Project Structure

```
.
├── index.html   # Page layout and game canvas
├── style.css    # Modern UI styling
├── game.js      # Game logic, rendering, and input
└── README.md
```

## Tech Stack

- **HTML5 Canvas** — game board rendering
- **CSS3** — gradients, glassmorphism, responsive layout
- **Vanilla JavaScript** — game loop, collision detection, tetromino logic
- **Inter** (Google Fonts) — typography

## How It Works

The game uses a `requestAnimationFrame` loop to handle gravity, rendering, and input. The board is a 2D array where locked cells store a color index. Active pieces are matrix-based shapes that collide against walls, the floor, and settled blocks. When a row is full, it is cleared and the score updates.

## Made with Cursor AI

This project was built with [**Cursor AI**](https://cursor.com) — an AI-powered code editor that helps you write, refine, and ship software faster. The initial MVP and subsequent UI polish were created through pair-programming with Cursor's AI agent.

## License

Free to use, modify, and share. Have fun stacking blocks.
