const board = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('status');
const resetBtn = document.getElementById('resetBtn');
const modeButtons = document.querySelectorAll('.mode-btn');
const player2Label = document.getElementById('player2Label');

const scoreXEl = document.getElementById('scoreX');
const scoreOEl = document.getElementById('scoreO');
const scoreDrawEl = document.getElementById('scoreDraw');

const WIN_COMBOS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

let gameState = Array(9).fill('');
let currentPlayer = 'X';
let gameActive = true;
let mode = 'pvp'; // 'pvp' or 'ai'

let scores = { X: 0, O: 0, draw: 0 };

function init() {
  cells.forEach(cell => {
    cell.addEventListener('click', handleCellClick);
  });

  resetBtn.addEventListener('click', resetGame);

  modeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      modeButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      mode = btn.dataset.mode;
      player2Label.textContent = mode === 'ai' ? 'AI (O)' : 'Player O';
      resetGame();
    });
  });

  updateStatus();
}

function handleCellClick(e) {
  const index = parseInt(e.target.dataset.index);

  if (gameState[index] !== '' || !gameActive) return;

  makeMove(index, currentPlayer);

  if (checkGameStatus()) return;

  if (mode === 'ai' && currentPlayer === 'O' && gameActive) {
    setTimeout(aiMove, 400);
  }
}

function makeMove(index, player) {
  gameState[index] = player;
  const cell = cells[index];
  cell.textContent = player;
  cell.classList.add('taken', player.toLowerCase());
}

function checkGameStatus() {
  const winCombo = WIN_COMBOS.find(combo =>
    combo.every(i => gameState[i] === currentPlayer)
  );

  if (winCombo) {
    gameActive = false;
    highlightWin(winCombo);
    statusText.textContent = `Player ${currentPlayer} wins!`;
    updateScore(currentPlayer);
    return true;
  }

  if (!gameState.includes('')) {
    gameActive = false;
    statusText.textContent = "It's a draw!";
    updateScore('draw');
    return true;
  }

  switchPlayer();
  return false;
}

function highlightWin(combo) {
  combo.forEach(i => cells[i].classList.add('win'));
}

function switchPlayer() {
  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  updateStatus();
}

function updateStatus() {
  if (!gameActive) return;
  if (mode === 'ai' && currentPlayer === 'O') {
    statusText.textContent = "AI is thinking...";
  } else {
    statusText.textContent = `Player ${currentPlayer}'s turn`;
  }
}

function updateScore(result) {
  if (result === 'X') scores.X++;
  else if (result === 'O') scores.O++;
  else scores.draw++;

  scoreXEl.textContent = scores.X;
  scoreOEl.textContent = scores.O;
  scoreDrawEl.textContent = scores.draw;
}

function resetGame() {
  gameState = Array(9).fill('');
  currentPlayer = 'X';
  gameActive = true;

  cells.forEach(cell => {
    cell.textContent = '';
    cell.classList.remove('x', 'o', 'taken', 'win');
  });

  updateStatus();
}

// --- AI Logic (Minimax - unbeatable) ---
function aiMove() {
  const bestMove = getBestMove();
  if (bestMove === -1) return;

  makeMove(bestMove, 'O');
  checkGameStatus();
}

function getBestMove() {
  let bestScore = -Infinity;
  let move = -1;

  for (let i = 0; i < 9; i++) {
    if (gameState[i] === '') {
      gameState[i] = 'O';
      const score = minimax(gameState, 0, false);
      gameState[i] = '';

      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  return move;
}

function minimax(state, depth, isMaximizing) {
  const winner = getWinner(state);
  if (winner === 'O') return 10 - depth;
  if (winner === 'X') return depth - 10;
  if (!state.includes('')) return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (state[i] === '') {
        state[i] = 'O';
        best = Math.max(best, minimax(state, depth + 1, false));
        state[i] = '';
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (state[i] === '') {
        state[i] = 'X';
        best = Math.min(best, minimax(state, depth + 1, true));
        state[i] = '';
      }
    }
    return best;
  }
}

function getWinner(state) {
  for (const combo of WIN_COMBOS) {
    const [a, b, c] = combo;
    if (state[a] && state[a] === state[b] && state[a] === state[c]) {
      return state[a];
    }
  }
  return null;
}

init();