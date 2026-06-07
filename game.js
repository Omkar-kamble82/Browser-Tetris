const COLS = 10;
const ROWS = 20;
const CELL_SIZE = 30;
const DROP_INTERVAL = 800;
const POINTS_PER_LINE = 100;

const COLORS = [
  null,
  '#22d3ee', // I - cyan
  '#facc15', // O - yellow
  '#c084fc', // T - purple
  '#4ade80', // S - green
  '#f87171', // Z - red
  '#60a5fa', // J - blue
  '#fb923c', // L - orange
];

const SHAPES = {
  I: {
    matrix: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    color: 1,
  },
  O: {
    matrix: [
      [1, 1],
      [1, 1],
    ],
    color: 2,
  },
  T: {
    matrix: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: 3,
  },
  S: {
    matrix: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
    color: 4,
  },
  Z: {
    matrix: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
    color: 5,
  },
  J: {
    matrix: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: 6,
  },
  L: {
    matrix: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: 7,
  },
};

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');

let board;
let piece;
let score;
let gameOver;
let dropCounter;
let lastTime;

function createBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

function randomPiece() {
  const keys = Object.keys(SHAPES);
  const key = keys[Math.floor(Math.random() * keys.length)];
  const { matrix, color } = SHAPES[key];
  return {
    matrix: matrix.map((row) => [...row]),
    x: Math.floor(COLS / 2) - Math.ceil(matrix[0].length / 2),
    y: 0,
    color,
  };
}

function collides(board, piece) {
  for (let y = 0; y < piece.matrix.length; y++) {
    for (let x = 0; x < piece.matrix[y].length; x++) {
      if (!piece.matrix[y][x]) continue;

      const boardX = piece.x + x;
      const boardY = piece.y + y;

      if (boardX < 0 || boardX >= COLS || boardY >= ROWS) return true;
      if (boardY >= 0 && board[boardY][boardX]) return true;
    }
  }
  return false;
}

function merge(board, piece) {
  piece.matrix.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value && piece.y + y >= 0) {
        board[piece.y + y][piece.x + x] = piece.color;
      }
    });
  });
}

function rotate(matrix) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const rotated = Array.from({ length: cols }, () => Array(rows).fill(0));

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      rotated[x][rows - 1 - y] = matrix[y][x];
    }
  }
  return rotated;
}

function clearLines() {
  let linesCleared = 0;

  outer: for (let y = ROWS - 1; y >= 0; y--) {
    for (let x = 0; x < COLS; x++) {
      if (!board[y][x]) continue outer;
    }
    board.splice(y, 1);
    board.unshift(Array(COLS).fill(0));
    linesCleared++;
    y++;
  }

  return linesCleared;
}

function drawCell(x, y, colorIndex) {
  const px = x * CELL_SIZE;
  const py = y * CELL_SIZE;
  const pad = 2;
  const size = CELL_SIZE - pad * 2;
  const color = COLORS[colorIndex];

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(px + pad, py + pad, size, size, 4);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.beginPath();
  ctx.roundRect(px + pad + 2, py + pad + 2, size - 4, size * 0.35, 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(px + pad, py + pad, size, size, 4);
  ctx.stroke();
}

function draw() {
  ctx.fillStyle = '#0a0a12';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (board[y][x]) {
        drawCell(x, y, board[y][x]);
      }
    }
  }

  if (piece) {
    piece.matrix.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value) {
          drawCell(piece.x + x, piece.y + y, piece.color);
        }
      });
    });
  }

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= COLS; x++) {
    ctx.beginPath();
    ctx.moveTo(x * CELL_SIZE, 0);
    ctx.lineTo(x * CELL_SIZE, ROWS * CELL_SIZE);
    ctx.stroke();
  }
  for (let y = 0; y <= ROWS; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * CELL_SIZE);
    ctx.lineTo(COLS * CELL_SIZE, y * CELL_SIZE);
    ctx.stroke();
  }

  if (gameOver) {
    ctx.fillStyle = 'rgba(10, 10, 18, 0.75)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over', cx, cy - 12);

    ctx.fillStyle = '#a5b4fc';
    ctx.font = '600 14px Inter, system-ui, sans-serif';
    ctx.fillText('Press Esc to restart', cx, cy + 16);
  }
}

function movePiece(dx, dy) {
  if (gameOver || !piece) return;
  piece.x += dx;
  piece.y += dy;
  if (collides(board, piece)) {
    piece.x -= dx;
    piece.y -= dy;
    return false;
  }
  return true;
}

function rotatePiece() {
  if (gameOver || !piece) return;
  const original = piece.matrix.map((row) => [...row]);
  piece.matrix = rotate(piece.matrix);
  if (collides(board, piece)) {
    piece.matrix = original;
  }
}

function lockPiece() {
  merge(board, piece);
  const lines = clearLines();
  if (lines > 0) {
    score += lines * POINTS_PER_LINE;
    scoreEl.textContent = score;
  }
  spawnPiece();
}

function spawnPiece() {
  piece = randomPiece();
  if (collides(board, piece)) {
    gameOver = true;
    piece = null;
  }
}

function update(time = 0) {
  if (gameOver) return;

  const delta = time - lastTime;
  lastTime = time;
  dropCounter += delta;

  if (dropCounter >= DROP_INTERVAL) {
    dropCounter = 0;
    if (!movePiece(0, 1)) {
      lockPiece();
    }
  }
}

function gameLoop(time) {
  update(time);
  draw();
  requestAnimationFrame(gameLoop);
}

function initGame() {
  board = createBoard();
  score = 0;
  gameOver = false;
  dropCounter = 0;
  lastTime = 0;
  scoreEl.textContent = '0';
  spawnPiece();
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && gameOver) {
    e.preventDefault();
    initGame();
    return;
  }

  if (gameOver) return;

  if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
    e.preventDefault();
  }

  switch (e.key) {
    case 'ArrowLeft':
      movePiece(-1, 0);
      break;
    case 'ArrowRight':
      movePiece(1, 0);
      break;
    case 'ArrowDown':
      movePiece(0, 1);
      break;
    case 'ArrowUp':
      rotatePiece();
      break;
  }
});

initGame();
requestAnimationFrame(gameLoop);
