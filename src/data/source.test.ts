import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { REFERENCE_SOURCE, SOURCE_PATH, SOURCE_REGIONS } from "./source";

describe.skipIf(!existsSync(SOURCE_PATH))("reference source copy", () => {
  it("matches solution/tetris.cpp byte for byte", () => {
    const original = readFileSync(SOURCE_PATH, "utf8").replace(/\r\n/g, "\n");
    expect(REFERENCE_SOURCE).toBe(original);
  });

  it("points at real line ranges", () => {
    const lines = REFERENCE_SOURCE.split("\n");
    for (const [start, end] of Object.values(SOURCE_REGIONS)) {
      expect(start).toBeGreaterThan(0);
      expect(end).toBeGreaterThan(start);
      expect(end).toBeLessThanOrEqual(lines.length);
    }
  });
});
