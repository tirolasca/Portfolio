/**
 * Posicionamento do cartão de explicação do Lighthouse.
 *
 * Regra principal: o cartão NUNCA cobre o indicador (nem, portanto, o cursor,
 * o dedo ou o foco). Se não couber por inteiro abaixo ou acima, usa o lado com
 * mais espaço e reduz a altura (o cartão rola por dentro); se o espaço vertical
 * for pequeno demais, tenta ao lado do indicador.
 */
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface Placement {
  left: number;
  top: number;
  /** altura máxima permitida ao cartão, em px */
  maxHeight: number;
  side: "below" | "above" | "right" | "left";
}

export const MARGIN = 12;
export const GAP = 10;
/** abaixo disto, o espaço vertical é pouco para ler o cartão */
const MIN_USEFUL_HEIGHT = 200;

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(value, max));

export function computePlacement(
  anchor: Box,
  size: { width: number; height: number },
  viewport: { width: number; height: number },
): Placement {
  const { width, height } = size;
  const left = clamp(
    (anchor.left + anchor.right) / 2 - width / 2,
    MARGIN,
    Math.max(MARGIN, viewport.width - width - MARGIN),
  );
  const spaceBelow = viewport.height - anchor.bottom - GAP - MARGIN;
  const spaceAbove = anchor.top - GAP - MARGIN;

  if (height <= spaceBelow) {
    return {
      left,
      top: anchor.bottom + GAP,
      maxHeight: spaceBelow,
      side: "below",
    };
  }
  if (height <= spaceAbove) {
    return {
      left,
      top: anchor.top - GAP - height,
      maxHeight: spaceAbove,
      side: "above",
    };
  }

  // Não cabe inteiro: se houver largura, prefere o lado do indicador.
  const spaceRight = viewport.width - anchor.right - GAP - MARGIN;
  const spaceLeft = anchor.left - GAP - MARGIN;
  const bestVertical = Math.max(spaceBelow, spaceAbove);

  if (
    bestVertical < MIN_USEFUL_HEIGHT &&
    Math.max(spaceRight, spaceLeft) >= width
  ) {
    const onRight = spaceRight >= width;
    const maxHeight = viewport.height - 2 * MARGIN;
    const shown = Math.min(height, maxHeight);
    return {
      left: onRight ? anchor.right + GAP : anchor.left - GAP - width,
      top: clamp(anchor.top, MARGIN, viewport.height - MARGIN - shown),
      maxHeight,
      side: onRight ? "right" : "left",
    };
  }

  // Lado vertical com mais espaço, com a altura limitada a esse espaço.
  const below = spaceBelow >= spaceAbove;
  const maxHeight = Math.max(bestVertical, 0);
  const shown = Math.min(height, maxHeight);
  return {
    left,
    top: below ? anchor.bottom + GAP : anchor.top - GAP - shown,
    maxHeight,
    side: below ? "below" : "above",
  };
}
