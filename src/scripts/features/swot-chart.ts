import {
  Chart,
  Filler,
  LineElement,
  PointElement,
  RadarController,
  RadialLinearScale,
  Tooltip,
  type ChartType,
  type TooltipPositionerFunction,
} from "chart.js";
import { prefersReducedMotion } from "../state";

// Registra só o que o radar usa (em vez de `chart.js/auto`, que traz todos os
// tipos de gráfico): o chunk cai de ~200 KB para ~a metade.
Chart.register(
  RadarController,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
);

/** Afastamento (px) entre o ponto do radar e o tooltip, no sentido do centro para fora. */
const TOOLTIP_OFFSET = 34;

/**
 * Posiciona o tooltip FORA do radar, na direção ponto→borda, em vez de sobre o
 * ponto/cursor. O Chart.js mantém o resultado dentro do canvas, então não corta
 * nas bordas. Serve ao mouse, ao toque e ao teclado (que não têm cursor).
 */
const outward: TooltipPositionerFunction<ChartType> = function (items) {
  const el = items[0]?.element;
  const scale = this.chart.scales["r"] as
    (typeof this.chart.scales)[string] | undefined;

  if (!el || !scale) return false;

  const cx = (scale.left + scale.right) / 2;
  const cy = (scale.top + scale.bottom) / 2;
  const dx = el.x - cx;
  const dy = el.y - cy;
  const len = Math.hypot(dx, dy) || 1;

  return {
    x: el.x + (dx / len) * TOOLTIP_OFFSET,
    y: el.y + (dy / len) * TOOLTIP_OFFSET,
  };
};

Tooltip.positioners["outward"] = outward;

declare module "chart.js" {
  interface TooltipPositionerMap {
    outward: TooltipPositionerFunction<ChartType>;
  }
}

/** `canvas.chart` expõe a instância (usado pelos testes E2E). */
type SwotCanvas = HTMLCanvasElement & { chart?: Chart | undefined };

const LABELS = [
  "Frontend",
  "Backend",
  "APIs",
  "Banco de Dados",
  "Cloud",
  "DevOps",
  "Mobile",
  "IA & Automação",
];
/**
 * Autoavaliação de 0 a 10, na mesma ordem de LABELS. Só mudam aqui as áreas com
 * evidência verificável neste repositório; as demais ficam como estavam e não
 * devem ser alteradas sem evidência em algum projeto.
 *
 * - Frontend 9: Astro 7 + TypeScript estrito, CSS modular com dois temas,
 *   acessibilidade verificada com axe (Playwright), Lighthouse 97–100 e CI com
 *   orçamento de tamanho. Não chega a 10: faltam testes com usuários reais e
 *   uma bateria de testes visuais.
 * - DevOps 6.5: sete workflows (CI com lint, testes, build, size-limit, links,
 *   E2E e Lighthouse CI; CodeQL, OSV-Scanner, Gitleaks, zizmor, Scorecard e ZAP),
 *   Dependabot com cooldown e actions fixadas por SHA. Semgrep e Trivy foram
 *   adicionados, mas só contam como evidência depois da primeira execução. Não há infraestrutura
 *   própria, containers nem releases assinadas, por isso não passa disso.
 * - Backend, Banco de Dados, Cloud, Mobile e IA: este repositório é um site
 *   estático e não evidencia essas áreas, então os valores foram mantidos.
 */
const VALUES = [9, 8, 8.5, 7.5, 5.5, 6.5, 6.5, 8];
const FONT = "'Inter', sans-serif";

/** O tema escuro é uma classe no <html> (veja core/theme.ts). */
const isDarkTheme = () => document.documentElement.classList.contains("dark");

function palette(dark: boolean) {
  return {
    text: dark ? "#ffffff" : "#15b8c4",
    grid: dark ? "rgba(190, 220, 225, 0.13)" : "rgba(0, 0, 0, 0.10)",
    angle: dark ? "rgba(190, 220, 225, 0.15)" : "rgba(0, 0, 0, 0.10)",
    tooltipBg: dark ? "rgba(5, 15, 20, 0.97)" : "rgba(255, 255, 255, 0.97)",
    tooltipTitle: dark ? "#ffffff" : "#1a202c",
    tooltipBody: dark ? "#d7e1e5" : "#4a5568",
    tooltipBorder: dark ? "rgba(0, 255, 224, 0.35)" : "rgba(0, 191, 174, 0.25)",
    fill: dark ? "rgba(0, 255, 224, 0.10)" : "rgba(0, 191, 174, 0.10)",
    accent: dark ? "#00ffe0" : "#00bfae",
    pointBorder: dark ? "#061116" : "#ffffff",
  };
}

