import type GameCard from "../game/card";
import {
  ART_HEIGHT,
  ART_WIDTH,
  BLACK,
  CARD_STOCK,
  drawFaceArt,
} from "../web/face";

/**
 * Same corner the table uses, in the 512 by 716 art space.
 */
const CORNER_RADIUS = 30;

/**
 * Paints one face into the box the gallery laid out for it.
 * The bitmap follows that box so a resize stays sharp, and the
 * stock and clip match the card on the table.
 */
export function paintCard(canvas: HTMLCanvasElement, card: GameCard): void {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (width === 0 || height === 0) {
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const bitmapWidth = Math.max(1, Math.round(width * dpr));
  const bitmapHeight = Math.max(1, Math.round(height * dpr));
  if (canvas.width !== bitmapWidth || canvas.height !== bitmapHeight) {
    canvas.width = bitmapWidth;
    canvas.height = bitmapHeight;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  ctx.setTransform(
    bitmapWidth / ART_WIDTH,
    0,
    0,
    bitmapHeight / ART_HEIGHT,
    0,
    0,
  );
  ctx.clearRect(0, 0, ART_WIDTH, ART_HEIGHT);
  ctx.beginPath();
  ctx.roundRect(0, 0, ART_WIDTH, ART_HEIGHT, CORNER_RADIUS);
  ctx.fillStyle = CARD_STOCK;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = BLACK;
  ctx.stroke();
  ctx.clip();
  drawFaceArt(ctx, card);
}
