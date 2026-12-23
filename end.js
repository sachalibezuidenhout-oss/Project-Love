const sky = document.getElementById('sky');
const scoreEl = document.getElementById('score');
const goalEl = document.getElementById('goal');
const winCard = document.getElementById('win-card');
const replayBtn = document.getElementById('replay-btn');

const goal = 10; // Change how many stars are needed to win
let score = 0;
let spawnTimer = null;
let gameOver = false;

goalEl.textContent = goal;

function spawnStar() {
  if (gameOver) return;

  const star = document.createElement('div');
  star.className = 'star';
  star.textContent = '★';

  // Random horizontal position and fall speed
  const leftPos = Math.random() * 90 + 5; // 5% to 95%
  const duration = Math.random() * 2.5 + 3.2; // 3.2s to 5.7s
  star.style.left = `${leftPos}%`;
  star.style.animationDuration = `${duration}s`;

  star.addEventListener('click', () => {
    if (gameOver || star.classList.contains('caught')) return;
    star.classList.add('caught');
    score += 1;
    scoreEl.textContent = score;

    setTimeout(() => star.remove(), 150);

    if (score >= goal) {
      finishGame();
    }
  });

  // Remove star if it reaches the bottom uncaught
  star.addEventListener('animationend', () => {
    star.remove();
  });

  sky.appendChild(star);
}

function finishGame() {
  gameOver = true;
  clearInterval(spawnTimer);
  winCard.classList.add('show');
}

function startGame() {
  score = 0;
  gameOver = false;
  scoreEl.textContent = '0';
  sky.innerHTML = '';
  winCard.classList.remove('show');

  clearInterval(spawnTimer);
  spawnStar();
  spawnTimer = setInterval(spawnStar, 750);
}

replayBtn.addEventListener('click', startGame);
startGame();