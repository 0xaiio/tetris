import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { caseFile, type CaseInfo } from "../data/caseIndex";
import { SAMPLES, type Sample } from "../data/samples";
import { parseInput } from "../engine/parse";
import { Simulation } from "../engine/simulate";
import type { ProblemInput, StepTrace } from "../engine/types";

export type SheetName =
  "input" | "problem" | "cases" | "output" | "help" | "sandbox" | null;

export type Phase = "settled" | "landing" | "clearing";

export const SPEEDS = [0.5, 1, 2, 4] as const;
export type Speed = (typeof SPEEDS)[number];

/** ms for the piece to drop, and for full rows to flash before they vanish. */
const LANDING_MS = 430;
const CLEARING_MS = 520;
/** Below this interval the animation is skipped so playback stays in sync. */
const ANIMATION_MIN_INTERVAL = 780;
const BASE_INTERVAL = 1250;

function clampStep(step: number, size: number): number {
  if (!Number.isFinite(step)) return 0;
  return Math.min(size, Math.max(0, Math.round(step)));
}

/**
 * Playback at 2x and above (and for anyone asking for reduced motion) is
 * instant: the piece is already in its final cell when the frame appears.
 */
function isInstant(
  reducedMotion: boolean,
  playing: boolean,
  speed: Speed,
): boolean {
  return (
    reducedMotion || (playing && BASE_INTERVAL / speed < ANIMATION_MIN_INTERVAL)
  );
}

function readHash(): { sample: string | null; step: number | null } {
  if (typeof window === "undefined") return { sample: null, step: null };
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const step = Number(params.get("i"));
  return {
    sample: params.get("s"),
    step: Number.isInteger(step) && step > 0 ? step : null,
  };
}

function initialReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Resolve `#s=002&i=4` up front, so the first paint is already the right step. */
function initialDemo(): {
  input: ProblemInput;
  sample: Sample | null;
  step: number;
} {
  const { sample, step } = readHash();
  const chosen = sample
    ? SAMPLES.find((item) => item.id === sample)
    : undefined;
  const input = chosen?.input ?? SAMPLES[0].input;
  const size = new Simulation(input).size;
  return {
    input,
    sample: chosen ?? SAMPLES[0],
    step: step === null ? 0 : clampStep(step, size),
  };
}

export interface DemoController {
  width: number;
  size: number;
  plan: ProblemInput;
  sample: Sample | null;
  sim: Simulation;
  step: number;
  phase: Phase;
  trace: StepTrace | null;
  playing: boolean;
  speed: Speed;
  sheet: SheetName;
  reducedMotion: boolean;
  canPrev: boolean;
  canNext: boolean;
  isFinal: boolean;
  /** Id of the case currently being fetched (`kind:id`), if any. */
  caseLoading: string | null;
  /** Why the last 装载用例 click failed, in plain language. */
  caseError: string | null;
  chooseSample: (id: string) => void;
  loadCase: (info: CaseInfo) => Promise<void>;
  applyPlan: (plan: ProblemInput) => void;
  openSheet: (sheet: SheetName) => void;
  closeSheet: () => void;
  seek: (step: number) => void;
  next: () => void;
  prev: () => void;
  reset: () => void;
  togglePlay: () => void;
  setSpeed: (speed: Speed) => void;
  replay: () => void;
}

