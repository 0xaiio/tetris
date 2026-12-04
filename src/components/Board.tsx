import { useEffect, useMemo } from "react";
import type { Simulation } from "../engine/simulate";
import { MAX_VIEW_ROWS, compressRows } from "../engine/boardView";
import type { Cell, StepTrace } from "../engine/types";
import type { Phase } from "../demo/useDemo";
import { useElementSize } from "../demo/useElementSize";

const GUTTER = 30;
const MIN_CELL = 15;
const MAX_CELL = 46;

interface BoardProps {
  sim: Simulation;
  step: number;
  phase: Phase;
}

/** Cells of the last piece that survive clearing, in settled coordinates. */
function survivingCells(trace: StepTrace): Cell[] {
  const cleared = new Set(trace.fullRows);
  const cells: Cell[] = [];
  for (const row of trace.placedRows) {
    if (cleared.has(row)) continue;
    const shift = trace.fullRows.filter((full) => full < row).length;
    for (const col of trace.columns) {
      cells.push({ row: row - shift, col });
    }
  }
  return cells;
}

function keyOf(row: number, col: number): string {
  return `${row}:${col}`;
}

export function Board({ sim, step, phase }: BoardProps) {
  const [viewportRef, size] = useElementSize<HTMLDivElement>();
  const trace = step > 0 ? sim.steps[step - 1] : null;

  const showPlacement = phase !== "settled";
  const board = useMemo(
    () => (showPlacement ? sim.placementBoardAt(step) : sim.boardAt(step)),
    [sim, step, showPlacement],
  );

  const width = sim.width;
  const usableHeight = Math.max(80, (size.height || 420) - 2);
  const usableWidth = Math.max(80, (size.width || 520) - GUTTER - 4);

  /**
   * Tall boards are bucketed so 7000 rows do not become 150k cells, and the
   * number of buckets follows the viewport so the whole tower stays on screen.
   */
  const maxRows = Math.max(
    24,
    Math.min(MAX_VIEW_ROWS, Math.floor(usableHeight / 2)),
  );
  const view = useMemo(() => compressRows(board, maxRows), [board, maxRows]);
  const rows = board.length;
  const perRow = view.perRow;
  const exact = perRow === 1;

  const colCell = Math.max(
    3,
    Math.min(MAX_CELL, Math.floor(usableWidth / width)),
  );
  const rowsToFit = Math.max(view.rows.length, 6);
  const cell = exact
    ? Math.max(
        MIN_CELL,
        Math.min(
          MAX_CELL,
          Math.floor(Math.min(usableHeight / rowsToFit, colCell)),
        ),
      )
    : colCell;
  /** In overview a drawn row is a thin band, not a square. */
  const rowHeight = exact
    ? null
    : Math.max(2, Math.floor(usableHeight / view.rows.length));

  const accentCells = useMemo(() => {
    const set = new Set<string>();
    if (!trace || !exact) return set;
    if (phase === "clearing") return set;
    const cells = phase === "landing" ? null : survivingCells(trace);
    if (cells) {
      for (const { row, col } of cells) set.add(keyOf(row, col));
      return set;
    }
    for (const row of trace.placedRows) {
      for (const col of trace.columns) set.add(keyOf(row, col));
    }
    return set;
  }, [trace, phase, exact]);

  const fullRows = useMemo(
    () => new Set(phase === "clearing" ? (trace?.fullRows ?? []) : []),
    [phase, trace],
  );

  useEffect(() => {
    const element = viewportRef.current;
    if (!element) return;
    // The action always happens at the top of the stack; keep it in view.
    if (element.scrollHeight > element.clientHeight + 2) {
      element.scrollTop = 0;
    }
  }, [step, rows, viewportRef]);

  const labelEvery = cell < 20 || view.rows.length > 26 || !exact ? 5 : 1;
  const rowIndices: number[] = [];
  for (let row = view.rows.length - 1; row >= 0; row -= 1) {
    rowIndices.push(row);
  }

  const cleared = sim.clearedAt(step);
  const summary =
    rows === 0
      ? "棋盘还是空的"
      : exact
        ? `棋盘高 ${rows} 行、宽 ${width} 列，已消 ${cleared} 行`
        : `棋盘高 ${rows} 行、宽 ${width} 列，已消 ${cleared} 行；概览模式，每格代表 ${perRow} 行`;

  return (
    <div
      className="board-shell"
      style={
        {
          "--cell": `${cell}px`,
          "--row-h": rowHeight ? `${rowHeight}px` : undefined,
        } as React.CSSProperties
      }
    >
      <div
        className="board-viewport"
        ref={viewportRef}
        role="img"
        aria-label={summary}
      >
        {rows === 0 ? (
          <div className="board-empty-zone">
            <p className="board-empty">
              还没有方块落地。
              <span>按 → 放入第 1 块，或按播放从头看起。</span>
            </p>
          </div>
        ) : null}
        <div
          className="board"
          style={
            {
              "--cols": width,
              "--gutter-w": `${GUTTER}px`,
            } as React.CSSProperties
          }
        >
          <div className="colhead" aria-hidden="true">
            <span />
            {Array.from({ length: width }, (_, index) => (
              <span
                key={index}
                className={
                  trace && trace.columns.includes(index) ? "is-covered" : ""
                }
              >
                {index + 1}
              </span>
            ))}
          </div>
          {rowIndices.map((row) => {
            const isLand = exact && phase === "landing" && trace?.land === row;
            const isFull = exact && fullRows.has(row);
            const label = isFull
              ? "满"
              : showLabel(row, view.rows.length, labelEvery, perRow)
                ? labelFor(row, perRow, rows)
                : "";
            return (
              <div
                key={row}
                className={[
                  "board__row",
                  isLand ? "board__row--land" : "",
                  isFull ? "board__row--full" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <span
                  className={`rowlabel${
                    typeof label === "number" && label % 5 === 0
                      ? " is-rule"
                      : ""
                  }`}
                >
                  {label}
                </span>
                {Array.from({ length: width }, (_, col) => {
                  const filled = view.rows[row][col] === "#";
                  const classes = ["cell"];
                  if (filled) classes.push("is-filled");
                  else classes.push("is-empty");
                  if (filled && accentCells.has(keyOf(row, col))) {
                    classes.push("is-last");
                    if (phase === "landing") classes.push("is-dropping");
                  }
                  return <span key={col} className={classes.join(" ")} />;
                })}
              </div>
            );
          })}
        </div>
      </div>
      <div className="floor">
        <span>底面 · 上方无界</span>
        {exact ? null : (
          <span className="board-note">
            概览 · 每格代表 <b>{perRow}</b> 行
          </span>
        )}
        <span>
          当前高度 <b>{rows}</b> 行 · 已消 <b>{cleared}</b> 行
        </span>
      </div>
    </div>
  );
}

function showLabel(
  row: number,
  viewRows: number,
  every: number,
  perRow: number,
): boolean {
  if (row === viewRows - 1) return true;
  // In overview the gutter is marked every 25 drawn bands, not every 25 rows.
  if (perRow > 1) return (viewRows - 1 - row) % 25 === 0;
  return (row + 1) % every === 0;
}

/** Real 1-based row number printed in the gutter. */
function labelFor(row: number, perRow: number, realRows: number): number {
  return Math.min(realRows, (row + 1) * perRow);
}
