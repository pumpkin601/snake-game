(function initSnakeLogic(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.SnakeLogic = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function factory() {
  const DIRECTIONS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  const OPPOSITE = {
    up: "down",
    down: "up",
    left: "right",
    right: "left",
  };

  function normalizeRandom(value) {
    if (!Number.isFinite(value)) return 0;
    if (value <= 0) return 0;
    if (value >= 1) return 0.9999999999999999;
    return value;
  }

  function pointEquals(a, b) {
    return !!a && !!b && a.x === b.x && a.y === b.y;
  }

  function clonePoint(point) {
    return { x: point.x, y: point.y };
  }

  function cloneSnake(snake) {
    return snake.map(clonePoint);
  }

  function cloneState(state) {
    return {
      ...state,
      snake: cloneSnake(state.snake),
      food: state.food ? clonePoint(state.food) : null,
    };
  }

  function inBounds(point, width, height) {
    return point.x >= 0 && point.x < width && point.y >= 0 && point.y < height;
  }

  function buildFreeCells(width, height, snake) {
    const occupied = new Set(snake.map((part) => `${part.x},${part.y}`));
    const cells = [];
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const key = `${x},${y}`;
        if (!occupied.has(key)) {
          cells.push({ x, y });
        }
      }
    }
    return cells;
  }

  function spawnFood(width, height, snake, rng) {
    const freeCells = buildFreeCells(width, height, snake);
    if (freeCells.length === 0) return null;

    const random = normalizeRandom(rng());
    const index = Math.floor(random * freeCells.length);
    return freeCells[index];
  }

  function createInitialSnake(width, height, initialLength) {
    const headX = Math.floor(width / 2);
    const headY = Math.floor(height / 2);
    const snake = [];
    for (let i = 0; i < initialLength; i += 1) {
      snake.push({ x: headX - i, y: headY });
    }
    return snake;
  }

  function createInitialState(config = {}, rng = Math.random) {
    const width = config.width ?? 20;
    const height = config.height ?? 20;
    const initialLength = config.initialLength ?? 3;
    const initialDirection = config.initialDirection ?? "right";

    const snake = createInitialSnake(width, height, initialLength);
    const food = spawnFood(width, height, snake, rng);

    return {
      width,
      height,
      initialLength,
      initialDirection,
      snake,
      direction: initialDirection,
      queuedDirection: initialDirection,
      food,
      score: 0,
      status: "running",
    };
  }

  function queueDirection(state, nextDirection) {
    if (!DIRECTIONS[nextDirection]) return cloneState(state);
    if (state.status === "over") return cloneState(state);

    const alreadyQueued = state.direction !== state.queuedDirection;
    if (alreadyQueued) return cloneState(state);

    if (OPPOSITE[state.direction] === nextDirection) {
      return cloneState(state);
    }

    return {
      ...cloneState(state),
      queuedDirection: nextDirection,
    };
  }

  function markGameOver(state, direction) {
    return {
      ...cloneState(state),
      direction,
      queuedDirection: direction,
      status: "over",
    };
  }

  function willHitSelf(nextHead, snake, willGrow) {
    const body = willGrow ? snake : snake.slice(0, -1);
    return body.some((part) => pointEquals(part, nextHead));
  }

  function tick(state, rng = Math.random) {
    if (state.status !== "running") return cloneState(state);

    const direction = state.queuedDirection;
    const vector = DIRECTIONS[direction];
    const nextHead = {
      x: state.snake[0].x + vector.x,
      y: state.snake[0].y + vector.y,
    };

    if (!inBounds(nextHead, state.width, state.height)) {
      return markGameOver(state, direction);
    }

    const willGrow = pointEquals(nextHead, state.food);
    if (willHitSelf(nextHead, state.snake, willGrow)) {
      return markGameOver(state, direction);
    }

    const nextSnake = willGrow
      ? [nextHead, ...cloneSnake(state.snake)]
      : [nextHead, ...cloneSnake(state.snake.slice(0, -1))];

    return {
      ...cloneState(state),
      snake: nextSnake,
      direction,
      queuedDirection: direction,
      food: willGrow
        ? spawnFood(state.width, state.height, nextSnake, rng)
        : state.food
        ? clonePoint(state.food)
        : null,
      score: willGrow ? state.score + 1 : state.score,
      status: "running",
    };
  }

  function togglePause(state) {
    if (state.status === "over") return cloneState(state);
    const status = state.status === "paused" ? "running" : "paused";
    return {
      ...cloneState(state),
      status,
    };
  }

  function restart(state, rng = Math.random) {
    return createInitialState(
      {
        width: state.width,
        height: state.height,
        initialLength: state.initialLength,
        initialDirection: state.initialDirection,
      },
      rng
    );
  }

  return {
    createInitialState,
    queueDirection,
    tick,
    togglePause,
    restart,
  };
});
