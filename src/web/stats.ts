import Player, { REFRESHED_STAMINA } from "../game/player";
import Bar from "./bar";
import Count from "./count";
import Spring from "./spring";

/**
 * The Defence box pops when Defence changes, then springs back to its resting
 * size. Every change pops it a little, a bigger one a little more, up to a
 * limit, so the box never grows past its neighbours.
 */
const POP_STIFFNESS = 900;
const POP_DAMPING = 18;
const POP_KICK_BASE = 4;
const POP_KICK_PER_POINT = 0.4;
const POP_KICK_MAX = 9;

/**
 * The row shakes sideways when the Offensive brawler is knocked out. Loose
 * enough to rattle a few times before it settles, in CSS pixels per second.
 */
const SHAKE_STIFFNESS = 700;
const SHAKE_DAMPING = 12;
const SHAKE_KICK = 260;

/**
 * The Red team's Defence and Stamina, as the player sees them, in one row
 * under the Red team's Health bar: Defence in a box, then Stamina as a Bar and
 * a number. Each number is a Count that eases to the player value. The box
 * pops when Defence changes, and the whole row shakes when the Offensive
 * brawler is knocked out.
 */
export default class Stats {
  private root: HTMLElement;
  private defenceBox: HTMLElement;
  private defenceNode: HTMLElement;
  private staminaNode: HTMLElement;
  private defence: Count;
  private stamina: Count;
  private staminaBar: Bar;
  private pop: Spring;
  private shake: Spring;

  constructor(root: HTMLElement) {
    this.root = root;
    this.defenceBox = statNode(root, "defence");
    this.defenceNode = valueNode(this.defenceBox, "defence");
    this.staminaNode = valueNode(statNode(root, "stamina"), "stamina");
    this.defence = new Count(readNumber(this.defenceNode));
    this.stamina = new Count(readNumber(this.staminaNode));
    this.staminaBar = new Bar(
      barNode(root),
      REFRESHED_STAMINA,
      this.stamina.getTarget(),
    );
    this.pop = new Spring(1, POP_STIFFNESS, POP_DAMPING);
    this.shake = new Spring(0, SHAKE_STIFFNESS, SHAKE_DAMPING);
    this.markEmpty(this.defence.getTarget());
  }

  /**
   * Points the counts and the bar at the player's current numbers. The
   * visible digits and the fill catch up in update().
   */
  sync(player: Player): void {
    const defence = player.getDefence();
    const stamina = player.getStamina();
    const defenceChange = Math.abs(defence - this.defence.getTarget());
    const knockedOut = stamina === 0 && this.stamina.getTarget() > 0;

    this.defence.setTarget(defence);
    this.stamina.setTarget(stamina);
    this.staminaBar.sync(stamina);

    if (defenceChange > 0) {
      this.markEmpty(defence);
    }

    if (prefersReducedMotion()) {
      return;
    }

    if (defenceChange > 0) {
      this.pop.kick(
        Math.min(POP_KICK_BASE + defenceChange * POP_KICK_PER_POINT, POP_KICK_MAX),
      );
    }

    if (knockedOut) {
      this.shake.kick(SHAKE_KICK);
    }
  }

  /**
   * Advances the counts, the bar and the springs, then writes whole numbers
   * and transforms into the DOM.
   */
  update(dt: number): void {
    this.defence.update(dt);
    this.stamina.update(dt);
    this.staminaBar.update(dt);
    this.pop.update(dt);
    this.shake.update(dt);

    writeNumber(this.defenceNode, this.defence.getDisplay());
    writeNumber(this.staminaNode, this.stamina.getDisplay());
    writeTransform(
      this.defenceBox,
      `scale(${round(Math.max(this.pop.getValue(), 0))})`,
    );
    writeTransform(this.root, `translateX(${round(this.shake.getValue())}px)`);
  }

  /**
   * With no Defence, the box fades to an outline so the player sees the Red
   * team is unguarded.
   */
  private markEmpty(defence: number): void {
    this.defenceBox.classList.toggle("is-empty", defence === 0);
  }
}

function statNode(root: HTMLElement, name: string): HTMLElement {
  const node = root.querySelector<HTMLElement>(`[data-stat="${name}"]`);

  if (!node) {
    throw new Error(`Missing stat for ${name}`);
  }

  return node;
}

function valueNode(stat: HTMLElement, name: string): HTMLElement {
  const node = stat.querySelector<HTMLElement>(".stat__value");

  if (!node) {
    throw new Error(`Missing stats value for ${name}`);
  }

  return node;
}

function barNode(root: HTMLElement): HTMLElement {
  const node = root.querySelector<HTMLElement>(".stamina-bar");

  if (!node) {
    throw new Error("Missing stamina bar");
  }

  return node;
}

function readNumber(node: HTMLElement): number {
  return Number(node.textContent) || 0;
}

/**
 * Two digits, so 0 through 9 occupy the same width as 10 through 22.
 */
function writeNumber(node: HTMLElement, value: number): void {
  const next = String(value).padStart(2, "0");

  if (node.textContent !== next) {
    node.textContent = next;
  }
}

function writeTransform(node: HTMLElement, transform: string): void {
  if (node.style.transform !== transform) {
    node.style.transform = transform;
  }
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
