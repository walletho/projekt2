const canvas = document.getElementById("game");
const context = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const gameStatusElement = document.getElementById("game-status");
const restartButton = document.getElementById("restart-button");

const columns = 10;
const rows = 20;
const blockSize = 30;
const dropInterval = 500;

const tetrominoes = [
  {
    color: "#ef4444",
    shape: [
      [1, 1],
      [1, 1],
    ],
  },
  {
    color: "#22c55e",
    shape: [
      [1, 1, 1],
      [0, 1, 0],
    ],
  },
  {
    color: "#3b82f6",
    shape: [
      [1, 1, 1],
      [1, 0, 0],
    ],
  },
  {
    color: "#f59e0b",
    shape: [
      [1, 1, 1],
      [0, 0, 1],
    ],
  },
  {
    color: "#a855f7",
    shape: [[1, 1, 1, 1]],
  },
];

const board = createBoard();

let activePiece = createPiece();
let lastDropTime = 0;
let score = 0;
let isGameOver = false;

function createBoard() {
  return Array.from({ length: rows }, () => Array(columns).fill(0));
}

function createPiece() {
  const randomIndex = Math.floor(Math.random() * tetrominoes.length);
  const tetromino = tetrominoes[randomIndex];

  return {
    x: Math.floor(columns / 2) - Math.ceil(tetromino.shape[0].length / 2),
    y: 0,
    color: tetromino.color,
    shape: tetromino.shape.map((row) => [...row]),
  };
}

function drawCell(x, y, color) {
  context.fillStyle = color;
  context.fillRect(x * blockSize, y * blockSize, blockSize, blockSize);

  context.strokeStyle = "#111827";
  context.lineWidth = 2;
  context.strokeRect(x * blockSize, y * blockSize, blockSize, blockSize);
}

function drawGrid() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#111827";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.strokeStyle = "#1f2937";
  context.lineWidth = 1;

  for (let x = 0; x <= columns; x += 1) {
    context.beginPath();
    context.moveTo(x * blockSize, 0);
    context.lineTo(x * blockSize, rows * blockSize);
    context.stroke();
  }

  for (let y = 0; y <= rows; y += 1) {
    context.beginPath();
    context.moveTo(0, y * blockSize);
    context.lineTo(columns * blockSize, y * blockSize);
    context.stroke();
  }
}

function drawGameOverOverlay() {
  context.fillStyle = "rgba(17, 24, 39, 0.75)";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = "#ffffff";
  context.textAlign = "center";
  context.font = "bold 28px Arial";
  context.fillText("Game Over", canvas.width / 2, canvas.height / 2 - 10);
  context.font = "16px Arial";
  context.fillText("Klicke auf Neustart", canvas.width / 2, canvas.height / 2 + 24);
}

function drawBoard() {
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      const cellColor = board[y][x];

      if (cellColor) {
        drawCell(x, y, cellColor);
      }
    }
  }
}

function drawPiece(piece) {
  for (let y = 0; y < piece.shape.length; y += 1) {
    for (let x = 0; x < piece.shape[y].length; x += 1) {
      if (piece.shape[y][x]) {
        drawCell(piece.x + x, piece.y + y, piece.color);
      }
    }
  }
}

function isValidMove(piece, moveX = 0, moveY = 0, nextShape = piece.shape) {
  for (let y = 0; y < nextShape.length; y += 1) {
    for (let x = 0; x < nextShape[y].length; x += 1) {
      if (!nextShape[y][x]) {
        continue;
      }

      const nextX = piece.x + x + moveX;
      const nextY = piece.y + y + moveY;

      if (nextX < 0 || nextX >= columns || nextY >= rows) {
        return false;
      }

      if (nextY >= 0 && board[nextY][nextX]) {
        return false;
      }
    }
  }

  return true;
}

function mergePiece() {
  for (let y = 0; y < activePiece.shape.length; y += 1) {
    for (let x = 0; x < activePiece.shape[y].length; x += 1) {
      if (activePiece.shape[y][x]) {
        board[activePiece.y + y][activePiece.x + x] = activePiece.color;
      }
    }
  }
}

function clearFullRows() {
  let clearedRows = 0;

  for (let y = rows - 1; y >= 0; y -= 1) {
    const rowIsFull = board[y].every((cell) => cell !== 0);

    if (!rowIsFull) {
      continue;
    }

    board.splice(y, 1);
    board.unshift(Array(columns).fill(0));
    clearedRows += 1;
    y += 1;
  }

  if (clearedRows > 0) {
    score += clearedRows * 100;
    updateScore();
  }
}

function updateScore() {
  scoreElement.textContent = String(score);
}

function updateStatus(text) {
  gameStatusElement.textContent = text;
}

function spawnNewPiece() {
  activePiece = createPiece();

  if (!isValidMove(activePiece)) {
    isGameOver = true;
    updateStatus("Game Over");
  }
}

function movePiece(moveX, moveY) {
  if (isGameOver) {
    return;
  }

  if (isValidMove(activePiece, moveX, moveY)) {
    activePiece.x += moveX;
    activePiece.y += moveY;
    return;
  }

  if (moveY > 0) {
    mergePiece();
    clearFullRows();
    spawnNewPiece();
  }
}

function rotateShape(shape) {
  const rotatedShape = [];

  for (let x = 0; x < shape[0].length; x += 1) {
    const newRow = [];

    for (let y = shape.length - 1; y >= 0; y -= 1) {
      newRow.push(shape[y][x]);
    }

    rotatedShape.push(newRow);
  }

  return rotatedShape;
}

function rotatePiece() {
  const rotatedShape = rotateShape(activePiece.shape);

  if (isValidMove(activePiece, 0, 0, rotatedShape)) {
    activePiece.shape = rotatedShape;
  }
}

function update(time = 0) {
  if (!isGameOver && time - lastDropTime > dropInterval) {
    movePiece(0, 1);
    lastDropTime = time;
  }

  drawGrid();
  drawBoard();

  if (!isGameOver) {
    drawPiece(activePiece);
  } else {
    drawGameOverOverlay();
  }

  requestAnimationFrame(update);
}

document.addEventListener("keydown", (event) => {
  if (isGameOver) {
    return;
  }

  if (event.key === "ArrowLeft") {
    event.preventDefault();
    movePiece(-1, 0);
  }

  if (event.key === "ArrowRight") {
    event.preventDefault();
    movePiece(1, 0);
  }

  if (event.key === "ArrowDown") {
    event.preventDefault();
    movePiece(0, 1);
  }

  if (event.key === "ArrowUp") {
    event.preventDefault();
    rotatePiece();
  }
});

function restartGame() {
  for (let y = 0; y < rows; y += 1) {
    board[y].fill(0);
  }

  score = 0;
  isGameOver = false;
  activePiece = createPiece();
  lastDropTime = 0;

  updateScore();
  updateStatus("Laeuft");
}

restartButton.addEventListener("click", restartGame);

updateScore();
updateStatus("Laeuft");
update();

globalThis.__tetrisTest = {
  board,
  clearFullRows,
  createBoard,
  createPiece,
  isValidMove,
  movePiece,
  restartGame,
  rotatePiece,
  rotateShape,
  getState() {
    return {
      activePiece,
      isGameOver,
      score,
    };
  },
  setActivePiece(piece) {
    activePiece = piece;
  },
  setBoard(nextBoard) {
    for (let y = 0; y < rows; y += 1) {
      board[y] = [...nextBoard[y]];
    }
  },
};
