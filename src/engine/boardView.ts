import type { Board } from "./types";

/** Above this many rows the board switches to a bucketed overview. */
export const MAX_VIEW_ROWS = 400;

export interface BoardView {
  /** Rows to draw, bottom row first, same order as the board. */
  rows: Board;
  /** How many real rows each drawn row stands for (1 = exact). */
  perRow: number;
}

/**
 * The official data goes up to 7514 rows on a 20-column board; drawing that
 * exactly would be 150k cells. Tall boards are bucketed instead: a drawn cell
 * is filled when any row it covers is filled, and the width is untouched, so
 * the shape of the tower is still readable. Boards under the limit are
 * returned unchanged.
 */
export function compressRows(board: Board, maxRows = MAX_VIEW_ROWS): BoardView {
  const height = board.length;
  if (height <= maxRows) return { rows: board.slice(), perRow: 1 };

  const perRow = Math.ceil(height / maxRows);
  const width = board[0]?.length ?? 0;
  const rows: string[] = [];

  for (let start = 0; start < height; start += perRow) {
    const end = Math.min(height, start + perRow);
    let line = "";
    for (let col = 0; col < width; col += 1) {
      let filled = false;
      for (let row = start; row < end; row += 1) {
        if (board[row][col] === "#") {
          filled = true;
          break;
        }
      }
      line += filled ? "#" : ".";
    }
    rows.push(line);
  }

  return { rows, perRow };
}
