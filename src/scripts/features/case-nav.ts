/**
 * Menu "Nesta página" do estudo de caso: destaca o item da seção que está na
 * tela e mantém esse item visível na barra rolável (celulares).
 */
import { prefersReducedMotion, scrollBehavior } from "../state";

/** Faixa da tela (a partir do topo) em que a seção conta como "a atual". */
const ACTIVE_BAND = "-20% 0px -65% 0px";

export function initCaseNav() {
  const nav = document.querySelector<HTMLElement>(".case-toc");
  if (!nav) return;

  const links = [...nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
  const byId = new Map<string, HTMLAnchorElement>();
  for (const link of links) byId.set(link.hash.slice(1), link);

  const sections = [...byId.keys()]
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => el !== null);
  if (!sections.length) return;

  let current = "";

  const activate = (id: string) => {
    if (id === current) return;
    current = id;
    for (const [key, link] of byId) {
      if (key === id) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
    const active = byId.get(id);
    if (!active) return;
    // só rola a barra na horizontal: a página não se mexe
    const target =
      active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
    nav.scrollTo({
      left: Math.max(0, target),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  for (const link of links) {
    link.addEventListener("click", (e) => {
      const id = link.hash.slice(1);
      const section = document.getElementById(id);
      if (!section) return;
      e.preventDefault();
      section.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
      history.replaceState(null, "", link.hash);
      activate(id);
    });
  }

  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(
    (entries) => {
      // várias seções podem entrar de uma vez: vale a mais alta na tela
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      const first = visible[0];
      if (first) activate(first.target.id);
    },
    { rootMargin: ACTIVE_BAND },
  );
  sections.forEach((section) => io.observe(section));
}
