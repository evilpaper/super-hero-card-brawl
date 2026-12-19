import { CARD_WIDTH } from "./card";
import { frame } from "./frame";

/**
 * Gap between the card tops and the bottom of the HUD, in CSS pixels at
 * full card scale.
 */
export const HUD_GAP = 28;

/**
 * The teams' readouts above the card row: both Health bars on one line, and
 * the Red team's Defence and Stamina under its bar. JavaScript only pins the
 * block across the card row and tells CSS how wide a card is. The grid in
 * style.css places everything inside.
 */
export default class Hud {
  private root: HTMLElement;

  constructor(root: HTMLElement) {
    this.root = root;
  }

  /**
   * Spans the card frame and sits just above it. The block is pinned by its
   * bottom edge, so taller text pushes the bars up, away from the cards.
   */
  layout(width: number, height: number): void {
    if (width <= 0 || height <= 0) {
      return;
    }

    const box = frame(width, height);
    const style = this.root.style;

    style.left = `${box.left}px`;
    style.right = `${width - box.right}px`;
    style.bottom = `${height - box.top + HUD_GAP * box.scale}px`;
    style.setProperty("--card-width", `${CARD_WIDTH * box.scale}px`);
  }

  show(): void {
    this.root.hidden = false;
  }

  hide(): void {
    this.root.hidden = true;
  }
}
