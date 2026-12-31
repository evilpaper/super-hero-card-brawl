/**
 * Fixed fork geometry, in CSS pixels at the default root size. The
 * stylesheet owns the same measures as custom properties so they can be
 * retuned together.
 */
export interface Fork {
  stem: number;
  bend: number;
  mid: number;
  defenceY: number;
  staminaY: number;
}

/**
 * The meter as one hairline: the Defence line, a smooth bend into the stem,
 * the stem, then a smooth bend out into the Stamina line. The stem is
 * travelled twice so the split stays one stroke while either line grows or
 * shrinks.
 */
export function forkStroke(
  fork: Fork,
  defenceEnd: number,
  staminaEnd: number,
): string {
  const start = fork.stem + fork.bend;
  const defence = Math.max(start, defenceEnd);
  const stamina = Math.max(start, staminaEnd);
  const pull = fork.bend * 0.55;

  return [
    `M ${round(defence)} ${round(fork.defenceY)}`,
    `H ${round(start)}`,
    curve(start, fork.defenceY, fork.stem, fork.mid, pull, true),
    `H 0`,
    `H ${round(fork.stem)}`,
    curve(fork.stem, fork.mid, start, fork.staminaY, pull, false),
    `H ${round(stamina)}`,
  ].join(" ");
}

/**
 * A cubic that leaves and arrives horizontally, so the bend stays a
 * hairline with no corner.
 */
function curve(
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  pull: number,
  towardStem: boolean,
): string {
  const first = towardStem ? fromX - pull : fromX + pull;
  const second = towardStem ? toX + pull : toX - pull;

  return [
    `C ${round(first)} ${round(fromY)}`,
    `${round(second)} ${round(toY)}`,
    `${round(toX)} ${round(toY)}`,
  ].join(" ");
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}
