import type { StepTrace } from "../engine/types";

interface FormulaBandProps {
  trace: StepTrace | null;
}

/** The landing rule, written the way the reference code executes it. */
export function FormulaBand({ trace }: FormulaBandProps) {
  if (!trace) {
    return (
      <div className="formula">
        <div className="formula__label">
          ① 求落点
          <small>横块看 4 列 · 竖块看 1 列</small>
        </div>
        <div className="formula__math">
          r = max(<span className="op">覆盖列叠高</span>) + 1
        </div>
        <div className="formula__tags">
          <span className="tag">按 → 放入第 1 块</span>
        </div>
      </div>
    );
  }

  const columns = trace.columns;
  const heights = columns.map((col) => trace.heightsBefore[col]);
  const highest = Math.max(...heights);
  const land = trace.land + 1;
  const heightText = heights.join("，");

  return (
    <div className="formula">
      <div className="formula__label">
        ① 求落点
        <small>
          第 {trace.step} 块 · {trace.piece.flag === 0 ? "横" : "竖"}块 · 第{" "}
          {trace.piece.pos}
          {trace.piece.flag === 0 ? `–${trace.piece.pos + 3}` : ""} 列
        </small>
      </div>
      <div className="formula__math">
        {trace.piece.flag === 0 ? (
          <>
            r = max(h{columns.map((col) => col + 1).join(", h")}) + 1
            <span className="op"> = </span>
            max({heights.join(", ")}) + 1
          </>
        ) : (
          <>
            r = h{trace.piece.pos} + 1<span className="op"> = </span>
            {heightText} + 1
          </>
        )}
        <span className="op"> = </span>
        <b className="res">{land}</b>
      </div>
      <div className="formula__tags">
        {trace.holes.length > 0 ? (
          <span className="tag tag--accent">
            埋住 {trace.holes.length} 个空格
          </span>
        ) : null}
        {trace.cleared > 0 ? (
          <span className="tag tag--ok">
            满 {trace.fullRows.length} 行 · 消 {trace.cleared} 行
          </span>
        ) : (
          <span className="tag">最高叠 {highest} 行</span>
        )}
      </div>
    </div>
  );
}
