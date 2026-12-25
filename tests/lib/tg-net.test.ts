import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it, vi } from "vitest";

const load = () => import(pathToFileURL(join(__dirname, "../../scripts/tg-net.mjs")).href);

function netError(code: string, message = "fetch failed") {
  const cause = Object.assign(new Error(`getaddrinfo ${code} api.telegram.org`), { code });
  return Object.assign(new TypeError(message), { cause });
}
const TOKEN = "123456789:AAHsecretsecretsecretsecretsecret12";

describe("tg-net: повтор только когда запрос не дошёл", () => {
  it("сбой DNS дважды, потом успех: два повтора, ровно один успешный запрос (один пост)", async () => {
    const { fetchWithRetry } = await load();
    let posts = 0;
    const fetchImpl = vi
      .fn()
      .mockRejectedValueOnce(netError("ENOTFOUND"))
      .mockRejectedValueOnce(netError("EAI_AGAIN"))
      .mockImplementation(async () => {
        posts += 1;
        return { ok: true };
      });
    const sleep = vi.fn().mockResolvedValue(undefined);
    const res = await fetchWithRetry("https://x", {}, { fetchImpl, sleep, delays: [1, 2, 3], log: () => {}, token: TOKEN });
    expect(res).toEqual({ ok: true });
    expect(fetchImpl).toHaveBeenCalledTimes(3);
    expect(sleep).toHaveBeenCalledTimes(2);
    expect(posts).toBe(1);
  });

  it("обрыв после отправки (ECONNRESET) не повторяется: иначе будет дубль", async () => {
    const { fetchWithRetry } = await load();
    const fetchImpl = vi.fn().mockRejectedValue(netError("ECONNRESET"));
    await expect(
      fetchWithRetry("https://x", {}, { fetchImpl, sleep: async () => {}, delays: [1, 2], log: () => {} }),
    ).rejects.toThrow(/повтор не делаем/);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("попытки кончились: ошибка с причиной, токена в тексте нет", async () => {
    const { fetchWithRetry } = await load();
    const err = netError("ENOTFOUND", `fetch failed https://api.telegram.org/bot${TOKEN}/sendMessage`);
    const fetchImpl = vi.fn().mockRejectedValue(err);
    const p = fetchWithRetry("https://x", {}, { fetchImpl, sleep: async () => {}, delays: [1], log: () => {}, token: TOKEN });
    await expect(p).rejects.toThrow(/code=ENOTFOUND/);
    await expect(p).rejects.not.toThrow(/AAHsecret/);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it("isNotSent: неизвестная причина или её отсутствие — не повторять", async () => {
    const { isNotSent } = await load();
    expect(isNotSent(new TypeError("fetch failed"))).toBe(false);
    expect(isNotSent(netError("UND_ERR_SOCKET"))).toBe(false);
    expect(isNotSent(netError("ECONNREFUSED"))).toBe(true);
  });

  // Сбой 24.12.2026: два адреса Telegram, ни с одним соединение не установилось.
  function connectFailure(syscall: string) {
    const sub = (code: string, call: string) => Object.assign(new Error(code), { code, syscall: call });
    const cause = Object.assign(new AggregateError([sub("ETIMEDOUT", syscall), sub("EHOSTUNREACH", "connect")], ""), {
      code: "ETIMEDOUT",
    });
    return Object.assign(new TypeError("fetch failed"), { cause });
  }

  it("таймаут на этапе connect по всем адресам: запрос не ушёл, повторять можно", async () => {
    const { isNotSent } = await load();
    expect(isNotSent(connectFailure("connect"))).toBe(true);
  });

  it("таймаут чтения ответа: запрос мог дойти, не повторять", async () => {
    const { isNotSent } = await load();
    expect(isNotSent(connectFailure("read"))).toBe(false);
  });
});
