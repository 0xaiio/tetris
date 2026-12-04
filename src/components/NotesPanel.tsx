import type { Simulation } from "../engine/simulate";
import type { StepTrace } from "../engine/types";

interface NotesPanelProps {
  sim: Simulation;
  trace: StepTrace | null;
}

function uniqueSorted(values: number[]): number[] {
  return [...new Set(values)].sort((a, b) => a - b);
}

export function NotesPanel({ sim, trace }: NotesPanelProps) {
  if (!trace) {
    return (
      <aside className="notes" aria-label="讲解">
        <article className="note note--intro">
          <div className="note__n">00</div>
          <div>
            <h2 className="note__title">两种方块，一条规则</h2>
            <div className="note__body">
              <p>
                棋盘宽 {sim.width} 列、高不设上限。横块占 4 列 1 行，竖块占 1 列
                4 行，都从正上方笔直落下。
              </p>
              <p>
                落地后凡是填满的行整行删掉，上面的行整体下移。下面的 ① ② ③
                就是标准程序的三步：求落点 → 找满行 → 消行下移。
              </p>
              <p className="hint">
                按 → 放入第 1
                块，或按空格播放整段。拖动下面的滑杆可以直接看任意一步。
              </p>
            </div>
          </div>
        </article>
      </aside>
    );
  }

  const land = trace.land + 1;
  const columns = uniqueSorted(trace.columns);
  const holeColumns = uniqueSorted(trace.holes.map((hole) => hole.col + 1));
  const rowList = trace.fullRows.map((row) => row + 1).sort((a, b) => a - b);
  const landingText =
    trace.piece.flag === 0
      ? `横块压在第 ${columns[0] + 1}–${columns[columns.length - 1] + 1} 列上，这几列的叠高是 ${columns
          .map((col) => trace.heightsBefore[col])
          .join("、")}，取最大的一个再加 1，就是第 ${land} 行。`
      : `竖块只看第 ${trace.piece.pos} 列：这一列的叠高是 ${trace.heightsBefore[trace.columns[0]]}，落点比它再高 1 行，也就是第 ${land} 行。`;

  return (
    <aside className="notes" aria-label="讲解">
      <article className="note">
        <div className="note__n">①</div>
        <div>
          <h2 className="note__title">
            求落点
            <span className="tag">落在最高的那一列上</span>
          </h2>
          <div className="note__body">
            <div className="note__value">
              {land}
              <small>行（从 1 数起）</small>
            </div>
            <p>{landingText}</p>
            {holeColumns.length > 0 ? (
              <p style={{ marginTop: 6 }}>
                <span className="tag tag--accent">
                  第 {holeColumns.join("、")} 列比落点矮
                </span>{" "}
                横块压在上面之后，这 {holeColumns.length} 个空格就永远填不到了。
              </p>
            ) : null}
          </div>
          <div className="note__foot">
            <span>叠高 = 从底面数到最高一个 # 的格子数</span>
          </div>
        </div>
      </article>

      <article className="note">
        <div className="note__n">②</div>
        <div>
          <h2 className="note__title">
            找满行
            <span className="tag">满行 = 没有空格</span>
          </h2>
          <div className="note__body">
            <div
              className={`note__value${rowList.length > 0 ? " is-accent" : " is-quiet"}`}
            >
              {rowList.length}
              <small>行被填满</small>
            </div>
            {rowList.length > 0 ? (
              <p>放好这一块之后，下面这些行一个空格都没有了。</p>
            ) : (
              <p>放好这一块之后，每一行都还有空格，棋盘只是变高了。</p>
            )}
            {rowList.length > 0 ? (
              <div className="note__rows">
                {rowList.map((row) => (
                  <span key={row} className="rowtag">
                    第 {row} 行
                  </span>
                ))}
              </div>
            ) : null}
          </div>
          <div className="note__foot">
            <span>程序对每一行做 find(&apos;.&apos;)，找不到就是满行</span>
          </div>
        </div>
      </article>

      <article className="note">
        <div className="note__n">③</div>
        <div>
          <h2 className="note__title">
            消行下移
            <span className="tag">一场落地里最多 4 行</span>
          </h2>
          <div className="note__body">
            <div
              className={`note__value${
                trace.cleared > 0 ? " is-accent" : " is-quiet"
              }`}
            >
              {trace.cleared}
              <small>行被删掉</small>
            </div>
            <p>
              {trace.cleared > 0
                ? `删掉这 ${trace.cleared} 行以后，上面的行整体下移 ${trace.cleared} 行，下面的行号原封不动。`
                : "这一轮没有行被删掉，只有新落下的方块留了下来。"}
              累计已经消掉 {trace.clearedTotal} 行。
            </p>
          </div>
          <div className="note__foot">
            <span>
              高度 {trace.heightBefore} → 放置后 {trace.heightAfterPlacement} →{" "}
              {trace.heightAfter}
            </span>
            <span>第 {trace.step} 块</span>
          </div>
        </div>
      </article>
    </aside>
  );
}
