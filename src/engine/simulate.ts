import type { Board, Cell, Piece, ProblemInput, StepTrace } from "./types";
import { formatOutput } from "./format";

const emptyRow = (width: number): string => ".".repeat(width);

function extendTo(rows: Board, row: number, width: number): void {
  while (rows.length <= row) rows.push(emptyRow(width));
}

function stampPiece(
  rows: Board,
  width: number,
  piece: Piece,
  columns: number[],
  land: number,
): void {
  const [first] = columns;
  if (piece.flag === 0) {
    extendTo(rows, land, width);
    rows[land] =
      `${rows[land].slice(0, first)}####${rows[land].slice(first + 4)}`;
    return;
  }
  for (let offset = 0; offset < 4; offset += 1) {
    const row = land + offset;
    extendTo(rows, row, width);
    rows[row] = `${rows[row].slice(0, first)}#${rows[row].slice(first + 1)}`;
  }
}

function placePiece(rows: Board, width: number, trace: StepTrace): void {
  stampPiece(rows, width, trace.piece, trace.columns, trace.land);
}

function applyStep(board: Board, width: number, trace: StepTrace): Board {
  const rows = board.slice();
  placePiece(rows, width, trace);
  if (trace.cleared === 0) {
    return rows;
  }
  const removed = new Set(trace.fullRows);
  return rows.filter((_, index) => !removed.has(index));
}

/**
 * Deterministic replay of the reference solution.
 *
 * The class keeps one lightweight trace per dropped piece, plus periodic board
 * checkpoints. `boardAt(step)` rebuilds any state on demand, so a 2000-piece
 * input never keeps 2000 full boards in memory.
 */
export class Simulation {
  readonly width: number;
  readonly input: ProblemInput;
  readonly steps: StepTrace[] = [];
  readonly finalBoard: Board;
  readonly clearedTotal: number;

  private readonly checkpoints = new Map<number, Board>();
  private readonly memo = new Map<number, Board>();
  private readonly zeroHeights: number[];

  constructor(input: ProblemInput) {
    this.input = input;
    this.width = input.width;
    this.zeroHeights = new Array<number>(input.width).fill(0);

    const width = input.width;
    const checkpointEvery = Math.max(1, Math.ceil(input.pieces.length / 40));
    this.checkpoints.set(0, []);

    let rows: Board = [];
    let heights = new Array<number>(width).fill(0);
    let clearedTotal = 0;

    input.pieces.forEach((piece, index) => {
      const col = piece.pos - 1;
      const columns =
        piece.flag === 0 ? [col, col + 1, col + 2, col + 3] : [col];
      const heightsBefore = heights.slice();
      const land =
        piece.flag === 0
          ? Math.max(...columns.map((c) => heights[c]))
          : heights[col];
      const placedRows =
        piece.flag === 0 ? [land] : [land, land + 1, land + 2, land + 3];
      const topRow = placedRows[placedRows.length - 1];

      const holes: Cell[] = [];
      if (piece.flag === 0) {
        for (const c of columns) {
          if (heights[c] < land) {
            holes.push({ row: land - 1, col: c });
          }
        }
      }

      const heightBefore = rows.length;
      extendTo(rows, topRow, width);
      const heightAfterPlacement = rows.length;
      stampPiece(rows, width, piece, columns, land);

      for (const c of columns) {
        heights[c] = topRow + 1;
      }
      const heightsPlaced = heights.slice();

      const fullRows: number[] = [];
      for (let row = 0; row < rows.length; row += 1) {
        if (!rows[row].includes(".")) {
          fullRows.push(row);
        }
      }

      if (fullRows.length > 0) {
        const removed = new Set(fullRows);
        rows = rows.filter((_, row) => !removed.has(row));
        heights = new Array<number>(width).fill(0);
        for (let row = rows.length - 1; row >= 0; row -= 1) {
          for (let c = 0; c < width; c += 1) {
            if (heights[c] === 0 && rows[row][c] === "#") {
              heights[c] = row + 1;
            }
          }
        }
      }

      clearedTotal += fullRows.length;

      this.steps.push({
        step: index + 1,
        piece,
        columns,
        heightsBefore,
        heightsPlaced,
        heightsAfter: heights.slice(),
        land,
        placedRows,
        holes,
        heightBefore,
        heightAfterPlacement,
        fullRows,
        cleared: fullRows.length,
        clearedTotal,
        heightAfter: rows.length,
      });

      const done = index + 1;
      if (done % checkpointEvery === 0) {
        this.checkpoints.set(done, rows.slice());
      }
    });

    this.checkpoints.set(this.steps.length, rows.slice());
    this.finalBoard = rows;
    this.clearedTotal = clearedTotal;
  }

  get size(): number {
    return this.steps.length;
  }

  get finalHeight(): number {
    return this.finalBoard.length;
  }

  get finalOutput(): string {
    return formatOutput(this.finalBoard, this.clearedTotal);
  }

  heightsAt(step: number): number[] {
    if (step <= 0) {
      return this.zeroHeights.slice();
    }
    return this.steps[step - 1].heightsAfter;
  }

  clearedAt(step: number): number {
    if (step <= 0) {
      return 0;
    }
    return this.steps[step - 1].clearedTotal;
  }

  /** The board after `step` pieces, including all row clears. Step 0 is empty. */
  boardAt(step: number): Board {
    this.assertStep(step);
    const cached = this.memo.get(step);
    if (cached) {
      return cached;
    }

    let base = 0;
    for (const checkpoint of this.checkpoints.keys()) {
      if (checkpoint <= step && checkpoint > base) {
        base = checkpoint;
      }
    }
    let board = this.checkpoints.get(base)!.slice();
    for (let s = base + 1; s <= step; s += 1) {
      board = applyStep(board, this.width, this.steps[s - 1]);
    }
    this.remember(step, board);
    return board;
  }

  /** The board right after the piece lands, before any row is cleared. */
  placementBoardAt(step: number): Board {
    this.assertStep(step);
    if (step === 0) {
      return [];
    }
    const rows = this.boardAt(step - 1).slice();
    placePiece(rows, this.width, this.steps[step - 1]);
    return rows;
  }

  outputAt(step: number): string {
    return formatOutput(this.boardAt(step), this.clearedAt(step));
  }

  private assertStep(step: number): void {
    if (!Number.isInteger(step) || step < 0 || step > this.steps.length) {
      throw new RangeError(`step ${step} outside 0..${this.steps.length}`);
    }
  }

  private remember(step: number, board: Board): void {
    this.memo.set(step, board);
    if (this.memo.size > 8) {
      const oldest = this.memo.keys().next().value;
      if (oldest !== undefined) {
        this.memo.delete(oldest);
      }
    }
  }
}
