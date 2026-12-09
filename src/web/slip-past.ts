import { frame } from "./frame";

/**
 * Gap between the card row and the pill, in CSS pixels at full size.
 * Matches Restart.
 */
const BUTTON_GAP = 20;

/**
 * Slip past pill under the left of the card row. It shares Restart's capsule
 * and sits on the same line. The rules decide whether it can be pressed.
 */
export default class SlipPast {
  private button: HTMLButtonElement;
  private showing: boolean;

  constructor(button: HTMLButtonElement) {
    this.button = button;
    this.showing = false;
    this.button.hidden = true;
    this.button.disabled = true;
  }

  isShowing(): boolean {
    return this.showing;
  }

  show(): void {
    this.showing = true;
    this.button.hidden = false;
  }

  hide(): void {
    this.showing = false;
    this.button.hidden = true;
  }

  /**
   * @param allowed - true when the rules permit slipping past and the table
   *   is ready for another command.
   */
  sync(allowed: boolean): void {
    this.button.disabled = !allowed;
  }

  layout(width: number, height: number): void {
    if (width <= 0 || height <= 0) {
      return;
    }

    const box = frame(width, height);
    const style = this.button.style;

    style.left = `${box.left}px`;
    style.top = `${box.bottom + BUTTON_GAP * box.scale}px`;
  }

  /**
   * @param onSlipPast - runs when the player presses the pill.
   */
  listen(onSlipPast: () => void): void {
    this.button.addEventListener("click", () => {
      if (!this.showing || this.button.disabled) {
        return;
      }

      /**
       * The next frame is what marks the table busy. Disable now so a second
       * press in this one cannot leave the Wave twice.
       */
      this.button.disabled = true;
      onSlipPast();
    });
  }
}

