import { prefersReducedMotion } from "../state";

/** Distância (px) da borda inferior da tela para disparar a animação. */
const OFFSET = 50;

/**
 * Revela elementos `[data-reveal]` quando entram na tela (IntersectionObserver).
 * Valores: fade-up | fade-right | fade-left | zoom-in. Atraso opcional: data-reveal-delay="200".
 */
export function initReveal() {
  const items = document.querySelectorAll<HTMLElement>("[data-reveal]");
  if (!items.length) return;
  if (prefersReducedMotion || !("IntersectionObserver" in window)) return;

  items.forEach((el) => {
    const delay = el.dataset.revealDelay;
    if (delay) el.style.setProperty("--reveal-delay", `${delay}ms`);
  });

  // A decisão "está acima da dobra?" vem da PRIMEIRA entrega do observer, que o
  // navegador calcula depois do primeiro layout, no passo de renderização.
  // Medir com `getBoundingClientRect()` aqui forçava um layout síncrono logo
  // no início do carregamento (o "forced reflow" do Lighthouse).
  let decided = false;
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (!decided) {
          // Só anima o que está abaixo da primeira tela: o conteúdo inicial
          // nunca fica escondido esperando o JS (isso atrasaria o LCP).
          const fold = entry.rootBounds?.bottom ?? window.innerHeight - OFFSET;
          if (entry.isIntersecting || entry.boundingClientRect.top < fold) {
            io.unobserve(el);
            el.removeAttribute("data-reveal");
          }
          continue;
        }
        if (!entry.isIntersecting) continue;
        io.unobserve(el);
        el.classList.add("is-visible");
        release(el);
      }
      if (!decided) {
        decided = true;
        // `.js` só entra depois da decisão acima (não esconde nada antes da hora)
        document.documentElement.classList.add("js");
      }
    },
    { rootMargin: `0px 0px -${OFFSET}px 0px` },
  );

  items.forEach((el) => io.observe(el));
}

/** Ao fim da animação devolve o elemento ao CSS normal (sem conflito com :hover/transform). */
function release(el: HTMLElement) {
  function done() {
    clearTimeout(timer);
    el.removeEventListener("transitionend", onEnd);
    el.removeAttribute("data-reveal");
    el.classList.remove("is-visible");
    el.style.removeProperty("--reveal-delay");
  }
  function onEnd(e: TransitionEvent) {
    if (e.target === el && e.propertyName === "opacity") done();
  }
  el.addEventListener("transitionend", onEnd);
  const timer = setTimeout(done, 2500); // garantia caso a transição não dispare
}
