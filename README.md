# Snake (Classic)

Minimal classic Snake game built with plain HTML/CSS/JavaScript.

## Run

From `/Users/liuyuchen/game project`:

```bash
python3 -m http.server 4173
```

Open `http://localhost:4173`.

## Test

```bash
node --test tests/snake-logic.test.js
```

## Controls

- Arrow keys or `WASD`: move
- `Space`: pause/resume
- `R`: restart
- On small screens (`<= 768px`): tap on-screen direction buttons

## Manual verification checklist

- Direction controls work and direct reverse turns are blocked.
- Pause works via `Space` and button, and snake stops moving while paused.
- Restart works via `R` and button from running/paused/game-over.
- Hitting wall immediately triggers game over.
- Eating food increases score and snake length.
- Food never spawns on snake body.
- Touch controls appear on small screens and can control movement.
