# 落点 · 题目 000001 逐帧演示

一块 I 形方块从正上方笔直落下，落在哪里？落定之后，哪几行满了、怎么消、上面的行怎么落下来？

这是一个为课堂讲解题 **contest-20 / problems / 000001** 而做的可交互演示页：把标准程序 `solution/tetris.cpp` 里的三个判断拆成三块批注，逐块、逐行、逐帧摆给你看。棋盘、程序清单、公式带、输出都在同一页里；题目自带的 24 组官方数据可以随时装载进来跑一遍。

![1440 宽下的演示页](docs/screenshots/desktop-1440.png)

## 它演示什么

题目只有一种方块、一条规则：

- 棋盘宽 `W` 列（5–20），高度不限；只发 I 形方块，两种姿态：**横块**（`flag=0`，占 `pos` 起的 4 列）、**竖块**（`flag=1`，只占 `pos` 那一列）。
- 方块落到它覆盖的列里**最高的那一列**的顶上；落定后凡是填满的行立即删掉，上面的行整体下移；一次落定最多消 4 行。
- 求：最终棋盘的高度 `H`、一共消掉的行数 `l`，以及最终棋盘。

页面把「它落在哪里」算给你看：

```
横块  r = max( h2, h3, h4, h5 ) + 1
竖块  r = h(pos) + 1
```

其中 `h(c)` 是第 `c` 列的高度，即**最上面那个 `#` 的行号 + 1**——不是方块个数，中间有洞时列会「虚高」，这正是这道题最容易踩的坑。

**在线演示：<https://0xaiio.github.io/tetris/>**（GitHub Pages，推送 `main` 自动更新）

## 快速开始

```bash
npm install
npm run dev        # http://localhost:5173
```

构建与预览静态站点：

```bash
npm run build
npm run preview
```

## 部署

仓库是 <https://github.com/0xaiio/tetris>，`main` 每次推送都会触发
`.github/workflows/deploy.yml`：`npm ci` → `npm run build:pages` → 上传 `dist/` → 部署到
GitHub Pages，产物地址 <https://0xaiio.github.io/tetris/>。

页面部署在子路径 `/tetris/` 下，所以构建要带上 `--base`：

```bash
npm run build:pages   # vite build --base=/tetris/
```

`vite.config.ts` 默认 `base: "/"`，本地 `npm run dev` / `npm run preview` 不受影响；
用例文件通过 `import.meta.env.BASE_URL` 拼接，部署后仍从 `/tetris/cases/...` 取。

## 脚本

| 命令                              | 作用                                      |
| --------------------------------- | ----------------------------------------- |
| `npm run dev`                     | 本地开发服务器（Vite）                    |
| `npm run build`                   | 生产构建到 `dist/`（base `/`）            |
| `npm run build:pages`             | 构建 GitHub Pages 版本（base `/tetris/`） |
| `npm run preview`                 | 预览构建产物                              |
| `npm run test`                    | 全部测试（引擎 + 官方数据 + 组件）        |
| `npm run test:watch`              | 监听模式                                  |
| `npm run test:official`           | 只跑 24 组官方数据                        |
| `npm run typecheck`               | `tsc -b`                                  |
| `npm run lint`                    | oxlint                                    |
| `npm run format` / `format:check` | Prettier                                  |
| `npm run verify`                  | typecheck → lint → test → build           |

## 怎么用

页面只有一条时间线：**每一步 = 一块方块**。

- 顶部「程序清单」是一条胶带：每一格是一块，格子里写着它的编号和样子；点任意一格直接跳到那一步。
- 左侧棋盘从底面对齐向上长，右边红字批注 ① 求落点 ② 找满行 ③ 消行下移。
- 底部是传输条：重置、上一块、播放/暂停、下一块、跳到结尾、速度（0.5× / 1× / 2× / 4×）、拖拽进度。
- 右上角的五张「图纸」：`输入`（换一份输入重跑）、`题目`（原文摘要）、`测试数据`（24 组官方用例列表，点「装载用例」直接驱动模拟）、`输出`（当前这一步的程序输出，可与官方 `.out` 对照）、`自定义棋盘`（自己排一道题），外加 `帮助`（快捷键与读数说明）。

### 快捷键

| 键             | 作用                |
| -------------- | ------------------- |
| `空格`         | 播放 / 暂停         |
| `←` / `→`      | 上一块 / 下一块     |
| `Home` / `End` | 回到开始 / 跳到结尾 |
| `R`            | 重跑本样例          |
| `1`–`4`        | 切换四组公开样例    |
| `?`            | 打开帮助            |
| `Esc`          | 关闭图纸            |

