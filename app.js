const GRID_ROWS = 20;
const GRID_COLS = 20;
const POINTS_PER_PELLET = 10;
const POINTS_PER_GHOST = 200;
const GHOST_MOVE_INTERVAL = 260;
const PACMAN_MOVE_LOCK_MS = 80;
const READY_DELAY_MS = 2000;
const POWER_MODE_DURATION_SEC = 10;
const HIGH_SCORE_STORAGE_KEY = "pacman-blueprint-high-score";

const POWER_PELLET_POSITIONS = [
  [1, 1],
  [1, 18],
  [18, 1],
  [18, 18],
];

// 1 = wall, 0 = empty path (pellets tracked separately in PELLETS array)
const MAZE = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1],
  [1, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1],
  [1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1],
  [1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1],
  [1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1],
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

const PACMAN_START = { row: 1, col: 1, direction: "right" };

const GHOST_DEFINITIONS = [
  { id: "blinky", label: "Blinky", shape: "triangle", row: 10, col: 8, direction: "left" },
  { id: "pinky", label: "Pinky", shape: "square", row: 10, col: 9, direction: "right" },
  { id: "inky", label: "Inky", shape: "pentagon", row: 11, col: 9, direction: "up" },
  { id: "clyde", label: "Clyde", shape: "diamond", row: 9, col: 9, direction: "down" },
];

const DIRECTIONS = {
  up: [-1, 0],
  down: [1, 0],
  left: [0, -1],
  right: [0, 1],
};

const OPPOSITE_DIRECTION = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

const KEY_TO_DIRECTION = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

const PACMAN_ROTATION = {
  right: "0deg",
  down: "90deg",
  left: "180deg",
  up: "-90deg",
};

const mazeElement = document.getElementById("maze");
const ghostsLayerElement = document.getElementById("ghosts-layer");
const pacmanElement = document.getElementById("pacman");
const pacmanSpriteElement = document.getElementById("pacman-sprite");
const scoreElement = document.getElementById("score-value");
const highScoreElement = document.getElementById("high-score-value");
const powerTimerElement = document.getElementById("power-timer");
const powerTimerValueElement = document.getElementById("power-timer-value");
const readyScreenElement = document.getElementById("ready-screen");
const gameOverElement = document.getElementById("game-over");
const restartButton = document.getElementById("restart-btn");
const layoutElement = document.querySelector(".layout");
const controlButtons = document.querySelectorAll("[data-direction]");

let pacman = { ...PACMAN_START };
let ghosts = [];
let isMoving = false;
let score = 0;
let highScore = 0;
let gameOver = false;
let isReady = false;
let ghostIntervalId = null;
let readyTimeoutId = null;
let powerModeIntervalId = null;
let isPowerMode = false;
let powerTimeRemaining = 0;

// 1 = pellet present, 0 = pellet eaten (only on path cells)
let PELLETS = [];
// 1 = power pellet present, 0 = eaten
let POWER_PELLETS = [];

function isPowerPelletCell(row, col) {
  return POWER_PELLET_POSITIONS.some(([powerRow, powerCol]) => {
    return powerRow === row && powerCol === col;
  });
}

function createPelletGrid() {
  PELLETS = MAZE.map((row, rowIndex) =>
    row.map((cell, colIndex) => {
      if (cell !== 0 || isPowerPelletCell(rowIndex, colIndex)) {
        return 0;
      }

      return 1;
    })
  );
}

function createPowerPelletGrid() {
  POWER_PELLETS = MAZE.map((row, rowIndex) =>
    row.map((cell, colIndex) => {
      if (cell === 0 && isPowerPelletCell(rowIndex, colIndex)) {
        return 1;
      }

      return 0;
    })
  );
}

function isWall(row, col) {
  if (row < 0 || row >= GRID_ROWS || col < 0 || col >= GRID_COLS) {
    return true;
  }

  return MAZE[row][col] === 1;
}

function isValidMove(row, col) {
  return !isWall(row, col);
}

function hasPellet(row, col) {
  return PELLETS[row][col] === 1;
}

function hasPowerPellet(row, col) {
  return POWER_PELLETS[row][col] === 1;
}

function getCellElement(row, col) {
  return mazeElement.querySelector(`[data-row="${row}"][data-col="${col}"]`);
}

function getCellClassList(row, col) {
  const classes = ["cell"];
  const isPath = MAZE[row][col] === 0;

  if (isPath) {
    classes.push("cell--path");

    if (isWall(row - 1, col)) classes.push("border-top");
    if (isWall(row, col + 1)) classes.push("border-right");
    if (isWall(row + 1, col)) classes.push("border-bottom");
    if (isWall(row, col - 1)) classes.push("border-left");
  } else {
    classes.push("cell--wall");
  }

  return classes.join(" ");
}

