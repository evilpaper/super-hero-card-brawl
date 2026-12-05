import { frame } from "./frame";

/**
 * Pill size at full card scale, in CSS pixels. The height matches Restart so
 * the two sit on one line; the width fits the longer label.
 */
const BUTTON_WIDTH = 100;
const BUTTON_HEIGHT = 26;

/**
 * Gap between the card row and the pill, in CSS pixels at full size.
 * Matches Restart.
 */
const BUTTON_GAP = 20;

/**
 * Stroke width of the pill outline. Matches Restart.
 */
const BUTTON_STROKE = 1.5;

/**
 * Slip past pill under the left of the card row. It shares Restart's capsule
 * and sits on the same line. The rules decide whether it can be pressed.
 */
export default class SlipPast {
  private button: HTMLButtonElement;
  private showing: boolean;
  private width: number;

  constructor(button: HTMLButtonElement) {
    this.button = button;
    this.showing = false;
    this.width = 0;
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
    this.width = width;

    if (width <= 0 || height <= 0) {
      return;
    }

    const box = frame(width, height);
    const buttonW = BUTTON_WIDTH * box.scale;
    const buttonH = BUTTON_HEIGHT * box.scale;
    const style = this.button.style;

    style.left = `${box.left}px`;
    style.top = `${box.bottom + BUTTON_GAP * box.scale}px`;
    style.width = `${buttonW}px`;
    style.height = `${buttonH}px`;
    style.fontSize = `${buttonSize(this.width)}px`;
    style.borderWidth = `${BUTTON_STROKE * Math.max(box.scale, 0.75)}px`;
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

/**
 * Label size; the same scale Restart uses.
 */
function buttonSize(width: number): number {
  return Math.max(11, Math.min(13, width * 0.012));
}
