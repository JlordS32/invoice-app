import { screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { invoice } from "../../testing/fixtures";
import { renderAt } from "../../testing/render";
import { DetailItems } from "./detail-items";

it("names a deposit in the totals and leaves it out of the lines", () => {
  const items = [
    { id: 1, name: "Hours", quantity: 1, price: 100, total: 100 },
    { id: 2, name: "Less deposit", quantity: 1, price: -40, total: -40 },
  ];
  const shown = invoice({ items, deductions: 40, taxAmount: 6, total: 66, amountDue: 66 });
  renderAt(<DetailItems invoice={shown} />);
  expect(within(screen.getByRole("table")).queryByText("Less deposit")).toBeNull();
  expect(screen.getAllByText("Less deposit")).toHaveLength(1);
  expect(screen.getByText("-$40.00")).toBeTruthy();
});
