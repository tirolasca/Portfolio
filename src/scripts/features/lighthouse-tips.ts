/**
 * Explicações dos indicadores do Lighthouse.
 *
 * O cartão é um popover (camada superior do navegador), então não é cortado
 * pelo card nem coberto por outros elementos. Aqui ele é aberto por mouse,
 * foco de teclado e toque, e posicionado dentro da tela. O texto fica sempre no
 * HTML e é lido pelo leitor de tela por `aria-describedby`.
 *
 * - Mouse: abre ao passar; clicar fixa o cartão aberto.
 * - Teclado: abre ao focar o indicador; Esc fecha.
 * - Toque: um toque abre e fixa; outro toque, ou tocar fora, fecha.
 */
import { computePlacement } from "./lighthouse-placement";

const HIDE_DELAY_MS = 120;

export function initLighthouseTips() {
  const gauges = Array.from(
    document.querySelectorAll<HTMLElement>(".lh-gauge"),
  );
  if (!gauges.length || typeof HTMLElement.prototype.showPopover !== "function")
    return;

  let current: HTMLElement | null = null;
  let pinned = false;
  let timer: number | undefined;
  let skipFocus = false;

  const parts = (gauge: HTMLElement) => ({
    trigger: gauge.querySelector<HTMLElement>(".lh-trigger"),
    tip: gauge.querySelector<HTMLElement>(".lh-tip"),
  });

  /** Posiciona o cartão sem cobrir o indicador e dentro da tela (ver lighthouse-placement.ts). */
  const place = (gauge: HTMLElement) => {
    const { trigger, tip } = parts(gauge);
    if (!trigger || !tip) return;
    // mede com a altura natural, antes de limitar pelo espaço disponível
    tip.style.removeProperty("--lh-max-h");
    const result = computePlacement(
      trigger.getBoundingClientRect(),
      { width: tip.offsetWidth, height: tip.offsetHeight },
      { width: window.innerWidth, height: window.innerHeight },
    );
    tip.style.setProperty("--lh-max-h", `${Math.floor(result.maxHeight)}px`);
    tip.style.left = `${result.left}px`;
    tip.style.top = `${result.top}px`;
    tip.dataset["side"] = result.side;
  };

  const reposition = () => {
    if (current) place(current);
  };

  const hide = () => {
    window.clearTimeout(timer);
    if (!current) return;
    const { tip } = parts(current);
    if (tip?.matches(":popover-open")) tip.hidePopover();
    current.classList.remove("open");
    current = null;
    pinned = false;
    window.removeEventListener("scroll", reposition);
    window.removeEventListener("resize", reposition);
  };

  const show = (gauge: HTMLElement) => {
    window.clearTimeout(timer);
    if (current === gauge) return;
    hide();
    const { tip } = parts(gauge);
    if (!tip) return;
    tip.showPopover();
    gauge.classList.add("open");
    current = gauge;
    place(gauge);
    window.addEventListener("scroll", reposition, { passive: true });
    window.addEventListener("resize", reposition);
  };

  const scheduleHide = () => {
    window.clearTimeout(timer);
    if (pinned) return;
    timer = window.setTimeout(hide, HIDE_DELAY_MS);
  };

  for (const gauge of gauges) {
    const { trigger, tip } = parts(gauge);
    if (!trigger || !tip) continue;

    const isMouse = (event: PointerEvent) => event.pointerType === "mouse";
    gauge.addEventListener("pointerenter", (event) => {
      if (isMouse(event)) show(gauge);
    });
    gauge.addEventListener("pointerleave", (event) => {
      if (isMouse(event)) scheduleHide();
    });
    tip.addEventListener("pointerenter", () => window.clearTimeout(timer));
    tip.addEventListener("pointerleave", (event) => {
      if (isMouse(event)) scheduleHide();
    });

    trigger.addEventListener("focus", () => {
      if (!skipFocus) show(gauge);
    });
    trigger.addEventListener("blur", () => {
      if (!pinned) scheduleHide();
    });

    trigger.addEventListener("click", () => {
      if (current === gauge && pinned) {
        hide();
      } else {
        show(gauge);
        pinned = true;
      }
    });
  }

  document.addEventListener("click", (event) => {
    if (!current || !(event.target instanceof Element)) return;
    if (event.target.closest(".lh-gauge, .lh-tip")) return;
    hide();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !current) return;
    const { trigger } = parts(current);
    hide();
    skipFocus = true;
    trigger?.focus({ preventScroll: true });
    skipFocus = false;
  });
}
