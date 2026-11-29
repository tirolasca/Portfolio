import { describe, expect, it, vi } from "vitest";
import { fetchScorecard, parseScorecard } from "./scorecard";

describe("parseScorecard", () => {
  it("lê nota e data válidas", () => {
    expect(
      parseScorecard({ score: 7.2, date: "2026-11-24T07:27:50Z", checks: [] }),
    ).toEqual({ score: 7.2, date: "2026-11-24T07:27:50Z" });
  });

  it("aceita os extremos 0 e 10", () => {
    expect(parseScorecard({ score: 0 })?.score).toBe(0);
    expect(parseScorecard({ score: 10 })?.score).toBe(10);
  });

  it("descarta data inválida mantendo a nota", () => {
    expect(parseScorecard({ score: 5, date: "ontem" })).toEqual({
      score: 5,
      date: null,
    });
  });

  it.each([
    null,
    undefined,
    "7.2",
    42,
    {},
    { score: "7" },
    { score: Number.NaN },
    { score: Infinity },
    { score: -1 },
    { score: 10.5 },
  ])("rejeita formato inesperado: %j", (input) => {
    expect(parseScorecard(input)).toBeNull();
  });
});

describe("fetchScorecard", () => {
  const ok = (body: unknown) =>
    vi.fn(async () => new Response(JSON.stringify(body), { status: 200 }));

  it("devolve a nota quando a API responde", async () => {
    const fetcher = ok({ score: 8.1, date: "2026-11-24T00:00:00Z" });
    await expect(fetchScorecard(fetcher as typeof fetch)).resolves.toEqual({
      score: 8.1,
      date: "2026-11-24T00:00:00Z",
    });
    expect(fetcher).toHaveBeenCalledOnce();
  });

  it("devolve null em resposta HTTP de erro", async () => {
    const fetcher = vi.fn(async () => new Response("nope", { status: 404 }));
    await expect(fetchScorecard(fetcher as typeof fetch)).resolves.toBeNull();
  });

  it("devolve null quando a rede falha", async () => {
    const fetcher = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });
    await expect(fetchScorecard(fetcher as typeof fetch)).resolves.toBeNull();
  });

  it("devolve null quando o JSON é inválido", async () => {
    const fetcher = vi.fn(async () => new Response("<html>", { status: 200 }));
    await expect(fetchScorecard(fetcher as typeof fetch)).resolves.toBeNull();
  });
});
