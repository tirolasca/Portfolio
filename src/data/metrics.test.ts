import { describe, expect, it } from "vitest";
import {
  lighthouseCategories,
  lighthouseExplanations,
  lighthouseGapNotes,
  lighthousePages,
  metricBadgeGroups,
  openssfBestPractices,
  resolveBadges,
} from "./metrics";

describe("dados de métricas", () => {
  it("todos os badges dos grupos existem em skills.ts", () => {
    for (const group of metricBadgeGroups) {
      expect(() => resolveBadges(group.names)).not.toThrow();
      expect(resolveBadges(group.names)).toHaveLength(group.names.length);
    }
  });

  it("resolveBadges falha com nome inexistente", () => {
    expect(() => resolveBadges(["Tecnologia Inventada"])).toThrow(/não existe/);
  });

  it("não repete badge dentro do mesmo grupo", () => {
    for (const group of metricBadgeGroups) {
      const lower = group.names.map((name) => name.toLowerCase());
      expect(new Set(lower).size).toBe(lower.length);
    }
  });

  it("notas do Lighthouse ficam entre 0 e 100 e cobrem as 4 categorias", () => {
    for (const page of lighthousePages) {
      for (const { key } of lighthouseCategories) {
        const value = page.scores[key];
        expect(Number.isInteger(value)).toBe(true);
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(100);
      }
    }
  });

  it("OpenSSF: critérios atendidos não passam do total", () => {
    expect(openssfBestPractices.criteriaMet).toBeLessThanOrEqual(
      openssfBestPractices.criteriaTotal,
    );
  });

  it("toda categoria tem explicação completa", () => {
    for (const { key } of lighthouseCategories) {
      const text = lighthouseExplanations[key];
      for (const field of ["what", "measures", "perfect", "improve"] as const)
        expect(text[field].length).toBeGreaterThan(20);
    }
  });

  it("toda nota abaixo de 100 tem uma explicação com evidência, e só elas", () => {
    const expected = new Set<string>();
    for (const page of lighthousePages) {
      for (const { key } of lighthouseCategories) {
        if (page.scores[key] < 100) expected.add(`${page.id}:${key}`);
      }
    }
    expect(new Set(Object.keys(lighthouseGapNotes))).toEqual(expected);
    for (const note of Object.values(lighthouseGapNotes)) {
      expect(note.why.length).toBeGreaterThan(20);
      expect(note.evidence).toMatch(/^docs\//);
    }
  });
});
