import type { Simulation } from "../engine/simulate";

interface VerdictStripProps {
  sim: Simulation;
  equivalent: boolean | null;
  onOpenOutput: () => void;
}

/**
 * The last frame's headline: the answer takes the place of the landing formula,
 * so the conclusion sits right under the title without pushing the board around.
 */
export function VerdictStrip({
  sim,
  equivalent,
  onOpenOutput,
}: VerdictStripProps) {
  return (
    <section className="verdict" aria-label="最终答案">
      <span className="verdict__mark" aria-hidden="true">
        ✓
      </span>
      <p className="verdict__value">
        {sim.finalHeight}
        <small>行高</small>
        <span aria-hidden="true">·</span>
        {sim.clearedTotal}
        <small>行已消</small>
      </p>
      {equivalent === null ? null : (
        <span className={equivalent ? "tag tag--ok" : "tag tag--accent"}>
          {equivalent ? "与官方输出逐字节一致" : "与官方输出不一致"}
        </span>
      )}
      <button
        type="button"
        className="tbtn verdict__action"
        onClick={onOpenOutput}
      >
        查看完整输出
      </button>
    </section>
  );
}
