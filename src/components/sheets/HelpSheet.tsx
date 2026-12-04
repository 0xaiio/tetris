import { Sheet } from "../Sheet";

const KEYS: Array<[string, string]> = [
  ["Space", "播放 / 暂停"],
  ["← / →", "上一步 / 下一步"],
  ["Home", "回到第 0 步"],
  ["End", "跳到结尾"],
  ["R", "重跑当前输入"],
  ["1 – 4", "切换四个官方样例"],
  ["?", "打开这张说明"],
  ["Esc", "关闭当前面板"],
];

export function HelpSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet
      kicker="使用说明"
      title="按一个键，就能看到程序的下一步"
      sub="这一页不是给玩家玩的俄罗斯方块，是把 solution/tetris.cpp 的执行过程放慢给人看。"
      onClose={onClose}
      footer={
        <>
          <span className="hint">
            也可以直接分享地址：末尾的 <code>#s=002&amp;i=4</code> 会打开「样例
            002 的第 4 步」。
          </span>
          <button type="button" className="tbtn" onClick={onClose}>
            关闭
          </button>
        </>
      }
    >
      <div className="prose">
        <h3>键盘</h3>
        <dl className="keys">
          {KEYS.map(([key, action]) => (
            <div key={key}>
              <dt>
                <kbd>{key}</kbd>
              </dt>
              <dd>{action}</dd>
            </div>
          ))}
        </dl>
        <p className="hint">
          在输入框里打字时，快捷键自动让位于输入，不会抢走空格和方向键。
        </p>

        <h3>画面怎么读</h3>
        <p>
          左侧的黑色框是棋盘，<b>贴着底线</b>，所以方块总是从上面落下来。
          单元格里画的是方块，右侧一列红色批注是程序这一轮作出的判断： 先求落点
          ①，再找满行 ②，最后消行下移 ③。
        </p>
        <p>
          行数多时格子会自动缩小；多到一屏画不下，棋盘切成「概览」：每格代表几行，
          底面会写出来，形状仍然可读。
        </p>

        <h3>关于数据</h3>
        <p>
          公开的 4 组和隐藏的 20 组官方数据都在仓库的测试里跑过；
          「测试数据」页可以把任意一组装进来，让它从头演一遍。
          页面本身不联网，可以离线演示。
        </p>
        <p>
          如果系统开了「减少动态效果」，落定与消行的动画会自动跳过，
          只保留最后的状态——用来看结果，不打扰。
        </p>
      </div>
    </Sheet>
  );
}
