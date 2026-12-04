import { describe, expect, it } from "vitest";
import { SAMPLES } from "../data/samples";
import { parseInput } from "./parse";
import { Simulation } from "./simulate";

describe("golden cases from the official test set", () => {
  for (const sample of SAMPLES) {
    it(`case ${sample.id} reproduces the judge output byte for byte`, () => {
      const sim = new Simulation(sample.input);
      expect(sim.finalOutput).toBe(sample.expected);
    });
  }
});

describe("board states", () => {
  it("starts empty and ends on the final board", () => {
    const sim = new Simulation(SAMPLES[3].input);
    expect(sim.boardAt(0)).toEqual([]);
    expect(sim.boardAt(sim.size)).toEqual(sim.finalBoard);
    expect(sim.boardAt(sim.size)).toHaveLength(21);
  });

  it("keeps every row exactly `width` wide and inside the stack", () => {
    const sim = new Simulation(SAMPLES[3].input);
    for (let step = 1; step <= sim.size; step += 1) {
      const board = sim.boardAt(step);
      for (const row of board) {
        expect(row).toHaveLength(sim.width);
      }
      expect(board.length).toBe(sim.steps[step - 1].heightAfter);
      expect(board.length).toBeGreaterThan(0);
    }
  });

  it("parses a paste with blank lines and commas", () => {
    const parsed = parseInput("5,2\n\n0 1\n1 3\n");
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.input).toEqual({
        width: 5,
        pieces: [
          { flag: 0, pos: 1 },
          { flag: 1, pos: 3 },
        ],
      });
    }
  });
});
