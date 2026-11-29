import { scrollBehavior } from "../state";

const NAV_SECTIONS_INDEX = [
  { id: "home", label: "Início", icon: "fa-house" },
  { id: "titulo", label: "Skills", icon: "fa-bolt" },
  { id: "projetos", label: "Projetos", icon: "fa-rocket" },
  { id: "metricas", label: "Métricas", icon: "fa-chart-line" },
  { id: "contato", label: "Contato", icon: "fa-envelope" },
];

const NAV_SECTIONS_CURI = [
  { id: "top", label: "Resumo", icon: "fa-user" },
  { id: "formacao", label: "Formação", icon: "fa-graduation-cap" },
  { id: "experiencias", label: "Experiências", icon: "fa-briefcase" },
  { id: "projetos", label: "Projetos", icon: "fa-rocket" },
  { id: "swot", label: "SWOT", icon: "fa-brain" },
];

export function initSideNavDots() {
  const isCuri = !!document.querySelector<HTMLElement>(".curriculo-page");
  const list = isCuri ? NAV_SECTIONS_CURI : NAV_SECTIONS_INDEX;

  const nav = document.createElement("nav");
  nav.className = "side-nav-dots";
  nav.setAttribute("aria-label", "Navegação por seção");

  list.forEach(({ id, label }) => {
    const target = document.getElementById(id);
    if (!target) return;
    const dot = document.createElement("a");
    dot.className = "side-dot";
    dot.href = `#${id}`;
    dot.dataset.label = label;
    dot.setAttribute("aria-label", label);
    dot.addEventListener("click", (e) => {
      e.preventDefault();
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: scrollBehavior() });
    });
    nav.appendChild(dot);
  });
  document.body.appendChild(nav);

  const bar = document.createElement("nav");
  bar.className = "side-nav-mobile-bar";
  bar.setAttribute("aria-label", "Navegação mobile");

  list.forEach(({ id, label, icon }) => {
    const target = document.getElementById(id);
    if (!target) return;
    const btn = document.createElement("button");
    btn.className = "nav-mobile-btn";
    btn.dataset.id = id;
    btn.setAttribute("aria-label", label);
    btn.innerHTML = `<i class="fa-solid ${icon}" aria-hidden="true"></i><span>${label}</span>`;
    btn.addEventListener("click", () => {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: scrollBehavior() });
    });
    bar.appendChild(btn);
  });
  document.body.appendChild(bar);

  observeActiveSection(list.map(({ id }) => id));
}

/**
 * Marca a seção "ativa" (a que toca a metade de cima da tela) com
 * IntersectionObserver: o navegador avisa só quando algo muda, em vez de
 * medir cada seção a cada evento de rolagem.
 */
function observeActiveSection(ids: string[]) {
  if (!("IntersectionObserver" in window)) return;

  const dots = new Map<string, HTMLAnchorElement>();
  const buttons = new Map<string, HTMLElement>();
  document.querySelectorAll<HTMLAnchorElement>(".side-dot").forEach((dot) => {
    const id = dot.getAttribute("href")?.slice(1);
    if (id) dots.set(id, dot);
  });
  document.querySelectorAll<HTMLElement>(".nav-mobile-btn").forEach((btn) => {
    if (btn.dataset.id) buttons.set(btn.dataset.id, btn);
  });

  const labelTimers = new Map<string, ReturnType<typeof setTimeout>>();

  const setActive = (id: string, active: boolean) => {
    buttons.get(id)?.classList.toggle("active", active);

    const dot = dots.get(id);
    if (!dot) return;
    if (active) {
      if (dot.classList.contains("active")) return;
      dot.classList.add("active", "show-label");
      clearTimeout(labelTimers.get(id));
      labelTimers.set(
        id,
        setTimeout(() => dot.classList.remove("show-label"), 3000),
      );
    } else {
      dot.classList.remove("active", "show-label");
    }
  };

  // faixa observada = metade de cima da tela (mesma regra de antes:
  // topo da seção acima do meio da tela e base abaixo do topo)
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        setActive(entry.target.id, entry.isIntersecting);
    },
    { rootMargin: "0px 0px -50% 0px" },
  );

  ids.forEach((id) => {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });
}
