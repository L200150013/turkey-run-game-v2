# Gobble & Gone — The Great Thanksgiving Escape

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/competitions/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/L200150013/turkey-run-game-v2/rank.svg)](https://make.fun/competitions/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/L200150013/turkey-run-game-v2/reward.svg)](https://make.fun/competitions/turkey-run-game-01)

A complete, original turkey escape game for the
[Make the best turkey escape game](https://make.fun/competitions/turkey-run-game-01)
competition on make.fun. A turkey runs 2400 m from the farmyard, through the
barn, across the kitchen to the forest gate — outrunning a farmer who chases,
searches and corners it, dodging ovens, carving knives, snare traps and
rolling pumpkins, hiding in haystacks and sprinting on corn.

## The game

Three stages with rising difficulty:

- **Stage 1 — Farmyard (0–800 m):** jump fences and hay bales, dodge
  rolling pumpkins, grab corn. The farmer chases.
- **Stage 2 — Barn (800–1600 m):** slide under low beams, dodge snare
  traps, hide in haystacks. The farmer searches for a hidden turkey — and
  in this stage he learns to kick haystacks apart. A farmhand blocks the
  path at the choke point: slip past while he looks at his phone, or jump
  clean over his head.
- **Stage 3 — Kitchen (1600–2400 m):** ovens burst fire on a telegraph,
  carving knives arc in from the right, hot pans wait on the floor — and
  the farmer starts throwing pans of his own when he gets close.

The farmer has three behaviours: **chase** (he runs behind, faster when
close), **search** (he wanders and scans when the turkey hides), and
**corner** (the farmhand blocks the path at choke points). Golden corn is
worth 50 points and makes the farmer stumble back. Three hearts; a hit
costs one, and losing all three means caught. Reach the forest gate at
2400 m to escape.

## Controls

SPACE / click to jump, S / ↓ to slide and hide, SHIFT to sprint, R to
restart, P to pause, M to mute. All art is drawn procedurally on canvas
and all sound is synthesized with WebAudio — no borrowed assets.

## Play it

Serve it locally with `node serve.ts`, then open http://localhost:8080.

Hand it in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
(Node 22, standard library only, no network): it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`.
