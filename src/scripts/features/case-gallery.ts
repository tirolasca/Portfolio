/**
 * Lightbox das imagens do estudo de caso (`a[data-lightbox]`).
 * Teclado: Esc fecha, ←/→ navegam. Toque: arrastar para os lados navega.
 * Carregado no primeiro clique em uma imagem (veja main.ts); sem JavaScript o
 * link simplesmente abre a imagem.
 */
import { closeDialog, openDialog } from "../core/dialog";

interface Shot {
  src: string;
  alt: string;
  caption: string;
  opener: HTMLElement;
}

/** Distância mínima (px) do arrasto para contar como "passar a imagem". */
const SWIPE_MIN = 50;

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

function iconButton(label: string, icon: string, className: string) {
  const button = el("button", `lightbox-btn ${className}`);
  button.type = "button";
  button.setAttribute("aria-label", label);
  const i = el("i", icon);
  i.setAttribute("aria-hidden", "true");
  button.append(i);
  return button;
}

export function initCaseGallery() {
  const links = [
    ...document.querySelectorAll<HTMLAnchorElement>("a[data-lightbox]"),
  ];
  if (!links.length) return;

  const shots: Shot[] = links.map((link) => ({
    src: link.href,
    alt: link.dataset.alt ?? "",
    caption: link.dataset.caption ?? "",
    opener: link,
  }));

  const overlay = el("div", "lightbox");
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", "Galeria de imagens do projeto");

  const figure = el("figure", "lightbox-figure");
  const image = el("img", "lightbox-image");
  image.decoding = "async";
  const caption = el("figcaption", "lightbox-caption");
  figure.append(image, caption);

  const counter = el("p", "lightbox-counter");
  counter.setAttribute("aria-live", "polite");

  const closeBtn = iconButton("Fechar", "fa-solid fa-xmark", "lightbox-close");
  const prevBtn = iconButton(
    "Imagem anterior",
    "fa-solid fa-chevron-left",
    "lightbox-prev",
  );
  const nextBtn = iconButton(
    "Próxima imagem",
    "fa-solid fa-chevron-right",
    "lightbox-next",
  );

  overlay.append(figure, counter, closeBtn, prevBtn, nextBtn);
  document.body.append(overlay);

  let index = 0;
  let isOpen = false;

  const preload = (i: number) => {
    const shot = shots[(i + shots.length) % shots.length];
    if (shot) new Image().src = shot.src;
  };

  function show(next: number) {
    index = (next + shots.length) % shots.length;
    const shot = shots[index];
    if (!shot) return;
    image.src = shot.src;
    image.alt = shot.alt;
    caption.textContent = shot.caption || shot.alt;
    counter.textContent = `${index + 1} de ${shots.length}`;
    const single = shots.length < 2;
    prevBtn.hidden = single;
    nextBtn.hidden = single;
    if (!single) {
      preload(index + 1);
      preload(index - 1);
    }
  }

  function open(at: number, opener: HTMLElement) {
    show(at);
    isOpen = true;
    document.documentElement.classList.add("lightbox-open");
    overlay.classList.add("active");
    openDialog(overlay, closeBtn, opener);
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    overlay.classList.remove("active");
    document.documentElement.classList.remove("lightbox-open");
    closeDialog(overlay);
  }

  links.forEach((link, i) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      open(i, link);
    });
  });

  closeBtn.addEventListener("click", close);
  prevBtn.addEventListener("click", () => show(index - 1));
  nextBtn.addEventListener("click", () => show(index + 1));

  // clicar no fundo (fora da imagem e dos botões) fecha
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay || e.target === figure) close();
  });

  document.addEventListener("keydown", (e) => {
    if (!isOpen) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft" && shots.length > 1) show(index - 1);
    else if (e.key === "ArrowRight" && shots.length > 1) show(index + 1);
  });

  let startX: number | null = null;
  figure.addEventListener(
    "pointerdown",
    (e) => {
      if (e.pointerType === "mouse") return;
      startX = e.clientX;
    },
    { passive: true },
  );
  figure.addEventListener(
    "pointerup",
    (e) => {
      if (startX === null || shots.length < 2) return;
      const delta = e.clientX - startX;
      startX = null;
      if (Math.abs(delta) < SWIPE_MIN) return;
      show(delta < 0 ? index + 1 : index - 1);
    },
    { passive: true },
  );
}
