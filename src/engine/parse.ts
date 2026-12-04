import type { Piece, ProblemInput } from "./types";

export const MIN_WIDTH = 5;
export const MAX_WIDTH = 20;
export const MAX_PIECES = 2000;

export type ParseResult =
  | { ok: true; input: ProblemInput; notice?: string }
  | { ok: false; error: string };

interface Token {
  text: string;
  line: number;
}

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  source.split(/\r?\n/).forEach((line, index) => {
    for (const text of line.split(/[,\s]+/)) {
      if (text.length > 0) {
        tokens.push({ text, line: index + 1 });
      }
    }
  });
  return tokens;
}

function integer(token: Token, what: string): number {
  if (!/^[+-]?\d+$/.test(token.text)) {
    throw new Error(
      `第 ${token.line} 行：${what}应是整数，读到「${token.text}」`,
    );
  }
  return Number(token.text);
}

/**
 * Parses the judge's text format. Accepts the copy/paste mess a classroom
 * actually produces (blank lines, commas, CRLF) and reports the first real
 * problem in Chinese, pointing at the offending line.
 */
export function parseInput(source: string): ParseResult {
  const tokens = tokenize(source);
  if (tokens.length === 0) {
    return { ok: false, error: "输入是空的，先写一行「宽度 方块数」。" };
  }
  try {
    if (tokens.length < 2) {
      throw new Error("第 1 行需要「宽度 方块数」两个整数。");
    }
    const width = integer(tokens[0], "宽度");
    const count = integer(tokens[1], "方块数");
    if (width < MIN_WIDTH || width > MAX_WIDTH) {
      throw new Error(
        `宽度 W 应在 ${MIN_WIDTH}–${MAX_WIDTH} 之间，读到 ${width}。`,
      );
    }
    if (count < 1 || count > MAX_PIECES) {
      throw new Error(`方块数 k 应在 1–${MAX_PIECES} 之间，读到 ${count}。`);
    }

    const need = 2 + count * 2;
    const pieces: Piece[] = [];
    for (let index = 0; index < count; index += 1) {
      const flagToken = tokens[2 + index * 2];
      const posToken = tokens[3 + index * 2];
      const at = `第 ${index + 1} 个方块`;
      if (!flagToken || !posToken) {
        throw new Error(`输入提前结束：还差「${at}」的 flag 和 pos。`);
      }
      if (flagToken.text !== "0" && flagToken.text !== "1") {
        throw new Error(
          `第 ${flagToken.line} 行：${at} 的 flag 只能是 0 或 1，读到「${flagToken.text}」。`,
        );
      }
      const flag = flagToken.text === "0" ? 0 : 1;
      const pos = integer(posToken, `${at} 的 pos`);
      if (pos < 1 || pos > width) {
        throw new Error(
          `第 ${posToken.line} 行：${at} 的 pos 应在 1–${width} 之间，读到 ${pos}。`,
        );
      }
      if (flag === 0 && pos + 3 > width) {
        throw new Error(
          `第 ${posToken.line} 行：横块从第 ${pos} 列开始会超出 ${width} 列。`,
        );
      }
      pieces.push({ flag, pos });
    }

    const extra = tokens.length - need;
    return {
      ok: true,
      input: { width, pieces },
      notice:
        extra > 0
          ? `题目需要 ${count} 个方块，输入里多了 ${extra} 个数字，已忽略。`
          : undefined,
    };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

/** Serialises a plan back to the judge's two-column format. */
export function formatInput(input: ProblemInput): string {
  const lines = [`${input.width} ${input.pieces.length}`];
  for (const piece of input.pieces) {
    lines.push(`${piece.flag} ${piece.pos}`);
  }
  return `${lines.join("\n")}\n`;
}

export function pieceLabel(piece: Piece): string {
  return piece.flag === 0 ? "横" : "竖";
}

export function pieceName(piece: Piece): string {
  return `${pieceLabel(piece)} ${piece.pos}`;
}
