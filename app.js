const canvas = document.getElementById("game");
const context = canvas.getContext("2d");

const columns = 10;
const rows = 20;
const blockSize = 30;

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

drawGrid();
