import { expect, it } from "vitest";
import { initials } from "./format";

it.each([
  ["Lantern & Quill Books", "LQ"],
  ["(The) Bakery", "TB"],
  ["ada", "A"],
  ["& -", "-"],
])("makes initials for %s", (name, expected) => {
  expect(initials(name)).toBe(expected);
});
