import { expect, test } from "vitest";
import { CARD_HEIGHT, CARD_WIDTH } from "./card";
import { frame } from "./frame";
import { arrange } from "./slots";

test("frame hugs the Slot centres at full card size", () => {
  const width = 1400;
  const height = 800;
  const { scale, centers } = arrange(width, height);
  const box = frame(width, height);

  expect(box.scale).toBe(scale);
  expect(box.left).toBe(centers[0].x - (CARD_WIDTH * scale) / 2);
  expect(box.right).toBe(
    centers[centers.length - 1].x + (CARD_WIDTH * scale) / 2,
  );
  expect(box.top).toBe(centers[0].y - (CARD_HEIGHT * scale) / 2);
  expect(box.bottom).toBe(centers[0].y + (CARD_HEIGHT * scale) / 2);
});
