/**
 * Tudo que NÃO é necessário para a primeira pintura. Carregado num chunk
 * separado, quando o navegador fica ocioso (veja main.ts).
 */
import { initAnimationGuard } from "./core/animation-guard";
import { initTranslate } from "./core/translate";
import {
  initAchievements,
  initAchievementsDrawer,
} from "./features/achievements";
import { initAudioFeedback } from "./features/audio";
import { initGithubActivity, initGithubModal } from "./features/github";
import { initKeyboardShortcuts } from "./features/shortcuts";
import { initKonamiCode, initLogoSecret } from "./features/konami";
import { initSkillProjectLink } from "./features/skill-project-link";
import { initTimelineProgress, initTimelineToggle } from "./features/timeline";
import { initTour } from "./features/tour";
import {
  init3DTilt,
  initClickParticles,
  initGlowPointerTracking,
  initMagneticButtons,
  initParallax,
  initRipple,
} from "./effects/pointer";
import { initFloatingTags } from "./effects/floating-tags";
import { initHeroQr } from "./effects/hero-qr";
import { initNetworkCanvas } from "./effects/network-canvas";
import {
  initIntersectionObserver,
  initProgressBars,
  initSectionTitles,
} from "./effects/reveal";
import { initScrambleText } from "./effects/scramble";

const tasks = [
  initAnimationGuard,
  initTour,
  initIntersectionObserver,
  initProgressBars,
  initSectionTitles,
  init3DTilt,
  initMagneticButtons,
  initGlowPointerTracking,
  initRipple,
  initClickParticles,
  initParallax,
  initScrambleText,
  initFloatingTags,
  initHeroQr,
  initNetworkCanvas,
  initAudioFeedback,
  initAchievements,
  initAchievementsDrawer,
  initKonamiCode,
  initLogoSecret,
  initKeyboardShortcuts,
  initGithubActivity,
  initGithubModal,
  initTimelineProgress,
  initTimelineToggle,
  initSkillProjectLink,
  initTranslate,
];

let started = false;

/** Devolve o controle ao navegador entre as tarefas (entrada, rolagem, pintura). */
function yieldToMain(): Promise<void> {
  const api = (globalThis as { scheduler?: { yield?: () => Promise<void> } })
    .scheduler;
  if (api?.yield) return api.yield();
  return new Promise((resolve) => setTimeout(resolve, 0));
}

export async function initDeferred() {
  if (started) return; // evita inicializar listeners duas vezes
  started = true;
  // Cada init é isolado: uma falha não derruba os demais. Rodar os 28 de uma
  // vez formava uma tarefa longa (bloqueio do thread principal); com um
  // respiro entre elas, cada uma vira sua própria tarefa curta.
  for (const task of tasks) {
    try {
      task();
    } catch (err) {
      console.error(`[init] ${task.name} falhou`, err);
    }
    await yieldToMain();
  }
}
