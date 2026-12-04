import { describe, expect, it } from "vitest";
import type { Board, ProblemInput } from "./types";
import { Simulation } from "./simulate";

/**
 * An intentionally naive re-implementation used only as a test oracle.
 *
 * Instead of "compute the landing row from column heights", it drops the piece
 * one row at a time from far above the stack and stops when the next row would
 * collide. Different data structure (boolean grid), different algorithm, same
 * answer if both are right.
 */
function oracle(input: ProblemInput): { board: Board; cleared: number } {
  const width = input.width;
  const grid: boolean[][] = [];
  const row = (r: number): boolean[] => {
    while (grid.length <= r) {
      grid.push(new Array<boolean>(width).fill(false));
    }
    return grid[r];
  };
  const cellsOf = (
    flag: 0 | 1,
    pos: number,
    land: number,
  ): [number, number][] => {
    const start = pos - 1;
    return flag === 0
      ? [0, 1, 2, 3].map((offset) => [land, start + offset])
      : [0, 1, 2, 3].map((offset) => [land + offset, start]);
  };
  const collides = (flag: 0 | 1, pos: number, land: number): boolean => {
    if (land < 0) return true;
    return cellsOf(flag, pos, land).some(
      ([r, c]) => r < grid.length && grid[r][c],
    );
  };

  let cleared = 0;
  for (const piece of input.pieces) {
    let land = grid.length + 4;
    while (!collides(piece.flag, piece.pos, land - 1)) {
      land -= 1;
    }
    for (const [r, c] of cellsOf(piece.flag, piece.pos, land)) {
      row(r)[c] = true;
    }
    const kept = grid.filter((cells) => cells.some((filled) => !filled));
    cleared += grid.length - kept.length;
    grid.length = 0;
    grid.push(...kept);
  }

  const board = grid.map((cells) =>
    cells.map((filled) => (filled ? "#" : ".")).join(""),
  );
  return { board, cleared };
}

/** Deterministic pseudo-random numbers so a failure is reproducible. */
function lcg(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function randomInput(random: () => number): ProblemInput {
  const width = 5 + Math.floor(random() * 16);
  const count = 1 + Math.floor(random() * 200);
  const pieces = Array.from({ length: count }, () => {
    if (random() < 0.5) {
      return { flag: 0 as const, pos: 1 + Math.floor(random() * (width - 3)) };
    }
    return { flag: 1 as const, pos: 1 + Math.floor(random() * width) };
  });
  return { width, pieces };
}

function topOf(board: Board, col: number): number {
  for (let r = board.length - 1; r >= 0; r -= 1) {
    if (board[r][col] === "#") return r + 1;
  }
  return 0;
}

describe("differential test against a naive falling oracle", () => {
  it("agrees on 300 random plans", () => {
    const random = lcg(20251201);
    for (let trial = 0; trial < 300; trial += 1) {
      const input = randomInput(random);
      const sim = new Simulation(input);
      const expected = oracle(input);

      expect(sim.finalBoard, `trial ${trial}`).toEqual(expected.board);
      expect(sim.finalOutput, `trial ${trial}`).toBe(
        `${expected.board.length} ${expected.cleared}\n${
          expected.board.length === 0
            ? ""
            : `${expected.board.slice().reverse().join("\n")}\n`
        }`,
      );

      if (input.pieces.length > 0) {
        const step = 1 + Math.floor(random() * input.pieces.length);
        const board = sim.boardAt(step);
        for (let c = 0; c < input.width; c += 1) {
          expect(
            sim.heightsAt(step)[c],
            `trial ${trial} step ${step} col ${c}`,
          ).toBe(topOf(board, c));
        }
      }
    }
  });

  it("matches the trace arithmetic step by step", () => {
    const random = lcg(7);
    for (let trial = 0; trial < 40; trial += 1) {
      const input = randomInput(random);
      const sim = new Simulation(input);
      let clearedSoFar = 0;
      for (const trace of sim.steps) {
        clearedSoFar += trace.cleared;
        expect(trace.clearedTotal).toBe(clearedSoFar);
        expect(trace.placedRows).toHaveLength(trace.piece.flag === 0 ? 1 : 4);
        expect(trace.heightsAfter[trace.columns[0]]).toBeLessThanOrEqual(
          trace.heightAfter,
        );
        for (const row of trace.placedRows) {
          const cell = sim.placementBoardAt(trace.step)[row];
          for (const c of trace.columns) {
            expect(cell[c]).toBe("#");
          }
        }
      }
      expect(clearedSoFar).toBe(sim.clearedTotal);
    }
  });
});
