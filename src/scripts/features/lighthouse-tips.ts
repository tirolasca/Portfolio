/**
 * Explicações dos indicadores do Lighthouse.
 *
 * No desktop o CSS já mostra a explicação ao passar o mouse e ao focar com o
 * teclado. Este módulo acrescenta o toque (celular, onde o foco não é confiável)
 * e o fechamento com Esc ou clique fora. O texto fica sempre no HTML e é lido
 * pelo leitor de tela por `aria-describedby`.
 */
export function initLighthouseTips() {
  const gauges = Array.from(
    document.querySelectorAll<HTMLElement>(".lh-gauge"),
  );
  if (!gauges.length) return;

  const closeAll = (except?: HTMLElement) => {
    for (const gauge of gauges) {
      if (gauge !== except) gauge.classList.remove("open");
    }
  };

  for (const gauge of gauges) {
    const trigger = gauge.querySelector<HTMLButtonElement>(".lh-trigger");
    trigger?.addEventListener("click", () => {
      const willOpen = !gauge.classList.contains("open");
      closeAll(gauge);
      gauge.classList.toggle("open", willOpen);
    });
  }

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    if (!event.target.closest(".lh-gauge")) closeAll();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const open = gauges.find((gauge) => gauge.classList.contains("open"));
    if (!open) return;
    closeAll();
    open.querySelector<HTMLButtonElement>(".lh-trigger")?.focus();
  });
}
