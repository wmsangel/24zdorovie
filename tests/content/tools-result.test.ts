import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Опросники шлют tool_result сами; общий ToolUsed обязан их пропускать, иначе событие задвоится.
describe("tool_result не задваивается", () => {
  it("HAS_OWN_RESULT совпадает со слагами useToolResult", () => {
    const dir = join(process.cwd(), "src/components/tools");
    const own = readdirSync(dir)
      .flatMap((f) => [...readFileSync(join(dir, f), "utf8").matchAll(/useToolResult\("([^"]+)"/g)])
      .map((m) => m[1])
      .sort();
    const src = readFileSync(join(process.cwd(), "src/components/ToolUsed.tsx"), "utf8");
    const list = [...src.match(/HAS_OWN_RESULT = \[([^\]]+)\]/)![1].matchAll(/"([^"]+)"/g)]
      .map((m) => m[1])
      .sort();
    expect(list).toEqual(own);
  });
});