export function useDemo(): DemoController {
  const [initial] = useState(initialDemo);
  const [current, setCurrent] = useState<{
    input: ProblemInput;
    sample: Sample | null;
  }>({
    input: initial.input,
    sample: initial.sample,
  });
  const [rawStep, setRawStep] = useState(initial.step);
  const [animatedPhase, setAnimatedPhase] = useState<Phase>("settled");
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<Speed>(1);
  const [sheet, setSheet] = useState<SheetName>(null);
  const [reducedMotion, setReducedMotion] = useState(initialReducedMotion);
  const [caseLoad, setCaseLoad] = useState<{
    id: string | null;
    error: string | null;
  }>({ id: null, error: null });

  const sim = useMemo(() => new Simulation(current.input), [current.input]);
  /** Derived, never out of range: a new plan may be shorter than the old one. */
  const step = clampStep(rawStep, sim.size);
  const trace = step > 0 ? sim.steps[step - 1] : null;
  const instant = isInstant(reducedMotion, playing, speed);
  const phase: Phase = step === 0 || instant ? "settled" : animatedPhase;

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  /** Deep link: #s=002&i=4 — shareable, survives a refresh. */
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    const known =
      current.sample !== null &&
      SAMPLES.some((item) => item.id === current.sample?.id);
    if (current.sample && known) params.set("s", current.sample.id);
    if (step > 0) params.set("i", String(step));
    const next = params.toString();
    window.history.replaceState(null, "", next ? `#${next}` : "#");
  }, [current.sample, step]);

  const seek = useCallback(
    (value: number) => {
      setPlaying(false);
      setRawStep(clampStep(value, sim.size));
    },
    [sim],
  );

  const next = useCallback(() => {
    setPlaying(false);
    setRawStep((value) => clampStep(value + 1, sim.size));
  }, [sim]);

  const prev = useCallback(() => {
    setPlaying(false);
    setRawStep((value) => clampStep(value - 1, sim.size));
  }, [sim]);

  const reset = useCallback(() => {
    setPlaying(false);
    setRawStep(0);
  }, []);

  const chooseSample = useCallback((id: string) => {
    const sample = SAMPLES.find((item) => item.id === id);
    if (!sample) return;
    setPlaying(false);
    setCaseLoad({ id: null, error: null });
    setCurrent({ input: sample.input, sample });
    setRawStep(0);
  }, []);

  /**
   * Load one of the 24 official cases. The `.in` / `.out` pair is fetched on
   * demand from `public/cases` (the biggest board is 7514 rows, so bundling
   * all of them would double the bundle). Loading starts playback at once;
   * the verdict then compares against that case's own answer.
   */
  const loadCase = useCallback(async (info: CaseInfo) => {
    const key = `${info.kind}:${info.id}`;
    setCaseLoad({ id: key, error: null });
    try {
      const [inputResponse, outputResponse] = await Promise.all([
        fetch(caseFile(info, "in")),
        fetch(caseFile(info, "out")),
      ]);
      if (!inputResponse.ok || !outputResponse.ok) {
        throw new Error(
          `用例文件读取失败（HTTP ${inputResponse.status} / ${outputResponse.status}）`,
        );
      }
      const [inputText, outputText] = await Promise.all([
        inputResponse.text(),
        outputResponse.text(),
      ]);
      const parsed = parseInput(inputText);
      if (!parsed.ok) throw new Error(`用例数据格式不对：${parsed.error}`);
      const label = info.kind === "public" ? "公开" : "隐藏";
      const sample: Sample = {
        id: key,
        name: `用例 ${info.id} · ${label}`,
        note: `${label}用例：宽 ${info.width} 列、${info.pieces} 块；官方答案 ${info.height} 行高、清除 ${info.cleared} 行。装载后自动播放，播放到结尾时与本份答案逐字节比对。`,
        input: parsed.input,
        expected: outputText.replace(/\r\n/g, "\n"),
      };
      setCurrent({ input: sample.input, sample });
      setRawStep(0);
      setPlaying(true);
      setSheet(null);
      setCaseLoad({ id: null, error: null });
    } catch (error) {
      setCaseLoad({
        id: null,
        error:
          error instanceof Error ? error.message : "用例装载失败，请重试一次。",
      });
    }
  }, []);

  const applyPlan = useCallback((plan: ProblemInput) => {
    setPlaying(false);
    setCaseLoad({ id: null, error: null });
    setCurrent({ input: plan, sample: null });
    setRawStep(0);
    setSheet(null);
  }, []);

  const replay = useCallback(() => {
    setRawStep(0);
    setPlaying(true);
  }, []);

  const togglePlay = useCallback(() => {
    setPlaying((value) => !value);
  }, []);

  const openSheet = useCallback((name: SheetName) => setSheet(name), []);
  const closeSheet = useCallback(() => setSheet(null), []);

  /**
   * Animation state is decided per render, so playback never trails behind:
   * either the phase sequence runs, or the frame is already settled.
   */
  const instantRef = useRef(instant);
  useEffect(() => {
    instantRef.current = instant;
  }, [instant]);

  useEffect(() => {
    if (step === 0 || instantRef.current) return;
    const stepTrace = sim.steps[step - 1];
    const timers: number[] = [
      // One frame at the previous state, so the drop reads as a move.
      window.setTimeout(() => setAnimatedPhase("landing"), 0),
    ];
    if (stepTrace.cleared > 0) {
      timers.push(
        window.setTimeout(() => setAnimatedPhase("clearing"), LANDING_MS),
      );
    }
    timers.push(
      window.setTimeout(
        () => setAnimatedPhase("settled"),
        LANDING_MS + (stepTrace.cleared > 0 ? CLEARING_MS : 0),
      ),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [step, sim]);

  useEffect(() => {
    if (!playing || sheet !== null) return;
    if (step >= sim.size) return;
    const interval = Math.max(120, BASE_INTERVAL / speed);
    const timer = window.setTimeout(() => {
      const target = clampStep(step + 1, sim.size);
      if (target >= sim.size) setPlaying(false);
      setRawStep(target);
    }, interval);
    return () => window.clearTimeout(timer);
  }, [playing, step, speed, sim, sheet]);

  const actions = { seek, next, prev, reset, togglePlay, replay, chooseSample };
  const actionsRef = useRef(actions);
  const stateRef = useRef({ step, sim, sheet });
  useEffect(() => {
    actionsRef.current = actions;
    stateRef.current = { step, sim, sheet };
  });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (typing) return;
      const { sheet: openSheetName, sim: currentSim } = stateRef.current;
      if (event.key === "Escape" && openSheetName) {
        setSheet(null);
        return;
      }
      if (openSheetName) return;
      const handlers = actionsRef.current;
      switch (event.key) {
        case " ":
          event.preventDefault();
          handlers.togglePlay();
          break;
        case "ArrowRight":
          event.preventDefault();
          handlers.next();
          break;
        case "ArrowLeft":
          event.preventDefault();
          handlers.prev();
          break;
        case "Home":
          event.preventDefault();
          handlers.reset();
          break;
        case "End":
          event.preventDefault();
          handlers.seek(currentSim.size);
          break;
        case "r":
        case "R":
          handlers.reset();
          break;
        case "?":
          setSheet("help");
          break;
        default:
          break;
      }
      if (event.key >= "1" && event.key <= "4") {
        handlers.chooseSample(SAMPLES[Number(event.key) - 1].id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return {
    width: sim.width,
    size: sim.size,
    plan: current.input,
    sample: current.sample,
    sim,
    step,
    phase,
    trace,
    playing,
    speed,
    sheet,
    reducedMotion,
    canPrev: step > 0,
    canNext: step < sim.size,
    isFinal: step === sim.size,
    caseLoading: caseLoad.id,
    caseError: caseLoad.error,
    chooseSample,
    loadCase,
    applyPlan,
    openSheet,
    closeSheet,
    seek,
    next,
    prev,
    reset,
    togglePlay,
    setSpeed,
    replay,
  };
}
