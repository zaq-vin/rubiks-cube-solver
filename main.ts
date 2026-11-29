// rubiks-cube-solver entry for make.fun rubiks-cube-solver-01-run-20261129.
// Approach: Kociemba two-phase search (twophase.mjs, derived from cubejs 1.3.2, MIT,
// see NOTICE) run in every one of the cube's 24 orientations (rot.mjs), because the
// phase-1/phase-2 split — and therefore the length of the best solution found in a
// fixed node budget — depends on the orientation. Two deterministic passes per cube:
//   pass 1: 24 orientations x 1,000,000 nodes, first solution of at most 22 moves;
//   pass 2: the same 24 orientations x 1,000,000 nodes, searching only for a solution
//           strictly shorter than the best of pass 1 (maxLength = best - 1).
// If neither pass finds anything, a bounded first-solution fallback (50,000,000 nodes)
// runs in the identity orientation, so a cube is only left unanswered when no
// two-phase solution exists inside that budget at all.
// Every solution is mapped back to the cube's original orientation and verified to
// solve it before it is written. The search counts nodes, never the wall clock, so
// two executions on the same set answer byte for byte the same.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { ROTS, rotateFacelets, mapMovesBack } from './rot.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const PASS1_NODES = 1000000;
const PASS2_NODES = 1000000;
const FALLBACK_NODES = 50000000;
const MAX_LENGTH = 22;

function solveInOrientation(cube, nodes, maxLength, first) {
  const { moves } = solve(cube, { maxLength, nodes, first });
  return moves;
}

function solveCube(facelets) {
  const original = Cube.fromFacelets(facelets);
  if (original === null) return null;
  let best = null;

  const consider = (moves, rot) => {
    if (moves === null || moves === undefined) return;
    if (best !== null && moves.length >= best.length) return;
    const back = mapMovesBack(moves, rot);
    const check = Cube.fromFacelets(facelets);
    check.apply(back);
    if (check.isSolved()) best = back;
  };

  for (let r = 0; r < 24; r++) {
    const rot = ROTS[r];
    const cube = Cube.fromFacelets(rotateFacelets(facelets, rot));
    consider(solveInOrientation(cube, PASS1_NODES, MAX_LENGTH, false), rot);
  }
  if (best !== null && best.length > 14) {
    for (let r = 0; r < 24; r++) {
      const rot = ROTS[r];
      const cube = Cube.fromFacelets(rotateFacelets(facelets, rot));
      consider(solveInOrientation(cube, PASS2_NODES, best.length - 1, false), rot);
    }
  }
  if (best === null) {
    const moves = solveInOrientation(original, FALLBACK_NODES, MAX_LENGTH, true);
    if (moves !== null) {
      const check = Cube.fromFacelets(facelets);
      check.apply(moves);
      if (check.isSolved()) best = moves;
    }
  }
  return best;
}

initTables();
for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const moves = solveCube(facelets);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
