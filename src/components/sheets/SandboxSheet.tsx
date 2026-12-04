import { useMemo, useState } from "react";
import { Simulation } from "../../engine/simulate";
import type { Piece, ProblemInput } from "../../engine/types";
import { PieceGlyph } from "../PieceGlyph";
import { Sheet } from "../Sheet";

const WIDTHS = [5, 6, 7, 8];

export function SandboxSheet({
  onApply,
  onClose,
}: {
  onApply: (plan: ProblemInput) => void;
  onClose: () => void;
}) {
  const [width, setWidth] = useState(5);
  const [flag, setFlag] = useState<0 | 1>(0);
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const sim = useMemo(() => new Simulation({ width, pieces }), [width, pieces]);
  const rows = [...sim.finalBoard].reverse();

  const changeWidth = (next: number) => {
    const kept = pieces.filter(
      (piece) =>
        piece.pos <= next && (piece.flag === 1 || piece.pos + 3 <= next),
    );
    const dropped = pieces.length - kept.length;
    setWidth(next);
    setPieces(kept);
    setNotice(
      dropped > 0
        ? `宽度改成 ${next} 后，有 ${dropped} 块放不下，已经一起移除。`
        : null,
    );
  };

  const place = (pos: number) => {
    setPieces((prev) => [...prev, { flag, pos }]);
    setNotice(null);
  };

  return (
    <Sheet
      kicker="自定义棋盘"
      title="自己排一道题，再载入演示"
      sub="宽度 5–8 列、想放多少块放多少块；摆好后载入，就能用同一套步骤和批注看它跑。"
      onClose={onClose}
      footer={
        <>
          <span className="hint">
            这里只影响本页演示，不会改动题目、样例或测试数据。
          </span>
          <div className="row">
            <button type="button" className="tbtn" onClick={onClose}>
              取消
            </button>
            <button
              type="button"
              className="tbtn tbtn--play"
              disabled={pieces.length === 0}
              onClick={() => onApply({ width, pieces })}
            >
              载入演示（{pieces.length} 块）
            </button>
          </div>
        </>
      }
    >
      <div className="sandbox">
        <div>
          <div className="field__label">
            <b>1 选一块</b>
            <span>flag 0 / 1</span>
          </div>
          <div className="tool-group" role="group" aria-label="选择方块">
            <button
              type="button"
              className="place-btn"
              aria-pressed={flag === 0}
              onClick={() => setFlag(0)}
            >
              <PieceGlyph flag={0} className="place-btn__glyph" />
              横块 · 占 4 列
            </button>
            <button
              type="button"
              className="place-btn"
              aria-pressed={flag === 1}
              onClick={() => setFlag(1)}
            >
              <PieceGlyph flag={1} className="place-btn__glyph" />
              竖块 · 占 1 列
            </button>
          </div>

          <div className="field__label">
            <b>2 选列号</b>
            <span>pos 从 1 开始</span>
          </div>
          <div className="tool-group" role="group" aria-label="选择列号">
            {Array.from({ length: width }, (_, index) => index + 1).map(
              (pos) => {
                const blocked = flag === 0 && pos + 3 > width;
                return (
                  <button
                    key={pos}
                    type="button"
                    className="wc"
                    disabled={blocked}
                    title={blocked ? "横块会超出右边界" : `放在第 ${pos} 列`}
                    onClick={() => place(pos)}
                  >
                    {pos}
                  </button>
                );
              },
            )}
          </div>
          <p className="hint">横块需要 pos + 3 ≤ 宽度，超出边界的列已禁用。</p>

          <div className="field__label">
            <b>3 棋盘宽度</b>
            <span>W</span>
          </div>
          <div className="tool-group" role="group" aria-label="棋盘宽度">
            {WIDTHS.map((value) => (
              <button
                key={value}
                type="button"
                className="wc"
                aria-pressed={width === value}
                onClick={() => changeWidth(value)}
              >
                {value}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="sandbox__head">
            <span>预览</span>
            <b>
              {width} 列 · {pieces.length} 块 · 消 {sim.clearedTotal}
            </b>
          </div>
          <div
            className="sandbox__board"
            role="img"
            aria-label={`${pieces.length} 块之后的棋盘，高 ${sim.finalHeight}`}
          >
            {rows.length === 0 ? (
              <span className="sandbox__empty">空棋盘 · {width} 列</span>
            ) : (
              rows.map((row, index) => (
                <div className="sandbox__row" key={index}>
                  {row.split("").map((cell, column) => (
                    <i
                      key={column}
                      className={`scell${cell === "#" ? " is-filled" : ""}`}
                    />
                  ))}
                </div>
              ))
            )}
          </div>
          {rows.length === 0 ? (
            <p className="hint">
              还没有方块。按上面的列号放一块，棋盘会长出来。
            </p>
          ) : null}
          {notice ? <p className="message message--ok">{notice}</p> : null}

          <div className="row">
            <button
              type="button"
              className="tbtn"
              disabled={pieces.length === 0}
              onClick={() => setPieces((prev) => prev.slice(0, -1))}
            >
              撤销一块
            </button>
            <button
              type="button"
              className="tbtn"
              disabled={pieces.length === 0}
              onClick={() => setPieces([])}
            >
              清空
            </button>
          </div>
          <p className="hint">
            {pieces.length > 0
              ? `最后一块：第 ${pieces[pieces.length - 1].pos} 列 · ${
                  pieces[pieces.length - 1].flag === 0 ? "横块" : "竖块"
                }。`
              : "从第 1 列开始，排一条自己的题。"}
          </p>
        </div>
      </div>
    </Sheet>
  );
}
