import { describe, expect, it } from "vitest";
import {
  GAP,
  MARGIN,
  computePlacement,
  type Box,
} from "./lighthouse-placement";

const vp = { width: 1280, height: 720 };
const card = { width: 380, height: 460 };

const overlaps = (a: Box, b: Box) =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

function boxOf(p: ReturnType<typeof computePlacement>, size = card): Box {
  const h = Math.min(size.height, p.maxHeight);
  return {
    left: p.left,
    top: p.top,
    right: p.left + size.width,
    bottom: p.top + h,
  };
}

describe("computePlacement", () => {
  it("abre abaixo quando cabe", () => {
    const anchor = { left: 100, top: 40, right: 260, bottom: 200 };
    const p = computePlacement(anchor, card, vp);
    expect(p.side).toBe("below");
    expect(p.top).toBe(anchor.bottom + GAP);
  });

  it("abre acima quando só cabe acima", () => {
    const anchor = { left: 100, top: 560, right: 260, bottom: 700 };
    const p = computePlacement(anchor, card, vp);
    expect(p.side).toBe("above");
    expect(p.top + card.height).toBeLessThanOrEqual(anchor.top - GAP);
  });

  it("nunca cobre o indicador, mesmo sem espaço vertical para o cartão inteiro", () => {
    for (const top of [150, 250, 330, 400]) {
      const anchor = { left: 500, top, right: 660, bottom: top + 150 };
      const p = computePlacement(anchor, card, vp);
      expect(overlaps(boxOf(p), anchor)).toBe(false);
    }
  });

  it("usa o lado do indicador quando o espaço vertical é pequeno", () => {
    const anchor = { left: 100, top: 215, right: 260, bottom: 425 };
    const p = computePlacement(anchor, card, { width: 1280, height: 640 });
    expect(["right", "left"]).toContain(p.side);
    expect(overlaps(boxOf(p), anchor)).toBe(false);
  });

  it("mantém o cartão dentro da tela em telas estreitas", () => {
    const narrow = { width: 320, height: 640 };
    const size = { width: 296, height: 420 };
    const anchor = { left: 20, top: 300, right: 150, bottom: 430 };
    const p = computePlacement(anchor, size, narrow);
    expect(p.left).toBeGreaterThanOrEqual(MARGIN);
    expect(p.left + size.width).toBeLessThanOrEqual(narrow.width - MARGIN);
    expect(overlaps(boxOf(p, size), anchor)).toBe(false);
  });
});
