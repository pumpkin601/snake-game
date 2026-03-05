(function runSnake() {
  const logic = window.SnakeLogic;
  if (!logic) {
    throw new Error("SnakeLogic is not available.");
  }

  const config = {
    width: 20,
    height: 20,
    cellSize: 20,
    tickMs: 120,
    initialLength: 3,
    initialDirection: "right",
  };

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const statusEl = document.getElementById("status");
  const pauseBtn = document.getElementById("pause-btn");
  const restartBtn = document.getElementById("restart-btn");
  const touchButtons = document.querySelectorAll(".touch-btn");

  canvas.width = config.width * config.cellSize;
  canvas.height = config.height * config.cellSize;

  let state = logic.createInitialState(config);

  function statusText(status) {
    if (status === "paused") return "Paused";
    if (status === "over") return "Game Over";
    return "Running";
  }

  function drawBackground() {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#e9e9ee";
    ctx.lineWidth = 1;
    for (let x = 0; x <= config.width; x += 1) {
      ctx.beginPath();
      ctx.moveTo(x * config.cellSize + 0.5, 0);
      ctx.lineTo(x * config.cellSize + 0.5, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= config.height; y += 1) {
      ctx.beginPath();
      ctx.moveTo(0, y * config.cellSize + 0.5);
      ctx.lineTo(canvas.width, y * config.cellSize + 0.5);
      ctx.stroke();
    }
  }

  function drawCell(point, color) {
    const padding = 2;
    const x = point.x * config.cellSize + padding;
    const y = point.y * config.cellSize + padding;
    const size = config.cellSize - padding * 2;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, size, size);
  }

  function render() {
    drawBackground();

    if (state.food) {
      drawCell(state.food, "#d04836");
    }

    for (const part of state.snake) {
      drawCell(part, "#2f7a46");
    }

    scoreEl.textContent = String(state.score);
    statusEl.textContent = statusText(state.status);
    pauseBtn.textContent = state.status === "paused" ? "Resume" : "Pause";
  }

  function onDirectionInput(direction) {
    state = logic.queueDirection(state, direction);
  }

  function onPauseToggle() {
    state = logic.togglePause(state);
    render();
  }

  function onRestart() {
    state = logic.restart(state);
    render();
  }

  const keyToDirection = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
    w: "up",
    a: "left",
    s: "down",
    d: "right",
  };

  window.addEventListener("keydown", (event) => {
    const key = event.key;
    const lowerKey = key.length === 1 ? key.toLowerCase() : key;

    if (keyToDirection[lowerKey]) {
      event.preventDefault();
      onDirectionInput(keyToDirection[lowerKey]);
      return;
    }

    if (key === " " || key === "Spacebar") {
      event.preventDefault();
      onPauseToggle();
      return;
    }

    if (lowerKey === "r") {
      event.preventDefault();
      onRestart();
    }
  });

  pauseBtn.addEventListener("click", onPauseToggle);
  restartBtn.addEventListener("click", onRestart);

  touchButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const direction = button.dataset.dir;
      if (direction) {
        onDirectionInput(direction);
      }
    });
  });

  setInterval(() => {
    state = logic.tick(state);
    render();
  }, config.tickMs);

  render();
})();
