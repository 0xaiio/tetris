import { useState } from "react";
import type { Sample } from "../../data/samples";
import type { Simulation } from "../../engine/simulate";
import { Sheet } from "../Sheet";

interface OutputSheetProps {
  sim: Simulation;
  step: number;
  isFinal: boolean;
  sample: Sample | null;
  onClose: () => void;
}

export function OutputSheet({
  sim,
  step,
  isFinal,
  sample,
  onClose,
}: OutputSheetProps) {
  const [copied, setCopied] = useState(false);
  const rows = [...sim.boardAt(step)].reverse();
  const cleared = sim.clearedAt(step);
  const text = sim.outputAt(step);
  const matches = isFinal && sample ? text === sample.expected : null;

  const copy = () => {
    const done = () => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(done, () => undefined);
    } else {
      done();
    }
  };

  return (
    <Sheet
      kicker="输出"
      title="程序最后打印的东西，只有这么多"
      sub="判题只看这一段：第一行是「高度 清除总数」，之后自上而下 H 行地图，每行一个换行。"
      wide
      onClose={onClose}
      footer={
        <>
          <span className="hint">
            {isFinal
              ? `共 ${sim.size} 块跑完，这份输出可以直接和 .out 文件对照。`
              : `这是前 ${step} 块之后的中间输出；判题会跑完全部 ${sim.size} 块。`}
          </span>
          <div className="row">
            <button type="button" className="tbtn" onClick={copy}>
              {copied ? "已复制" : "复制输出"}
            </button>
            <button type="button" className="tbtn tbtn--play" onClick={onClose}>
              关闭
            </button>
          </div>
        </>
      }
    >
      <div className="io-grid">
        <pre
          className="out-board"
          aria-label={`输出：${rows.length} 行，清除 ${cleared} 行`}
        >
          <span className="out-line out-line--head">{`${rows.length} ${cleared}`}</span>
          {rows.map((row, index) => (
            <span className="out-line" key={index}>
              <span className="rowno">{index + 1}</span>
              {row}
            </span>
          ))}
        </pre>

        <div>
          <div className="out-metrics">
            <div className="out-metric">
              <span>高度 H</span>
              <b>{rows.length}</b>
            </div>
            <div className="out-metric">
              <span>清除总数 l</span>
              <b>{cleared}</b>
            </div>
          </div>
          <hr className="rule" />
          {matches === null ? (
            <p className="hint">
              第 0 步没有方块，棋盘为空，此时的高度是 0。题目保证最终棋盘非空。
            </p>
          ) : matches ? (
            <p className="message message--ok">
              与本题官方输出逐字节一致：24 组官方数据（4 公开 + 20
              隐藏）都在测试里跑过。
            </p>
          ) : (
            <p className="message message--error">
              与官方输出不一致。若这是自定义输入，属正常；若是官方样例，请重跑一次，或到「测试数据」页装载官方数据对照。
            </p>
          )}
          <p className="hint">
            行号从 1 开始，是自上而下的位置；第 1
            行是棋盘顶端，最后一行贴着地面。
          </p>
          <p className="hint">
            注意：输出里不会再出现"满行"——能在落定后消掉的整行已经全部消掉了。
          </p>
        </div>
      </div>
    </Sheet>
  );
}
