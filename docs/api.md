# API Reference

Self-contained reference for the `invoice-app-backend` HTTP API. Everything a frontend needs - base URL, auth, envelopes, every endpoint, every request/response DTO, and every error code - lives in this file.

---

## 1. Conventions

### 1.1 Base URL

```
http://localhost:8787/api/v1
```

The port is configurable via the `PORT` env var (default `8787`). All routes documented below are relative to that prefix.

### 1.2 Auth

None. The API currently runs unauthenticated and is intended for local dev / single-tenant deployment behind a trusted gateway. Do not expose to the public internet without adding auth.

### 1.3 Transport

- All request bodies: `application/json; charset=utf-8`.
- All success responses: JSON, except `DELETE` (204 No Content, empty body).
- All errors: JSON envelope (see 1.5).
- Dates that represent a calendar day use `YYYY-MM-DD` (string). Timestamps for created-at audit columns use unix milliseconds (number).
- Money values are JS `number` (float). Two decimals are preserved server-side via `toFixed(2)`.

### 1.4 ID formats

| Entity  | Prefix | Example         |
| ------- | ------ | --------------- |
| Invoice | `i_`   | `i_a1b2c3d4e5f` |
| Client  | `c_`   | `c_9z8y7x6w5v`  |
| Event   | `e_`   | `e_k2m3n4p5q6`  |

Server-generated. Treat as opaque on the client.

### 1.5 Error envelope

Every non-2xx response uses this shape:

```ts
interface ErrorResponse {
	error: {
		code: string; // stable identifier - branch on this in the frontend
		message: string; // technical message; safe for logs, not always pretty for users
		userMessage?: string; // ready-to-show copy for toasts / dialogs (when set)
		hint?: string; // actionable suggestion the UI can render alongside userMessage
		details: object | null;
	};
}
```

Frontend guidance:

