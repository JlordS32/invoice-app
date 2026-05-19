import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import type { Client } from "@/features/clients/types/client";
import type { InvoiceAddress } from "../types/invoice";
import {
  invoiceFormSchema,
  type InvoiceFormItem,
  type InvoiceFormState,
} from "../types/invoice-form";
import { buildBlankForm, computePaymentDue } from "../utils/invoice-form-mappers";

type AddressKey = "senderAddress" | "clientAddress";
type AddressField = keyof InvoiceAddress;

type Action =
  | { type: "reset"; state: InvoiceFormState }
  | { type: "setField"; field: keyof InvoiceFormState; value: unknown }
  | { type: "setAddress"; key: AddressKey; field: AddressField; value: string }
  | { type: "setCreatedAt"; value: string }
  | { type: "setPaymentTerms"; value: number }
  | { type: "pickClient"; client: Client }
  | { type: "clearClientId" }
  | { type: "addItem" }
  | { type: "removeItem"; index: number }
  | { type: "setItem"; index: number; field: keyof InvoiceFormItem; value: string | number };

const reducer = (state: InvoiceFormState, action: Action): InvoiceFormState => {
  switch (action.type) {
    case "reset":
      return action.state;
    case "setField":
      return { ...state, [action.field]: action.value } as InvoiceFormState;
    case "setAddress":
      return {
        ...state,
        [action.key]: { ...state[action.key], [action.field]: action.value },
      };
    case "setCreatedAt": {
      const paymentDue = computePaymentDue(action.value, state.paymentTerms);
      return { ...state, createdAt: action.value, paymentDue };
    }
    case "setPaymentTerms": {
      const paymentDue = computePaymentDue(state.createdAt, action.value);
      return { ...state, paymentTerms: action.value, paymentDue };
    }
    case "pickClient":
      return {
        ...state,
        clientId: action.client.id,
        clientName: action.client.name,
        clientEmail: action.client.email,
        clientAddress: { ...action.client.address },
      };
    case "clearClientId":
      return { ...state, clientId: null };
    case "addItem":
      return {
        ...state,
        items: [...state.items, { name: "", quantity: 1, price: 0 }],
      };
    case "removeItem":
      return {
        ...state,
        items: state.items.filter((_, i) => i !== action.index),
      };
    case "setItem":
      return {
        ...state,
        items: state.items.map((it, i) =>
          i === action.index ? { ...it, [action.field]: action.value } : it,
        ),
      };
    default:
      return state;
  }
};

export type FieldErrors = Record<string, string>;

export interface UseInvoiceFormOptions {
  initial?: InvoiceFormState;
  resetSignal?: unknown;
}

export const useInvoiceForm = ({ initial, resetSignal }: UseInvoiceFormOptions = {}) => {
  const initialState = useMemo(() => initial ?? buildBlankForm(), [initial]);
  const [state, dispatch] = useReducer(reducer, initialState);
  const errorsRef = useRef<FieldErrors>({});
  const [errorVersion, bumpErrors] = useReducer((v: number) => v + 1, 0);

  useEffect(() => {
    dispatch({ type: "reset", state: initialState });
    errorsRef.current = {};
    bumpErrors();
  }, [initialState, resetSignal]);

  const setField = useCallback(
    <K extends keyof InvoiceFormState>(field: K, value: InvoiceFormState[K]) => {
      dispatch({ type: "setField", field, value });
    },
    [],
  );

  const setAddress = useCallback(
    (key: AddressKey, field: AddressField, value: string) => {
      dispatch({ type: "setAddress", key, field, value });
    },
    [],
  );

  const setCreatedAt = useCallback((value: string) => {
    dispatch({ type: "setCreatedAt", value });
  }, []);

  const setPaymentTerms = useCallback((value: number) => {
    dispatch({ type: "setPaymentTerms", value });
  }, []);

  const pickClient = useCallback((client: Client) => {
    dispatch({ type: "pickClient", client });
  }, []);

  const clearClientId = useCallback(() => {
    dispatch({ type: "clearClientId" });
  }, []);

  const addItem = useCallback(() => dispatch({ type: "addItem" }), []);
  const removeItem = useCallback((index: number) => {
    dispatch({ type: "removeItem", index });
  }, []);
  const setItem = useCallback(
    (index: number, field: keyof InvoiceFormItem, value: string | number) => {
      dispatch({ type: "setItem", index, field, value });
    },
    [],
  );

  const total = useMemo(
    () =>
      state.items.reduce(
        (sum, it) => sum + Number(it.quantity || 0) * Number(it.price || 0),
        0,
      ),
    [state.items],
  );

  const validate = useCallback((): FieldErrors => {
    const result = invoiceFormSchema.safeParse(state);
    if (result.success) {
      errorsRef.current = {};
      bumpErrors();
      return {};
    }
    const next: FieldErrors = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join(".");
      if (!next[key]) next[key] = issue.message;
    }
    errorsRef.current = next;
    bumpErrors();
    return next;
  }, [state]);

  return {
    state,
    setField,
    setAddress,
    setCreatedAt,
    setPaymentTerms,
    pickClient,
    clearClientId,
    addItem,
    removeItem,
    setItem,
    total,
    errors: errorsRef.current,
    errorVersion,
    validate,
  };
};

export type InvoiceFormController = ReturnType<typeof useInvoiceForm>;
