import Count from "./count";
import { lineLength, readoutLength } from "./readout";

/**
 * One branch of the Defence and Stamina meter: a hairline that grows with
 * the value, and the number just after it. The count eases the digits; the
 * line follows the same eased value so both land together.
 */
export default class Hairline {
  private line: HTMLElement;
  private valueNode: HTMLElement;
  private count: Count;

  constructor(line: HTMLElement, valueNode: HTMLElement) {
    this.line = line;
    this.valueNode = valueNode;
    this.count = new Count(readNumber(valueNode));
  }

  getTarget(): number {
    return this.count.getTarget();
  }

  /**
   * Points the branch at a value. The digits and the line catch up in
   * update() and layout().
   */
  setTarget(value: number): void {
    this.count.setTarget(value);
  }

  /**
   * Jumps straight to a value, used when the meter lights so the lines do
   * not grow out from zero.
   */
  snap(value: number): void {
    this.count.snap(value);
  }

  update(dt: number): void {
    this.count.update(dt);
    writeNumber(this.valueNode, this.count.getDisplay());
  }

  /**
   * Sizes the hairline so the number's far edge sits at this value's share
   * of the shared scale.
   */
  layout(trackWidth: number, lineStart: number, gap: number): void {
    const readout = readoutLength(this.count.getValue(), trackWidth);
    const width = lineLength(
      readout,
      lineStart,
      gap,
      widthOf(this.valueNode),
    );
    const next = `${round(width)}px`;

    if (this.line.style.width !== next) {
      this.line.style.width = next;
    }
  }
}

function readNumber(node: HTMLElement): number {
  return Number(node.textContent) || 0;
}

function widthOf(node: HTMLElement): number {
  if (typeof node.getBoundingClientRect === "function") {
    const width = node.getBoundingClientRect().width;

    if (width > 0) {
      return width;
    }
  }

  return node.offsetWidth;
}

/**
 * Whole numbers with no padding, so 7 stays 7.
 */
function writeNumber(node: HTMLElement, value: number): void {
  const next = String(value);

  if (node.textContent !== next) {
    node.textContent = next;
  }
}

/**
 * A resting ease keeps drifting by tiny amounts. Rounding stops those from
 * rewriting the style every frame.
 */
function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}
