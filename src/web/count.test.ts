import { expect, test } from "vitest";
import Count from "./count";

test("Count starts on the given value", () => {
  const count = new Count(21);

  expect(count.getDisplay()).toBe(21);
  expect(count.getTarget()).toBe(21);
});

test("Count eases from the live value toward a higher target", () => {
  const count = new Count(0);

  count.setTarget(10);
  count.update(0.25);

  const mid = count.getDisplay();
  expect(mid).toBeGreaterThan(0);
  expect(mid).toBeLessThan(10);

  count.update(1);

  expect(count.getDisplay()).toBe(10);
});

test("Count eases downward the same way", () => {
  const count = new Count(21);

  count.setTarget(14);
  count.update(0.25);

  const mid = count.getDisplay();
  expect(mid).toBeLessThan(21);
  expect(mid).toBeGreaterThan(14);

  count.update(1);

  expect(count.getDisplay()).toBe(14);
});

test("Count ignores a target that has not changed", () => {
  const count = new Count(5);

  count.setTarget(10);
  count.update(0.1);
  const mid = count.getDisplay();

  count.setTarget(10);
  expect(count.getDisplay()).toBe(mid);
});

test("Count restarts from the mid value when the target changes again", () => {
  const count = new Count(0);

  count.setTarget(20);
  count.update(0.25);
  const mid = count.getValue();

  count.setTarget(0);
  expect(count.getValue()).toBeCloseTo(mid, 5);

  count.update(1);
  expect(count.getDisplay()).toBe(0);
});

test("Count snap jumps without tweening", () => {
  const count = new Count(0);

  count.setTarget(20);
  count.update(0.1);
  count.snap(3);

  expect(count.getDisplay()).toBe(3);
  expect(count.getTarget()).toBe(3);
});
