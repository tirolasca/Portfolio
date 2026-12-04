import { getCollection, type CollectionEntry } from "astro:content";
import { plainText } from "./plain-text";
import { sitePath } from "./site-path";

export { plainText };

export type Project = CollectionEntry<"projects">;

/** Projetos na ordem definida pelo campo `order`. */
export async function getProjects(): Promise<Project[]> {
  const entries = await getCollection("projects");
  return entries.sort((a, b) => a.data.order - b.data.order);
}

/** Link interno da página de estudo de caso, respeitando a base de publicação. */
export const projectHref = (id: string): string =>
  sitePath(`/projetos/${id}.html`);