function getCellSize() {
  const mazeRect = mazeElement.getBoundingClientRect();
  return mazeRect.width / GRID_COLS;
}

function updateScoreDisplay() {
  scoreElement.textContent = String(score);
}

function loadHighScore() {
  const storedValue = localStorage.getItem(HIGH_SCORE_STORAGE_KEY);
  const parsedValue = Number.parseInt(storedValue ?? "", 10);
  return Number.isFinite(parsedValue) ? parsedValue : 0;
}

function saveHighScore(value) {
  localStorage.setItem(HIGH_SCORE_STORAGE_KEY, String(value));
}

function updateHighScoreDisplay() {
  highScoreElement.textContent = String(highScore);
}

function updateHighScoreIfNeeded() {
  if (score > highScore) {
    highScore = score;
    saveHighScore(highScore);
    updateHighScoreDisplay();
  }
}

function isGameplayBlocked() {
  return gameOver || isReady;
}

function showReadyScreen() {
  isReady = true;
  stopGameLoop();
  readyScreenElement.classList.add("is-visible");
  readyScreenElement.setAttribute("aria-hidden", "false");
  layoutElement.classList.add("is-ready");

  if (readyTimeoutId !== null) {
    window.clearTimeout(readyTimeoutId);
  }

  readyTimeoutId = window.setTimeout(() => {
    isReady = false;
    readyScreenElement.classList.remove("is-visible");
    readyScreenElement.setAttribute("aria-hidden", "true");
    layoutElement.classList.remove("is-ready");
    readyTimeoutId = null;

    if (!gameOver) {
      startGameLoop();
    }
  }, READY_DELAY_MS);
}

function createPelletElement(row, col) {
  const pellet = document.createElement("span");
  const colorIndex = ((row + col) % 4) + 1;
  pellet.className = `pellet pellet--c${colorIndex}`;
  pellet.setAttribute("aria-hidden", "true");
  return pellet;
}

function createPowerPelletElement() {
  const powerPellet = document.createElement("span");
  powerPellet.className = "power-pellet";
  powerPellet.setAttribute("aria-hidden", "true");
  return powerPellet;
}

function renderMaze() {
  mazeElement.innerHTML = "";

  for (let row = 0; row < GRID_ROWS; row += 1) {
    for (let col = 0; col < GRID_COLS; col += 1) {
      const cell = document.createElement("div");
      cell.className = getCellClassList(row, col);
      cell.dataset.row = String(row);
      cell.dataset.col = String(col);

      if (!isWall(row, col) && hasPowerPellet(row, col)) {
        cell.appendChild(createPowerPelletElement());
      } else if (!isWall(row, col) && hasPellet(row, col)) {
        cell.appendChild(createPelletElement(row, col));
      }

      mazeElement.appendChild(cell);
    }
  }
}

function eatPellet(row, col) {
  if (isGameplayBlocked() || isWall(row, col) || !hasPellet(row, col)) {
    return;
  }

  PELLETS[row][col] = 0;

  const cell = getCellElement(row, col);
  const pellet = cell?.querySelector(".pellet");
  pellet?.remove();

  score += POINTS_PER_PELLET;
  updateScoreDisplay();
  updateHighScoreIfNeeded();
}

function eatPowerPellet(row, col) {
  if (isGameplayBlocked() || isWall(row, col) || !hasPowerPellet(row, col)) {
    return;
  }

  POWER_PELLETS[row][col] = 0;

  const cell = getCellElement(row, col);
  const powerPellet = cell?.querySelector(".power-pellet");
  powerPellet?.remove();

  activatePowerMode();
}

function consumeAtCell(row, col) {
  if (hasPowerPellet(row, col)) {
    eatPowerPellet(row, col);
    return;
  }

  eatPellet(row, col);
}

function showPowerTimerUI(isVisible) {
  powerTimerElement.classList.toggle("is-visible", isVisible);
  powerTimerElement.setAttribute("aria-hidden", isVisible ? "false" : "true");
}

function updatePowerTimerDisplay() {
  powerTimerValueElement.textContent = `${powerTimeRemaining}s`;
}

function setGhostsScared(isScared) {
  ghosts.forEach((ghost) => {
    ghost.element.classList.toggle("ghost--scared", isScared);
  });
}

function activatePowerMode() {
  if (powerModeIntervalId !== null) {
    window.clearInterval(powerModeIntervalId);
  }

  isPowerMode = true;
  powerTimeRemaining = POWER_MODE_DURATION_SEC;
  setGhostsScared(true);
  showPowerTimerUI(true);
  updatePowerTimerDisplay();

  powerModeIntervalId = window.setInterval(() => {
    powerTimeRemaining -= 1;
    updatePowerTimerDisplay();

    if (powerTimeRemaining <= 0) {
      deactivatePowerMode();
    }
  }, 1000);
}

