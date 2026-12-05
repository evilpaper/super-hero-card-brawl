/**
 * How long a count takes to land on its target, in seconds.
 * Short enough to feel snappy when a card resolves.
 */
const DURATION = 0.5;

/**
 * Tweens an integer from wherever it is toward a new target.
 * Count up and count down share one path: start at the value on screen,
 * ease out to the target, and show rounded integers along the way.
 */
export default class Count {
  private from: number;
  private to: number;
  private elapsed: number;
  private duration: number;

  constructor(value = 0, duration = DURATION) {
    this.from = value;
    this.to = value;
    this.elapsed = duration;
    this.duration = duration;
  }

  /**
   * The eased value right now, still fractional while the tween runs.
   */
  getValue(): number {
    if (this.elapsed >= this.duration) {
      return this.to;
    }

    const t = this.elapsed / this.duration;
    return this.from + (this.to - this.from) * easeOutCubic(t);
  }

  /**
   * What to paint: a whole number that ticks toward the target.
   */
  getDisplay(): number {
    return Math.round(this.getValue());
  }

  getTarget(): number {
    return this.to;
  }

  /**
   * Starts a fresh tween from the current value to the target.
   * No-op when the target has not changed.
   */
  setTarget(target: number): void {
    if (target === this.to) {
      return;
    }

    if (prefersReducedMotion()) {
      this.snap(target);
      return;
    }

    this.from = this.getValue();
    this.to = target;
    this.elapsed = 0;
  }

  /**
   * Jumps straight to a value with no motion.
   */
  snap(value: number): void {
    this.from = value;
    this.to = value;
    this.elapsed = this.duration;
  }

  update(dt: number): void {
    if (this.elapsed >= this.duration) {
      return;
    }

    this.elapsed = Math.min(this.elapsed + dt, this.duration);
  }
}

/**
 * Fast at first, then settles. Matches the usual count-up feel
 * (same family as React Bits' default easeOut).
 */
function easeOutCubic(t: number): number {
  const u = 1 - t;
  return 1 - u * u * u;
}

function prefersReducedMotion(): boolean {
  return (
    typeof matchMedia !== "undefined" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
