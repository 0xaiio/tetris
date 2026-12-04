import { useMemo, useState } from "react";
import { formatInput, parseInput } from "../../engine/parse";
import type { ProblemInput } from "../../engine/types";
import { Sheet } from "../Sheet";

interface InputSheetProps {
  plan: ProblemInput;
  onApply: (plan: ProblemInput) => void;
  onClose: () => void;
}

export function InputSheet({ plan, onApply, onClose }: InputSheetProps) {
  const [text, setText] = useState(() => formatInput(plan));
  const parsed = useMemo(() => parseInput(text), [text]);

  const apply = () => {
    if (parsed.ok) onApply(parsed.input);
  };

  return (
    <Sheet
      kicker="输入"
      title="换一份输入，从头跑一遍"
      sub="格式与判题系统一致：第一行是「宽度 方块数」，之后每行是「flag pos」。空白行和逗号会被容忍。"
      onClose={onClose}
      footer={
        <>
          <span className="hint">
            flag 0 = 横块（占 pos 起的 4 列），flag 1 = 竖块（占 pos 那 1 列）。
          </span>
          <div className="row">
            <button type="button" className="tbtn" onClick={onClose}>
              取消
            </button>
            <button
              type="button"
              className="tbtn tbtn--play"
              onClick={apply}
              disabled={!parsed.ok}
            >
              应用并重跑
            </button>
          </div>
        </>
      }
    >
      <div className="io-grid">
        <div className="field">
          <label className="field__label" htmlFor="plan-input">
            <b>程序清单</b>
            <span>{text.trim().split(/\r?\n/).length} 行</span>
          </label>
          <textarea
            id="plan-input"
            value={text}
            spellCheck={false}
            onChange={(event) => setText(event.target.value)}
            aria-describedby="plan-status"
          />
          {parsed.ok ? (
            <p className="hint" id="plan-status" aria-live="polite">
              {parsed.notice ?? "格式正确，可以应用。"}
            </p>
          ) : (
            <p className="message message--error" id="plan-status" role="alert">
              {parsed.error}
            </p>
          )}
        </div>

        <div className="plan-preview">
          <div className="plan-preview__head">
            <span>预览</span>
            <b>
              {parsed.ok
                ? `${parsed.input.width} 列 · ${parsed.input.pieces.length} 块`
                : "—"}
            </b>
          </div>
          <div className="plan-preview__head">
            <span>横块</span>
            <b>
              {parsed.ok
                ? parsed.input.pieces.filter((p) => p.flag === 0).length
                : "—"}
            </b>
          </div>
          <div className="plan-preview__head">
            <span>竖块</span>
            <b>
              {parsed.ok
                ? parsed.input.pieces.filter((p) => p.flag === 1).length
                : "—"}
            </b>
          </div>
          <hr className="rule" />
          <p className="hint">
            宽 5–20 列，1–2000 块。横块的 pos 必须满足 pos+3 ≤
            宽度，否则这块会超出棋盘。
          </p>
          <p className="hint">
            判题时程序会读完全部方块，再打印最终棋盘；这里可以逐步看，也可以一次跑完。
          </p>
        </div>
      </div>
    </Sheet>
  );
}
