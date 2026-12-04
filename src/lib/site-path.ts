/**
 * Constrói caminhos internos respeitando a base do destino de publicação.
 *
 * Vercel: /
 * GitHub Pages: /Portfolio/
 */
export function sitePath(path: string): string {
  const base = import.meta.env.BASE_URL;
  const normalized = path.replace(/^\/+/, "");

  return `${base}${normalized}`;
}
