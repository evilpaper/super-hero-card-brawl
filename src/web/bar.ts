import Spring from "./spring";

/**
 * How the fill chases a new value. Loose enough to overshoot and settle back,
 * so a change lands with a wobble.
 */
const FILL_STIFFNESS = 200;
const FILL_DAMPING = 18;

/**
 * The bar swells for an instant when its value changes, then springs back to
 * its resting height. A bigger change swells it more, up to a limit.
 */
const POP_STIFFNESS = 900;
const POP_DAMPING = 18;
const POP_KICK_PER_POINT = 2.5;
const POP_KICK_MAX = 30;

/**
 * A HUD readout of a value between zero and full, such as a team's Health or
 * the Red team's Stamina. The fill is a share of the bar, and full fills it.
 * Which edge the fill grows from lives in CSS. The share follows a Spring, so
 * the fill overshoots a little and wobbles into place when the value
 * changes, while the whole bar pops.
 */
export default class Bar {
  private root: HTMLElement;
  private fill: HTMLElement;
  private full: number;
  private target: number;
  private value: Spring;
  private pop: Spring;

  /**
   * The bar starts at rest on value, full unless told otherwise.
   */
  constructor(root: HTMLElement, full: number, value = full) {
    const fill = root.querySelector<HTMLElement>(".bar__fill");

    if (!fill) {
      throw new Error("Missing bar fill");
    }

    this.root = root;
    this.fill = fill;
    this.full = full;
    this.target = value;
    this.value = new Spring(value, FILL_STIFFNESS, FILL_DAMPING);
    this.pop = new Spring(1, POP_STIFFNESS, POP_DAMPING);
    this.root.setAttribute("aria-valuemin", "0");
    this.root.setAttribute("aria-valuemax", String(full));
    this.describe(value);
  }

  /**
   * Points the bar at the current value. Screen readers get it at once; the
   * fill catches up in update().
   */
  sync(value: number): void {
    if (value === this.target) {
      return;
    }

    const change = Math.abs(value - this.target);
    this.target = value;
    this.describe(value);

    if (prefersReducedMotion()) {
      this.value.snap(value);
      return;
    }

    this.value.setTarget(value);
    this.pop.kick(Math.min(change * POP_KICK_PER_POINT, POP_KICK_MAX));
  }

  /**
   * Advances the springs and writes the fill's width and the bar's swell.
   */
  update(dt: number): void {
    this.value.update(dt);
    this.pop.update(dt);

    const share = clamp(this.value.getValue() / this.full, 0, 1);
    const width = `${round(share * 100)}%`;
    const swell = Math.max(this.pop.getValue(), 0);
    const transform = `scaleY(${round(swell)})`;

    if (this.fill.style.width !== width) {
      this.fill.style.width = width;
    }

    if (this.root.style.transform !== transform) {
      this.root.style.transform = transform;
    }
  }

  private describe(value: number): void {
    this.root.setAttribute("aria-valuenow", String(value));
    this.root.setAttribute("aria-valuetext", `${value} of ${this.full}`);
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * A resting spring keeps drifting by tiny amounts. Rounding stops those from
 * rewriting the style every frame.
 */
function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}

function prefersReducedMotion(): boolean {
  return (
    typeof matchMedia !== "undefined" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
