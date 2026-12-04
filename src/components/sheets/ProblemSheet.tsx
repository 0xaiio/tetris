import { Sheet } from "../Sheet";

export function ProblemSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet
      kicker="题目"
      title="只有一种方块，规则却一点不少"
      sub="经典俄罗斯方块被削到只剩 I 形块、没有加速下落、只有一条清除规则——难点全在「落点」和「行怎么塌下来」。"
      wide
      onClose={onClose}
      footer={
        <>
          <span className="hint">
            题目原文：contest-20 / problems / 000001 / problem / description.md
          </span>
          <button type="button" className="tbtn" onClick={onClose}>
            关闭
          </button>
        </>
      }
    >
      <div className="prose">
        <p>
          棋盘宽 <b>W</b> 列，高度不限。游戏只会下发 I 形方块，且只有两种姿态：
          <b>横块</b>（一字排开的 4 格）和 <b>竖块</b>（竖着的 4 格）。
          每次给出方块的位置 <code>pos</code>，方块从这个位置整块直直落下，
          停在它覆盖到的列中<em>最高</em>那一列的上方。
        </p>
        <p>
          方块落定后，凡是<em>填满的整行</em>都会立刻消失，上面的行整体下移；
          一次落定最多可以消掉 4 行（竖块正好嵌进 4 个只差一格的行时）。
          如此重复 k 次。
        </p>

        <h3>两种方块</h3>
        <p>
          <b>横块</b>（flag = 0）：占据第 pos 到第 pos+3 共 4 列，只有 1 行高。
          它落在四列中最高的堆顶之上，所以下面可能留下空格。
        </p>
        <p>
          <b>竖块</b>（flag = 1）：只占第 pos 一列，却有 4 行高。
          它落在那一列的堆顶之上，堆顶以上 4 格被填满。
        </p>

        <h3>输入</h3>
        <p>
          第一行两个整数 <code>W k</code>。接下来 k 行，每行{" "}
          <code>flag pos</code>： flag 为 0 表示横块、1 表示竖块，pos 是 1
          起始的列号。
        </p>

        <h3>输出</h3>
        <p>
          第一行两个整数 <code>H l</code>：H 是最终棋盘的高度（最高的被填行），
          l 是一共消掉的行数。随后 H 行，从上到下输出棋盘，
          <code>.</code> 表示空、<code>#</code>{" "}
          表示已填。若最终棋盘为空，则只输出一行 0 0。
        </p>

        <h3>数据范围与约定</h3>
        <dl className="data-list">
          <dt>棋盘宽度</dt>
          <dd>5 ≤ W ≤ 20</dd>
          <dt>方块个数</dt>
          <dd>1 ≤ k ≤ 2000</dd>
          <dt>列号</dt>
          <dd>1 ≤ pos ≤ W；横块保证 pos + 3 ≤ W</dd>
          <dt>时限 / 空间</dt>
          <dd>1500 ms / 256 MB（本页演示用不到这个量级）</dd>
          <dt>最终棋盘</dt>
          <dd>保证 H ≥ 1，不必处理空棋盘</dd>
        </dl>

        <h3>一个容易忽略的点</h3>
        <p>
          这里的高度不是"这一列有几个格子"，而是
          <em>这一列最高的那个已填格所在的行号 + 1</em>。
          中间的空洞会让一个矮塌塌的列反而"更高"，横块的落点也因此可能悬在半空。
          本页第 ② 条批注会在出现这种空洞时专门提示。
        </p>
      </div>
    </Sheet>
  );
}
