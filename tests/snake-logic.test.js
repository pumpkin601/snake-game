const test = require("node:test");
const assert = require("node:assert/strict");

const {
  createInitialState,
  queueDirection,
  tick,
  togglePause,
  restart,
} = require("../src/snake-logic.js");

function makeRng(sequence) {
  let index = 0;
  return () => {
    const value = sequence[index];
    index += 1;
    return value ?? 0;
  };
}

function point(x, y) {
  return { x, y };
}

test("normal movement advances one step without growth", () => {
  const state = createInitialState({ width: 10, height: 10, initialLength: 3 }, () => 0.2);
  const next = tick(state, () => 0.1);

  assert.deepEqual(next.snake[0], point(state.snake[0].x + 1, state.snake[0].y));
  assert.equal(next.snake.length, state.snake.length);
  assert.equal(next.score, 0);
  assert.equal(next.status, "running");
});

test("reverse direction input is blocked", () => {
  const state = createInitialState({ width: 10, height: 10, initialLength: 3 }, () => 0.1);
  const next = queueDirection(state, "left");

  assert.equal(next.queuedDirection, "right");
});

test("eating food grows snake and increases score", () => {
  const state = {
    ...createInitialState({ width: 8, height: 8, initialLength: 3 }, () => 0.2),
    snake: [point(2, 2), point(1, 2), point(0, 2)],
    direction: "right",
    queuedDirection: "right",
    food: point(3, 2),
    score: 0,
    status: "running",
  };

  const next = tick(state, () => 0);
  const overlaps = next.snake.some((part) => part.x === next.food.x && part.y === next.food.y);

  assert.deepEqual(next.snake[0], point(3, 2));
  assert.equal(next.snake.length, 4);
  assert.equal(next.score, 1);
  assert.equal(overlaps, false);
});

test("wall collision sets game over", () => {
  const state = {
    ...createInitialState({ width: 6, height: 6, initialLength: 3 }, () => 0.2),
    snake: [point(5, 2), point(4, 2), point(3, 2)],
    direction: "right",
    queuedDirection: "right",
    status: "running",
  };

  const next = tick(state, () => 0.1);
  assert.equal(next.status, "over");
});

test("self collision sets game over", () => {
  const state = {
    ...createInitialState({ width: 8, height: 8, initialLength: 3 }, () => 0.2),
    snake: [point(3, 2), point(3, 3), point(2, 3), point(2, 2), point(2, 1), point(3, 1)],
    direction: "down",
    queuedDirection: "down",
    food: point(7, 7),
    status: "running",
  };

  const next = tick(state, () => 0.1);
  assert.equal(next.status, "over");
});

test("food placement never overlaps snake", () => {
  const state = {
    ...createInitialState({ width: 3, height: 3, initialLength: 3 }, () => 0.2),
    snake: [
      point(1, 2),
      point(0, 2),
      point(0, 1),
      point(0, 0),
      point(1, 0),
      point(1, 1),
      point(2, 0),
    ],
    direction: "right",
    queuedDirection: "right",
    food: point(2, 2),
    status: "running",
  };

  const next = tick(state, makeRng([0.7]));
  const foodOnSnake = next.snake.some((part) => part.x === next.food.x && part.y === next.food.y);

  assert.equal(next.food.x, 2);
  assert.equal(next.food.y, 1);
  assert.equal(foodOnSnake, false);
});

test("paused state freezes movement", () => {
  const state = createInitialState({ width: 10, height: 10, initialLength: 3 }, () => 0.2);
  const paused = togglePause(state);
  const next = tick(paused, () => 0.3);

  assert.equal(paused.status, "paused");
  assert.deepEqual(next.snake, paused.snake);
  assert.equal(next.score, paused.score);
  assert.equal(next.status, "paused");
});

test("restart resets to initial settings", () => {
  const state = {
    ...createInitialState({ width: 12, height: 12, initialLength: 4 }, () => 0.2),
    snake: [point(8, 8), point(7, 8), point(6, 8), point(5, 8), point(4, 8)],
    direction: "down",
    queuedDirection: "down",
    food: point(8, 9),
    score: 3,
    status: "paused",
  };

  const next = restart(state, () => 0.1);

  assert.equal(next.width, 12);
  assert.equal(next.height, 12);
  assert.equal(next.snake.length, 4);
  assert.equal(next.score, 0);
  assert.equal(next.status, "running");
  assert.equal(next.direction, "right");
  assert.equal(next.queuedDirection, "right");
});
