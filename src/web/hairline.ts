import Count from "./count";
import { lineEnd, readoutLength } from "./readout";

/**
 * One branch of the Defence and Stamina meter: the number that sits just
 * after the hairline. The count eases the digits; the line end follows the
 * same eased value so both land together.
 */
export default class Hairline {
  private valueNode: HTMLElement;
  private count: Count;
  private end: number;

  constructor(valueNode: HTMLElement) {
    this.valueNode = valueNode;
    this.count = new Count(readNumber(valueNode));
    this.end = 0;
  }

  getTarget(): number {
    return this.count.getTarget();
  }

  getLineEnd(): number {
    return this.end;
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
   * Places the number so its far edge sits at this value's share of the
   * shared scale, with a gap after the hairline.
   */
  layout(trackWidth: number, start: number, gap: number): void {
    const readout = readoutLength(this.count.getValue(), trackWidth);
    this.end = lineEnd(readout, start, gap, widthOf(this.valueNode));
    const left = `${round(this.end + gap)}px`;

    if (this.valueNode.style.left !== left) {
      this.valueNode.style.left = left;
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
