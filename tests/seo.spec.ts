import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type APIRequestContext } from "@playwright/test";
import { imageSize, metaValues, parseHead, type PageHead } from "./seo-helpers";

/**
 * Testes de SEO técnico. Rodam contra o build de produção (astro preview) e
 * não usam navegador nem serviços externos: o HTML é lido com o parse5, as
 * imagens têm as dimensões lidas dos bytes e a validação externa do Schema.org
 * fica como etapa complementar (ver docs).
 *
 * As páginas esperadas vêm do próprio `dist/`: toda página nova entra nos
 * testes sozinha, sem lista para manter.
 */

const SITE = "https://lucastec.vercel.app";
const DIST = join(process.cwd(), "dist");

/** Páginas que usam a imagem institucional do portfólio. */
const DEFAULT_IMAGE_PAGES = ["/", "/curriculo.html"];

/** Linguagens aceitas em `programmingLanguage` (frameworks e bancos vão em `keywords`). */
const ALLOWED_LANGUAGES = [
  "CSS3",
  "HTML5",
  "Java",
  "JavaScript",
  "Python",
  "TypeScript",
];

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return htmlFiles(full);
    return name.endsWith(".html") ? [full] : [];
  });
}

/** "/", "/curriculo.html", "/projetos/newelog.html"... a partir dos arquivos do build. */
const pagePaths = htmlFiles(DIST)
  .map((file) => file.slice(DIST.length).split("\\").join("/"))
  .map((path) => (path === "/index.html" ? "/" : path))
  .sort();

interface Page {
  path: string;
  canonical: string;
  html: string;
  head: PageHead;
}

const pages: Page[] = pagePaths.map((path) => {
  const file = path === "/" ? "/index.html" : path;
  const html = readFileSync(join(DIST, file), "utf8");
  return { path, canonical: `${SITE}${path}`, html, head: parseHead(html) };
});

const isIndexable = (p: Page) =>
  !metaValues(p.head, "name", "robots").some((r) => /noindex/i.test(r));

const indexablePages = pages.filter(isIndexable);

/** Caminho local equivalente a uma URL pública (o preview não responde como a Vercel). */
const toLocal = (url: string) => new URL(url).pathname;

const one = (head: PageHead, key: "name" | "property", name: string) => {
  const values = metaValues(head, key, name);
  expect(
    values,
    `<meta ${key}="${name}"> deve existir uma única vez`,
  ).toHaveLength(1);
  return values[0] ?? "";
};

const imageCache = new Map<string, Promise<{ type: string; buf: Buffer }>>();
function fetchImage(request: APIRequestContext, url: string) {
  const path = toLocal(url);
  let cached = imageCache.get(path);
  if (!cached) {
    cached = request.get(path).then(async (res) => {
      expect(res.status(), `${path} deve responder 200`).toBe(200);
      return {
        type: res.headers()["content-type"] ?? "",
        buf: Buffer.from(await res.body()),
      };
    });
    imageCache.set(path, cached);
  }
  return cached;
}

test("o build gerou as páginas públicas esperadas", () => {
  expect(pagePaths).toEqual(
    expect.arrayContaining(["/", "/curriculo.html", "/projetos/newelog.html"]),
  );
});

