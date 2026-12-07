import { describe, expect, it } from "vitest";
import {
  canonicalPathname,
  canUseAsOgImage,
  imageMimeType,
  isOgImageSize,
  serializeJsonLd,
  splitProjectTech,
  stripBasePath,
  truncateDescription,
} from "./seo";

describe("stripBasePath", () => {
  it("remove o prefixo de implantação", () => {
    expect(stripBasePath("/Portfolio/curriculo.html", "/Portfolio")).toBe(
      "/curriculo.html",
    );
    expect(stripBasePath("/Portfolio/_astro/a.jpeg", "/Portfolio")).toBe(
      "/_astro/a.jpeg",
    );
  });

  it("não mexe em caminhos sem o prefixo nem em URLs absolutas", () => {
    expect(stripBasePath("/og-image.jpg", "/Portfolio")).toBe("/og-image.jpg");
    expect(stripBasePath("/PortfolioX/a.jpg", "/Portfolio")).toBe(
      "/PortfolioX/a.jpg",
    );
    expect(stripBasePath("https://exemplo.com/a.jpg", "/Portfolio")).toBe(
      "https://exemplo.com/a.jpg",
    );
  });

  it("sem base (Vercel) devolve o caminho original", () => {
    expect(stripBasePath("/curriculo.html", "")).toBe("/curriculo.html");
  });

  it("a própria base vira a raiz", () => {
    expect(stripBasePath("/Portfolio", "/Portfolio")).toBe("/");
    expect(stripBasePath("/Portfolio/", "/Portfolio")).toBe("/");
  });
});

describe("canonicalPathname", () => {
  it("reduz /index.html a /", () => {
    expect(canonicalPathname("/index.html", "")).toBe("/");
    expect(canonicalPathname("/", "")).toBe("/");
  });

  it("só reduz o arquivo index.html, não nomes que terminam assim", () => {
    expect(canonicalPathname("/projetos/meu-index.html", "")).toBe(
      "/projetos/meu-index.html",
    );
    expect(canonicalPathname("/novo-index.html", "")).toBe("/novo-index.html");
  });

  it("mantém a extensão .html das demais páginas", () => {
    expect(canonicalPathname("/curriculo.html", "")).toBe("/curriculo.html");
    expect(canonicalPathname("/projetos/newelog.html", "")).toBe(
      "/projetos/newelog.html",
    );
  });

  it("funciona sob a base do GitHub Pages", () => {
    expect(canonicalPathname("/Portfolio/", "/Portfolio")).toBe("/");
    expect(canonicalPathname("/Portfolio/index.html", "/Portfolio")).toBe("/");
    expect(canonicalPathname("/Portfolio/curriculo.html", "/Portfolio")).toBe(
      "/curriculo.html",
    );
  });
});

describe("serializeJsonLd", () => {
  const data = {
    name: "</script><script>alert(1)</script>",
    nota: "a & b <!-- c --> > d",
    separadores: "linha\u2028outra\u2029fim",
    acento: "Currículo — ação",
  };

  it("não deixa caracteres que fecham o <script> na saída", () => {
    const out = serializeJsonLd(data);
    expect(out).not.toContain("<");
    expect(out).not.toContain(">");
    expect(out).not.toContain("&");
    expect(out).not.toContain("\u2028");
    expect(out).not.toContain("\u2029");
  });

  it("continua sendo JSON válido e idêntico ao original ao ser lido", () => {
    expect(JSON.parse(serializeJsonLd(data))).toEqual(data);
  });

  it("não altera dados sem caracteres especiais", () => {
    expect(serializeJsonLd({ a: 1, b: ["x"] })).toBe('{"a":1,"b":["x"]}');
  });
});

describe("truncateDescription", () => {
  it("devolve textos curtos sem alteração (normalizando espaços)", () => {
    expect(truncateDescription("  Texto   curto. ")).toBe("Texto curto.");
  });

  it("corta em palavra inteira, com reticências e dentro do limite", () => {
    const long = "palavra ".repeat(60).trim();
    const out = truncateDescription(long, 160);
    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith("…")).toBe(true);
    expect(
      out
        .slice(0, -1)
        .split(" ")
        .every((w) => w === "palavra"),
    ).toBe(true);
  });

  it("não deixa pontuação pendurada antes das reticências", () => {
    const text = `${"a".repeat(100)}, ${"b".repeat(100)}`;
    expect(truncateDescription(text, 120)).not.toMatch(/[,.;:]…$/);
  });

  it("respeita o limite mesmo sem espaços", () => {
    expect(truncateDescription("x".repeat(500), 160).length).toBe(160);
  });
});

describe("imageMimeType", () => {
  it("deduz o tipo pela extensão", () => {
    expect(imageMimeType("/og-image.jpg")).toBe("image/jpeg");
    expect(imageMimeType("/_astro/capa.abc_123.jpeg")).toBe("image/jpeg");
    expect(imageMimeType("/a.PNG")).toBe("image/png");
    expect(imageMimeType("/a.webp?v=2")).toBe("image/webp");
    expect(imageMimeType("/a.avif")).toBe("image/avif");
  });

  it("devolve undefined quando não reconhece", () => {
    expect(imageMimeType("/a.svg")).toBeUndefined();
    expect(imageMimeType("/sem-ext")).toBeUndefined();
  });
});

describe("dimensões da imagem de compartilhamento", () => {
  it("isOgImageSize exige exatamente 1200×630", () => {
    expect(isOgImageSize(1200, 630)).toBe(true);
    expect(isOgImageSize(1200, 631)).toBe(false);
    expect(isOgImageSize(1016, 581)).toBe(false);
  });

  it("canUseAsOgImage aceita só capas grandes e de proporção próxima", () => {
    // planet.webp e portfolio-gamer.webp (capas reais, 1920×1080 e 1917×931)
    expect(canUseAsOgImage(1920, 1080)).toBe(true);
    expect(canUseAsOgImage(1917, 931)).toBe(true);
    expect(canUseAsOgImage(1200, 630)).toBe(true);
    // pequena demais (o Astro não amplia)
    expect(canUseAsOgImage(1016, 581)).toBe(false);
    // proporção distante (quase quadrada / muito larga)
    expect(canUseAsOgImage(1350, 1292)).toBe(false);
    expect(canUseAsOgImage(1332, 493)).toBe(false);
    expect(canUseAsOgImage(1342, 572)).toBe(false);
  });
});

describe("splitProjectTech", () => {
  it("separa linguagens de frameworks, bancos e infraestrutura", () => {
    const { languages, keywords } = splitProjectTech([
      "java",
      "springboot",
      "typescript",
      "react",
      "docker",
      "postgresql",
      "html5",
      "css3",
    ]);
    expect(languages).toEqual(["Java", "TypeScript", "HTML5", "CSS3"]);
    expect(keywords).toEqual(["Spring Boot", "React", "Docker", "PostgreSQL"]);
  });

  it("devolve listas vazias quando não há tecnologias", () => {
    expect(splitProjectTech([])).toEqual({ languages: [], keywords: [] });
  });
});
