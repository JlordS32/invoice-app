import valid from "card-validator";
import type { ValidateCardInput } from "./schemas.js";

interface FieldCheck {
  isValid: boolean;
  isPotentiallyValid: boolean;
  reason?: string;
}

export interface CardValidationResult {
  isValid: boolean;
  fields: {
    number: FieldCheck & {
      card?: { type: string; niceType: string; gaps: number[]; lengths: number[]; code: { name: string; size: number } } | null;
    };
    cvv?: FieldCheck;
    expirationMonth?: FieldCheck;
    expirationYear?: FieldCheck;
    expiration?: FieldCheck;
    postalCode?: FieldCheck;
    cardholderName?: FieldCheck;
  };
}

const buildField = (
  res: { isValid: boolean; isPotentiallyValid: boolean },
  reason?: string,
): FieldCheck => ({
  isValid: res.isValid,
  isPotentiallyValid: res.isPotentiallyValid,
  ...(reason && !res.isValid ? { reason } : {}),
});

export const paymentsService = {
  validateCard(input: ValidateCardInput): CardValidationResult {
    const numberRes = valid.number(input.number);
    const fields: CardValidationResult["fields"] = {
      number: {
        ...buildField(numberRes, "Invalid card number"),
        card: numberRes.card
          ? {
              type: numberRes.card.type,
              niceType: numberRes.card.niceType,
              gaps: numberRes.card.gaps,
              lengths: numberRes.card.lengths,
              code: numberRes.card.code,
            }
          : null,
      },
    };

    const checks: boolean[] = [numberRes.isValid];

    if (input.cvv !== undefined) {
      const size = numberRes.card?.code?.size ?? 3;
      const res = valid.cvv(input.cvv, size);
      fields.cvv = buildField(res, "Invalid CVV");
      checks.push(res.isValid);
    }
    if (input.expiryMonth !== undefined) {
      const res = valid.expirationMonth(String(input.expiryMonth));
      fields.expirationMonth = buildField(res, "Invalid expiry month");
      checks.push(res.isValid);
    }
    if (input.expiryYear !== undefined) {
      const res = valid.expirationYear(String(input.expiryYear));
      fields.expirationYear = buildField(res, "Invalid expiry year");
      checks.push(res.isValid);
    }
    if (input.expiryMonth !== undefined && input.expiryYear !== undefined) {
      const res = valid.expirationDate({
        month: String(input.expiryMonth),
        year: String(input.expiryYear),
      });
      fields.expiration = buildField(res, "Card expired or invalid expiry");
      checks.push(res.isValid);
    }
    if (input.postalCode !== undefined) {
      const res = valid.postalCode(input.postalCode);
      fields.postalCode = buildField(res, "Invalid postal code");
      checks.push(res.isValid);
    }
    if (input.cardholderName !== undefined) {
      const res = valid.cardholderName(input.cardholderName);
      fields.cardholderName = buildField(res, "Invalid cardholder name");
      checks.push(res.isValid);
    }

    return {
      isValid: checks.every(Boolean),
      fields,
    };
  },
};
