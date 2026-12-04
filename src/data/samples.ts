import { parseInput, type ParseResult } from "../engine/parse";
import type { ProblemInput } from "../engine/types";

export interface Sample {
  /** Test-set id, e.g. "002". */
  id: string;
  name: string;
  /** One sentence on what this case is worth showing. */
  note: string;
  input: ProblemInput;
  /** Official judge output, used for the byte-exact check. */
  expected: string;
}

interface SampleSource {
  id: string;
  name: string;
  note: string;
  source: string;
  expected: string;
}

function toSample({ id, name, note, source, expected }: SampleSource): Sample {
  const parsed: ParseResult = parseInput(source);
  if (!parsed.ok) {
    throw new Error(`Sample ${id} is malformed: ${parsed.error}`);
  }
  return { id, name, note, input: parsed.input, expected };
}

/**
 * The four public test sets of problem 000001, verbatim from
 * `testsets/current/public`. They are ordered so the lesson builds up:
 * one clear, then a hole, then a four-row wipe, then a long game.
 */
export const SAMPLES: Sample[] = [
  toSample({
    id: "001",
    name: "两笔定形",
    note: "一块横块落地，一块竖块紧跟着立在同一列上。没有任何一行填满，所以 cleared 仍是 0 —— 先看清楚「落点」是怎么算出来的。",
    source: "5 2\n0 1\n1 3\n",
    expected: "5 0\n..#..\n..#..\n..#..\n..#..\n####.\n",
  }),
  toSample({
    id: "002",
    name: "凹槽与三行",
    note: "第 2 笔横块压在没有支撑的地方，落点由四列里最高的那一列决定，于是左右各留下一个洞。之后的竖块把洞补上、把行填满，三行被拆掉并整体下移。",
    source: "5 8\n1 1\n0 2\n0 2\n0 1\n1 2\n1 4\n1 5\n1 3\n",
    expected: "6 3\n.#.#.\n.#.#.\n.###.\n.####\n#.#.#\n#.#.#\n",
  }),
  toSample({
    id: "003",
    name: "四横满仓",
    note: "四块横块全都落在第 1 列，叠出一个 4 行满盘；两块竖块再补上第 2、5 列。一次落地可以把最多 4 行同时消掉，这里正好吃满。",
    source: "5 6\n0 1\n0 1\n0 1\n0 1\n1 2\n1 5\n",
    expected: "4 4\n.#...\n.#...\n.#...\n.#...\n",
  }),
  toSample({
    id: "004",
    name: "二十块长局",
    note: "真实测试点的样子：二十块混着横竖落下来，边消边长。适合用播放功能看「消行 → 上方整体下移」反复发生。",
    source:
      "5 20\n1 1\n1 1\n0 1\n1 1\n1 2\n1 5\n0 2\n0 1\n1 2\n1 4\n1 2\n1 5\n1 1\n1 5\n1 4\n1 3\n1 4\n1 3\n1 2\n1 1\n",
    expected:
      "21 6\n.#.#.\n.#.#.\n.#.#.\n.#.#.\n.#.#.\n##.##\n##.##\n##.##\n###..\n###..\n###..\n###..\n####.\n#....\n#....\n#....\n#....\n#...#\n#...#\n#...#\n#...#\n",
  }),
];

/** A hand-built plan: the user paints cells, we read off the pieces. */
export function planFromGrid(
  width: number,
  flags: number[],
  positions: number[],
): ProblemInput {
  return {
    width,
    pieces: flags.map((flag, index) => ({
      flag: flag === 0 ? 0 : 1,
      pos: positions[index],
    })),
  };
}

/** Smallest width that can hold a horizontal piece at `pos`. */
export function maxStartFor(width: number, flag: 0 | 1): number {
  return flag === 0 ? Math.max(1, width - 3) : width;
}
