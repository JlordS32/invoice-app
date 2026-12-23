import type { LineItemInput } from "@shared/contract";
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_ITEM_NAME_LENGTH,
  MAX_PRICE,
  MAX_QUANTITY,
  PRICE_DECIMALS,
  QUANTITY_DECIMALS,
} from "../constants/form";
import type { FieldErrors, ItemRow } from "../types/billing-form";
import { lineTotal } from "./money";
import { parseDecimal, parsePrice, toPriceText } from "./number-input";

let rowCount = 0;

const nextKey = () => `row-${(rowCount += 1)}`;

export const newItemRow = (item?: LineItemInput): ItemRow => ({
  key: nextKey(),
  name: item?.name ?? "",
  quantity: item ? String(item.quantity) : "1",
  price: item ? toPriceText(Math.abs(item.price)) : "",
  isDeposit: item !== undefined && item.price < 0,
});

export const addedRow = (): ItemRow => ({ ...newItemRow(), isUntouched: true });

export const depositRow = (): ItemRow => ({
  ...addedRow(),
  name: "Less deposit",
  isDeposit: true,
});

export const titleFrom = (items: ItemRow[]): string => {
  const named = items.filter((item) => item.name.trim());
  const first = named.find((item) => !item.isDeposit) ?? named[0];
  return (first?.name ?? "").trim().split("\n")[0].slice(0, MAX_DESCRIPTION_LENGTH).trim();
};

export const touched = (item: ItemRow): ItemRow => ({ ...item, isUntouched: undefined });

const priceOf = (item: ItemRow): number | null => {
  const price = parsePrice(item.price, PRICE_DECIMALS);
  return price !== null && item.isDeposit ? -Math.abs(price) || 0 : price;
};

export const toLineItem = (item: ItemRow): LineItemInput => ({
  name: item.name.trim(),
  quantity: parseDecimal(item.quantity, QUANTITY_DECIMALS) ?? 0,
  price: priceOf(item) ?? 0,
});

export const previewLine = (item: ItemRow): number => {
  const { quantity, price } = toLineItem(item);
  return lineTotal(quantity, price);
};

const priceError = (item: ItemRow): string | null => {
  const price = priceOf(item);
  if (item.isDeposit && !price) return "Enter the deposit, such as 200.";
  if (price === null) return "Use a price such as 120 or 99.50.";
  return Math.abs(price) > MAX_PRICE ? "This price is too large." : null;
};

const quantityError = (item: ItemRow): string | null => {
  const quantity = parseDecimal(item.quantity, QUANTITY_DECIMALS);
  if (quantity === null) return "Use a number such as 1 or 7.5.";
  if (quantity <= 0) return "Must be more than 0.";
  return quantity > MAX_QUANTITY ? "This is too large." : null;
};

const nameError = (item: ItemRow): string | null => {
  if (!item.name.trim()) return "Say what this line is for.";
  return item.name.length > MAX_ITEM_NAME_LENGTH
    ? `Keep it under ${MAX_ITEM_NAME_LENGTH} characters.`
    : null;
};

export const itemErrors = (item: ItemRow, index: number): FieldErrors => {
  const found = { name: nameError(item), quantity: quantityError(item), price: priceError(item) };
  return Object.fromEntries(
    Object.entries(found).flatMap(([field, message]) =>
      message ? [[`items.${index}.${field}`, message]] : [],
    ),
  );
};

export const withoutUntouched = (errors: FieldErrors, items: ItemRow[]): FieldErrors =>
  Object.fromEntries(
    Object.entries(errors).filter(([path]) => {
      const [section, index] = path.split(".");
      return section !== "items" || !items[Number(index)]?.isUntouched;
    }),
  );
