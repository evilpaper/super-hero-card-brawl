import { expect, test } from "vitest";
import { wrap } from "./wrap";

/**
 * Every character is 10 pixels wide, spaces included.
 */
const measure = (line: string) => line.length * 10;

test("text that fits stays on one line", () => {
  expect(wrap("Victory! Well done!", 500, measure)).toEqual([
    "Victory! Well done!",
  ]);
});

test("text breaks at the last word boundary that fits", () => {
  expect(wrap("Ouch, you are knocked out!", 130, measure)).toEqual([
    "Ouch, you are",
    "knocked out!",
  ]);
});

test("text breaks onto as many lines as it needs", () => {
  expect(wrap("Ouch, you are knocked out!", 80, measure)).toEqual([
    "Ouch,",
    "you are",
    "knocked",
    "out!",
  ]);
});

test("a word wider than the limit gets a line of its own", () => {
  expect(wrap("a enormously b", 50, measure)).toEqual([
    "a",
    "enormously",
    "b",
  ]);
});

test("empty text has no lines", () => {
  expect(wrap("", 100, measure)).toEqual([]);
});