function deactivatePowerMode() {
  if (powerModeIntervalId !== null) {
    window.clearInterval(powerModeIntervalId);
    powerModeIntervalId = null;
  }

  isPowerMode = false;
  powerTimeRemaining = 0;
  setGhostsScared(false);
  showPowerTimerUI(false);
  updatePowerTimerDisplay();
}

function resetGhostToPen(ghost) {
  const definition = GHOST_DEFINITIONS.find((entry) => entry.id === ghost.id);

  if (!definition) {
    return;
  }

  ghost.row = definition.row;
  ghost.col = definition.col;
  ghost.direction = definition.direction;

  const startingOptions = getAvailableDirections(ghost.row, ghost.col);
  if (startingOptions.length > 0) {
    ghost.direction = pickRandomDirection(startingOptions);
  }

  updateGhostPosition(ghost);
}

function eatGhost(ghost) {
  resetGhostToPen(ghost);
  score += POINTS_PER_GHOST;
  updateScoreDisplay();
  updateHighScoreIfNeeded();
}

function updateEntityPosition(element, row, col, sizeRatio = 0.72) {
  const cellSize = getCellSize();

  if (!cellSize) {
    return;
  }

  const size = cellSize * sizeRatio;
  const inset = (cellSize - size) / 2;
  const x = col * cellSize + inset;
  const y = row * cellSize + inset;

  element.style.width = `${size}px`;
  element.style.height = `${size}px`;
  element.style.transform = `translate(${x}px, ${y}px)`;
}

function updatePacmanPosition() {
  updateEntityPosition(pacmanElement, pacman.row, pacman.col, 0.74);
}

function updateGhostPosition(ghost) {
  updateEntityPosition(ghost.element, ghost.row, ghost.col, 0.68);
}

function updateActorPositions() {
  updatePacmanPosition();
  ghosts.forEach(updateGhostPosition);
}

function setPacmanDirection(direction) {
  if (!PACMAN_ROTATION[direction]) {
    return;
  }

  pacman.direction = direction;
  pacmanSpriteElement.style.transform = `rotate(${PACMAN_ROTATION[direction]})`;
}

function setPacmanChomping(isChomping) {
  pacmanSpriteElement.classList.toggle("pacman__sprite--chomping", isChomping);
}

function createGhostElement(definition) {
  const ghost = document.createElement("div");
  ghost.id = `ghost-${definition.id}`;
  ghost.className = `ghost ghost--${definition.shape}`;
  ghost.setAttribute("aria-label", definition.label);
  ghost.innerHTML = `
    <div class="ghost__shape">
      <span class="ghost__face">
        <span class="ghost__eye"></span>
        <span class="ghost__eye"></span>
      </span>
    </div>
  `;
  ghostsLayerElement.appendChild(ghost);
  return ghost;
}

function buildGhostState(definition, element) {
  return {
    id: definition.id,
    row: definition.row,
    col: definition.col,
    direction: definition.direction,
    element,
  };
}

function resetGhosts() {
  ghosts = GHOST_DEFINITIONS.map((definition) => {
    const element = document.getElementById(`ghost-${definition.id}`) || createGhostElement(definition);
    element.classList.remove("ghost--scared");
    return buildGhostState(definition, element);
  });

  ghosts.forEach((ghost) => {
    const startingOptions = getAvailableDirections(ghost.row, ghost.col);
    if (startingOptions.length > 0) {
      ghost.direction = pickRandomDirection(startingOptions);
    }
  });
}

function getAvailableDirections(row, col, excludeDirection = null) {
  return Object.entries(DIRECTIONS).filter(([direction, [deltaRow, deltaCol]]) => {
    if (excludeDirection && direction === excludeDirection) {
      return false;
    }

    return isValidMove(row + deltaRow, col + deltaCol);
  });
}

function pickRandomDirection(options) {
  const choice = options[Math.floor(Math.random() * options.length)];
  return choice[0];
}

function isIntersection(row, col, currentDirection) {
  const reverseDirection = OPPOSITE_DIRECTION[currentDirection];
  return getAvailableDirections(row, col, reverseDirection).length > 1;
}

function chooseGhostDirection(ghost) {
  const reverseDirection = OPPOSITE_DIRECTION[ghost.direction];
  const [deltaRow, deltaCol] = DIRECTIONS[ghost.direction];
  const nextRow = ghost.row + deltaRow;
  const nextCol = ghost.col + deltaCol;
  const canContinue = isValidMove(nextRow, nextCol);
  const atIntersection = isIntersection(ghost.row, ghost.col, ghost.direction);

  if (canContinue && !atIntersection) {
    return ghost.direction;
  }

  let options = getAvailableDirections(ghost.row, ghost.col, reverseDirection);

  if (options.length === 0) {
    options = getAvailableDirections(ghost.row, ghost.col);
  }

  if (options.length === 0) {
    return ghost.direction;
  }

  return pickRandomDirection(options);
}

