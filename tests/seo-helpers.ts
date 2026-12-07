import { parse } from "parse5";

/**
 * Utilitários dos testes de SEO. Tudo roda sem navegador: o HTML publicado é
 * lido com o parse5 (já usado no projeto) e as imagens têm as dimensões lidas
 * direto dos bytes, sem depender de serviços externos.
 */

interface HtmlNode {
  nodeName: string;
  attrs?: { name: string; value: string }[];
  childNodes?: HtmlNode[];
  value?: string;
}

export interface PageHead {
  /** conteúdo do <title> */
  title: string[];
  /** cada <meta>, com os atributos em um objeto */
  metas: Record<string, string>[];
  /** cada <link>, com os atributos em um objeto */
  links: Record<string, string>[];
  /** texto de cada <script type="application/ld+json"> (como está no HTML) */
  jsonLd: string[];
  /** quantidade de <h1> no documento */
  h1Count: number;
  /** atributo lang do <html> */
  lang: string | undefined;
}

const attrsOf = (node: HtmlNode): Record<string, string> =>
  Object.fromEntries((node.attrs ?? []).map((a) => [a.name, a.value]));

const textOf = (node: HtmlNode): string =>
  (node.childNodes ?? []).map((c) => c.value ?? "").join("");

export function parseHead(html: string): PageHead {
  const head: PageHead = {
    title: [],
    metas: [],
    links: [],
    jsonLd: [],
    h1Count: 0,
    lang: undefined,
  };

  const visit = (node: HtmlNode) => {
    const attrs = attrsOf(node);
    switch (node.nodeName) {
      case "html":
        head.lang = attrs.lang;
        break;
      case "title":
        head.title.push(textOf(node));
        break;
      case "meta":
        head.metas.push(attrs);
        break;
      case "link":
        head.links.push(attrs);
        break;
      case "h1":
        head.h1Count += 1;
        break;
      case "script":
        if (attrs.type === "application/ld+json")
          head.jsonLd.push(textOf(node));
        break;
    }
    node.childNodes?.forEach(visit);
  };

  visit(parse(html) as unknown as HtmlNode);
  return head;
}

/** Valores de `<meta {key}="{name}">` (property para Open Graph, name para o resto). */
export function metaValues(
  head: PageHead,
  key: "name" | "property",
  name: string,
): string[] {
  return head.metas.filter((m) => m[key] === name).map((m) => m.content ?? "");
}

/** Dimensões reais de uma imagem JPEG, PNG ou WebP, lidas dos bytes. */
export function imageSize(buf: Buffer): { width: number; height: number } {
  // PNG: assinatura de 8 bytes + bloco de cabeçalho
  if (buf.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }

  // JPEG: percorre os segmentos até achar um SOF (start of frame)
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buf.length) {
      if (buf[offset] !== 0xff) throw new Error("JPEG inválido");
      const marker = buf[offset + 1] ?? 0;
      if (marker === 0xff) {
        offset += 1;
        continue;
      }
      const isStandalone =
        marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8);
      if (isStandalone) {
        offset += 2;
        continue;
      }
      const isSof =
        marker >= 0xc0 &&
        marker <= 0xcf &&
        ![0xc4, 0xc8, 0xcc].includes(marker);
      if (isSof) {
        return {
          height: buf.readUInt16BE(offset + 5),
          width: buf.readUInt16BE(offset + 7),
        };
      }
      offset += 2 + buf.readUInt16BE(offset + 2);
    }
    throw new Error("JPEG sem cabeçalho de dimensões");
  }

  // WebP: RIFF....WEBP + chunk VP8 / VP8L / VP8X
  if (
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  ) {
    const chunk = buf.toString("ascii", 12, 16);
    if (chunk === "VP8 ") {
      return {
        width: buf.readUInt16LE(26) & 0x3fff,
        height: buf.readUInt16LE(28) & 0x3fff,
      };
    }
    if (chunk === "VP8L") {
      const b = (i: number) => buf[i] ?? 0;
      return {
        width: 1 + (((b(22) & 0x3f) << 8) | b(21)),
        height:
          1 + (((b(24) & 0x0f) << 10) | (b(23) << 2) | ((b(22) & 0xc0) >> 6)),
      };
    }
    if (chunk === "VP8X") {
      return {
        width: 1 + buf.readUIntLE(24, 3),
        height: 1 + buf.readUIntLE(27, 3),
      };
    }
  }

  throw new Error("formato de imagem não suportado (use JPEG, PNG ou WebP)");
}
