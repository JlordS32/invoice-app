# Frontend Handover Prompt

Copy/paste the block below into a fresh frontend coding session. It carries the full backend contract the UI needs.

---

## Prompt to paste

> I'm working on `invoice-app` (React + Vite + TypeScript). The companion `invoice-app-backend` has shipped a new contract you need to integrate.
>
> **Authoritative reference**: `../invoice-app-backend/docs/api.md`. Read it before generating code. The base URL is `http://localhost:8787/api/v1`. There's no auth.
>
> Implement the changes below. Don't invent endpoints, types, or status codes - the doc is the source of truth.

### 1. New `archived` field on Invoice + Client

- Every `Invoice` and `Client` response now includes `archived: boolean` (defaults to `false`).
- Update the TypeScript types you mirror server-side (`Invoice`, `Client`) to add this field.
- Persist it through any optimistic-update / cache layer (RTK Query, react-query, Zustand store - wherever you cache list/detail data).

### 2. List filtering by archived bucket

`GET /invoices` and `GET /clients` now accept `?archived=true|false|all` (default `all`).

- The default "Active invoices" / "Active clients" views must pass `archived=false`.
- The "Archived" tab must pass `archived=true`.
- The "All" view passes `archived=all` or omits the param.
- Stop doing client-side `.filter(x => !x.archived)` once you've switched - the server is paginated; client-side filtering is wrong for any page beyond the first.

### 3. PATCH archive / unarchive

```
PATCH /api/v1/clients/:id   { "archived": true }
PATCH /api/v1/clients/:id   { "archived": false }
PATCH /api/v1/invoices/:id  { "archived": true }
PATCH /api/v1/invoices/:id  { "archived": false }
```

Response is the full updated DTO. `PATCH` is **strict** - any key that isn't in the documented update schema returns `400 validation_error` (`code: "unrecognized_keys"`). Notably you **cannot** PATCH `status` on invoices - status transitions go through `POST /invoices/:id/mark-paid`.

### 4. New `DELETE /clients/:id`

Hard delete for a client. Wire this into the client detail / row action menu.

- **204** on success.
- **404** `client_not_found` for unknown id - render `userMessage` from the envelope.
- **409** `client_in_use` if the client still has invoices. The envelope carries:
    - `userMessage: "This client still has invoices."`
    - `hint: "Delete or reassign the invoices first."`

Show both in the toast/dialog directly - no need to write your own copy.

### 5. Batch endpoints - replace `Promise.all` loops

```
POST /api/v1/clients:batchArchive
POST /api/v1/clients:batchUnarchive
POST /api/v1/clients:batchDelete
POST /api/v1/invoices:batchArchive
POST /api/v1/invoices:batchUnarchive
POST /api/v1/invoices:batchDelete
```

Body: `{ ids: string[] }` (1..100). Response: `{ updated: string[], failed: Array<{ id, reason }> }`.

**Partial success is the contract**. Each id is processed independently. The endpoint always returns `200` - even if every id fails. Branch on `failed.length`, not on HTTP status. `reason` maps to what the single-id endpoint would have returned (`not_found` ↔ 404, `conflict` ↔ 409 - e.g. deleting a client with invoices, `internal` ↔ unexpected db error).

- Find every `Promise.all(ids.map(...))` in bulk handlers (`handleBulkArchive`, `handleBulkUnarchive`, `handleBulkDelete`) and replace with a single call.
- Show `updated.length` in the success toast; if `failed.length > 0`, surface them in a secondary toast or in the row state. Group by `reason` for cleaner copy ("3 clients still have invoices" for `conflict`).
- Remove the per-id `console.warn` shims that tolerated `404`/`405`/`501` from the old contract.

### 6. New error envelope - use it instead of writing your own copy

```ts
interface ApiErrorBody {
	error: {
		code: string; // STABLE - branch on this
		message: string; // technical / log-only
		userMessage?: string; // ready to show to users
		hint?: string; // actionable next step
		details: Record<string, unknown> | null;
	};
}
```

