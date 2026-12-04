import { SPEEDS, type DemoController } from "../demo/useDemo";

interface TransportProps {
  demo: DemoController;
}

const Icon = {
  reset: (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 3a5 5 0 1 1-4.7 3.3l1.4.5A3.5 3.5 0 1 0 8 4.5V6.2L5 3.9 8 1.6v1.4Z" />
      <path d="M2 2h1.2v3.6H2z" />
    </svg>
  ),
  prev: (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M10.5 2.5 5 8l5.5 5.5V2.5Z" />
    </svg>
  ),
  next: (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M5.5 2.5 11 8l-5.5 5.5V2.5Z" />
    </svg>
  ),
  end: (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 2.5 8.5 8 3 13.5v-11Z" />
      <path d="M10.4 2.5h2v11h-2z" />
    </svg>
  ),
  play: (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4 2.5 13 8l-9 5.5v-11Z" />
    </svg>
  ),
  pause: (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" />
    </svg>
  ),
  replay: (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 3a5 5 0 1 1-4.7 3.3l1.4.5A3.5 3.5 0 1 0 8 4.5V6.2L5 3.9 8 1.6v1.4Z" />
    </svg>
  ),
};

export function Transport({ demo }: TransportProps) {
  const { step, size, playing, speed, isFinal } = demo;
  const percent = size === 0 ? 0 : (step / size) * 100;

  return (
    <div className="transport" role="group" aria-label="播放控制">
      <div className="transport__row">
        <button
          className="tbtn"
          type="button"
          onClick={demo.reset}
          disabled={step === 0}
          title="回到第 0 块（Home）"
          aria-label="回到开始"
        >
          {Icon.reset}
        </button>
        <button
          className="tbtn"
          type="button"
          onClick={demo.prev}
          disabled={!demo.canPrev}
          title="上一块（←）"
          aria-label="上一块"
        >
          {Icon.prev}
        </button>
        <button
          className="tbtn tbtn--play"
          type="button"
          onClick={isFinal ? demo.replay : demo.togglePlay}
          title={isFinal ? "从头重播（R）" : "播放 / 暂停（空格）"}
        >
          {isFinal ? Icon.replay : playing ? Icon.pause : Icon.play}
          {isFinal ? "重播" : playing ? "暂停" : "播放"}
        </button>
        <button
          className="tbtn"
          type="button"
          onClick={demo.next}
          disabled={!demo.canNext}
          title="下一块（→）"
          aria-label="下一块"
        >
          {Icon.next}
        </button>
        <button
          className="tbtn"
          type="button"
          onClick={() => demo.seek(size)}
          disabled={isFinal}
          title="直接到最后（End）"
          aria-label="跳到最后"
        >
          {Icon.end}
        </button>
        <div className="speed" role="group" aria-label="播放速度">
          {SPEEDS.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={speed === value}
              onClick={() => demo.setSpeed(value)}
              title={`${value} 倍速`}
            >
              {value}×
            </button>
          ))}
        </div>
      </div>
      <div className="scrub">
        <span>0</span>
        <input
          type="range"
          min={0}
          max={size}
          step={1}
          value={step}
          style={{ "--pct": `${percent}%` } as React.CSSProperties}
          onChange={(event) => demo.seek(Number(event.target.value))}
          aria-label="拖动查看任意一步"
          aria-valuetext={`第 ${step} 块，共 ${size} 块`}
        />
        <span>
          {step} / {size}
        </span>
      </div>
    </div>
  );
}
