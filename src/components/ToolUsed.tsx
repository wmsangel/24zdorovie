"use client";

import { useEffect, useRef } from "react";
import { track } from "@/lib/track";

/**
 * Шаги воронки «инструментом воспользовались» и «увидели результат»:
 * `tool_used` — при первом вводе или нажатии внутри виджета, `tool_result` —
 * когда после этого в блоке результата (`aria-live`) есть число. По одному
 * разу на открытие страницы.
 *
 * Зачем обёртка, а не вызовы в каждом компоненте: калькуляторов почти три
 * десятка, большинство считает на лету и своего «момента результата» не имеет.
 * Блок `aria-live` есть у каждого (tests/content/tools-a11y), поэтому новый
 * инструмент получает оба события без единой строки в своём коде.
 *
 * Опросники из HAS_OWN_RESULT шлют `tool_result` сами (use-tool-result.ts):
 * у них результат — только после всех ответов. Список сверяет тест.
 *
 * Что уходит: слаг инструмента и вид действия (input | click). Значения полей
 * не отправляются — в событиях нет ничего введённого человеком.
 *
 * `display: contents` — обёртка не создаёт своего бокса и не трогает вёрстку
 * виджета; события всплывают через неё как обычно.
 */
export const HAS_OWN_RESULT = [
  "burnout-test",
  "findrisc-calculator",
  "gad-7-anxiety-test",
  "phq-9-depression-test",
];

/** Пауза после последнего действия: не считаем результатом промежуточный ввод */
const RESULT_DELAY_MS = 1500;

export function ToolUsed({ tool, children }: { tool: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let used = false;
    let done = HAS_OWN_RESULT.includes(tool);
    let timer: ReturnType<typeof setTimeout> | undefined;

    function checkResult() {
      const shown = Array.from(el!.querySelectorAll("[aria-live]")).some((n) =>
        /\d/.test(n.textContent ?? "")
      );
      if (done || !shown) return;
      done = true;
      track("tool_result", { tool });
      off();
    }
    function fire(action: "input" | "click") {
      if (!used) {
        used = true;
        track("tool_used", { tool, action });
      }
      if (done) return off();
      clearTimeout(timer);
      timer = setTimeout(checkResult, RESULT_DELAY_MS);
    }
    function onInput() {
      fire("input");
    }
    function onClick(e: Event) {
      // Ссылки внутри виджета (на статьи, источники) использованием не считаем.
      const t = e.target as Element | null;
      if (t?.closest?.("button, [role='button'], [role='radio'], [role='tab'], [role='switch']")) {
        fire("click");
      }
    }
    function off() {
      el?.removeEventListener("input", onInput, true);
      el?.removeEventListener("change", onInput, true);
      el?.removeEventListener("click", onClick, true);
    }

    el.addEventListener("input", onInput, true);
    el.addEventListener("change", onInput, true);
    el.addEventListener("click", onClick, true);
    return () => {
      clearTimeout(timer);
      off();
    };
  }, [tool]);

  return (
    <div ref={ref} style={{ display: "contents" }}>
      {children}
    </div>
  );
}