/** Aplica as cores do tema ativo num gráfico já criado (sem recriá-lo). */
function applyPalette(chart: Chart<"radar">, dark: boolean) {
  const c = palette(dark);
  const ds = chart.data.datasets[0];
  if (!ds) return;
  ds.backgroundColor = c.fill;
  ds.borderColor = c.accent;
  ds.pointBackgroundColor = c.accent;
  ds.pointBorderColor = c.pointBorder;
  ds.pointHoverBackgroundColor = c.accent;

  const r = chart.options.scales!.r!;
  r.ticks!.color = c.text;
  r.angleLines!.color = c.angle;
  r.grid!.color = c.grid;
  r.pointLabels!.color = c.text;

  const tip = chart.options.plugins!.tooltip!;
  tip.backgroundColor = c.tooltipBg;
  tip.titleColor = c.tooltipTitle;
  tip.bodyColor = c.tooltipBody;
  tip.borderColor = c.tooltipBorder;
  chart.update("none");
}

let themeObserver: MutationObserver | undefined;

export function initSwotChart() {
  const canvas = document.getElementById("swotChart") as SwotCanvas | null;
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return;

  // reinicialização: nunca deixa duas instâncias (ou observers) no mesmo canvas
  Chart.getChart(canvas)?.destroy();
  themeObserver?.disconnect();

  const dark = isDarkTheme();
  const c = palette(dark);

  const chart = new Chart(ctx, {
    type: "radar",
    data: {
      labels: LABELS,
      datasets: [
        {
          label: "Perfil técnico",
          data: VALUES,
          backgroundColor: c.fill,
          borderColor: c.accent,
          borderWidth: 2,
          pointBackgroundColor: c.accent,
          pointBorderColor: c.pointBorder,
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 7,
          pointHoverBackgroundColor: c.accent,
          pointHoverBorderColor: "#ffffff",
          fill: true,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: "nearest" },
      scales: {
        r: {
          min: 0,
          max: 10,
          beginAtZero: true,
          ticks: {
            stepSize: 2,
            color: c.text,
            backdropColor: "transparent",
            font: { family: FONT, size: 9, weight: 500 },
          },
          angleLines: { color: c.angle, lineWidth: 1 },
          grid: { color: c.grid, lineWidth: 1 },
          pointLabels: {
            color: c.text,
            font: { family: FONT, size: 12, weight: 700 },
            padding: 10,
          },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          position: "outward",
          caretPadding: 10,
          caretSize: 6,
          backgroundColor: c.tooltipBg,
          titleColor: c.tooltipTitle,
          bodyColor: c.tooltipBody,
          borderColor: c.tooltipBorder,
          borderWidth: 1,
          padding: 11,
          displayColors: false,
          titleFont: { family: FONT, size: 13, weight: 700 },
          bodyFont: { family: FONT, size: 12, weight: 500 },
          callbacks: {
            title: (context) => context[0]?.label ?? "",
            label: (context) => `Nível: ${context.raw}/10`,
          },
        },
      },
      // movimento reduzido: o gráfico já nasce desenhado, sem animação de entrada
      animation: prefersReducedMotion
        ? false
        : { duration: 1400, easing: "easeOutQuart" },
      elements: { line: { tension: 0.15 } },
    },
  });

  canvas.chart = chart;

  // Teclado: ←/→ (ou ↑/↓) percorrem as áreas; Esc oculta o tooltip.
  // O texto também vai para a região viva, para leitores de tela.
  const live = document.getElementById("swotChartLive");
  let active = -1;
  const select = (index: number) => {
    active = (index + LABELS.length) % LABELS.length;
    const target = [{ datasetIndex: 0, index: active }];
    chart.setActiveElements(target);
    chart.tooltip?.setActiveElements(target, { x: 0, y: 0 });
    chart.update("none");
    if (live) live.textContent = `${LABELS[active]}: ${VALUES[active]} de 10`;
  };
  canvas.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      select(active + 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      select(active - 1);
    } else if (event.key === "Escape" && active !== -1) {
      active = -1;
      chart.setActiveElements([]);
      chart.tooltip?.setActiveElements([], { x: 0, y: 0 });
      chart.update("none");
    }
  });
  canvas.addEventListener("blur", () => {
    active = -1;
    chart.setActiveElements([]);
    chart.tooltip?.setActiveElements([], { x: 0, y: 0 });
    chart.update("none");
  });

  // acompanha a troca de tema: só atualiza as cores quando o tema muda de fato
  let lastDark = dark;
  themeObserver = new MutationObserver(() => {
    const now = isDarkTheme();
    if (now === lastDark) return;
    lastDark = now;
    applyPalette(chart, now);
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });

  window.addEventListener(
    "pagehide",
    () => {
      themeObserver?.disconnect();
      chart.destroy();
      canvas.chart = undefined;
    },
    { once: true },
  );

  requestAnimationFrame(() => canvas.classList.add("visible"));
}
