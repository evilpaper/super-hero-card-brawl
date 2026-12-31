import GameCard from "../game/card";
import Player, { REFRESHED_STAMINA } from "../game/player";
import Hairline from "./hairline";

/**
 * How long the double flash lasts when the meter lights or a Tile preview
 * replaces the live readout, in seconds.
 */
const BLINK_SECONDS = 0.28;

/**
 * Fallback gap between a hairline and its number, in CSS pixels, when the
 * stylesheet has not provided --meter-gap.
 */
const METER_GAP = 4;

/**
 * The Red team's Defence and Stamina, as a forked hairline meter under the
 * Red team Health bar. Upper branch is Defence, lower is Stamina. The meter
 * stays in the DOM with reserved space even while it is invisible, so the
 * Health bars do not move. While an unplayed Tile is selected or dragged,
 * the meter previews that Tile as a fresh Offensive brawler.
 */
export default class Stats {
  private root: HTMLElement;
  private meter: HTMLElement;
  private fork: HTMLElement;
  private defenceReadout: HTMLElement;
  private staminaReadout: HTMLElement;
  private defence: Hairline;
  private stamina: Hairline;
  private lit: boolean;
  private previewId: string | null;
  private blinkLeft: number;

  constructor(root: HTMLElement) {
    this.root = root;
    this.meter = child(root, ".meter");
    this.fork = child(root, ".meter__fork");
    this.defenceReadout = child(root, '[data-readout="defence"]');
    this.staminaReadout = child(root, '[data-readout="stamina"]');
    this.defence = hairline(root, "defence");
    this.stamina = hairline(root, "stamina");
    this.lit = false;
    this.previewId = null;
    this.blinkLeft = 0;
    this.meter.classList.toggle("is-lit", false);
    this.meter.classList.toggle("is-blinking", false);
  }

  /**
   * Points the meter at the Red team's live numbers, or at an unplayed Tile
   * while that Tile is under the pointer or in the hand. Screen readers get
   * the values at once; the hairlines and digits catch up in update().
   */
  sync(player: Player, tile: GameCard | null = null): void {
    const preview = tile !== null;
    const defence = preview ? tile.getValue() : player.getDefence();
    const stamina = preview ? REFRESHED_STAMINA : player.getStamina();
    const showing = preview || guarded(player);
    const previewId = preview ? tile.getId() : null;
    const lighting = showing && !this.lit;
    const switchedTile =
      previewId !== null && previewId !== this.previewId;

    this.defence.setTarget(defence);
    this.stamina.setTarget(stamina);
    this.announce(defence, stamina);

    if (lighting) {
      this.defence.snap(defence);
      this.stamina.snap(stamina);
    }

    this.lit = showing;
    this.previewId = previewId;
    this.meter.classList.toggle("is-lit", showing);

    if ((lighting || switchedTile) && showing) {
      this.blink();
    }

    if (!showing) {
      this.blinkLeft = 0;
      this.meter.classList.toggle("is-blinking", false);
    }
  }

  /**
   * Advances the hairlines, sizes them to the Health bar, and finishes a
   * blink when its time is up.
   */
  update(dt: number): void {
    this.defence.update(dt);
    this.stamina.update(dt);
    this.layout();

    if (this.blinkLeft > 0) {
      this.blinkLeft = Math.max(0, this.blinkLeft - dt);
      this.meter.classList.toggle("is-blinking", this.blinkLeft > 0);
    }
  }

  /**
   * Screen readers always hear Defence and Stamina by name. The visible
   * numbers are not the live region; these named readouts are.
   */
  private announce(defence: number, stamina: number): void {
    writeReadout(this.defenceReadout, "Defence", defence);
    writeReadout(this.staminaReadout, "Stamina", stamina);
  }

  private layout(): void {
    const trackWidth = this.root.clientWidth;
    const lineStart = widthOf(this.fork);
    const gap = gapOf(this.root);

    this.defence.layout(trackWidth, lineStart, gap);
    this.stamina.layout(trackWidth, lineStart, gap);
  }

  /**
   * A short double flash. Reduced motion skips it and leaves the meter lit.
   */
  private blink(): void {
    if (prefersReducedMotion()) {
      this.blinkLeft = 0;
      this.meter.classList.toggle("is-blinking", false);
      return;
    }

    this.blinkLeft = BLINK_SECONDS;
    this.meter.classList.toggle("is-blinking", true);
  }
}

function guarded(player: Player): boolean {
  return player.getDefence() > 0 || player.getStamina() > 0;
}

function hairline(root: HTMLElement, name: string): Hairline {
  const branch = child(root, `[data-stat="${name}"]`);
  return new Hairline(
    child(branch, ".meter__line"),
    child(branch, ".meter__value"),
  );
}

function child(root: HTMLElement, selector: string): HTMLElement {
  const node = root.querySelector<HTMLElement>(selector);

  if (!node) {
    throw new Error(`Missing HUD node for ${selector}`);
  }

  return node;
}

function writeReadout(node: HTMLElement, name: string, value: number): void {
  const next = `${name} ${value}`;

  if (node.textContent !== next) {
    node.textContent = next;
  }
}

/**
 * SVG nodes do not always expose offsetWidth, so the fork is measured from
 * its box. Tests that only stub offsetWidth still work.
 */
function widthOf(node: HTMLElement): number {
  if (typeof node.getBoundingClientRect === "function") {
    const width = node.getBoundingClientRect().width;

    if (width > 0) {
      return width;
    }
  }

  return node.offsetWidth;
}

function gapOf(root: HTMLElement): number {
  if (typeof getComputedStyle === "undefined") {
    return METER_GAP;
  }

  const raw = getComputedStyle(root).getPropertyValue("--meter-gap").trim();
  const value = parseFloat(raw);

  if (!Number.isFinite(value)) {
    return METER_GAP;
  }

  if (raw.endsWith("rem")) {
    const rootSize =
      typeof document === "undefined"
        ? 16
        : parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    return value * rootSize;
  }

  return value;
}

function prefersReducedMotion(): boolean {
  return (
    typeof matchMedia !== "undefined" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
