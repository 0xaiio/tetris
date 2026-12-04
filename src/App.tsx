import { Board } from "./components/Board";
import { FormulaBand } from "./components/FormulaBand";
import { NotesPanel } from "./components/NotesPanel";
import { ProgramTape } from "./components/ProgramTape";
import { Transport } from "./components/Transport";
import { VerdictStrip } from "./components/VerdictStrip";
import { CasesSheet } from "./components/sheets/CasesSheet";
import { HelpSheet } from "./components/sheets/HelpSheet";
import { InputSheet } from "./components/sheets/InputSheet";
import { OutputSheet } from "./components/sheets/OutputSheet";
import { ProblemSheet } from "./components/sheets/ProblemSheet";
import { SandboxSheet } from "./components/sheets/SandboxSheet";
import { useDemo } from "./demo/useDemo";

const NAV: Array<{
  sheet: "input" | "problem" | "cases" | "output" | "sandbox";
  label: string;
}> = [
  { sheet: "input", label: "输入" },
  { sheet: "problem", label: "题目" },
  { sheet: "cases", label: "测试数据" },
  { sheet: "output", label: "输出" },
  { sheet: "sandbox", label: "自定义棋盘" },
];

export default function App() {
  const demo = useDemo();
  const { sim, step, trace, sample, sheet, phase, width } = demo;

  return (
    <>
      <div className="sheet">
        <header className="masthead">
          <div className="masthead__brand">
            <span className="mark" aria-hidden="true">
              <i />
              <i />
              <i />
              <i className="is-up" />
            </span>
            <div>
              <p className="masthead__kicker">
                <span className="dot" />
                题目 000001 · 只用 I 形块 · 宽 {width} 列
              </p>
              <h1 className="masthead__title">落点，以及它之后发生的事</h1>
            </div>
          </div>
          <nav className="masthead__nav" aria-label="页面导航">
            {NAV.map((item) => (
              <button
                key={item.sheet}
                type="button"
                className="navbtn"
                aria-haspopup="dialog"
                aria-expanded={sheet === item.sheet}
                onClick={() => demo.openSheet(item.sheet)}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              className="navbtn"
              aria-haspopup="dialog"
              aria-expanded={sheet === "help"}
              title="使用说明（?）"
              onClick={() => demo.openSheet("help")}
            >
              帮助
            </button>
          </nav>
        </header>

        <ProgramTape
          sim={sim}
          step={step}
          sample={sample}
          onSelectSample={demo.chooseSample}
          onSeek={demo.seek}
        />

        <main className="stage">
          <div className="board-col">
            {demo.isFinal ? (
              <VerdictStrip
                sim={sim}
                equivalent={sample ? sim.finalOutput === sample.expected : null}
                onOpenOutput={() => demo.openSheet("output")}
              />
            ) : (
              <FormulaBand trace={trace} />
            )}
            <Board sim={sim} step={step} phase={phase} />
            <Transport demo={demo} />
          </div>
          <NotesPanel sim={sim} trace={trace} />
        </main>

        <footer className="colophon">
          <span>
            演示原型 · 依据 <code>solution/tetris.cpp</code> · 与 24
            组官方数据逐字节比对
          </span>
          <span>空格 播放 · ← → 单步 · R 重跑 · 1–4 换样例</span>
        </footer>
      </div>

      {sheet === "input" ? (
        <InputSheet
          plan={demo.plan}
          onApply={demo.applyPlan}
          onClose={demo.closeSheet}
        />
      ) : null}
      {sheet === "problem" ? <ProblemSheet onClose={demo.closeSheet} /> : null}
      {sheet === "cases" ? (
        <CasesSheet
          onLoad={demo.loadCase}
          loadingId={demo.caseLoading}
          error={demo.caseError}
          onClose={demo.closeSheet}
        />
      ) : null}
      {sheet === "output" ? (
        <OutputSheet
          sim={sim}
          step={step}
          isFinal={demo.isFinal}
          sample={sample}
          onClose={demo.closeSheet}
        />
      ) : null}
      {sheet === "help" ? <HelpSheet onClose={demo.closeSheet} /> : null}
      {sheet === "sandbox" ? (
        <SandboxSheet onApply={demo.applyPlan} onClose={demo.closeSheet} />
      ) : null}
    </>
  );
}
