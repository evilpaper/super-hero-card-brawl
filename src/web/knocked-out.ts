import { frame } from "./frame";
import { wrap } from "./wrap";

const DIM = "rgba(0, 0, 0, 0.72)";
const INK = "#ffffff";
const MESSAGE = "Ouch, you are knocked out!";

/**
 * Share of the canvas width the message may fill before it wraps.
 */
const MESSAGE_WIDTH = 0.88;

/**
 * Distance between wrapped lines, as a multiple of the font size.
 */
const LINE_HEIGHT = 1.1;

/**
 * Gap between the card row and the Restart pill, in CSS pixels at full size.
 */
const BUTTON_GAP = 20;

/**
 * Knocked out overlay: dims the table and paints the loss line on the canvas.
 * Restart is a DOM pill under the right of the card row, matching the design
 * chrome. The stats sit above the canvas so Health 0 stays readable.
 */
export default class KnockedOut {
  private button: HTMLButtonElement;
  private message: string;
  private showing: boolean;
  private width: number;
  private height: number;

  /**
   * @param button - Restart pill. A click counts only while this overlay is showing.
   * @param message - Centre line. Defaults to the loss line so another ending can reuse the overlay.
   */
  constructor(button: HTMLButtonElement, message: string = MESSAGE) {
    this.button = button;
    this.message = message;
    this.showing = false;
    this.width = 0;
    this.height = 0;
    this.button.hidden = true;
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

  layout(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.placeButton();
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (!this.showing) {
      return;
    }

    ctx.fillStyle = DIM;
    ctx.fillRect(0, 0, this.width, this.height);

    const fontSize = messageSize(this.width);
    ctx.font = `${fontSize}px "Whyte Inktrap Heavy", sans-serif`;
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const lines = wrap(
      this.message,
      this.width * MESSAGE_WIDTH,
      (line) => ctx.measureText(line).width,
    );
    const lineHeight = fontSize * LINE_HEIGHT;
    const top = this.height / 2 - ((lines.length - 1) * lineHeight) / 2;

    lines.forEach((line, index) => {
      ctx.fillText(line, this.width / 2, top + index * lineHeight);
    });
  }

  /**
   * @param onRestart - runs when the player presses the Restart pill.
   */
  listen(onRestart: () => void): void {
    this.button.addEventListener("click", () => {
      if (!this.showing) {
        return;
      }

      onRestart();
    });
  }

  /**
   * Pins the pill's right edge to the right edge of the card frame.
   */
  private placeButton(): void {
    if (this.width <= 0 || this.height <= 0) {
      return;
    }

    const box = frame(this.width, this.height);
    const style = this.button.style;

    style.right = `${this.width - box.right}px`;
    style.top = `${box.bottom + BUTTON_GAP * box.scale}px`;
  }
}

/**
 * Message size scales with the window, clamped so it stays readable.
 */
function messageSize(width: number): number {
  return Math.max(20, Math.min(36, width * 0.032)) * 2;
}

