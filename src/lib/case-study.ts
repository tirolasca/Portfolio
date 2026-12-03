import type { Project } from "./projects";
import {
  TECH_GROUP,
  TECH_GROUP_LABELS,
  TECH_LABELS,
  type TechGroup,
} from "./project-schema";

type ProjectData = Project["data"];

export interface CaseSectionDef {
  /** âncora (#id) e chave no menu interno */
  id: string;
  title: string;
  /** classes do Font Awesome */
  icon: string;
  /** rótulo curto (barra de navegação do celular) */
  short: string;
}

/**
 * Seções do estudo de caso, na ordem em que a página as mostra.
 * Para ganhar uma seção nova: adicione aqui, em `isFilled` e no componente.
 */
export const CASE_SECTIONS = [
  {
    id: "sobre",
    short: "Sobre",
    title: "Sobre",
    icon: "fa-solid fa-circle-info",
  },
  {
    id: "contexto",
    short: "Contexto",
    title: "Contexto",
    icon: "fa-solid fa-compass",
  },
  {
    id: "problema",
    short: "Problema",
    title: "Problema identificado",
    icon: "fa-solid fa-triangle-exclamation",
  },
  {
    id: "objetivos",
    short: "Objetivos",
    title: "Objetivos",
    icon: "fa-solid fa-bullseye",
  },
  {
    id: "solucao",
    short: "Solução",
    title: "Solução",
    icon: "fa-solid fa-lightbulb",
  },
  {
    id: "tecnologias",
    short: "Tecnologias",
    title: "Tecnologias",
    icon: "fa-solid fa-layer-group",
  },
  {
    id: "arquitetura",
    short: "Arquitetura",
    title: "Arquitetura e metodologia",
    icon: "fa-solid fa-sitemap",
  },
  {
    id: "desafios",
    short: "Desafios",
    title: "Desafios técnicos",
    icon: "fa-solid fa-mountain",
  },
  {
    id: "atuacao",
    short: "Atuação",
    title: "Minha atuação e soft skills",
    icon: "fa-solid fa-handshake",
  },
  {
    id: "resultados",
    short: "Resultados",
    title: "Resultados",
    icon: "fa-solid fa-flag-checkered",
  },
  {
    id: "galeria",
    short: "Demo",
    title: "Demonstração",
    icon: "fa-solid fa-images",
  },
  {
    id: "notas",
    short: "Notas",
    title: "Notas do projeto",
    icon: "fa-solid fa-file-lines",
  },
  {
    id: "links",
    short: "Links",
    title: "Repositório e links",
    icon: "fa-solid fa-link",
  },
] as const satisfies readonly CaseSectionDef[];

export type CaseSectionId = (typeof CASE_SECTIONS)[number]["id"];

/**
 * Seções que existem em todo projeto, mesmo sem estudo de caso. A galeria
 * sempre tem ao menos a capa do projeto.
 */
const ALWAYS: ReadonlySet<CaseSectionId> = new Set([
  "sobre",
  "tecnologias",
  "galeria",
  "links",
]);

function isFilled(
  id: CaseSectionId,
  data: ProjectData,
  hasBody: boolean,
): boolean {
  if (ALWAYS.has(id)) return true;
  const c = data.caseStudy;
  switch (id) {
    case "contexto":
      return !!c?.context;
    case "problema":
      return !!c?.problem;
    case "objetivos":
      return !!c?.objectives;
    case "solucao":
      return !!c?.solution;
    case "arquitetura":
      return !!c?.architecture;
    case "desafios":
      return !!c?.challenges?.length;
    case "resultados":
      return !!c?.results;
    case "atuacao":
      return !!c?.contribution;
    case "notas":
      return hasBody;
    default:
      return false;
  }
}

export interface CaseSectionState extends CaseSectionDef {
  filled: boolean;
}

/** Todas as seções, na ordem, marcando quais têm conteúdo. */
export function caseSectionStates(
  data: ProjectData,
  hasBody: boolean,
): CaseSectionState[] {
  return CASE_SECTIONS.map((def) => ({
    ...def,
    filled: isFilled(def.id, data, hasBody),
  }));
}

/** Só as seções preenchidas (o que o visitante vê). */
export function filledCaseSections(
  data: ProjectData,
  hasBody: boolean,
): CaseSectionState[] {
  return caseSectionStates(data, hasBody).filter((s) => s.filled);
}

/** Nomes das seções narrativas ainda sem conteúdo (para avisos em desenvolvimento). */
export function missingCaseSections(
  data: ProjectData,
  hasBody: boolean,
): string[] {
  return caseSectionStates(data, hasBody)
    .filter((s) => !s.filled)
    .map((s) => s.title);
}

/** Toda tecnologia vira badge; `label` é o nome em `skills.ts`. */
export interface TechEntry {
  label: string;
}

export interface TechGroupView {
  group: TechGroup;
  label: string;
  items: TechEntry[];
}

/**
 * Agrupa as tecnologias do projeto por categoria (`tech` + `caseStudy.extraTech`),
 * sem repetir. Categorias vazias somem.
 */
export function groupTech(data: ProjectData): TechGroupView[] {
  const groups = new Map<TechGroup, TechEntry[]>();
  const push = (group: TechGroup, entry: TechEntry) => {
    const list = groups.get(group) ?? [];
    if (!list.some((e) => e.label === entry.label)) list.push(entry);
    groups.set(group, list);
  };

  for (const id of data.tech) {
    push(TECH_GROUP[id], { label: TECH_LABELS[id] });
  }
  for (const extra of data.caseStudy?.extraTech ?? []) {
    push(extra.group, { label: extra.name });
  }

  return (Object.keys(TECH_GROUP_LABELS) as TechGroup[]).flatMap((group) => {
    const items = groups.get(group);
    return items?.length
      ? [{ group, label: TECH_GROUP_LABELS[group], items }]
      : [];
  });
}
