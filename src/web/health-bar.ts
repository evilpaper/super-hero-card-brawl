import Count from "./count";

/**
 * One team's Health as a bar in the HUD. The fill is a share of the bar, and
 * full Health fills it. Which edge the fill grows from lives in CSS. The
 * share is a Count, so the fill eases to the new Health when it changes.
 */
export default class HealthBar {
  private root: HTMLElement;
  private fill: HTMLElement;
  private full: number;
  private health: Count;

  constructor(root: HTMLElement, full: number) {
    const fill = root.querySelector<HTMLElement>(".health-bar__fill");

    if (!fill) {
      throw new Error("Missing health bar fill");
    }

    this.root = root;
    this.fill = fill;
    this.full = full;
    this.health = new Count(full);
    this.root.setAttribute("aria-valuemin", "0");
    this.root.setAttribute("aria-valuemax", String(full));
    this.describe(full);
  }

  /**
   * Points the bar at the team's current Health. Screen readers get the new
   * value at once; the fill catches up in update().
   */
  sync(health: number): void {
    if (health === this.health.getTarget()) {
      return;
    }

    this.health.setTarget(health);
    this.describe(health);
  }

  /**
   * Advances the ease and writes the fill's width.
   */
  update(dt: number): void {
    this.health.update(dt);

    const share = Math.min(Math.max(this.health.getValue() / this.full, 0), 1);
    const width = `${share * 100}%`;

    if (this.fill.style.width !== width) {
      this.fill.style.width = width;
    }
  }

  private describe(health: number): void {
    this.root.setAttribute("aria-valuenow", String(health));
    this.root.setAttribute("aria-valuetext", `${health} of ${this.full}`);
  }
}
