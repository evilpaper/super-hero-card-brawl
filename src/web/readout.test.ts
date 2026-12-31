import { expect, test } from "vitest";
import { lineLength, readoutLength } from "./readout";

test("A full Stamina readout reaches the Health bar's right edge", () => {
  expect(readoutLength(22, 220)).toBe(220);
});

test("Defence uses the same length per point as Stamina", () => {
  expect(readoutLength(11, 220)).toBe(readoutLength(22, 220) / 2);
});

test("The hairline yields when the number grows wider", () => {
  const readout = readoutLength(10, 220);
  const narrow = lineLength(readout, 16, 4, 8);
  const wide = lineLength(readout, 16, 4, 16);

  expect(wide).toBe(narrow - 8);
  expect(16 + 4 + 16 + wide).toBe(readout);
});
