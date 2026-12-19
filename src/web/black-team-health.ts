import Game from "../game/game";
import Count from "./count";
import { frame } from "./frame";
import { STAT_GAP, readNumber, valueNode, writeNumber } from "./stats";

/**
 * The Black team's Health as DOM text above the right of the card row,
 * mirroring the Red team's stats on the left like a fighter's HUD. The
 * number is a Count that eases to the game value when it changes.
 */
export default class BlackTeamHealth {
  private root: HTMLElement;
  private healthNode: HTMLElement;
  private health: Count;

  constructor(root: HTMLElement) {
    this.root = root;
    this.healthNode = valueNode(root, "health");
    this.health = new Count(readNumber(this.healthNode));
  }

  /**
   * Pins the readout to the top-right of the card frame.
   */
  layout(width: number, height: number): void {
    if (width <= 0 || height <= 0) {
      return;
    }

    const box = frame(width, height);
    const style = this.root.style;

    style.right = `${width - box.right}px`;
    style.bottom = `${height - box.top + STAT_GAP * box.scale}px`;
  }

  /**
   * Points the Count at the Black team's current Health. The visible digits
   * catch up in update().
   */
  sync(game: Game): void {
    this.health.setTarget(game.getBlackTeamHealth());
  }

  /**
   * Advances the count and writes a whole number into the DOM.
   */
  update(dt: number): void {
    this.health.update(dt);
    writeNumber(this.healthNode, this.health.getDisplay());
  }

  show(): void {
    this.root.hidden = false;
  }

  hide(): void {
    this.root.hidden = true;
  }
}