Rules:

- **Branch on `code`**, never on `message`.
- **Toast / dialog copy**: render `userMessage` directly. If `userMessage` is missing (shouldn't happen for documented codes), fall back to your local copy keyed by `code`.
- **Action affordance**: if `hint` is present, render it as the second line under `userMessage`. It's always something the user can act on (e.g. "Send the invoice first, then mark it paid.").
- **Form field errors**: for `validation_error`, iterate `details.issues[]`. Each issue has `path`, `code`, `message`, and (for known fields) `label`. Use `label` as the field title in the error UI - it's the domain label ("Payment terms"), not the variable name.

Reference handler:

```ts
const showApiError = (body: ApiErrorBody) => {
	const { code, userMessage, hint, details } = body.error;

	if (code === "validation_error" && details && "issues" in details) {
		const issues = details.issues as Array<{
			path: string;
			label?: string;
			message: string;
		}>;
		// mark form fields
		return Object.fromEntries(
			issues.map((i) => [
				i.path,
				i.label ? `${i.label}: ${i.message}` : i.message,
			]),
		);
	}

	toast.error(userMessage ?? "Something went wrong.", {
		description: hint,
	});
};
```

### 7. Status-machine cleanup

`POST /invoices/:id/mark-paid` now returns:

- `200` on success
- `404 invoice_not_found` if the id is unknown
- `409 invoice_already_paid` if already paid (`userMessage: "This invoice is already paid."`, hint: "No further action needed.")
- `409 invoice_not_payable` if the invoice is a draft (`userMessage: "Drafts can't be marked as paid."`, hint: "Send the invoice first, then mark it paid.")

Branch on `code` and show `userMessage` + `hint` directly. Don't write your own draft/paid copy.

### 8. Server-emitted activity events

You no longer need to POST `invoice_sent` / `payment_received` events from the frontend - the server emits them automatically:

| Trigger                                     | Event              |
| ------------------------------------------- | ------------------ |
| `POST /invoices` where `status !== "draft"` | `invoice_sent`     |
| `POST /invoices/:id/mark-paid`              | `payment_received` |

`POST /events` still exists for events the server can't infer (custom messages, manual entries). Delete the redundant frontend POST calls after invoice create / mark-paid.

### 9. Pagination contract is uniform

Every list endpoint now returns `{ data, total, limit, offset }`. If your code currently special-cases clients (which used to return `{ data }` only), unify it.

---

## Acceptance checklist

- [ ] `Invoice` and `Client` TS types include `archived: boolean`.
- [ ] Default list views send `?archived=false`; archived tabs send `?archived=true`.
- [ ] Single-client delete wired to `DELETE /api/v1/clients/:id` (handles `404` + `409 client_in_use`).
- [ ] No remaining `Promise.all(ids.map(... archive | unarchive | delete))` in bulk handlers.
- [ ] Batch handlers parse `{ updated, failed }` and surface `failed` grouped by `reason` (don't drop it on the floor - users need to know which ones didn't apply).
- [ ] No frontend `POST /events` calls for `invoice_sent` or `payment_received` after invoice create or mark-paid (server now emits these).
- [ ] All API error handling goes through one helper that branches on `code` and renders `userMessage` + `hint`.
- [ ] Form errors read `details.issues[].label` for the field title.
- [ ] The per-id `console.warn` shims for `404`/`405`/`501` are deleted.

---

## Open questions to flag back

If anything below is unclear, ask before guessing:

1. Should batch failures (e.g. `[{ id, reason: "not_found" }]`) block the success toast, or render alongside it?
2. Behavior when a user archives an invoice they're currently viewing in detail - redirect, toast, or in-place state flip?
3. Optimistic-update strategy for batch archive (flip locally then reconcile with `updated[]` / `failed[]`, or wait for the response)?

End of prompt.
