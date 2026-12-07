import { TECH_LABELS, type TechId } from "./project-schema";

/** Imagem de compartilhamento padrão (1200×630), usada quando a página não tem a sua. */
export const DEFAULT_OG_IMAGE = "/og-image.jpg";

/** Dimensões reais exigidas das imagens de compartilhamento (og:image / twitter:image). */
export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;

/**
 * Remove o prefixo de implantação de um caminho público.
 * Ex.: ("/Portfolio/curriculo.html", "/Portfolio") -> "/curriculo.html".
 * Valores sem barra inicial (URLs absolutas) passam sem alteração.
 */
export function stripBasePath(path: string, basePath: string): string {
  if (!path.startsWith("/") || basePath === "") return path;
  if (path === basePath) return "/";
  return path.startsWith(`${basePath}/`) ? path.slice(basePath.length) : path;
}

/**
 * Caminho canônico de uma página: sem a base de implantação e com "/index.html"
 * reduzido a "/". Só o arquivo "index.html" é reduzido: um "foo-index.html"
 * continua intacto.
 */
export function canonicalPathname(pathname: string, basePath: string): string {
  const path = stripBasePath(pathname, basePath).replace(/\/index\.html$/, "/");
  return path === "" ? "/" : path;
}

/**
 * Serializa JSON-LD para dentro de um <script>. Escapa "<", ">" e "&" (evita
 * fechar o script antes da hora com "</script>" ou "<!--") e os separadores de
 * linha U+2028/U+2029. O resultado continua sendo JSON válido.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/**
 * Resume um texto para a meta description (os buscadores cortam por volta de
 * 160 caracteres). Corta na última palavra inteira e acrescenta "…". Textos que
 * já cabem passam sem alteração.
 */
export function truncateDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;

  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  const base = lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut;
  return `${base.replace(/[\s,.;:!?—–-]+$/, "")}…`;
}

/** Tipo MIME de uma imagem de compartilhamento, a partir da extensão. */
export function imageMimeType(path: string): string | undefined {
  const ext = /\.([a-z0-9]+)(?:[?#].*)?$/i.exec(path)?.[1]?.toLowerCase();
  switch (ext) {
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "png":
      return "image/png";
    case "webp":
      return "image/webp";
    case "avif":
      return "image/avif";
    default:
      return undefined;
  }
}

/** A imagem tem exatamente as dimensões exigidas para compartilhamento? */
export function isOgImageSize(width: number, height: number): boolean {
  return width === OG_IMAGE_SIZE.width && height === OG_IMAGE_SIZE.height;
}

/**
 * Uma capa só vira imagem de compartilhamento automática se der para chegar a
 * 1200×630 reais: o Astro não amplia imagens, então a capa precisa ter pelo
 * menos 1200×630 e uma proporção entre 1,6 e 2,2 (sem cortar demais). As demais
 * usam a imagem padrão ou um `ogImage` próprio, feito à mão.
 */
export function canUseAsOgImage(width: number, height: number): boolean {
  const ratio = width / height;
  return (
    width >= OG_IMAGE_SIZE.width &&
    height >= OG_IMAGE_SIZE.height &&
    ratio >= 1.6 &&
    ratio <= 2.2
  );
}

/** Tecnologias que são linguagens de verdade (valem para `programmingLanguage`). */
const SCHEMA_LANGUAGES = [
  "css3",
  "html5",
  "java",
  "javascript",
  "python",
  "typescript",
] as const satisfies readonly TechId[];

/**
 * Separa as tecnologias de um projeto: linguagens vão para `programmingLanguage`
 * e o restante (bancos, frameworks, infraestrutura) para `keywords`. Listar
 * "Docker" ou "MongoDB" como linguagem de programação seria incorreto.
 */
export function splitProjectTech(tech: readonly TechId[]): {
  languages: string[];
  keywords: string[];
} {
  const languages: string[] = [];
  const keywords: string[] = [];

  for (const id of tech) {
    const isLanguage = (SCHEMA_LANGUAGES as readonly string[]).includes(id);
    (isLanguage ? languages : keywords).push(TECH_LABELS[id]);
  }

  return { languages, keywords };
}
