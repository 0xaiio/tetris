import { describe, expect, it } from "vitest";
import { compressRows, MAX_VIEW_ROWS } from "./boardView";

describe("compressRows", () => {
  it("returns the board untouched when it already fits", () => {
    const board = ["##..", "....", ".#.#"];
    const view = compressRows(board, 10);
    expect(view.perRow).toBe(1);
    expect(view.rows).toEqual(board);
    expect(view.rows).not.toBe(board);
  });

  it("buckets rows and keeps width and bottom-first order", () => {
    const board = [
      "#...", // bottom
      ".#..",
      "..#.",
      "...#",
    ];
    const view = compressRows(board, 2);
    expect(view.perRow).toBe(2);
    expect(view.rows).toEqual(["##..", "..##"]);
  });

  it("uses a bucket size of ceil(height / maxRows)", () => {
    const board = Array.from({ length: 1001 }, (_, row) =>
      row % 2 === 0 ? "#" : ".",
    );
    const view = compressRows(board, 400);
    expect(MAX_VIEW_ROWS).toBe(400);
    expect(view.perRow).toBe(3);
    expect(view.rows).toHaveLength(334);
    // Every bucket covers at least one filled row in this pattern.
    expect(view.rows.every((row) => row === "#")).toBe(true);
  });

  it("draws an empty bucket as empty", () => {
    const board = ["....", "....", "#...", "....", "....", "...."];
    const view = compressRows(board, 2);
    expect(view.perRow).toBe(3);
    expect(view.rows).toEqual(["#...", "...."]);
  });

  it("lets the caller shrink the budget to fit a small viewport", () => {
    const board = Array.from({ length: 7200 }, () => "#...");
    const view = compressRows(board, 150);
    expect(view.rows).toHaveLength(150);
    expect(view.perRow).toBe(48);
    expect(view.rows.every((row) => row === "#...")).toBe(true);

    // Spread over the whole tower: the columns still line up (a bucket ORs its rows).
    const sparse = Array.from({ length: 300 }, (_, row) =>
      row === 0 ? "#..." : "..#.",
    );
    const tall = compressRows(sparse, 30);
    expect(tall.rows).toHaveLength(30);
    expect(tall.perRow).toBe(10);
    expect(tall.rows[0]).toBe("#.#.");
    expect(tall.rows[1]).toBe("..#.");
  });
});
