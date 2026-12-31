import GameCard from "../game/card";
import Player, { REFRESHED_STAMINA } from "../game/player";
import Hairline from "./hairline";
import { forkStroke, type Fork } from "./stroke";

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
 * Fallback fork measures, matching the stylesheet defaults.
 */
const METER_STEM = 6;
const METER_BEND = 10;
const METER_HEIGHT = 36;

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
  private stroke: SVGElement;
  private path: SVGPathElement;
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
    this.stroke = svgChild(root, ".meter__stroke");
    this.path = pathChild(root, ".meter__path");
    this.defenceReadout = child(root, '[data-readout="defence"]');
    this.staminaReadout = child(root, '[data-readout="stamina"]');
    this.defence = new Hairline(child(root, '[data-stat="defence"]'));
    this.stamina = new Hairline(child(root, '[data-stat="stamina"]'));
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
    const fork = forkOf(this.root);
    const start = fork.stem + fork.bend;
    const gap = gapOf(this.root);

    this.defence.layout(trackWidth, start, gap);
    this.stamina.layout(trackWidth, start, gap);
    this.draw(trackWidth, fork);
  }

  /**
   * Draws the stem and both branches as one stroke, so the joins cannot
   * drift apart while a line grows.
   */
  private draw(trackWidth: number, fork: Fork): void {
    const height = this.root.clientHeight || METER_HEIGHT;
    const box = `0 0 ${Math.max(trackWidth, 0)} ${height}`;

    if (this.stroke.getAttribute("viewBox") !== box) {
      this.stroke.setAttribute("viewBox", box);
    }

    writePath(
      this.path,
      forkStroke(fork, this.defence.getLineEnd(), this.stamina.getLineEnd()),
    );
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

function child(root: HTMLElement, selector: string): HTMLElement {
  const node = root.querySelector<HTMLElement>(selector);

  if (!node) {
    throw new Error(`Missing HUD node for ${selector}`);
  }

  return node;
}

function svgChild(root: HTMLElement, selector: string): SVGElement {
  const node = root.querySelector<SVGElement>(selector);

  if (!node) {
    throw new Error(`Missing HUD node for ${selector}`);
  }

  return node;
}

function pathChild(root: HTMLElement, selector: string): SVGPathElement {
  const node = root.querySelector<SVGPathElement>(selector);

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

function writePath(path: SVGPathElement, d: string): void {
  if (path.getAttribute("d") !== d) {
    path.setAttribute("d", d);
  }
}

function forkOf(root: HTMLElement): Fork {
  const height = root.clientHeight || METER_HEIGHT;
  const stem = lengthOf(root, "--meter-stem", METER_STEM);
  const bend = lengthOf(root, "--meter-bend", METER_BEND);

  return {
    stem,
    bend,
    mid: height / 2,
    defenceY: height * 0.28,
    staminaY: height * 0.72,
  };
}

function gapOf(root: HTMLElement): number {
  return lengthOf(root, "--meter-gap", METER_GAP);
}

function lengthOf(root: HTMLElement, name: string, fallback: number): number {
  if (typeof getComputedStyle === "undefined") {
    return fallback;
  }

  const raw = getComputedStyle(root).getPropertyValue(name).trim();
  const value = parseFloat(raw);

  if (!Number.isFinite(value)) {
    return fallback;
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
