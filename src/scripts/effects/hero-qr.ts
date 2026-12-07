/**
 * O QR code só aparece quando a foto do hero "vira" (hover, toque ou foco).
 * Antes ele vinha numa variável CSS do <body> e era baixado (34 KB) no
 * carregamento, mesmo invisível. Agora a variável só é definida na primeira
 * intenção de uso, ou, se a pessoa não interagir, 10 s depois (ocioso), para
 * já estar no cache quando ela chegar.
 */
const PRELOAD_DELAY_MS = 10_000;

export function initHeroQr() {
  const url = document.body.dataset.heroQr;
  const target = document.querySelector<HTMLElement>(".hero-container");
  if (!url || !target) return;

  const events = ["pointerenter", "touchstart", "focusin", "click"] as const;
  let loaded = false;

  const load = () => {
    if (loaded) return;
    loaded = true;
    events.forEach((name) => target.removeEventListener(name, load));
    document.body.style.setProperty("--hero-qr-code", `url("${url}")`);
  };

  events.forEach((name) =>
    target.addEventListener(name, load, { passive: true }),
  );

  setTimeout(() => {
    if ("requestIdleCallback" in window) window.requestIdleCallback(load);
    else load();
  }, PRELOAD_DELAY_MS);
}
