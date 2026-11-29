/** Nota do OpenSSF Scorecard, buscada no build (o site continua 100% estático). */

export interface ScorecardResult {
  /** 0 a 10 */
  score: number;
  /** data da análise (ISO) ou null */
  date: string | null;
}

const API_URL =
  "https://api.scorecard.dev/projects/github.com/tirolasca/Portfolio";

/** Valida o JSON da API; qualquer formato inesperado vira `null`. */
export function parseScorecard(data: unknown): ScorecardResult | null {
  if (typeof data !== "object" || data === null) return null;
  const { score, date } = data as { score?: unknown; date?: unknown };
  if (typeof score !== "number" || !Number.isFinite(score)) return null;
  if (score < 0 || score > 10) return null;
  return {
    score,
    date:
      typeof date === "string" && !Number.isNaN(Date.parse(date)) ? date : null,
  };
}

/**
 * Busca a nota mais recente. Falha em silêncio (retorna `null`) para nunca
 * quebrar o build: a seção mostra o link do relatório sem o número.
 */
export async function fetchScorecard(
  fetcher: typeof fetch = fetch,
  timeoutMs = 5000,
): Promise<ScorecardResult | null> {
  try {
    const response = await fetcher(API_URL, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) return null;
    return parseScorecard(await response.json());
  } catch {
    return null;
  }
}
