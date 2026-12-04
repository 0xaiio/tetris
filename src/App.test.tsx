import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";

// The demo mirrors its step into the URL, so each case starts from a clean one.
beforeEach(() => {
  window.history.replaceState(null, "", window.location.pathname);
});

afterEach(() => {
  vi.restoreAllMocks();
});

/** Serve `public/cases/*` from disk: jsdom's fetch cannot read relative URLs. */
function stubCaseFetch() {
  const root = resolve(process.cwd(), "public");
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const path = resolve(root, String(input).replace(/^\//, ""));
    return new Response(readFileSync(path, "utf8"), { status: 200 });
  });
}

function rowOf(
  dialog: HTMLElement,
  kind: "public" | "hidden",
  id: string,
): HTMLElement {
  const bodies = dialog.querySelectorAll("tbody");
  const body = (kind === "public" ? bodies[0] : bodies[1]) as
    HTMLElement | undefined;
  if (!body) throw new Error(`no ${kind} table body`);
  const cell = within(body).getByText(id);
  const row = cell.closest("tr");
  if (!row) throw new Error(`row for ${kind} ${id} not found`);
  return row;
}

function openSheet(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
  return screen.getByRole("dialog");
}

describe("App", () => {
  it("opens on the empty board with the intro note", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "落点，以及它之后发生的事",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("两种方块，一条规则")).toBeInTheDocument();
    expect(
      screen.getByLabelText("共 2 块，按顺序落下的程序"),
    ).toBeInTheDocument();
    expect(screen.getByText("0 / 2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "回到开始" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "上一块" })).toBeDisabled();
  });

  it("explains the landing row after one step", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "下一块" }));

    expect(screen.getByText("求落点")).toBeInTheDocument();
    expect(screen.getByText(/横块压在第 1–4 列上/)).toBeInTheDocument();
    expect(screen.getByText(/就是第 1 行/)).toBeInTheDocument();
    expect(screen.getByText("1 / 2")).toBeInTheDocument();
  });

  it("drives the demo from the keyboard and lands on the verdict", () => {
    render(<App />);

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText("1 / 2")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "End" });
    expect(
      screen.getByRole("region", { name: "最终答案" }),
    ).toBeInTheDocument();
    expect(screen.getByText("与官方输出逐字节一致")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "查看完整输出" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "重播" })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Home" });
    expect(screen.getByText("两种方块，一条规则")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "2" });
    expect(screen.getAllByText(/凹槽与三行/).length).toBeGreaterThan(0);
  });

  it("shows the exact answer of test 2 in the output sheet", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /测试点 002/ }));
    fireEvent.click(screen.getByRole("button", { name: "跳到最后" }));
    const dialog = openSheet("输出");

    expect(within(dialog).getByText("6 3")).toBeInTheDocument();
    expect(within(dialog).getByText(/逐字节一致/)).toBeInTheDocument();
    const board = within(dialog).getByLabelText(/^输出：6 行，清除 3 行$/);
    expect(board).toHaveTextContent("#.#.#");
    expect(board).toHaveTextContent(".####");

    fireEvent.click(within(dialog).getByRole("button", { name: "复制输出" }));
    expect(
      within(dialog).getByRole("button", { name: "已复制" }),
    ).toBeInTheDocument();
  });

  it("rejects an impossible input and reruns a valid one", () => {
    render(<App />);
    const dialog = openSheet("输入");
    const textarea = within(dialog).getByRole("textbox");

    fireEvent.change(textarea, { target: { value: "4 1\n0 1" } });
    expect(within(dialog).getByRole("alert")).toHaveTextContent(/宽度/);
    expect(
      within(dialog).getByRole("button", { name: "应用并重跑" }),
    ).toBeDisabled();

    fireEvent.change(textarea, { target: { value: "6 2\n0 1\n1 6" } });
    const apply = within(dialog).getByRole("button", { name: "应用并重跑" });
    expect(apply).toBeEnabled();
    fireEvent.click(apply);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText(/自定义输入：6 列、2 块/)).toBeInTheDocument();
  });

  it("builds a plan in the sandbox and loads it", () => {
    render(<App />);
    const dialog = openSheet("自定义棋盘");

    fireEvent.click(within(dialog).getByRole("button", { name: /竖块/ }));
    fireEvent.click(within(dialog).getByRole("button", { name: "3" }));
    expect(
      within(dialog).getByText(/最后一块：第 3 列 · 竖块/),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByLabelText("1 块之后的棋盘，高 4"),
    ).toBeInTheDocument();

    fireEvent.click(
      within(dialog).getByRole("button", { name: /载入演示（1 块）/ }),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText(/自定义输入：5 列、1 块/)).toBeInTheDocument();
  });

  it("closes a sheet with Escape", () => {
    render(<App />);
    openSheet("帮助");
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("keeps the reference program out of the page", () => {
    render(<App />);
    expect(
      screen.queryByRole("button", { name: "标准程序" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "测试数据" }),
    ).toBeInTheDocument();
  });

  it("describes all 24 official cases in one table", () => {
    render(<App />);
    const dialog = openSheet("测试数据");

    expect(
      within(dialog).getByText(/共 24 组：4 组公开、20 组隐藏/),
    ).toBeInTheDocument();
    expect(
      within(dialog).getAllByRole("button", { name: "装载用例" }),
    ).toHaveLength(24);

    const hiddenEleven = rowOf(dialog, "hidden", "011");
    expect(hiddenEleven).toHaveTextContent("隐藏");
    expect(hiddenEleven).toHaveTextContent("7514");
    expect(hiddenEleven).toHaveTextContent("概览");

    const publicTwo = rowOf(dialog, "public", "002");
    expect(publicTwo).toHaveTextContent("公开");
    expect(publicTwo).toHaveTextContent("6 行高 · 3 行已消");
  });

  it("loads a hidden case and plays it to the official answer", async () => {
    stubCaseFetch();
    render(<App />);
    const dialog = openSheet("测试数据");

    fireEvent.click(
      within(rowOf(dialog, "hidden", "018")).getByRole("button", {
        name: "装载用例",
      }),
    );

    await waitFor(
      () => {
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      },
      { timeout: 4000 },
    );
    expect(screen.getByText(/用例 018 · 隐藏/)).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "End" });
    const verdict = screen.getByRole("region", { name: "最终答案" });
    expect(verdict).toHaveTextContent("7行高");
    expect(verdict).toHaveTextContent("1596行已消");
    expect(screen.getByText("与官方输出逐字节一致")).toBeInTheDocument();
  });
});