for (const page of pages) {
  const { path, canonical, head } = page;

  test(`metadados de ${path}`, () => {
    // canonical (exatamente uma, absoluta, HTTPS, no domínio oficial)
    const canonicals = head.links.filter((l) => l.rel === "canonical");
    expect(canonicals).toHaveLength(1);
    expect(canonicals[0]?.href).toBe(canonical);

    const url = new URL(canonicals[0]?.href ?? "");
    expect(url.protocol).toBe("https:");
    expect(url.hostname).toBe("lucastec.vercel.app");
    expect(url.search).toBe("");
    expect(url.hash).toBe("");
    expect(url.pathname.endsWith("/index.html")).toBe(false);

    // og:url igual à canonical
    expect(one(head, "property", "og:url")).toBe(canonical);

    // imagem institucional nas páginas gerais
    if (DEFAULT_IMAGE_PAGES.includes(path)) {
      expect(one(head, "property", "og:image")).toBe(`${SITE}/og-image.jpg`);
    }

    expect(one(head, "name", "twitter:card")).toBe("summary_large_image");

    expect(head.jsonLd).toHaveLength(1);
    expect(head.h1Count).toBe(1);
  });

  test(`título e descrição de ${path}`, () => {
    expect(head.title).toHaveLength(1);
    const title = head.title[0] ?? "";
    expect(title.trim()).toBe(title);
    expect(title.length).toBeGreaterThanOrEqual(10);
    expect(title.length).toBeLessThanOrEqual(70);

    const description = one(head, "name", "description");
    expect(description.length).toBeGreaterThanOrEqual(50);
    // os buscadores cortam a descrição por volta de 160 caracteres
    expect(description.length).toBeLessThanOrEqual(160);

    expect(one(head, "name", "robots")).toContain("index");
    expect(head.lang).toBe("pt-BR");
  });

  test(`Open Graph de ${path}`, () => {
    // nenhuma propriedade og: repetida
    const properties = head.metas
      .map((m) => m.property)
      .filter((p): p is string => !!p?.startsWith("og:"));
    expect(new Set(properties).size).toBe(properties.length);

    for (const required of [
      "og:type",
      "og:site_name",
      "og:locale",
      "og:url",
      "og:title",
      "og:description",
      "og:image",
      "og:image:type",
      "og:image:width",
      "og:image:height",
      "og:image:alt",
    ]) {
      expect(one(head, "property", required).trim()).not.toBe("");
    }

    expect(one(head, "property", "og:locale")).toBe("pt_BR");

    const image = one(head, "property", "og:image");
    expect(image.startsWith(`${SITE}/`)).toBe(true);
    expect(one(head, "property", "og:image:width")).toBe("1200");
    expect(one(head, "property", "og:image:height")).toBe("630");
  });

  test(`Twitter Cards de ${path}`, () => {
    const names = head.metas
      .map((m) => m.name)
      .filter((n): n is string => !!n?.startsWith("twitter:"));
    expect(new Set(names).size).toBe(names.length);

    expect(one(head, "name", "twitter:card")).toBe("summary_large_image");

    // consistência com o Open Graph
    expect(one(head, "name", "twitter:title")).toBe(
      one(head, "property", "og:title"),
    );
    expect(one(head, "name", "twitter:description")).toBe(
      one(head, "property", "og:description"),
    );
    expect(one(head, "name", "twitter:image")).toBe(
      one(head, "property", "og:image"),
    );
    expect(one(head, "name", "twitter:image:alt")).toBe(
      one(head, "property", "og:image:alt"),
    );

    // só contas reais do X (formato @usuario) podem aparecer aqui
    for (const key of ["twitter:site", "twitter:creator"]) {
      for (const value of metaValues(head, "name", key)) {
        expect(value).toMatch(/^@\w{1,15}$/);
      }
    }
  });

  test(`imagem de compartilhamento de ${path}`, async ({ request }) => {
    const url = one(head, "property", "og:image");
    const { type, buf } = await fetchImage(request, url);

    expect(type).toMatch(/^image\//);
    expect(type.split(";")[0]).toBe(one(head, "property", "og:image:type"));

    // dimensões reais, lidas dos bytes (não só as declaradas nas tags meta)
    expect(imageSize(buf)).toEqual({ width: 1200, height: 630 });
  });

  test(`JSON-LD de ${path}`, () => {
    const raw = head.jsonLd[0] ?? "";

    // JSON-LD seguro: nada que possa fechar o <script> antes da hora
    expect(raw).not.toMatch(/[<>&]/);

    const data = JSON.parse(raw) as {
      "@context"?: string;
      "@graph"?: Record<string, unknown>[];
    };
    expect(data["@context"]).toBe("https://schema.org");

    const graph = data["@graph"] ?? [];
    expect(Array.isArray(graph)).toBe(true);

    const typesOf = (node: Record<string, unknown>) =>
      [node["@type"]].flat().filter((t): t is string => typeof t === "string");
    const byType = (type: string) =>
      graph.filter((node) => typesOf(node).includes(type));

    // tipos esperados, cada um uma vez
    for (const type of ["WebSite", "Person", "WebPage"]) {
      expect(byType(type), `${type} deve existir uma única vez`).toHaveLength(
        1,
      );
    }

    // @id únicos e toda referência { "@id": ... } aponta para um nó do grafo
    const ids = graph.flatMap((n) =>
      typeof n["@id"] === "string" ? [n["@id"]] : [],
    );
    expect(new Set(ids).size).toBe(ids.length);

    const references: string[] = [];
    const collect = (value: unknown, top = true) => {
      if (Array.isArray(value)) return value.forEach((v) => collect(v, false));
      if (value && typeof value === "object") {
        const entries = Object.entries(value);
        if (!top && entries.length === 1 && entries[0]?.[0] === "@id") {
          references.push(String(entries[0][1]));
        }
        entries.forEach(([, v]) => collect(v, false));
      }
    };
    graph.forEach((n) => collect(n));
    expect(references.length).toBeGreaterThan(0);
    for (const ref of references) expect(ids).toContain(ref);

    const website = byType("WebSite")[0] ?? {};
    const person = byType("Person")[0] ?? {};
    const webpage = byType("WebPage")[0] ?? {};

    // WebSite
    expect(website["@id"]).toBe(`${SITE}/#website`);
    expect(website.url).toBe(`${SITE}/`);
    expect(website.inLanguage).toBe("pt-BR");
    expect(String(website.name ?? "")).not.toBe("");
    expect(website.publisher).toEqual({ "@id": person["@id"] });

    // Person (a foto é sempre a imagem institucional, em qualquer página)
    expect(person["@id"]).toBe(`${SITE}/#person`);
    expect(person.name).toBe("Lucas Santos");
    expect(String(person.jobTitle ?? "")).not.toBe("");
    expect(person.url).toBe(`${SITE}/`);
    expect(person.image).toBe(`${SITE}/og-image.jpg`);
    const sameAs = person.sameAs as string[];
    expect(sameAs.length).toBeGreaterThanOrEqual(2);
    for (const link of sameAs) expect(new URL(link).protocol).toBe("https:");
    expect(sameAs.some((l) => l.startsWith("https://github.com/"))).toBe(true);
    expect(
      sameAs.some((l) => {
        const host = new URL(l).hostname.toLowerCase();
        return host === "linkedin.com" || host.endsWith(".linkedin.com");
      }),
    ).toBe(true);

    // WebPage: coerente com o que o visitante e os buscadores veem
    expect(webpage["@id"]).toBe(`${canonical}#webpage`);
    expect(webpage.url).toBe(canonical);
    expect(webpage.name).toBe(head.title[0]);
    expect(webpage.description).toBe(one(head, "name", "description"));
    expect(webpage.inLanguage).toBe("pt-BR");
    expect(webpage.isPartOf).toEqual({ "@id": website["@id"] });
    expect(webpage.about).toEqual({ "@id": person["@id"] });
    expect(webpage.primaryImageOfPage).toMatchObject({
      "@type": "ImageObject",
      url: one(head, "property", "og:image"),
      width: 1200,
      height: 630,
    });

    // o nome que aparece no JSON-LD também aparece na página
    expect(page.html).toContain(String(person.name));

    if (!path.startsWith("/projetos/")) {
      expect(byType("BreadcrumbList")).toHaveLength(0);
      return;
    }

    // páginas de projeto: BreadcrumbList + SoftwareSourceCode ligados ao WebPage
    expect(byType("BreadcrumbList")).toHaveLength(1);
    expect(byType("SoftwareSourceCode")).toHaveLength(1);
    const breadcrumb = byType("BreadcrumbList")[0] ?? {};
    const code = byType("SoftwareSourceCode")[0] ?? {};

    const items = breadcrumb.itemListElement as {
      position: number;
      name: string;
      item: string;
    }[];
    expect(items.map((i) => i.position)).toEqual(
      items.map((_, index) => index + 1),
    );
    for (const item of items) {
      expect(item.name.trim()).not.toBe("");
      expect(new URL(item.item).origin).toBe(SITE);
    }
    expect(items.at(-1)?.item).toBe(canonical);

    expect(webpage.breadcrumb).toEqual({ "@id": breadcrumb["@id"] });
    expect(webpage.mainEntity).toEqual({ "@id": code["@id"] });

    expect(code.url).toBe(canonical);
    expect(String(code.name ?? "")).not.toBe("");
    expect(String(code.description ?? "")).not.toBe("");
    expect(String(code.codeRepository)).toMatch(/^https:\/\/github\.com\//);
    expect(code.author).toEqual({ "@id": person["@id"] });

    // só linguagens de verdade em programmingLanguage; o resto vai em keywords
    for (const language of [code.programmingLanguage ?? []].flat()) {
      expect(ALLOWED_LANGUAGES).toContain(language);
    }
    for (const keyword of [code.keywords ?? []].flat()) {
      expect(typeof keyword).toBe("string");
    }
  });
}

test("canonical, título e descrição não se repetem entre páginas", () => {
  for (const pick of [
    (p: Page) => p.canonical,
    (p: Page) => p.head.title[0] ?? "",
    (p: Page) => metaValues(p.head, "name", "description")[0] ?? "",
  ]) {
    const values = indexablePages.map(pick);
    expect(new Set(values).size).toBe(values.length);
  }
});

test("sitemap-index.xml responde e aponta para o sitemap correto", async ({
  request,
}) => {
  const response = await request.get("/sitemap-index.xml");
  expect(response.status()).toBe(200);

  const xml = await response.text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1] ?? "");
  expect(locs).toContain(`${SITE}/sitemap-0.xml`);

  for (const loc of locs) {
    expect(loc.startsWith(`${SITE}/`)).toBe(true);
    expect((await request.get(toLocal(loc))).status()).toBe(200);
  }
});

