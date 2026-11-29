/**
 * Barra de leitura + barra de rolagem que aparece só durante a rolagem.
 *
 * - Um único tratador passivo; o trabalho roda uma vez por quadro (rAF), com
 *   as leituras de layout antes das escritas.
 * - A barra de leitura anima `transform` (não `width`).
 * - Em telas de toque a barra nativa já é de sobreposição: nada de alternar
 *   classes no <html> a cada evento (no iOS isso custava estilo a cada quadro).
 * - A navegação por seções (pontos laterais) usa IntersectionObserver em
 *   `side-nav.ts`, então não mede o layout aqui.
 */
export function initScrollProgress() {
  const progress = document.getElementById("reading-progress");
  const root = document.documentElement;
  const hasHover = window.matchMedia("(hover: hover)").matches;

  let hideTimer: ReturnType<typeof setTimeout> | undefined;
  let frame = 0;

  const update = () => {
    frame = 0;
    if (!progress) return;

    // leituras
    const scrolled = root.scrollTop || document.body.scrollTop;
    const scrollable = root.scrollHeight - root.clientHeight;

    // escritas
    const ratio =
      scrollable > 0 ? Math.min(1, Math.max(0, scrolled / scrollable)) : 0;
    progress.style.setProperty("--progress", ratio.toFixed(4));
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!frame) frame = requestAnimationFrame(update);

      if (hasHover) {
        root.classList.add("show-scrollbar");
        clearTimeout(hideTimer);
        hideTimer = setTimeout(
          () => root.classList.remove("show-scrollbar"),
          800,
        );
      }
    },
    { passive: true },
  );
}
