import { expect, it } from "vitest";
import { axisTicks } from "./axis";

it("uses round steps that cover the highest value", () => {
  expect(axisTicks(858)).toEqual([0, 250, 500, 750, 1000]);
  expect(axisTicks(1000)).toEqual([0, 250, 500, 750, 1000]);
  expect(axisTicks(0)).toEqual([0]);
});
