# Rubik's Cube solver — make.fun entry

Entry for `rubiks-cube-solver-01-run-20261129` ("Build the best Rubik's Cube solver,
29 November 2026"). `main.ts` at the repository root, Node 22, no dependencies, no
network, no clock reads: it answers all 10 instances of a set in one run, writing
`/output/<id>/solution.txt` for each.

## How it works

The solver is Herbert Kociemba's two-phase algorithm as cubejs 1.3.2 implements it
(`twophase.mjs` + `cube.mjs`, MIT — see `NOTICE`), driven harder than the house
baseline (which takes the first solution of at most 22 moves):

1. **All 24 orientations.** The cube is solved in each of its 24 orientations
   (`rot.mjs`: whole-cube rotations as facelet permutations, derived from the
   facelet geometry in `cube.mjs`'s header). The phase-1/phase-2 split depends on
   the orientation, so the best solution found in a fixed node budget varies a lot
   between orientations — on the practice set the best orientation beats the
   identity orientation by up to 2 moves. Solutions are mapped back to the
   original orientation and verified to solve the cube before they are written.
2. **Two passes, fixed node budgets.** Pass 1: 24 orientations × 1,000,000 search
   nodes, max 22 moves. Pass 2: the same 24 orientations × 1,000,000 nodes,
   searching only for a solution strictly shorter than pass 1's best. If nothing
   is found at all, a bounded first-solution fallback (50,000,000 nodes) runs.
3. **Deterministic.** The search counts nodes, never the wall clock, so two runs
   on the same set produce byte-identical answers.

## Practice-set result

| | house baseline (first ≤22) | this entry |
|---|---|---|
| score | 564,967 | **~670,000** (see below) |
| solution lengths | 21, 22, 22, 22, 22, 22, 22, 22, 22, 21 | 16, 19, 20, 20, 19, 20, 20, 19, 20, 20 |

Scored with the kit's own scorer (`program/scorer/score.ts`) on the practice set
in `practice/`. Run locally with:

```sh
mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `main.ts` — entry point, the two-pass driver.
- `twophase.mjs`, `cube.mjs` — Kociemba two-phase solver and cubie model, ported
  from cubejs 1.3.2 (MIT, `LICENSE`/`NOTICE`).
- `rot.mjs` — the 24 whole-cube rotations (original code for this entry).
