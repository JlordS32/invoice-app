# API Reference

Base URL: `http://localhost:8787/api/v1`

All responses JSON. Errors envelope:

```json
{ "error": { "code": "...", "message": "...", "details": null } }
```

## Health

### `GET /health`
Returns `{ status: "ok", uptime: number }`. No auth, no input.

---

## Invoices

### `GET /invoices`
List invoices. Joins client, omits items (call `/invoices/:id` for items).

Query params:

| Name     | Type                | Default   | Notes                                                       |
|----------|---------------------|-----------|-------------------------------------------------------------|
| `q`      | string              | -         | Substring match on invoice id + description                 |
| `status` | string \| string[]  | -         | One or more of `paid|pending|overdue|draft`                 |
| `from`   | `YYYY-MM-DD`        | -         | Inclusive lower bound on `createdAt`                        |
| `to`     | `YYYY-MM-DD`        | -         | Inclusive upper bound on `createdAt`                        |
| `sort`   | enum                | `newest`  | `newest | oldest | amount-desc | amount-asc | due`         |
| `limit`  | int (1-200)         | `50`      |                                                             |
| `offset` | int (>=0)           | `0`       |                                                             |

Response: `{ data: InvoiceDto[], total: number, limit: number, offset: number }`.

### `GET /invoices/:id`
Single invoice with client + items.

200 -> `InvoiceDto`. 404 -> `invoice_not_found`.

### `POST /invoices`
Create. Either `clientId` or inline `client` is required.

Body:

```ts
{
  clientId?: string,
  client?: { name: string, email?: string, address?: Address },
  description: string,
  status?: "paid" | "pending" | "overdue" | "draft",   // default "draft"
  paymentTerms: number,                                 // days, >= 0
  createdAt: "YYYY-MM-DD",
  paymentDue: "YYYY-MM-DD",
  senderAddress?: Address,
  items: [{ name: string, quantity: number > 0, price: number >= 0 }, ...]  // min 1
}
```

Server computes `total` and per-item totals.

201 -> `InvoiceDto`. 400 -> `validation_error` or `invalid_client`.

### `PATCH /invoices/:id`
Partial update. If `items` is provided, the whole list is replaced (transactional). `total` is recomputed.

200 -> `InvoiceDto`. 404 -> `invoice_not_found`.

### `POST /invoices/:id/mark-paid`
Sets stored status to `paid`.

200 -> `InvoiceDto`. 404 -> `invoice_not_found`.

### `DELETE /invoices/:id`
Cascades to `invoice_items`.

204. 404 -> `invoice_not_found`.

### `InvoiceDto` shape

```ts
{
  id: string,
  status: "paid" | "pending" | "overdue" | "draft",   // derived
  storedStatus: "paid" | "pending" | "draft",         // raw column
  description: string,
  paymentTerms: number,
  createdAt: string,                                  // YYYY-MM-DD
  paymentDue: string,                                 // YYYY-MM-DD
  total: number,
  senderAddress: Address,
  client: {
    id: string,
    name: string,
    email: string | null,
    address: Address
  },
  items: Array<{
    id: number,
    name: string,
    quantity: number,
    price: number,
    total: number,
    position: number
  }>  // empty on list responses; populated on detail
}
```

`overdue` is computed: a `pending` invoice with `paymentDue < today` reports `status: "overdue"` while `storedStatus` stays `pending`.

---

## Clients

### `GET /clients`
| Name    | Type        | Default | Notes                                  |
|---------|-------------|---------|----------------------------------------|
| `q`     | string      | -       | Substring match on name + email        |
| `limit` | int (1-200) | `100`   |                                        |
| `offset`| int (>=0)   | `0`     |                                        |

Response: `{ data: ClientDto[] }`.

### `GET /clients/:id`
200 -> `ClientDto`. 404 -> `client_not_found`.

### `POST /clients`
Body: `{ name: string, email?: string, address?: Address }`. 201 -> `ClientDto`.

### `PATCH /clients/:id`
Body: partial of POST. 200 -> `ClientDto`.

### `ClientDto`

```ts
{
  id: string,             // c_xxxxxxxxxx
  name: string,
  email: string | null,
  address: Address,
  createdAt: number       // unix ms
}
```

---

## Payments

### `POST /payments/validate-card`
Wraps Braintree's `card-validator`. Stateless - no card data is stored.

Body (all fields optional except `number`):

```ts
{
  number: string,
  cvv?: string,
  expiryMonth?: string | number,    // "12" or 12
  expiryYear?: string | number,     // "2030" or 2030
  postalCode?: string,
  cardholderName?: string
}
```

Response:

```ts
{
  isValid: boolean,    // true only when every supplied field is valid
  fields: {
    number: {
      isValid: boolean,
      isPotentiallyValid: boolean,
      reason?: string,
      card: {
        type: "visa" | "mastercard" | "amex" | ...,
        niceType: string,
        gaps: number[],
        lengths: number[],
        code: { name: string, size: number }
      } | null
    },
    cvv?: { isValid, isPotentiallyValid, reason? },
    expirationMonth?: { ... },
    expirationYear?: { ... },
    expiration?: { ... },             // present only when both month + year supplied
    postalCode?: { ... },
    cardholderName?: { ... }
  }
}
```

Use `isPotentiallyValid` for in-progress UI hints (don't show a red error until the user stops typing); use `isValid` for submission gating.

---

## Address

Shared embedded shape:

```ts
{
  street?: string | null,
  city?: string | null,
  postCode?: string | null,
  country?: string | null
}
```

---

## Common errors

| HTTP | code                  | When                                                       |
|------|-----------------------|------------------------------------------------------------|
| 400  | `validation_error`    | zod parse failure - `details` is `ZodError.flatten()`      |
| 400  | `invalid_client`      | POST invoice referencing missing `clientId`                |
| 404  | `not_found`           | Unknown route                                              |
| 404  | `invoice_not_found`   | Operation on missing invoice id                            |
| 404  | `client_not_found`    | Operation on missing client id                             |
| 500  | `internal_error`      | Anything unhandled - server logs the stack                 |