深链接可以直接定位到某一步，方便讲课时提前收藏：`#s=002&i=6`（第 2 组样例的第 6 步）。地址栏会随时回写；装载进来的官方用例没有写死在地址里，刷新后会回到默认样例。

## 三种「看」的层次

1. **看图**：棋盘上被判定的那一列画红线，落点行淡红，满行铺红色斜纹，然后整行被抽走、上面的行落下来。
2. **看数**：顶部的公式带把「哪几列、各自多高、取哪个最大值、为什么是第 r 行」写成一条算式。
3. **看数据**：打开 `测试数据`，装载任意一组官方用例（4 组公开 + 20 组隐藏）；播到结尾时，结论条上的「与官方输出逐字节一致」是按这一份 `.out` 现场比出来的。

## 测试与可信度

```
Test Files  6 passed (6)
Tests      50 passed (50)
```

- **引擎**：4 组公开样例的完整输出逐字节比对；棋盘不变量（无满行残留、高度与最上行一致）。
- **官方数据**：24 组（4 公开 + 20 隐藏），直接读题包里的 `testsets/current`，逐字节比对，全部通过。
- **差分**：300 组随机计划，与一份独立写的「一格一格往下掉」的朴素模拟器对拍；另有 40 组校验每步轨迹的算术（落点、埋住格数、消行与位移）。
- **组件**：单步推进的批注数字、键盘、换样例、图纸开关、输入解析失败与应用、自定义棋盘、Esc 关闭。

标准程序面板不放进演示（黑盒讲解，避免把注意力引到代码细节）；`src/data/source.ts` 里那份逐字节副本仍然保留，由 `source.test.ts` 守着，随时可以一行接回来。24 组官方用例的 `.in/.out` 逐字节复制到 `public/cases/`，装载时才下载。

## 目录

```
src/
  engine/      纯函数引擎：解析、模拟、格式化、轨迹；无 DOM 依赖
  data/        四组样例、官方用例索引、输入输出格式
  demo/        演示状态机（时间线、动画阶段、快捷键、深链接）
  components/  棋盘、公式带、程序胶带、传输条、批注、五张图纸 + 帮助
  styles/      设计令牌与三个样式表（纸面、页面、图纸）
docs/
  plan.md        开工前的实施方案
  algorithm.md   算法模型：为什么是 max、为什么 +1、消行怎么算
  design.md      视觉与交互决策
  testing.md     测试矩阵与运行方式
  demo-script.md 课堂讲解脚本（约 6 分钟）
```

## 数据来源

样例与官方数据来自题包：

```
D:\Courses\cpp\cpp-hw\20261201-1500-contest-20-problems\
  problems\000001\testsets\current\{public,hidden}\
  solution\tetris.cpp
```

页面只在本地读取这些文件一次（构建期的副本），**不会写回**；换机器或题包路径不同时，引擎测试会自动跳过官方数据那一段（`TETRIS_TESTSET` 环境变量可覆盖路径），其余测试仍然可用。

## 截图

| 文件                                                                     | 内容                                             |
| ------------------------------------------------------------------------ | ------------------------------------------------ |
| [desktop-1440.png](docs/screenshots/desktop-1440.png)                    | 主视图：第 2 组样例第 6 步                       |
| [desktop-final.png](docs/screenshots/desktop-final.png)                  | 末步：顶部算式带换成结论条                       |
| [desktop-1440-start.png](docs/screenshots/desktop-1440-start.png)        | 首屏（空棋盘与引导）                             |
| [desktop-long.png](docs/screenshots/desktop-long.png)                    | 第 4 组（20 块）终局，21 行缩到一屏              |
| [mobile-390.png](docs/screenshots/mobile-390.png)                        | 390 px 宽：样例 2×2、传输条吸底                  |
| [sheet-cases.png](docs/screenshots/sheet-cases.png)                      | 测试数据：24 组官方用例与「装载用例」            |
| [hidden-010-end.png](docs/screenshots/hidden-010-end.png)                | 隐藏用例 010：7200 行、0 行已消（概览模式）      |
| [hidden-018-end.png](docs/screenshots/hidden-018-end.png)                | 隐藏用例 018：7 行高、消掉 1596 行               |
| [sheet-problem.png](docs/screenshots/sheet-problem.png) 等 `sheet-*.png` | 其余图纸：题目 / 输入 / 输出 / 自定义棋盘 / 帮助 |

## 技术栈

React 19 · TypeScript（`strict`）· Vite · Vitest + Testing Library · oxlint · Prettier。无 CSS 框架、无网络字体、无运行时数据请求：一个能在断网教室里直接打开的静态页面。
