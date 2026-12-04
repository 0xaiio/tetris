import type { Board } from "./types";

/**
 * Byte-for-byte reproduction of the reference program's stdout:
 *
 * ```
 * <height> <cleared>\n
 * <top row>\n
 * ...
 * <bottom row>\n
 * ```
 */
export function formatOutput(board: Board, cleared: number): string {
  const header = `${board.length} ${cleared}`;
  if (board.length === 0) {
    return `${header}\n`;
  }
  return `${header}\n${board.slice().reverse().join("\n")}\n`;
}

/** Rows exactly as the judge prints them, top row first. */
export function rowsTopDown(board: Board): string[] {
  return board.slice().reverse();
}
