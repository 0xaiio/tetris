import { useEffect, useRef } from "react";
import { SAMPLES, type Sample } from "../data/samples";
import type { Simulation } from "../engine/simulate";
import { PieceGlyph } from "./PieceGlyph";

interface ProgramTapeProps {
  sim: Simulation;
  step: number;
  sample: Sample | null;
  onSelectSample: (id: string) => void;
  onSeek: (step: number) => void;
}

export function ProgramTape({
  sim,
  step,
  sample,
  onSelectSample,
  onSeek,
}: ProgramTapeProps) {
  const stripRef = useRef<HTMLOListElement | null>(null);
  const long = sim.size > 40;
  const cleared = sim.clearedAt(step);
  /**
   * A 2000-piece program would be 2000 buttons re-rendered on every step, so
   * only a window around the current piece is in the DOM.
   */
  const windowed = sim.size > 240;
  const windowSize = 120;
  const windowStart = windowed
    ? Math.max(0, Math.min(step - 40, sim.size - windowSize))
    : 0;
  const windowEnd = windowed
    ? Math.min(sim.size, windowStart + windowSize)
    : sim.size;
  const visibleSteps = sim.steps.slice(windowStart, windowEnd);

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const chip = strip.querySelector<HTMLElement>('[data-current="true"]');
    if (!chip) return;
    const top = chip.offsetTop - strip.offsetTop;
    if (top < strip.scrollTop) {
      strip.scrollTop = Math.max(0, top - 4);
    } else if (top + chip.offsetHeight > strip.scrollTop + strip.clientHeight) {
      strip.scrollTop = top + chip.offsetHeight - strip.clientHeight + 4;
    }
  }, [step, sim]);

  return (
    <section className="tape" aria-label="程序（方块清单）">
      <div className="tape__head">
        <div className="samples" role="group" aria-label="演示用例">
          {SAMPLES.map((item) => (
            <button
              key={item.id}
              type="button"
              className="sample"
              aria-pressed={sample?.id === item.id}
              onClick={() => onSelectSample(item.id)}
              title={`载入测试点 ${item.id}（${item.input.pieces.length} 块）`}
            >
              <b>测试点 {item.id}</b>
              <span>{item.name}</span>
            </button>
          ))}
        </div>
        <div className="tape__stats">
          <span>
            <b>{sim.size}</b>块
          </span>
          <span>
            <b>{sim.width}</b>列
          </span>
          <span className="is-accent">
            <b>{cleared}</b>行已消
          </span>
        </div>
      </div>

      <ol
        ref={stripRef}
        className={`tape__strip${long ? " is-long" : ""}`}
        aria-label={
          windowed
            ? `共 ${sim.size} 块，当前显示第 ${windowStart + 1}–${windowEnd} 块`
            : `共 ${sim.size} 块，按顺序落下的程序`
        }
      >
        {windowed && windowStart > 0 ? (
          <li className="tape__gap" aria-hidden="true">
            … 前 {windowStart} 块
          </li>
        ) : null}
        {visibleSteps.map((trace) => {
          const current = trace.step === step;
          const done = trace.step < step;
          return (
            <li key={trace.step}>
              <button
                type="button"
                className={[
                  "chip",
                  done ? "chip--done" : "",
                  current ? "chip--current" : "",
                  long ? "chip--long" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                data-current={current ? "true" : undefined}
                aria-current={current ? "step" : undefined}
                aria-label={`第 ${trace.step} 块：${
                  trace.piece.flag === 0 ? "横" : "竖"
                }块，第 ${trace.piece.pos}${
                  trace.piece.flag === 0 ? `–${trace.piece.pos + 3}` : ""
                } 列${trace.cleared > 0 ? `，消 ${trace.cleared} 行` : ""}`}
                onClick={() => onSeek(trace.step)}
                title={`跳到第 ${trace.step} 块`}
              >
                <span className="chip__no">{trace.step}</span>
                <PieceGlyph flag={trace.piece.flag} />
              </button>
            </li>
          );
        })}
        {windowed && windowEnd < sim.size ? (
          <li className="tape__gap" aria-hidden="true">
            … 后 {sim.size - windowEnd} 块
          </li>
        ) : null}
      </ol>

      <p className="tape__note">
        {sample
          ? `${sample.name}：${sample.note}`
          : `自定义输入：${sim.width} 列、${sim.size} 块。点击任意一块可以跳到那一步。`}
        {windowed ? (
          <span className="tape__hint">
            程序有 {sim.size} 块，条带只显示当前附近的一段。
          </span>
        ) : null}
      </p>
    </section>
  );
}
