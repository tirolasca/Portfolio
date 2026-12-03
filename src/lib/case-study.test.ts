import { describe, expect, it } from "vitest";
import {
  CASE_SECTIONS,
  caseSectionStates,
  filledCaseSections,
  groupTech,
  missingCaseSections,
} from "./case-study";
import { TECH_GROUP, TECH_LABELS, type TechId } from "./project-schema";
import type { Project } from "./projects";

type Data = Project["data"];

const base = {
  title: "X",
  tech: ["react", "postgresql", "docker", "java"],
} as unknown as Data;

const withCase = (caseStudy: object): Data =>
  ({ ...base, caseStudy }) as unknown as Data;

const ids = (list: { id: string }[]) => list.map((s) => s.id);

describe("seções do estudo de caso", () => {
  it("projeto sem estudo de caso mostra só o que é sempre presente", () => {
    expect(ids(filledCaseSections(base, false))).toEqual([
      "sobre",
      "tecnologias",
      "galeria",
      "links",
    ]);
  });

  it("mantém a ordem de CASE_SECTIONS e mostra só o preenchido", () => {
    const data = withCase({
      results: { delivered: ["a"] },
      context: { proposal: ["b"] },
    });
    expect(ids(filledCaseSections(data, false))).toEqual([
      "sobre",
      "contexto",
      "tecnologias",
      "resultados",
      "galeria",
      "links",
    ]);
  });

  it("galeria vazia continua mostrando a capa", () => {
    expect(ids(filledCaseSections(withCase({ gallery: [] }), false))).toContain(
      "galeria",
    );
  });

  it("galeria existe sempre (ao menos a capa) e atuação só com dados", () => {
    expect(ids(filledCaseSections(base, false))).toContain("galeria");
    expect(ids(filledCaseSections(base, false))).not.toContain("atuacao");
    expect(
      ids(
        filledCaseSections(
          withCase({ contribution: { summary: ["Atuei."] } }),
          false,
        ),
      ),
    ).toContain("atuacao");
  });

  it("corpo em Markdown ativa as notas", () => {
    expect(ids(filledCaseSections(base, true))).toContain("notas");
  });

  it("missingCaseSections lista o que falta preencher", () => {
    const missing = missingCaseSections(base, false);
    expect(missing).toContain("Problema identificado");
    expect(missing).not.toContain("Tecnologias");
    expect(caseSectionStates(base, false)).toHaveLength(CASE_SECTIONS.length);
  });

  it("ids das seções são únicos", () => {
    const all = CASE_SECTIONS.map((s) => s.id);
    expect(new Set(all).size).toBe(all.length);
  });
});

describe("groupTech", () => {
  it("agrupa por categoria, na ordem fixa, e omite categorias vazias", () => {
    const groups = groupTech(base);
    expect(groups.map((g) => g.group)).toEqual([
      "frontend",
      "backend",
      "database",
      "infra",
    ]);
    expect(groups.find((g) => g.group === "database")?.items[0]).toEqual({
      label: "PostgreSQL",
    });
  });

  it("inclui tecnologias extras, sem repetir", () => {
    const data = withCase({
      extraTech: [
        { group: "tooling", name: "pytest" },
        { group: "tooling", name: "pytest" },
        { group: "backend", name: "Spring Security" },
      ],
    });
    const groups = groupTech(data);
    expect(groups.find((g) => g.group === "tooling")?.items).toEqual([
      { label: "pytest" },
    ]);
    expect(groups.find((g) => g.group === "backend")?.items).toHaveLength(2);
  });
});

describe("TECH_GROUP", () => {
  it("classifica toda tecnologia de TECH_LABELS", () => {
    for (const id of Object.keys(TECH_LABELS) as TechId[]) {
      expect(TECH_GROUP[id], id).toBeTruthy();
    }
  });
});
