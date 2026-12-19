import Spring from "./spring";

/**
 * How the fill chases new Health. Loose enough to overshoot and settle back,
 * so a hit lands with a wobble.
 */
const FILL_STIFFNESS = 240;
const FILL_DAMPING = 18;

/**
 * The bar swells for an instant when Health changes, then springs back to
 * its resting height. A bigger change swells it more, up to a limit.
 */
const POP_STIFFNESS = 900;
const POP_DAMPING = 18;
const POP_KICK_PER_POINT = 2.5;
const POP_KICK_MAX = 30;

/**
 * One team's Health as a bar in the HUD. The fill is a share of the bar, and
 * full Health fills it. Which edge the fill grows from lives in CSS. The
 * share follows a Spring, so the fill overshoots a little and wobbles into
 * place when Health changes, while the whole bar pops.
 */
export default class HealthBar {
  private root: HTMLElement;
  private fill: HTMLElement;
  private full: number;
  private target: number;
  private health: Spring;
  private pop: Spring;

  constructor(root: HTMLElement, full: number) {
    const fill = root.querySelector<HTMLElement>(".health-bar__fill");

    if (!fill) {
      throw new Error("Missing health bar fill");
    }

    this.root = root;
    this.fill = fill;
    this.full = full;
    this.target = full;
    this.health = new Spring(full, FILL_STIFFNESS, FILL_DAMPING);
    this.pop = new Spring(1, POP_STIFFNESS, POP_DAMPING);
    this.root.setAttribute("aria-valuemin", "0");
    this.root.setAttribute("aria-valuemax", String(full));
    this.describe(full);
  }

  /**
   * Points the bar at the team's current Health. Screen readers get the new
   * value at once; the fill catches up in update().
   */
  sync(health: number): void {
    if (health === this.target) {
      return;
    }

    const change = Math.abs(health - this.target);
    this.target = health;
    this.describe(health);

    if (prefersReducedMotion()) {
      this.health.snap(health);
      return;
    }

    this.health.setTarget(health);
    this.pop.kick(Math.min(change * POP_KICK_PER_POINT, POP_KICK_MAX));
  }

  /**
   * Advances the springs and writes the fill's width and the bar's swell.
   */
  update(dt: number): void {
    this.health.update(dt);
    this.pop.update(dt);

    const share = clamp(this.health.getValue() / this.full, 0, 1);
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

  private describe(health: number): void {
    this.root.setAttribute("aria-valuenow", String(health));
    this.root.setAttribute("aria-valuetext", `${health} of ${this.full}`);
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