test("sitemap e robots", async ({ request }) => {
  const sitemapResponse = await request.get("/sitemap-0.xml");

  expect(sitemapResponse.status()).toBe(200);

  const sitemap = await sitemapResponse.text();

  expect(sitemap).toContain(`<loc>${SITE}/</loc>`);
  expect(sitemap).toContain(`<loc>${SITE}/curriculo.html</loc>`);
  expect(sitemap).toContain(`<loc>${SITE}/projetos/newelog.html</loc>`);

  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (m) => m[1] ?? "",
  );

  // sem duplicatas
  expect(new Set(urls).size).toBe(urls.length);

  // formato: HTTPS, domínio oficial, "/" ou ".html", sem query nem fragmento
  for (const loc of urls) {
    const url = new URL(loc);
    expect(url.origin).toBe(SITE);
    expect(url.search + url.hash).toBe("");
    expect(url.pathname.endsWith("/") || url.pathname.endsWith(".html")).toBe(
      true,
    );
    expect(url.pathname.endsWith("/index.html")).toBe(false);
  }

  // as mesmas páginas das canonicals: nada faltando e nada sobrando
  expect([...urls].sort()).toEqual(
    indexablePages.map((p) => p.canonical).sort(),
  );

  // cada URL do sitemap existe (sem 404 nem redirecionamento)
  for (const loc of urls) {
    const res = await request.get(toLocal(loc), { maxRedirects: 0 });
    expect(res.status(), `${loc} deve responder 200`).toBe(200);
  }

  const robotsResponse = await request.get("/robots.txt");

  expect(robotsResponse.status()).toBe(200);

  const robots = await robotsResponse.text();

  expect(robots).toContain(
    "Sitemap: https://lucastec.vercel.app/sitemap-index.xml",
  );
  expect(robots.match(/^Sitemap:/gim)).toHaveLength(1);
  expect(robots).not.toMatch(/^Disallow:\s*\/\s*$/m);
});
