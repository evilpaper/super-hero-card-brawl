import { CARD_HEIGHT, CARD_WIDTH } from "./card";
import { arrange } from "./slots";

/**
 * The rectangle that holds the current Wave's cards, in CSS pixels.
 * HUD chrome (stats, pills) lines up with these edges.
 */
export interface Frame {
  scale: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/**
 * Bounding box of the Slots for one window size.
 */
export function frame(width: number, height: number): Frame {
  const { scale, centers } = arrange(width, height);
  const halfW = (CARD_WIDTH * scale) / 2;
  const halfH = (CARD_HEIGHT * scale) / 2;

  let left = centers[0].x;
  let right = centers[0].x;
  let top = centers[0].y;
  let bottom = centers[0].y;

  for (const center of centers) {
    left = Math.min(left, center.x);
    right = Math.max(right, center.x);
    top = Math.min(top, center.y);
    bottom = Math.max(bottom, center.y);
  }

  return {
    scale,
    left: left - halfW,
    right: right + halfW,
    top: top - halfH,
    bottom: bottom + halfH,
  };
}
