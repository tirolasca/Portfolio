import { scrollBehavior } from "../state";

/**
 * Botão "voltar ao topo" com anel de progresso da leitura.
 *
 * - Leituras de layout primeiro e escritas depois, uma vez por quadro (rAF).
 * - O rodapé é observado com IntersectionObserver: só medimos a posição dele
 *   enquanto está na tela, em vez de ler a geometria a cada evento de rolagem.
 * - O botão sobe via `--btt-lift` (propriedade CSS `translate`, sem layout).
 * - Ao ativar, a rolagem respeita `prefers-reduced-motion` e o foco vai para o
 *   início da página, para quem navega por teclado continuar de lá.
 */
export function initBackToTop() {
  const button = document.querySelector<HTMLAnchorElement>(".back-to-top");
  if (!button) return;

  const footer = document.querySelector<HTMLElement>(".site-footer, footer");
  const root = document.documentElement;

  /** Altura mínima de rolagem para o botão aparecer. */
  const SHOW_AFTER_PX = 300;

  let footerInView = false;
  let frame = 0;

  const update = () => {
    frame = 0;

    // leituras
    const scrollY = window.scrollY;
    const viewport = window.innerHeight;
    const scrollable = root.scrollHeight - viewport;
    const progress =
      scrollable > 0 ? Math.min(1, Math.max(0, scrollY / scrollable)) : 0;
    const lift =
      footerInView && footer
        ? Math.max(0, viewport - footer.getBoundingClientRect().top)
        : 0;

    // escritas
    button.classList.toggle(
      "visible",
      scrollY > Math.max(SHOW_AFTER_PX, viewport * 0.5),
    );
    button.style.setProperty("--btt-offset", (100 - progress * 100).toFixed(1));
    button.style.setProperty("--btt-lift", `${Math.ceil(lift)}px`);
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  if (footer && "IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      footerInView = entries.some((entry) => entry.isIntersecting);
      schedule();
    }).observe(footer);
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  update();

  button.addEventListener("click", (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: scrollBehavior() });

    // leva o foco ao início (sem rolar de novo) para teclado e leitores de tela
    const id = button.getAttribute("href")?.replace(/^#/, "");
    const target = id ? document.getElementById(id) : null;
    if (target) {
      if (!target.hasAttribute("tabindex")) {
        target.setAttribute("tabindex", "-1");
        target.addEventListener(
          "blur",
          () => target.removeAttribute("tabindex"),
          { once: true },
        );
      }
      target.focus({ preventScroll: true });
    }
  });
}
