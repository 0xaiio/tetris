import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { parseInput } from "./parse";
import { Simulation } from "./simulate";
import { formatInput } from "./parse";

/**
 * Golden test against the judge's own data.
 *
 * The test set lives next to the problem inside the course repository, outside
 * this workspace, so the path can be overridden with TETRIS_TESTSET. When the
 * folder is not there (CI, another machine) the suite skips instead of failing.
 */
const TESTSET = resolve(
  process.env.TETRIS_TESTSET ??
    "D:/Courses/cpp/cpp-hw/20261201-1500-contest-20-problems/problems/000001/testsets/current",
);

const CASES = [
  ...["001", "002", "003", "004"].map((id) => ({ group: "public", id })),
  ...Array.from({ length: 20 }, (_, index) => ({
    group: "hidden",
    id: String(index + 1).padStart(3, "0"),
  })),
];

const normalise = (text: string): string =>
  `${text.replace(/\r\n/g, "\n").replace(/\n+$/, "")}\n`;

describe.skipIf(!existsSync(TESTSET))("official test set", () => {
  for (const { group, id } of CASES) {
    it(`${group}/${id}`, () => {
      const inputText = readFileSync(join(TESTSET, group, `${id}.in`), "utf8");
      const expected = readFileSync(join(TESTSET, group, `${id}.out`), "utf8");
      const parsed = parseInput(inputText);
      expect(parsed.ok, "input should parse").toBe(true);
      if (!parsed.ok) return;

      expect(formatInput(parsed.input)).toBe(normalise(inputText));

      const sim = new Simulation(parsed.input);
      expect(sim.finalOutput).toBe(normalise(expected));
    });
  }
});

if (!existsSync(TESTSET)) {
  describe("official test set is missing", () => {
    it.skip(`skipped: ${TESTSET} not found`, () => {});
  });
}
