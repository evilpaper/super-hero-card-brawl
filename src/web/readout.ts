import { REFRESHED_STAMINA } from "../game/player";

/**
 * Both meter lines share the Stamina scale. A full Stamina readout ends at
 * the right edge of the Red team Health bar.
 */
export const METER_FULL = REFRESHED_STAMINA;

/**
 * How far a readout reaches, from the left of the Health bar to the far
 * edge of its number. Defence uses the same length per point as Stamina.
 */
export function readoutLength(
  value: number,
  trackWidth: number,
  full = METER_FULL,
): number {
  if (trackWidth <= 0 || full <= 0) {
    return 0;
  }

  return (Math.max(0, value) / full) * trackWidth;
}

/**
 * The hairline stops short of the number. A wider number shortens the line
 * so the far edge of the readout still matches the value.
 */
export function lineLength(
  readout: number,
  lineStart: number,
  gap: number,
  numberWidth: number,
): number {
  return Math.max(0, readout - lineStart - gap - numberWidth);
}

/**
 * Where the hairline stops, measured from the left of the Health bar. The
 * number then sits just after that point.
 */
export function lineEnd(
  readout: number,
  lineStart: number,
  gap: number,
  numberWidth: number,
): number {
  return lineStart + lineLength(readout, lineStart, gap, numberWidth);
}
