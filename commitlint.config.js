// Commitlint + cz-git: este arquivo é a ÚNICA fonte das regras de commit.
// O Commitlint valida a mensagem (hook .husky/commit-msg e job "commits" do CI)
// e o cz-git (npm run commit) lê a mesma lista de tipos e escopos para montar o prompt.
// Mensagens de commit em inglês: <type>(<scope>): <description>
import { defineConfig } from "cz-git";

// Escopos reais do portfólio. Escopo é opcional, mas, se informado, precisa estar aqui.
const scopes = [
  {
    value: "portfolio",
    name: "portfolio: site as a whole (layout, pages, structure)",
  },
  {
    value: "projects",
    name: "projects: projects section, case studies, /projetos pages",
  },
  { value: "ui", name: "ui: visual design, themes, styles, animations" },
  {
    value: "components",
    name: "components: Astro components in src/components",
  },
  {
    value: "terminal",
    name: "terminal: interactive terminal and achievements",
  },
  { value: "github", name: "github: GitHub modal, activity and integrations" },
  { value: "seo", name: "seo: metadata, sitemap, canonical, social tags" },
  {
    value: "accessibility",
    name: "accessibility: a11y, keyboard, ARIA, reduced motion",
  },
  {
    value: "performance",
    name: "performance: Core Web Vitals, loading, bundle size",
  },
  { value: "content", name: "content: texts, project data, skills, metrics" },
  { value: "i18n", name: "i18n: translation and language selector" },
  { value: "tests", name: "tests: Vitest, Playwright and axe" },
  { value: "config", name: "config: tool and project configuration" },
  { value: "ci", name: "ci: GitHub Actions workflows" },
  { value: "dependencies", name: "dependencies: dependency updates" },
  // Presentes nos exemplos oficiais do projeto e em títulos gerados por ferramentas.
  { value: "images", name: "images: image assets and optimization" },
  { value: "readme", name: "readme: README.md" },
  { value: "release", name: "release: versioning, changelog and releases" },
];

const types = [
  ["feat", "A new feature"],
  ["fix", "A bug fix"],
  ["refactor", "A code change that neither fixes a bug nor adds a feature"],
  ["perf", "A change that improves performance"],
  ["docs", "Documentation only changes"],
  ["style", "Formatting changes with no effect on logic"],
  ["test", "Adding or correcting tests"],
  ["build", "Build system and dependency changes"],
  ["ci", "CI configuration and workflow changes"],
  ["chore", "Maintenance that does not touch src or tests"],
  ["revert", "Reverts a previous commit"],
];

// Descrições genéricas que não dizem o que mudou.
const genericSubjects =
  /^(update|updates|updated|fix|fixes|fixed|change|changes|changed|wip|stuff|misc|minor|tweak|tweaks|adjust|adjustments|improvements?|cleanup|refactor|test|tests|docs|more changes|bug ?fix(es)?)\.?$/i;

export default defineConfig({
  extends: ["@commitlint/config-conventional"],
  // Mantém o ignore padrão (merges, reverts automáticos, fixup!/squash!).
  defaultIgnores: true,
  // Commits do Dependabot trazem corpo com URLs longas e não passam pelo cz-git.
  ignores: [(message) => /Signed-off-by: dependabot\[bot\]/m.test(message)],
  plugins: [
    {
      rules: {
        "subject-not-generic": (parsed) => {
          const subject = (parsed.subject ?? "").trim();
          return [
            !genericSubjects.test(subject),
            "subject is too generic: say what changed (e.g. 'fix(terminal): resolve command execution issue')",
          ];
        },
      },
    },
  ],
  rules: {
    "type-enum": [2, "always", types.map(([value]) => value)],
    "scope-enum": [2, "always", scopes.map(({ value }) => value)],
    "scope-case": [2, "always", "lower-case"],
    "subject-empty": [2, "never"],
    "subject-full-stop": [2, "never", "."],
    "subject-min-length": [2, "always", 10],
    "subject-max-length": [2, "always", 72],
    "subject-not-generic": [2, "always"],
    "header-max-length": [2, "always", 100],
    "body-leading-blank": [2, "always"],
    "footer-leading-blank": [2, "always"],
    // Corpo e rodapé podem ter URLs e linhas "Signed-off-by" longas (DCO).
    "body-max-line-length": [0],
    "footer-max-line-length": [0],
  },
  prompt: {
    useEmoji: false,
    scopes,
    allowCustomScopes: false,
    allowEmptyScopes: true,
    emptyScopesAlias: "empty: no scope",
    themeColorCode: "",
    maxHeaderLength: 100,
    maxSubjectLength: 72,
    minSubjectLength: 10,
    upperCaseSubject: false,
    allowBreakingChanges: [
      "feat",
      "fix",
      "perf",
      "refactor",
      "build",
      "revert",
    ],
    breaklineNumber: 100,
    breaklineChar: "|",
    issuePrefixes: [
      { value: "closes", name: "closes:  closes the issue (e.g. #123)" },
      { value: "fixes", name: "fixes:   fixes the issue (e.g. #123)" },
      {
        value: "refs",
        name: "refs:    references the issue without closing it",
      },
    ],
    customIssuePrefixAlign: "top",
    emptyIssuePrefixAlias: "skip",
    customIssuePrefixAlias: "custom",
    confirmColorize: true,
    types: types.map(([value, description]) => ({
      value,
      name: `${`${value}:`.padEnd(10)}${description}`,
    })),
    messages: {
      type: "Tipo de alteração:",
      scope: "Escopo (opcional):",
      customScope: "Escopo:",
      subject:
        "Descrição curta, em inglês, no imperativo (ex.: improve project details page):\n",
      body: "Corpo explicativo (opcional; use | para quebrar linha):\n",
      markBreaking: "Há BREAKING CHANGE (alteração incompatível)?",
      breaking: "Descreva a alteração incompatível:\n",
      footerPrefixesSelect: "Issue relacionada (opcional):",
      customFooterPrefix: "Prefixo do rodapé:",
      footer: "Número(s) da issue (ex.: #123, #456):\n",
      confirmCommit: "Confirmar o commit com a mensagem acima?",
    },
  },
});
