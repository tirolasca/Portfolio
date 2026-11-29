/**
 * Dados da seção "Métricas e Certificações" (somente da página inicial).
 *
 * Tudo aqui é fato verificável. Atualize os números quando houver nova
 * medição ou nova certificação; a nota do Scorecard NÃO fica aqui porque muda
 * toda semana: ela é buscada no build (`src/lib/scorecard.ts`).
 */

import { skillCategories, type SkillBadge } from "./skills";

export interface LighthouseScores {
  performance: number;
  accessibility: number;
  bestPractices: number;
  seo: number;
}

export interface LighthousePage {
  id: string;
  label: string;
  href: string;
  scores: LighthouseScores;
}

/** Resultados do Lighthouse informados pelo autor (atualize após novas medições). */
export const lighthousePages: readonly LighthousePage[] = [
  {
    id: "home",
    label: "Página inicial",
    href: "/",
    scores: {
      performance: 97,
      accessibility: 100,
      bestPractices: 96,
      seo: 100,
    },
  },
  {
    id: "curriculo",
    label: "Currículo",
    href: "/curriculo.html",
    scores: {
      performance: 100,
      accessibility: 100,
      bestPractices: 96,
      seo: 100,
    },
  },
];

export const lighthouseCategories: readonly {
  key: keyof LighthouseScores;
  label: string;
}[] = [
  { key: "performance", label: "Desempenho" },
  { key: "accessibility", label: "Acessibilidade" },
  { key: "bestPractices", label: "Boas práticas" },
  { key: "seo", label: "SEO" },
];

/** Selo OpenSSF Best Practices (nível "passing"; 6 seções do formulário, 67 critérios). */
export const openssfBestPractices = {
  projectId: 17020,
  level: "Passing",
  criteriaMet: 67,
  criteriaTotal: 67,
  achievedAt: "2026-11-25",
  url: "https://www.bestpractices.dev/en/projects/17020",
} as const;

/** Selo OpenSSF Baseline nível 1 (série "baseline" do mesmo projeto). */
export const openssfBaseline = {
  level: 1,
  url: "https://www.bestpractices.dev/en/projects/17020/baseline-1",
} as const;

export const scorecardViewerUrl =
  "https://scorecard.dev/viewer/?uri=github.com/tirolasca/Portfolio";

export const repositoryUrl = "https://github.com/tirolasca/Portfolio";

/** Grupos de tecnologias mostrados como badges (nomes iguais aos de `skills.ts`). */
export const metricBadgeGroups: readonly {
  title: string;
  icon: string;
  names: readonly string[];
}[] = [
  {
    title: "Segurança",
    icon: "fa-solid fa-lock",
    names: [
      "Gitleaks",
      "GitHub Actions",
      "Dependabot",
      "CodeQL",
      "zizmor",
      "OSV-Scanner",
      "OWASP ZAP",
      "OpenSSF Scorecard",
    ],
  },
  {
    title: "Qualidade e testes",
    icon: "fa-solid fa-vial-circle-check",
    names: [
      "TypeScript",
      "ESLint",
      "Prettier",
      "Stylelint",
      "Vitest",
      "Playwright",
      "axe-core",
      "Knip",
      "CSpell",
      "size-limit",
      "Linkinator",
      "Husky",
      "lint-staged",
    ],
  },
  {
    title: "Desempenho e monitoramento",
    icon: "fa-solid fa-gauge-high",
    names: ["Lighthouse", "Vercel Speed Insights", "web-vitals", "Sonda"],
  },
];

/** Resolve nomes em badges de `skills.ts`; falha no build se algum não existir. */
export function resolveBadges(names: readonly string[]): SkillBadge[] {
  const all = skillCategories.flatMap((category) => category.badges);
  return names.map((name) => {
    const badge = all.find(
      (item) => item.alt.toLowerCase() === name.toLowerCase(),
    );
    if (!badge) throw new Error(`Badge "${name}" não existe em skills.ts`);
    return badge;
  });
}
