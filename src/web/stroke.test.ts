import { expect, test } from "vitest";
import { forkStroke, type Fork } from "./stroke";

const fork: Fork = {
  stem: 6,
  bend: 10,
  mid: 18,
  defenceY: 9,
  staminaY: 27,
};

test("The meter is one stroke from the Defence line through the stem to Stamina", () => {
  const path = forkStroke(fork, 80, 160);

  expect(path.startsWith("M 80 9 H 16 C")).toBe(true);
  expect(path.includes(" H 0 H 6 C")).toBe(true);
  expect(path.endsWith("H 160")).toBe(true);
});

test("A short value still finishes the bend before the line stops", () => {
  expect(forkStroke(fork, 4, 160).startsWith("M 16 9 H 16 C")).toBe(true);
});
