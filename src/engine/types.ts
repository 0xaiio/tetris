/** A piece flag: 0 = horizontal 4x1, 1 = vertical 1x4. */
export type PieceFlag = 0 | 1;

/** One input line of the problem: `flag pos`, where `pos` is 1-based. */
export interface Piece {
  flag: PieceFlag;
  pos: number;
}

export interface ProblemInput {
  width: number;
  pieces: Piece[];
}

/** Rows of the board, bottom row first. Every row is exactly `width` characters. */
export type Board = string[];

export interface Cell {
  /** 0-based row, 0 = bottom. */
  row: number;
  /** 0-based column. */
  col: number;
}

/**
 * Everything the UI needs to explain one dropped piece. All row numbers are
 * 0-based (bottom = 0); the UI adds 1 when it talks to the reader.
 */
export interface StepTrace {
  /** 1-based step number. */
  step: number;
  piece: Piece;
  /** 0-based columns covered by the piece. */
  columns: number[];
  /** Stack height of every column before the piece lands. */
  heightsBefore: number[];
  /** Stack height of every column after the piece lands, before rows are cleared. */
  heightsPlaced: number[];
  /** Stack height of every column after rows are cleared. */
  heightsAfter: number[];
  /** Row the bottom of the piece rests on. */
  land: number;
  /** Rows occupied by the piece before clearing, ascending. */
  placedRows: number[];
  /** Empty cells directly underneath the piece (only horizontal pieces make these). */
  holes: Cell[];
  heightBefore: number;
  heightAfterPlacement: number;
  /** Rows that are completely filled after placement, ascending. */
  fullRows: number[];
  /** Rows removed by this piece. */
  cleared: number;
  /** Rows removed by this piece and all previous ones. */
  clearedTotal: number;
  heightAfter: number;
}

export type Phase = "settled" | "landing" | "clearing";