function moveGhosts() {
  if (isGameplayBlocked()) {
    return;
  }

  ghosts.forEach((ghost) => {
    ghost.direction = chooseGhostDirection(ghost);

    const [deltaRow, deltaCol] = DIRECTIONS[ghost.direction];
    const nextRow = ghost.row + deltaRow;
    const nextCol = ghost.col + deltaCol;

    if (!isValidMove(nextRow, nextCol)) {
      return;
    }

    ghost.row = nextRow;
    ghost.col = nextCol;
    updateGhostPosition(ghost);
  });

  checkGhostCollision();
}

function checkGhostCollision() {
  const collidingGhost = ghosts.find(
    (ghost) => ghost.row === pacman.row && ghost.col === pacman.col
  );

  if (!collidingGhost) {
    return;
  }

  if (isPowerMode) {
    eatGhost(collidingGhost);
    return;
  }

  triggerGameOver();
}

function triggerGameOver() {
  if (gameOver) {
    return;
  }

  gameOver = true;
  setPacmanChomping(false);
  deactivatePowerMode();
  stopGameLoop();
  updateHighScoreIfNeeded();
  gameOverElement.classList.add("is-visible");
  gameOverElement.setAttribute("aria-hidden", "false");
  layoutElement.classList.add("is-game-over");
}

function startGameLoop() {
  stopGameLoop();
  ghostIntervalId = window.setInterval(moveGhosts, GHOST_MOVE_INTERVAL);
}

function stopGameLoop() {
  if (ghostIntervalId !== null) {
    window.clearInterval(ghostIntervalId);
    ghostIntervalId = null;
  }
}

function tryMove(deltaRow, deltaCol) {
  if (isMoving || isGameplayBlocked()) {
    return;
  }

  const nextRow = pacman.row + deltaRow;
  const nextCol = pacman.col + deltaCol;

  if (!isValidMove(nextRow, nextCol)) {
    return;
  }

  isMoving = true;
  setPacmanChomping(true);
  pacman.row = nextRow;
  pacman.col = nextCol;
  updatePacmanPosition();
  consumeAtCell(nextRow, nextCol);
  checkGhostCollision();

  window.setTimeout(() => {
    isMoving = false;
    if (!gameOver) {
      setPacmanChomping(false);
    }
  }, PACMAN_MOVE_LOCK_MS);
}

function move(direction) {
  if (isGameplayBlocked()) {
    return;
  }

  const action = DIRECTIONS[direction];
  if (!action) {
    return;
  }

  setPacmanDirection(direction);
  tryMove(action[0], action[1]);
}

function handleKeyDown(event) {
  if (isGameplayBlocked()) {
    return;
  }

  const direction = KEY_TO_DIRECTION[event.key];
  if (!direction) {
    return;
  }

  event.preventDefault();
  move(direction);
}

function setupControls() {
  controlButtons.forEach((button) => {
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      move(button.dataset.direction);
    });
  });
}

function setupRestart() {
  restartButton.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    restartGame();
  });
}

function restartGame() {
  stopGameLoop();
  deactivatePowerMode();

  gameOver = false;
  isMoving = false;
  score = 0;
  pacman = { ...PACMAN_START };

  gameOverElement.classList.remove("is-visible");
  gameOverElement.setAttribute("aria-hidden", "true");
  layoutElement.classList.remove("is-game-over");

  createPelletGrid();
  createPowerPelletGrid();
  renderMaze();
  resetGhosts();
  updateScoreDisplay();
  setPacmanDirection(pacman.direction);
  setPacmanChomping(false);
  eatPellet(PACMAN_START.row, PACMAN_START.col);

  requestAnimationFrame(() => {
    updateActorPositions();
  });

  showReadyScreen();
}

function initGame() {
  highScore = loadHighScore();
  createPelletGrid();
  createPowerPelletGrid();
  renderMaze();
  resetGhosts();
  updateScoreDisplay();
  updateHighScoreDisplay();
  setPacmanDirection(pacman.direction);
  setPacmanChomping(false);
  eatPellet(PACMAN_START.row, PACMAN_START.col);

  requestAnimationFrame(() => {
    updateActorPositions();
  });

  window.addEventListener("resize", updateActorPositions);
  document.addEventListener("keydown", handleKeyDown);
  setupControls();
  setupRestart();
  showReadyScreen();
}

initGame();
