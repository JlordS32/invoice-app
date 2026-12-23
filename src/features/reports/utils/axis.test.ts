import { expect, it } from "vitest";
import { axisTicks } from "./axis";
import { percentChange } from "./percent-change";

it("uses round steps that cover the highest value", () => {
  expect(axisTicks(858)).toEqual([0, 250, 500, 750, 1000]);
  expect(axisTicks(1000)).toEqual([0, 250, 500, 750, 1000]);
  expect(axisTicks(0)).toEqual([0]);
});

it("has no change to show when there was nothing before", () => {
  expect(percentChange(50, 0)).toBeNull();
  expect(percentChange(150, 100)).toBe(50);
});