- **Branch on `code`**, not on `message`.
- **Show `userMessage` when present**; fall back to your own copy keyed by `code` otherwise.
- **Show `hint` next to `userMessage`** when present (it's always an action - "Send the invoice first" etc).
- `message` is for logs / dev tooling.
- Validation errors expose `details.issues[]` (path + code + message + optional `label`) so the frontend can mark specific form fields without parsing free-text. See §8.1.

### 1.6 Pagination

All list endpoints accept `limit` and `offset` query params and respond with `{ data, total, limit, offset }`. `total` is the count of rows matching the filter (ignoring `limit`/`offset`). Per-endpoint defaults and max values are documented below. Out-of-range values fail with `validation_error` and `details.source: "query"`.

---

## 2. Shared DTOs

### 2.1 `Address`

Embedded shape used on clients, invoice sender, and invoice client snapshot. All fields are individually optional and may be `null`.

```ts
interface Address {
	street: string | null;
	city: string | null;
	postCode: string | null;
	country: string | null;
}
```

On input, omitted fields are coerced to `null`. On output, every key is always present (value may be `null`).

### 2.2 `InvoiceStatus`

```ts
type InvoiceStatus = "paid" | "pending" | "overdue" | "draft";
```

`overdue` is a derived status: when an invoice's `storedStatus` is `pending` and `paymentDue < today`, `status` is reported as `"overdue"`. The persisted column is never automatically flipped to `overdue` - it stays `pending`. The state machine is intentionally narrow: invoices are created as `draft` or `pending`, and `paid` is only reachable via `POST /invoices/:id/mark-paid` (which also enforces the 409 guards). PATCH does not accept `status`.

---

## 3. Health

### `GET /health`

Liveness probe. No auth, no input.

**200 OK**

```ts
interface HealthResponse {
	status: "ok";
	uptime: number; // seconds since process start
}
```

---

## 4. Invoices

### 4.1 `InvoiceDto`

Returned by every invoice endpoint (and by `POST /invoices/:id/mark-paid`).

```ts
interface InvoiceDto {
	id: string; // i_xxxxxxxxxx
	status: InvoiceStatus; // derived - may be "overdue"
	storedStatus: "paid" | "pending" | "draft"; // raw status column
	description: string;
	paymentTerms: number; // days, integer >= 0
	createdAt: string; // YYYY-MM-DD
	paymentDue: string; // YYYY-MM-DD
	total: number; // sum of items[].total, 2dp
	archived: boolean; // soft-archive bucket; defaults to false
	senderAddress: Address;
	client: {
		id: string; // c_xxxxxxxxxx
		name: string;
		email: string | null;
		address: Address;
	};
	items: InvoiceItemDto[]; // [] on list responses, populated on detail
}

interface InvoiceItemDto {
	id: number; // autoincrement row id
	name: string;
	quantity: number; // integer > 0
	price: number; // >= 0
	total: number; // quantity * price, 2dp
	position: number; // 0-indexed order, matches input order
}
```

### 4.2 `GET /invoices` - list

Joins client. `items` is always `[]` on list rows; fetch detail for line items.

**Query params**

| Name       | Type                                                             | Default  | Notes                                                                      |
| ---------- | ---------------------------------------------------------------- | -------- | -------------------------------------------------------------------------- |
| `q`        | `string`                                                         | -        | Case-insensitive substring on `id` + `description`                         |
| `status`   | `InvoiceStatus \| InvoiceStatus[]`                               | -        | Repeat the key (`?status=paid&status=pending`) or pass an array            |
| `from`     | `YYYY-MM-DD`                                                     | -        | Inclusive lower bound on `createdAt`                                       |
| `to`       | `YYYY-MM-DD`                                                     | -        | Inclusive upper bound on `createdAt`                                       |
| `archived` | `"true" \| "false" \| "all"`                                     | `all`    | Bucket filter. `"false"` returns active only; omit or `"all"` returns both |
| `sort`     | `"newest" \| "oldest" \| "amount-desc" \| "amount-asc" \| "due"` | `newest` | `due` sorts by `paymentDue` ascending                                      |
| `limit`    | `int` (1-200)                                                    | `50`     |                                                                            |
| `offset`   | `int` (>= 0)                                                     | `0`      |                                                                            |

**200 OK**

```ts
interface InvoiceListResponse {
	data: InvoiceDto[]; // items always []
	total: number; // total matching rows, ignoring limit/offset
	limit: number;
	offset: number;
}
```

### 4.3 `GET /invoices/:id` - detail

**200 OK** -> `InvoiceDto` (with `items` populated, ordered by `position`).
**404** -> `invoice_not_found`.

### 4.4 `POST /invoices` - create

Either `clientId` (existing client) or `client` (inline create) is required. If both are supplied, `clientId` wins and `client` is ignored.

**Request**

```ts
interface CreateInvoiceRequest {
	clientId?: string; // c_xxxxxxxxxx
	client?: {
		// ignored if clientId set
		name: string; // min length 1
		email?: string | null; // valid email if provided
		address?: Address;
	};
	description: string; // min length 1
	status?: InvoiceStatus; // default "draft" (server clamps "overdue" -> caller's choice; usually use "pending")
	paymentTerms: number; // integer >= 0
	createdAt: string; // YYYY-MM-DD
	paymentDue: string; // YYYY-MM-DD
	senderAddress?: Address;
	items: Array<{
		// min length 1
		name: string; // min length 1
		quantity: number; // integer > 0
		price: number; // >= 0
	}>;
}
```

The server computes `items[].total = quantity * price` and `total = sum(items[].total)`, both rounded to 2 decimals. Any client-supplied total fields are ignored.

**201 Created** -> `InvoiceDto`.
**400** -> `validation_error` (zod failure) or `invalid_client` (unknown `clientId`).

### 4.5 `PATCH /invoices/:id` - partial update

Mutable fields are a subset of `CreateInvoiceRequest`:

```ts
interface UpdateInvoiceRequest {
	description?: string;
	paymentTerms?: number;
	createdAt?: string;
	paymentDue?: string;
	senderAddress?: Address;
	items?: Array<{ name: string; quantity: number; price: number }>;
	archived?: boolean;
}
```

Rules:

- The endpoint is **strict**: any key outside the list above (including `status`, `clientId`, `client`) is rejected with `validation_error` (`code: "unrecognized_keys"`). Status transitions must go through `POST /invoices/:id/mark-paid`; client reassignment is not supported.
- If `items` is provided, the entire item list is replaced (transactional). Position is re-derived from array order. `total` is recomputed.
- If `senderAddress` is provided, all four address fields on the invoice are overwritten (missing keys become `null`).
- The merged (`patch` overlaid on stored) `paymentDue` must still be on or after `createdAt`; otherwise `invalid_date_range` (400).

**200 OK** -> updated `InvoiceDto`.
**400** -> `validation_error` or `invalid_date_range`.
**404** -> `invoice_not_found`.

### 4.6 `POST /invoices/:id/mark-paid`

Sets `storedStatus` to `"paid"`. No request body required. Also appends a `payment_received` event to the activity log (see §7).

**200 OK** -> `InvoiceDto` (now `status: "paid"`).
**404** -> `invoice_not_found`.
**409** -> `invoice_already_paid` (when `storedStatus` is already `"paid"`) or `invoice_not_payable` (when `storedStatus` is `"draft"` - draft invoices must be moved to `pending` via create or be re-created with `status: "pending"` first).

### 4.7 `DELETE /invoices/:id`

Cascades to `invoice_items`. Idempotent only in the sense that a second call returns 404.

**204 No Content**.
**404** -> `invoice_not_found`.

### 4.8 Batch endpoints

For bulk operations from the UI. Each replaces an N-call `Promise.all` round-trip with a single request.

```
POST /api/v1/invoices:batchArchive
POST /api/v1/invoices:batchUnarchive
POST /api/v1/invoices:batchDelete
```

**Request**

```ts
interface BatchIdsRequest {
	ids: string[]; // 1..100 entries, each non-empty
}
```

**200 OK**

```ts
interface BatchResult {
	updated: string[]; // ids that were applied
	failed: Array<{
		id: string;
		reason: "not_found" | "forbidden" | "conflict" | "internal";
	}>;
}
```

**Partial success is the contract.** Each id is processed independently and the endpoint always returns `200` (even if every id fails) - never short-circuits. Batch ops reuse the same logic as their single-id siblings (`PATCH /:id` for archive flips, `DELETE /:id` for hard delete), so business rules and error mapping stay in one place.

`reason` mapping:

| reason      | When                                                                       |
| ----------- | -------------------------------------------------------------------------- |
| `not_found` | Id doesn't exist (single endpoint would have returned `404`)               |
| `conflict`  | Single endpoint would have returned `409` (e.g. `client_in_use`, FK error) |
| `forbidden` | Single endpoint would have returned `403` (reserved - no auth yet)         |
| `internal`  | Unexpected db error during this row                                        |

`batchDelete` on invoices cascades to `invoice_items` (matches `DELETE /invoices/:id`). `batchDelete` on clients with referenced invoices reports `conflict` (matches `DELETE /clients/:id`).

**400** errors:

| code               | When                                                            |
| ------------------ | --------------------------------------------------------------- |
| `validation_error` | `ids` empty, malformed, or wrong shape                          |
| `batch_too_large`  | `ids.length > 100`. `details.max = 100`, `details.received = N` |

---

## 5. Clients

### 5.1 `ClientDto`

```ts
interface ClientDto {
	id: string; // c_xxxxxxxxxx
	name: string;
	email: string | null;
	address: Address;
	archived: boolean; // soft-archive bucket; defaults to false
	createdAt: number; // unix milliseconds
}
```

### 5.2 `GET /clients` - list

**Query params**

| Name       | Type                         | Default | Notes                                                                      |
| ---------- | ---------------------------- | ------- | -------------------------------------------------------------------------- |
| `q`        | `string`                     | -       | Substring on `name` + `email`                                              |
| `archived` | `"true" \| "false" \| "all"` | `all`   | Bucket filter. `"false"` returns active only; omit or `"all"` returns both |
| `limit`    | `int` (1-200)                | `100`   |                                                                            |
| `offset`   | `int` (>= 0)                 | `0`     |                                                                            |

**200 OK**

```ts
interface ClientListResponse {
	data: ClientDto[];
	total: number;
	limit: number;
	offset: number;
}
```

### 5.3 `GET /clients/:id`

**200 OK** -> `ClientDto`.
**404** -> `client_not_found`.

### 5.4 `POST /clients`

**Request**

```ts
interface CreateClientRequest {
	name: string; // min length 1
	email?: string | null; // valid email if provided
	address?: Address;
}
```

**201 Created** -> `ClientDto`.
**400** -> `validation_error`.

### 5.5 `PATCH /clients/:id`

Partial + strict. Unknown keys are rejected with `validation_error` (`code: "unrecognized_keys"`).

```ts
interface UpdateClientRequest {
	name?: string;
	email?: string | null;
	address?: Address;
	archived?: boolean;
}
```

**200 OK** -> `ClientDto`.
**400** -> `validation_error`.
**404** -> `client_not_found`.

### 5.6 `DELETE /clients/:id`

Hard delete. Errors:

- **204 No Content** on success.
- **404** `client_not_found` if the id is unknown.
- **409** `client_in_use` if any invoice still references the client. `userMessage: "This client still has invoices."` `hint: "Delete or reassign the invoices first."`

### 5.7 Batch endpoints

```
POST /api/v1/clients:batchArchive
POST /api/v1/clients:batchUnarchive
POST /api/v1/clients:batchDelete
```

Request/response shape identical to §4.8 (`BatchIdsRequest` -> `BatchResult`). `batchDelete` reuses the same logic as `DELETE /clients/:id`, so `failed[].reason: "conflict"` surfaces for in-use clients (the rest still delete). Same 100-id cap and `batch_too_large` 400.

---

## 6. Payments

### 6.1 `POST /payments/validate-card`

Stateless wrapper around Braintree's `card-validator`. No card data is logged or persisted. Use this for client-side form gating; it is not a charge endpoint.

**Request**

```ts
interface ValidateCardRequest {
	number: string; // required, min length 1
	cvv?: string;
	expiryMonth?: string | number; // "12" or 12
	expiryYear?: string | number; // "2030" or 2030
	postalCode?: string;
	cardholderName?: string;
}
```

**200 OK**

```ts
interface ValidateCardResponse {
	isValid: boolean; // true only if EVERY supplied field is valid
	fields: {
		number: FieldCheck & {
			card: CardBrand | null;
		};
		cvv?: FieldCheck;
		expirationMonth?: FieldCheck;
		expirationYear?: FieldCheck;
		expiration?: FieldCheck; // present only if both month + year supplied
		postalCode?: FieldCheck;
		cardholderName?: FieldCheck;
	};
}

interface FieldCheck {
	isValid: boolean;
	isPotentiallyValid: boolean; // mid-typing tolerance
	reason?: string; // populated when isValid === false
}

interface CardBrand {
	type: string; // "visa" | "mastercard" | "amex" | "discover" | ...
	niceType: string; // "Visa", "Mastercard", ...
	gaps: number[]; // digit positions for spaces
	lengths: number[]; // valid card-number lengths
	code: { name: string; size: number }; // CVV name + length (e.g. { name: "CVV", size: 3 })
}
```

UI guidance: gate submit on `isValid`; show inline errors only when `isPotentiallyValid === false` so users aren't yelled at mid-type.

---

## 7. Events (activity log)

Simple append-only feed used by the frontend's "Recent activity" panel. See `docs/data-model.md` for the table shape.

**Server-emitted events** (you don't need to POST these yourself):

| Trigger                                     | Type               | `amount`      | `invoiceId` | `clientId` |
| ------------------------------------------- | ------------------ | ------------- | ----------- | ---------- |
| `POST /invoices` where `status !== "draft"` | `invoice_sent`     | invoice.total | yes         | yes        |
| `POST /invoices/:id/mark-paid`              | `payment_received` | invoice.total | yes         | yes        |

`POST /events` is still available for events the server cannot infer (custom messages, manual entries).

### 7.1 `EventDto`

```ts
interface EventDto {
	id: string; // e_xxxxxxxxxx
	type:
		| "invoice_sent"
		| "invoice_paid"
		| "invoice_overdue"
		| "payment_received";
	invoiceId: string | null; // i_xxxxxxxxxx if attached to an invoice
	clientId: string | null; // c_xxxxxxxxxx if attached to a client
	amount: number | null; // money snapshot at event time, 2dp
	message: string | null; // optional freeform label
	createdAt: number; // unix milliseconds
}
```

### 7.2 `GET /events`

Recent events first.

**Query params**

| Name        | Type          | Default | Notes                                                                                                      |
| ----------- | ------------- | ------- | ---------------------------------------------------------------------------------------------------------- |
| `type`      | `string`      | -       | Optional. One of `invoice_sent`, `invoice_paid`, `invoice_overdue`, `payment_received`.                    |
| `invoiceId` | `string`      | -       | Optional. Filters rows where `events.invoice_id` matches. Rejects unknown ids with `400 validation_error`. |
| `clientId`  | `string`      | -       | Optional. Filters rows where `events.client_id` matches. Rejects unknown ids with `400 validation_error`.  |
| `limit`     | `int` (1-100) | `20`    |                                                                                                            |
| `offset`    | `int` (>= 0)  | `0`     |                                                                                                            |

Filters combine with AND - `?type=payment_received&invoiceId=i_X&clientId=c_Y` returns only payments for that invoice and client.

**Unknown-id semantics.** If `invoiceId` or `clientId` is supplied but the referenced entity doesn't exist, the response is `400 validation_error` (not `404`). Reason: a `404` here would be misleading - the events resource itself isn't missing, the _filter_ is invalid. The error envelope mirrors the standard validation shape so the frontend can mark the filter input as invalid:

```json
{
	"error": {
		"code": "validation_error",
		"message": "Invalid filter",
		"userMessage": "That filter doesn't match any record.",
		"details": {
			"source": "query",
			"issues": [
				{
					"path": "invoiceId",
					"label": "Invoice",
					"code": "custom",
					"message": "Invoice i_missing not found."
				}
			],
			"fieldErrors": { "invoiceId": ["Invoice i_missing not found."] },
			"formErrors": []
		}
	}
}
```

A filter that's valid but matches zero rows still returns `200` with `data: []` (empty-match semantics).

**200 OK**

```ts
interface EventListResponse {
	data: EventDto[];
	total: number;
	limit: number;
	offset: number;
}
```

### 7.3 `POST /events`

Append one event. The frontend calls this from action handlers (after marking paid, after creating an invoice, etc).

**Request**

```ts
interface CreateEventRequest {
	type: EventDto["type"];
	invoiceId?: string | null;
	clientId?: string | null;
	amount?: number | null;
	message?: string | null;
}
```

**201 Created** -> `EventDto`.
**400** -> `validation_error`.

---

## 8. Errors

### 8.1 `validation_error` shape

```ts
interface ValidationErrorDetails {
	source: "body" | "query" | "params"; // which part of the request failed
	issues: Array<{
		path: string; // dot-joined field path, or "(root)"
		label?: string; // domain label ("Payment terms"), present for known paths
		code: string; // zod issue code (invalid_type, too_small, custom, ...)
		message: string; // user-friendly message - safe to render inline next to the field
		expected?: string;
		received?: string;
	}>;
	fieldErrors: Record<string, string[] | undefined>; // legacy flat-map
	formErrors: string[]; // top-level/refine errors
}
```

Array index segments in `path` are kept as numbers (`items.0.name`). The frontend gets a normalised `label` ("Item name") regardless of which index failed, so it can render `${label}: ${message}` without touching the path.

`issues` is the canonical structured form - iterate over it in the frontend to map errors onto form fields. `fieldErrors` / `formErrors` are kept for convenience (zod's `flatten()` output).

Example:

```json
{
	"error": {
		"code": "validation_error",
		"message": "Invalid input",
		"details": {
			"source": "body",
			"issues": [
				{
					"path": "description",
					"code": "too_small",
					"message": "String must contain at least 1 character(s)"
				},
				{
					"path": "items",
					"code": "too_small",
					"message": "Array must contain at least 1 element(s)"
				},
				{
					"path": "paymentDue",
					"code": "custom",
					"message": "paymentDue must be on or after createdAt"
				}
			],
			"fieldErrors": {
				"description": ["String must contain at least 1 character(s)"],
				"items": ["Array must contain at least 1 element(s)"],
				"paymentDue": ["paymentDue must be on or after createdAt"]
			},
			"formErrors": []
		}
	}
}
```

### 8.2 Error code table

Every code below carries a `userMessage`. Codes marked **✓ hint** also carry a `hint` (an actionable next step). `details` shape varies per code - check the "details" column.

| HTTP | code                   | userMessage / hint                                       | details                                                    |
| ---- | ---------------------- | -------------------------------------------------------- | ---------------------------------------------------------- |
| 400  | `validation_error`     | "Some fields need attention."                            | `{ source, issues[], fieldErrors, formErrors }` (see §8.1) |
| 400  | `invalid_json`         | "Request body was malformed and could not be read."      | `{ reason }`                                               |
| 400  | `invalid_client`       | "The selected client doesn't exist." **✓ hint**          | `{ id, field: "clientId" }`                                |
| 400  | `invalid_invoice`      | "The referenced invoice doesn't exist."                  | `{ id, field: "invoiceId" }`                               |
| 400  | `invalid_date_range`   | "Payment due date can't be before the issue date."       | `{ createdAt, paymentDue }`                                |
| 400  | `batch_too_large`      | "You can act on at most 100 items at a time." **✓ hint** | `{ reason, max, received }`                                |
| 404  | `not_found`            | "That endpoint doesn't exist."                           | `null`                                                     |
| 404  | `invoice_not_found`    | "We couldn't find that invoice."                         | `{ id }`                                                   |
| 404  | `client_not_found`     | "We couldn't find that client."                          | `{ id }`                                                   |
| 409  | `invoice_already_paid` | "This invoice is already paid." **✓ hint**               | `{ id }`                                                   |
| 409  | `invoice_not_payable`  | "Drafts can't be marked as paid." **✓ hint**             | `{ id, storedStatus }`                                     |
| 409  | `client_in_use`        | "This client still has invoices." **✓ hint**             | `{ id }`                                                   |
| 500  | `internal_error`       | "Something went wrong on our end. Please try again."     | `null`                                                     |

### 8.3 Frontend error-handling recipe

A minimal TypeScript handler that the frontend can drop into its API client:

```ts
interface ApiErrorBody {
	error: {
		code: string;
		message: string;
		userMessage?: string;
		hint?: string;
		details: Record<string, unknown> | null;
	};
}

interface ValidationIssue {
	path: string;
	label?: string;
	code: string;
	message: string;
}

const fallbackCopy: Record<string, string> = {
	// safety net - only used if the server omits userMessage one day
};

export const renderError = (body: ApiErrorBody) => {
	const { code, userMessage, hint, details } = body.error;
	const title = userMessage ?? fallbackCopy[code] ?? "Something went wrong.";
	const lines = [title];
	if (hint) lines.push(hint);

	// form-field validation
	if (code === "validation_error" && details && "issues" in details) {
		const issues = (details.issues as ValidationIssue[]) ?? [];
		return {
			title,
			hint,
			fieldErrors: issues.reduce<Record<string, string>>((acc, it) => {
				acc[it.path] = it.label
					? `${it.label}: ${it.message}`
					: it.message;
				return acc;
			}, {}),
		};
	}
	return { title, hint, toast: lines.join("\n") };
};
```

Pattern: **branch on `code`**, **show `userMessage`**, **append `hint`**, **mark form fields from `details.issues`**.

---

## 9. cURL recipes

```bash
# health
curl http://localhost:8787/api/v1/health

# list paid invoices, newest first
curl 'http://localhost:8787/api/v1/invoices?status=paid&sort=newest'

# create invoice with inline client
curl -X POST http://localhost:8787/api/v1/invoices \
	-H 'content-type: application/json' \
	-d '{
		"client": { "name": "Acme Co", "email": "ap@acme.test" },
		"description": "Logo redesign",
		"paymentTerms": 14,
		"createdAt": "2026-05-01",
		"paymentDue": "2026-05-15",
		"items": [{ "name": "Design", "quantity": 1, "price": 1200 }]
	}'

# mark paid
curl -X POST http://localhost:8787/api/v1/invoices/i_xxxxxxxxxx/mark-paid

# log an event
curl -X POST http://localhost:8787/api/v1/events \
	-H 'content-type: application/json' \
	-d '{ "type": "payment_received", "invoiceId": "i_xxxxxxxxxx", "amount": 1800.90 }'

# bulk archive invoices
curl -X POST http://localhost:8787/api/v1/invoices:batchArchive \
	-H 'content-type: application/json' \
	-d '{ "ids": ["i_aa111111", "i_bb222222"] }'

# active clients only
curl 'http://localhost:8787/api/v1/clients?archived=false'
```
