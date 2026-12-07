import { z } from "astro/zod";

/**
 * Tecnologias que os projetos podem declarar. O mapa serve de fonte única para o
 * identificador (usado no destaque "skill → projetos") e para o nome exibido.
 */
export const TECH_LABELS = {
  aiven: "Aiven",
  cassandra: "Apache Cassandra",
  css3: "CSS3",
  docker: "Docker",
  express: "Express",
  firebase: "Firebase",
  flask: "Flask",
  html5: "HTML5",
  java: "Java",
  javascript: "JavaScript",
  jwt: "JWT",
  microsservios: "Microsserviços",
  mongodb: "MongoDB",
  mysql: "MySQL",
  neo4j: "Neo4j",
  pandas: "Pandas",
  plotly: "Plotly",
  postgresql: "PostgreSQL",
  prisma: "Prisma",
  python: "Python",
  react: "React",
  redis: "Redis",
  render: "Render",
  streamlit: "Streamlit",
  springboot: "Spring Boot",
  sympy: "SymPy",
  tidb: "TiDB",
  typescript: "TypeScript",
  vite: "Vite",
} as const;

export type TechId = keyof typeof TECH_LABELS;

/** Categorias usadas para agrupar as tecnologias na página do projeto. */
export const TECH_GROUP_LABELS = {
  frontend: "Front-end",
  backend: "Back-end",
  database: "Banco de dados",
  infra: "Infraestrutura e DevOps",
  tooling: "Testes e ferramentas",
  other: "Outros recursos",
} as const;

export type TechGroup = keyof typeof TECH_GROUP_LABELS;

/**
 * Categoria de cada tecnologia de `TECH_LABELS`. O `satisfies` obriga a
 * classificar toda tecnologia nova: esquecer um identificador quebra o build.
 */
export const TECH_GROUP = {
  aiven: "infra",
  cassandra: "database",
  css3: "frontend",
  docker: "infra",
  express: "backend",
  firebase: "backend",
  flask: "backend",
  html5: "frontend",
  java: "backend",
  javascript: "frontend",
  jwt: "backend",
  microsservios: "other",
  mongodb: "database",
  mysql: "database",
  neo4j: "database",
  pandas: "other",
  plotly: "other",
  postgresql: "database",
  prisma: "backend",
  python: "backend",
  react: "frontend",
  redis: "database",
  render: "infra",
  streamlit: "frontend",
  springboot: "backend",
  sympy: "other",
  tidb: "database",
  typescript: "frontend",
  vite: "frontend",
} as const satisfies Record<TechId, TechGroup>;

export const PROJECT_CATEGORY_LABELS = {
  academico: "Acadêmico",
  pessoal: "Pessoal",
  experimental: "Experimental",
  profissional: "Profissional",
} as const;

export const PROJECT_STATUS_LABELS = {
  concluido: "Concluído",
  "em-desenvolvimento": "Em desenvolvimento",
  arquivado: "Arquivado",
} as const;

/** Soft skills que o estudo de caso pode destacar, com ícone (Font Awesome). */
export const SOFT_SKILLS = {
  proatividade: { label: "Proatividade", icon: "fa-solid fa-bolt" },
  autonomia: { label: "Autonomia", icon: "fa-solid fa-route" },
  colaboracao: { label: "Colaboração", icon: "fa-solid fa-people-group" },
  entrega: { label: "Entrega de resultados", icon: "fa-solid fa-rocket" },
  comunicacao: { label: "Comunicação", icon: "fa-solid fa-comments" },
  resolucao: {
    label: "Resolução de problemas",
    icon: "fa-solid fa-puzzle-piece",
  },
  aprendizado: { label: "Aprendizado contínuo", icon: "fa-solid fa-seedling" },
} as const;

export type SoftSkill = keyof typeof SOFT_SKILLS;

export type ProjectCategory = keyof typeof PROJECT_CATEGORY_LABELS;
export type ProjectStatus = keyof typeof PROJECT_STATUS_LABELS;

const TECH_IDS = Object.keys(TECH_LABELS) as [TechId, ...TechId[]];

const httpsUrl = z.url({ protocol: /^https$/ });

const credential = z.object({
  /** perfil da conta (ex.: Administrador) */
  label: z.string().min(1),
  user: z.string().min(1),
  password: z.string().min(1),
});

/** Texto puro (sem HTML): o Astro escapa tudo na renderização. */
const text = z.string().trim().min(1);
/** Parágrafos ou itens de lista. */
const texts = z.array(text).min(1);

const techGroupIds = Object.keys(TECH_GROUP_LABELS) as [
  TechGroup,
  ...TechGroup[],
];

/**
 * Estudo de caso. TODOS os blocos são opcionais: a página só mostra o que
 * estiver preenchido (nada de seção vazia) e o menu interno acompanha.
 * Regra do projeto: só entra informação comprovada. Métricas exigem `source`.
 */
