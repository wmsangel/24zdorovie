import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const dir = path.join(process.cwd(), "src/components/tools");

describe("доступность калькуляторов", () => {
  it("в каждом инструменте блок результата объявляется скринридеру (aria-live)", () => {
    const missing = readdirSync(dir)
      .filter((f) => f.endsWith(".tsx") && f !== "registry.tsx")
      .filter((f) => !readFileSync(path.join(dir, f), "utf8").includes('aria-live="polite"'));
    expect(missing).toEqual([]);
  });
});
