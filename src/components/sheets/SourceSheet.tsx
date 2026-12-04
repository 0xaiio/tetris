import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  REFERENCE_SOURCE,
  REGION_LABELS,
  SOURCE_REGIONS,
  type Region,
} from "../../data/source";
import { Sheet } from "../Sheet";

/**
 * The "标准程序" panel is deliberately not wired into the page right now:
 * the demo is meant to be shown as a black box. The component and the
 * byte-identical copy of `solution/tetris.cpp` are kept so it can be
 * re-attached with a single nav entry when that is wanted again.
 */

const TOKEN =
  /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b\d+\b|\b(?:int|void|const|for|while|if|else|return|static_cast|std|auto|char|bool|string|vector|size_t)\b)/g;

function commentStart(line: string): number {
  let quote = "";
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (quote) {
      if (char === "\\") index += 1;
      else if (char === quote) quote = "";
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === "/" && line[index + 1] === "/") return index;
  }
  return -1;
}

function highlight(line: string): ReactNode {
  const commentAt = commentStart(line);
  const code = commentAt >= 0 ? line.slice(0, commentAt) : line;
  const comment = commentAt >= 0 ? line.slice(commentAt) : "";
  const parts: ReactNode[] = [];
  TOKEN.lastIndex = 0;
  let last = 0;
  let key = 0;
  let match = TOKEN.exec(code);
  while (match) {
    if (match.index > last) parts.push(code.slice(last, match.index));
    const token = match[0];
    const kind = /^["']/.test(token) ? "s" : /^\d/.test(token) ? "n" : "k";
    parts.push(
      <span className={kind} key={`t${key}`}>
        {token}
      </span>,
    );
    key += 1;
    last = match.index + token.length;
    match = TOKEN.exec(code);
  }
  if (last < code.length) parts.push(code.slice(last));
  if (comment) {
    parts.push(
      <span className="c" key="c">
        {comment}
      </span>,
    );
  }
  return parts.length > 0 ? parts : " ";
}

const REGIONS = Object.keys(SOURCE_REGIONS) as Region[];

export function SourceSheet({ onClose }: { onClose: () => void }) {
  const [region, setRegion] = useState<Region>("land");
  const mark = SOURCE_REGIONS[region];
  const lines = useMemo(
    () => REFERENCE_SOURCE.replace(/\n$/, "").split("\n"),
    [],
  );
  const codeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = codeRef.current?.querySelector<HTMLElement>(
      `[data-line="${mark[0]}"]`,
    );
    node?.scrollIntoView?.({ block: "nearest" });
  }, [mark]);

  return (
    <Sheet
      kicker="标准程序"
      title="tetris.cpp：83 行里的三个判断"
      sub="代码与 work 目录里的 solution/tetris.cpp 逐字节一致；标红的三段，就是演示页每一帧在展示的三步。"
      wide
      onClose={onClose}
      footer={
        <>
          <span className="hint">
            文件：solution / tetris.cpp · 共 {lines.length} 行 · C++17
          </span>
          <button type="button" className="tbtn" onClick={onClose}>
            关闭
          </button>
        </>
      }
    >
      <div className="io-grid io-grid--source">
        <div className="src-code" ref={codeRef}>
          <ol className="code">
            {lines.map((line, index) => {
              const number = index + 1;
              const marked = number >= mark[0] && number <= mark[1];
              return (
                <li
                  key={number}
                  data-line={number}
                  className={marked ? "is-marked" : undefined}
                >
                  {highlight(line)}
                </li>
              );
            })}
          </ol>
        </div>

        <div>
          <div className="tool-group" role="group" aria-label="跳转到代码片段">
            {REGIONS.map((name) => (
              <button
                key={name}
                type="button"
                className="region"
                aria-pressed={region === name}
                onClick={() => setRegion(name)}
              >
                {REGION_LABELS[name]}
                <span>
                  {SOURCE_REGIONS[name][0]}–{SOURCE_REGIONS[name][1]}
                </span>
              </button>
            ))}
          </div>
          <hr className="rule" />
          <p className="hint">{DESCRIPTIONS[region]}</p>
          <p className="hint">
            注释里有一句关键的话：<code>grid</code> 的第 0 行是<em>底面</em>，
            所以打印时要倒着走一遍。
          </p>
          <div className="legend" aria-label="代码配色说明">
            <span>
              <i className="k" />
              关键字
            </span>
            <span>
              <i className="n" />
              数字
            </span>
            <span>
              <i className="s" />
              字符串
            </span>
            <span>
              <i className="c" />
              注释
            </span>
          </div>

          <hr className="rule" />
          <ul className="source-map">
            <li>
              <span>① 求落点</span>
              页面顶部的公式带，加棋盘最右一列的红线
            </li>
            <li>
              <span>② 找满行</span>
              行号变成「满」，整行铺上红色斜纹
            </li>
            <li>
              <span>③ 消行下移</span>
              满行被抽走，上面的行整体落下来，行号重排
            </li>
          </ul>
        </div>
      </div>
    </Sheet>
  );
}

const DESCRIPTIONS: Record<Region, string> = {
  land: "求落点：横块取覆盖列高度的最大值，竖块取所在列的高度；ensure_row 把栈补到那一行，再写 4 个格子。",
  clear:
    "消行：把这一轮所有还有空格的行走一遍，留下的行就是新棋盘；被丢掉的整行数直接加进 cleared。",
  print:
    "输出：先打印「高度 清除总数」，再从最高行倒着打印到第 0 行，最后一行也带换行。",
};