const caseStudy = <TImage extends z.ZodType>(image: () => TImage) =>
  z.object({
    /** proposta, origem da necessidade e público-alvo */
    context: z
      .object({
        proposal: texts,
        origin: texts.optional(),
        audience: texts.optional(),
      })
      .optional(),
    /** problema, dificuldades de antes, por que resolver e necessidades */
    problem: z
      .object({
        summary: texts,
        before: texts.optional(),
        motivation: texts.optional(),
        needs: texts.optional(),
      })
      .optional(),
    objectives: z
      .object({ main: texts, secondary: texts.optional() })
      .optional(),
    solution: z
      .object({
        summary: texts,
        features: texts.optional(),
        rules: texts.optional(),
        decisions: texts.optional(),
        differentials: texts.optional(),
      })
      .optional(),
    /**
     * tecnologias fora de `tech` (que não entram nos cards). `name` precisa ser
     * o nome de um badge de `src/data/skills.ts`: o build falha se não existir.
     */
    extraTech: z
      .array(z.object({ group: z.enum(techGroupIds), name: text }))
      .optional(),
    /** atuação pessoal e soft skills, sempre com base em fatos do projeto */
    contribution: z
      .object({
        /** papel e responsabilidades */
        summary: texts,
        skills: z
          .array(
            z.object({
              skill: z.enum(
                Object.keys(SOFT_SKILLS) as [SoftSkill, ...SoftSkill[]],
              ),
              text,
            }),
          )
          .optional(),
      })
      .optional(),
    architecture: z
      .object({
        summary: texts,
        modules: z
          .array(z.object({ name: text, role: text, detail: text.optional() }))
          .optional(),
        data: texts.optional(),
        communication: texts.optional(),
        methodology: texts.optional(),
        versioning: texts.optional(),
        diagram: z
          .object({ image: image(), alt: text, caption: text.optional() })
          .optional(),
      })
      .optional(),
    challenges: z
      .array(
        z.object({
          title: text,
          problem: text,
          why: text.optional(),
          investigation: text.optional(),
          solution: text,
          learning: text.optional(),
        }),
      )
      .optional(),
    results: z
      .object({
        delivered: texts.optional(),
        solved: texts.optional(),
        improvements: texts.optional(),
        learned: texts.optional(),
        metrics: z
          .array(
            z.object({
              label: text,
              value: text,
              /** de onde vem o número (README, relatório, medição...) */
              source: text,
            }),
          )
          .optional(),
        next: texts.optional(),
      })
      .optional(),
    /** capturas de tela, GIFs e imagens técnicas (abrem no lightbox) */
    gallery: z
      .array(
        z.object({
          image: image(),
          alt: text,
          caption: text.optional(),
          kind: z.enum(["screenshot", "gif", "diagram"]).default("screenshot"),
        }),
      )
      .optional(),
    /** vídeos de demonstração: abrem em outra aba (a CSP não permite embed) */
    videos: z.array(z.object({ title: text, url: httpsUrl })).optional(),
  });

/**
 * Schema de um projeto. Recebe o helper `image()` do Astro para que a imagem
 * passe pelo pipeline do `astro:assets` (nos testes, basta um `z.string()`).
 */
export const projectSchema = <TImage extends z.ZodType>(image: () => TImage) =>
  z.object({
    title: z.string().min(1),
    /** posição no carrossel e nas listas (1 = primeiro) */
    order: z.number().int().positive(),
    /** classes do ícone do título (Font Awesome) */
    icon: z.string().min(1),
    subtitle: z.string().min(1),
    subtitleIcon: z.string().min(1),
    descriptionIcon: z.string().min(1),
    /** HTML inline (usa <strong>) — renderizado com set:html */
    description: z.string().min(1),
    image: image(),
    imageAlt: z.string().min(1),
    /**
     * imagem de compartilhamento feita à mão (redes sociais e buscadores).
     * Precisa ter exatamente 1200×630 (o build falha se não tiver). Sem ela, a
     * capa é usada quando for grande o bastante; senão, vale a imagem do site.
     */
    ogImage: image().optional(),
    /** usado pelo destaque "skill → projetos" (data-tech) */
    tech: z.array(z.enum(TECH_IDS)).min(1),
    demo: httpsUrl,
    repo: httpsUrl,
    demoIcon: z.string().min(1).default("fa-solid fa-up-right-from-square"),
    repoIcon: z.string().min(1).default("fa-brands fa-github"),
    /** contas de teste de ambientes de demonstração (ícone de ajuda no card) */
    credentials: z.array(credential).optional(),
    /** só aparece quando informado: não adivinhamos categoria nem situação */
    category: z
      .enum(
        Object.keys(PROJECT_CATEGORY_LABELS) as [
          ProjectCategory,
          ...ProjectCategory[],
        ],
      )
      .optional(),
    status: z
      .enum(
        Object.keys(PROJECT_STATUS_LABELS) as [
          ProjectStatus,
          ...ProjectStatus[],
        ],
      )
      .optional(),
    /** documentação técnica (wiki, docs/, relatório publicado) */
    docs: httpsUrl.optional(),
    caseStudy: caseStudy(image).optional(),
  });
