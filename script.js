const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const restartBtn = document.getElementById('restart-btn');

const gridSize = 20;
const tileCount = canvas.width / gridSize;
const speed = 100;

let snake;
let direction;
let nextDirection;
let food;
let score;
let loop;
let gameOver;

function randomTile() {
  return Math.floor(Math.random() * tileCount);
}

function placeFood() {
  let x;
  let y;
  do {
    x = randomTile();
    y = randomTile();
  } while (snake.some((segment) => segment.x === x && segment.y === y));
  food = { x, y };
}

function resetGame() {
  snake = [
    { x: 8, y: 10 },
    { x: 7, y: 10 },
    { x: 6, y: 10 }
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { ...direction };
  score = 0;
  gameOver = false;
  scoreEl.textContent = score;
  placeFood();

  if (loop) {
    clearInterval(loop);
  }

  draw();
  loop = setInterval(update, speed);
}

function drawBoard() {
  ctx.fillStyle = '#90a955';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#7a924a';
  ctx.lineWidth = 1;
  for (let i = 0; i <= tileCount; i++) {
    const line = i * gridSize;
    ctx.beginPath();
    ctx.moveTo(line, 0);
    ctx.lineTo(line, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, line);
    ctx.lineTo(canvas.width, line);
    ctx.stroke();
  }
}

function drawSnake() {
  snake.forEach((segment, index) => {
    ctx.fillStyle = index === 0 ? '#2a4021' : '#3f5d32';
    ctx.fillRect(
      segment.x * gridSize + 1,
      segment.y * gridSize + 1,
      gridSize - 2,
      gridSize - 2
    );
  });
}

function drawFood() {
  ctx.fillStyle = '#c5d86d';
  ctx.fillRect(food.x * gridSize + 3, food.y * gridSize + 3, gridSize - 6, gridSize - 6);
}

function drawGameOver() {
  ctx.fillStyle = 'rgba(21, 31, 18, 0.76)';
  ctx.fillRect(0, canvas.height / 2 - 38, canvas.width, 76);
  ctx.fillStyle = '#e6f09a';
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px Courier New';
  ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 6);
  ctx.font = '14px Courier New';
  ctx.fillText('Pulsa Reiniciar', canvas.width / 2, canvas.height / 2 + 18);
}

function draw() {
  drawBoard();
  drawFood();
  drawSnake();
  if (gameOver) drawGameOver();
}

function update() {
  direction = nextDirection;
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  const hitWall =
    head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount;
  const hitSelf = snake.some((segment) => segment.x === head.x && segment.y === head.y);

  if (hitWall || hitSelf) {
    gameOver = true;
    clearInterval(loop);
    draw();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    placeFood();
  } else {
    snake.pop();
  }

  draw();
}

function setDirection(key) {
  const opposite = {
    ArrowUp: 'ArrowDown',
    ArrowDown: 'ArrowUp',
    ArrowLeft: 'ArrowRight',
    ArrowRight: 'ArrowLeft'
  };

  const keyMap = {
    ArrowUp: { x: 0, y: -1 },
    KeyW: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    KeyS: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    KeyA: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    KeyD: { x: 1, y: 0 }
  };

  if (!keyMap[key]) return;

  const normalizedKey = key.startsWith('Key')
    ? {
        KeyW: 'ArrowUp',
        KeyS: 'ArrowDown',
        KeyA: 'ArrowLeft',
        KeyD: 'ArrowRight'
      }[key]
    : key;

  const current = direction.x === 1 ? 'ArrowRight'
    : direction.x === -1 ? 'ArrowLeft'
      : direction.y === 1 ? 'ArrowDown'
        : 'ArrowUp';

  if (opposite[current] === normalizedKey) return;

  nextDirection = keyMap[key];
}

document.addEventListener('keydown', (event) => {
  setDirection(event.code);
});

restartBtn.addEventListener('click', resetGame);

resetGame();
