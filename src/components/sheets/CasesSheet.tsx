import {
  CASE_INDEX,
  HIDDEN_CASES,
  PUBLIC_CASES,
  type CaseInfo,
} from "../../data/caseIndex";
import { Sheet } from "../Sheet";

interface CasesSheetProps {
  onLoad: (info: CaseInfo) => Promise<void> | void;
  /** `kind:id` of the case being fetched, if any. */
  loadingId: string | null;
  error: string | null;
  onClose: () => void;
}

function keyOf(info: CaseInfo): string {
  return `${info.kind}:${info.id}`;
}

/** Boards above this many rows are drawn as a bucketed overview. */
const OVERVIEW_ROWS = 400;

function CaseRow({
  info,
  busy,
  loading,
  onLoad,
}: {
  info: CaseInfo;
  busy: boolean;
  loading: boolean;
  onLoad: (info: CaseInfo) => void;
}) {
  const huge = info.height > OVERVIEW_ROWS;
  return (
    <tr>
      <td className="cases__id">{info.id}</td>
      <td>
        <span className={`src src--${info.kind}`}>
          {info.kind === "public" ? "公开" : "隐藏"}
        </span>
      </td>
      <td className="num">{info.width}</td>
      <td className="num">{info.pieces}</td>
      <td className="cases__answer">
        <b>{info.height}</b> 行高 · <b>{info.cleared}</b> 行已消
        {huge ? <span className="cases__flag">概览</span> : null}
      </td>
      <td className="cases__act">
        <button
          type="button"
          className="tbtn tbtn--small"
          disabled={busy}
          onClick={() => onLoad(info)}
        >
          {loading ? "装载中…" : "装载用例"}
        </button>
      </td>
    </tr>
  );
}

export function CasesSheet({
  onLoad,
  loadingId,
  error,
  onClose,
}: CasesSheetProps) {
  const busy = loadingId !== null;

  return (
    <Sheet
      kicker="测试数据"
      title="24 组官方数据，装进来跑一遍"
      sub="4 组公开、20 组隐藏。装载后从第一块开始播放，播到结尾时和这一份 .out 逐字节比对。"
      wide
      onClose={onClose}
      footer={
        <>
          <span className="hint">
            数据来自题目官方 testset，逐字节复制；装载时才下载对应文件。
          </span>
          <div className="row">
            <button type="button" className="tbtn" onClick={onClose}>
              关闭
            </button>
          </div>
        </>
      }
    >
      {error ? (
        <p className="message message--error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="cases-scroll">
        <table className="cases">
          <caption className="cases__caption">
            共 {CASE_INDEX.length} 组：{PUBLIC_CASES.length} 组公开、
            {HIDDEN_CASES.length} 组隐藏；官方答案指最终高度与清除行数。
          </caption>
          <thead>
            <tr>
              <th scope="col">用例</th>
              <th scope="col">来源</th>
              <th scope="col" className="num">
                宽 W
              </th>
              <th scope="col" className="num">
                块数
              </th>
              <th scope="col">官方答案</th>
              <th scope="col">
                <span className="sr-only">操作</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr className="cases__group">
              <th colSpan={6} scope="colgroup">
                公开用例 · {PUBLIC_CASES.length} 组
              </th>
            </tr>
            {PUBLIC_CASES.map((info) => (
              <CaseRow
                key={keyOf(info)}
                info={info}
                busy={busy}
                loading={loadingId === keyOf(info)}
                onLoad={onLoad}
              />
            ))}
          </tbody>
          <tbody>
            <tr className="cases__group">
              <th colSpan={6} scope="colgroup">
                隐藏用例 · {HIDDEN_CASES.length} 组
              </th>
            </tr>
            {HIDDEN_CASES.map((info) => (
              <CaseRow
                key={keyOf(info)}
                info={info}
                busy={busy}
                loading={loadingId === keyOf(info)}
                onLoad={onLoad}
              />
            ))}
          </tbody>
        </table>
      </div>

      <p className="hint">
        高度超过 {OVERVIEW_ROWS}{" "}
        行的棋盘（010、011）会用概览模式画：每格代表若干行，形状仍可读。
      </p>
    </Sheet>
  );
}
