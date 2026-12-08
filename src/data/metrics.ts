/**
 * Dados da seção "Métricas e Certificações" (somente da página inicial).
 *
 * Tudo aqui é fato verificável. Atualize os números quando houver nova
 * medição ou nova certificação; a nota do Scorecard NÃO fica aqui porque muda
 * toda semana: ela é buscada no build (`src/lib/scorecard.ts`).
 */

import { skillCategories, type SkillBadge } from "./skills";
import { sitePath } from "../lib/site-path";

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
    href: sitePath("/"),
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
    href: sitePath("/curriculo.html"),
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

/** Texto explicativo de cada categoria do Lighthouse (mostrado ao passar o mouse, focar ou tocar). */
export interface LighthouseExplanation {
  /** o que a categoria representa */
  what: string;
  /** o que o Lighthouse avalia nela */
  measures: string;
  /** o que contribui, neste projeto, para a nota máxima (usado quando a nota é 100) */
  perfect: string;
  /** o que pode elevar a nota ou ampliar a garantia */
  improve: string;
}

export const lighthouseExplanations: Readonly<
  Record<keyof LighthouseScores, LighthouseExplanation>
> = {
  performance: {
    what: "Mede a rapidez com que a página carrega e fica utilizável.",
    measures:
      "Avalia First Contentful Paint, Largest Contentful Paint, Total Blocking Time, Cumulative Layout Shift e Speed Index.",
    perfect:
      "Aqui contribuem o site estático, o JavaScript carregado em etapas (crítico, ocioso, por proximidade e por interação) e o orçamento de tamanho verificado no CI.",
    improve:
      "Reduzir o trabalho de JavaScript e de animações na primeira pintura e acompanhar os Core Web Vitals reais.",
  },
  accessibility: {
    what: "Mede se a página pode ser usada por pessoas com diferentes necessidades.",
    measures:
      "Avalia contraste, nomes acessíveis de botões e links, uso correto de ARIA, estrutura semântica e ordem de foco.",
    perfect:
      "O 100 indica que as checagens automáticas passaram. No projeto, o axe-core roda nos testes do Playwright nas duas páginas e nos dois temas.",
    improve:
      "Checagens automáticas não cobrem tudo: vale testar com leitor de tela e só com teclado.",
  },
  bestPractices: {
    what: "Mede se a página segue práticas modernas e seguras da web.",
    measures:
      "Avalia HTTPS, erros registrados no console, bibliotecas e APIs obsoletas, cabeçalhos de segurança e proporção das imagens.",
    perfect:
      "Aqui contribuem a CSP sem scripts inline arbitrários e os cabeçalhos de segurança definidos em vercel.json.",
    improve:
      "Eliminar avisos e erros de console e manter as dependências atualizadas.",
  },
  seo: {
    what: "Mede se buscadores conseguem rastrear e entender a página.",
    measures:
      "Avalia título, meta description, canonical, viewport, links rastreáveis, textos de link descritivos e robots.",
    perfect:
      "Aqui contribuem o canonical e o robots em todas as páginas, o sitemap gerado no build e o robots.txt, além de testes de SEO no Playwright.",
    improve:
      "Manter títulos e descrições únicos em páginas novas e atualizar o sitemap quando houver rotas novas.",
  },
};

/**
 * Por que uma nota ficou abaixo de 100. Só entra aqui o que tem evidência registrada
 * no repositório; quando a causa exata não está registrada, o texto diz isso.
 * Chave: `${id da página}:${categoria}`. Toda nota < 100 PRECISA ter uma entrada
 * (o teste em `metrics.test.ts` confere).
 */
export const lighthouseGapNotes: Readonly<
  Record<string, { why: string; evidence: string }>
> = {
  "home:performance": {
    why: "Nas medições registradas, o Speed Index da página inicial oscila bastante entre execuções e é o que mais reduz a nota. Em teste controlado, a nota ficou maior sem a abertura animada. Animações contínuas podem influenciar, mas isso é uma hipótese ainda não confirmada em dispositivo real.",
    evidence: "docs/performance.md",
  },
  "home:bestPractices": {
    why: "O motivo exato dos pontos que faltam não está registrado no repositório. Na medição de laboratório, as chamadas externas (GTranslate e API do GitHub) falharam sem internet e geraram erros de console, que entram em Boas práticas. Confirme no relatório completo do Lighthouse.",
    evidence: "docs/performance.md",
  },
  "curriculo:bestPractices": {
    why: "O motivo exato dos pontos que faltam não está registrado no repositório. Na medição de laboratório, as chamadas externas (GTranslate) falharam sem internet e geraram erros de console, que entram em Boas práticas. Confirme no relatório completo do Lighthouse.",
    evidence: "docs/performance.md",
  },
};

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
      "Semgrep",
      "Trivy",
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
      "Commitlint",
      "Stylelint",
      "Vitest",
      "fast-check",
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
