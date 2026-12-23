import { expect, it } from "vitest";
import { totalSteps, type StepsInput } from "./total-steps";

const line = (name: string, quantity: number, price: number) => ({
  name,
  quantity,
  price,
  total: quantity * price,
});

const input: StepsInput = {
  currency: "AUD",
  items: [line("Hours", 10, 100), line("Less deposit", 1, -200), line("Less parts returned", 2, -50)],
  subtotal: 1000,
  discountPercent: 10,
  discountAmount: 100,
  taxLabel: "GST",
  taxRate: 10,
  taxAmount: 60,
};

it("goes from the subtotal to the total one named step at a time", () => {
  const steps = totalSteps(input);
  expect(steps).toEqual([
    { label: "Subtotal", amount: 1000 },
    { label: "Discount (10%)", amount: -100 },
    { label: "Less deposit", amount: -200 },
    { label: "Less parts returned (2 x $50.00)", amount: -100 },
    { label: "GST (10%)", amount: 60 },
  ]);
  expect(steps.reduce((sum, { amount }) => sum + amount, 0)).toBe(660);
});

it("needs no steps when the lines are the whole story", () => {
  const plain = { items: [line("Hours", 10, 100)], discountPercent: 0, taxRate: 0 };
  expect(totalSteps({ ...input, ...plain })).toEqual([]);
});
