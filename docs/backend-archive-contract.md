# Backend handoff: archive + batch endpoints

The frontend has shipped UI for archive/unarchive + bulk operations on Invoices and Clients. It currently calls per-id endpoints in `Promise.all`. Two contract gaps to close.

---

## 1. `archived` flag on resources

Both `Client` and `Invoice` need a persistent `archived: boolean` field (default `false`).

### List + detail responses

`GET /api/v1/clients` and `GET /api/v1/clients/:id` must include `archived` on every record:

```json
{
  "id": "ck_01H...",
  "name": "Alysa Werner",
  "email": "alysa@werner.studio",
  "phone": "+61 ...",
  "address": { "street": "...", "city": "...", "postCode": "...", "country": "..." },
  "createdAt": 1715990400000,
  "archived": false
}
```

Same for `GET /api/v1/invoices` and `GET /api/v1/invoices/:id` (add `"archived": false`).

### List filtering

Both list endpoints must accept a query param to filter by bucket:

- `?archived=false` → only active records (frontend's default view)
- `?archived=true` → only archived records
- `?archived=all` or no param → return both (caller filters client-side)

The frontend currently fetches all and filters client-side; adding the param now makes pagination correct once data grows.

---

## 2. Toggle archive on a single record

Already supported by the existing PATCH endpoint shape - just confirm these payloads work:

```
PATCH /api/v1/clients/:id   { "archived": true }
PATCH /api/v1/clients/:id   { "archived": false }
PATCH /api/v1/invoices/:id  { "archived": true }
PATCH /api/v1/invoices/:id  { "archived": false }
```

Response: full updated DTO (same shape as GET).

---

## 3. Batch endpoints (new)

The bulk-select UI currently fires N parallel PATCH/DELETE calls. Add batch endpoints to cut request volume and let you wrap the operation in a single transaction.

### Batch archive / unarchive

```
POST /api/v1/clients:batchArchive
POST /api/v1/clients:batchUnarchive
POST /api/v1/invoices:batchArchive
POST /api/v1/invoices:batchUnarchive
```

**Request body**:

```json
{ "ids": ["ck_01H...", "ck_01H...", "ck_01H..."] }
```

**Response (200)**:

```json
{
  "updated": ["ck_01H...", "ck_01H..."],
  "failed": [
    { "id": "ck_01H...", "reason": "not_found" }
  ]
}
```

Partial success is allowed - missing/forbidden ids land in `failed`, the rest still archive. `reason` enum: `not_found | forbidden | conflict | internal`.

### Batch delete

```
POST /api/v1/clients:batchDelete
POST /api/v1/invoices:batchDelete
```

Same request/response shape. Hard delete (matches existing `DELETE /:id` semantics for invoices). For clients, hard delete is the destructive sibling of archive.

### Frontend integration

Once these ship, the frontend will swap its `Promise.all(ids.map(... mutate))` loops for a single batch call. There are TODO markers in the code at every bulk handler (`handleBulkArchive`, `handleBulkUnarchive`, `handleBulkDelete`) pointing here.

---

## 4. Validation rules

- Reject empty `ids` array with `400`.
- Cap `ids.length` at something sane (suggest 100). Return `400` with `{ "reason": "batch_too_large", "max": 100 }` over the limit.
- All ids must belong to the caller's workspace - silently filter out any that don't (treat as `forbidden` in `failed`).

## 5. Status codes the frontend tolerates today

Existing per-id hooks treat `404`, `405`, and `501` as soft-success with a `console.warn`. Once batch endpoints ship and the migration TODOs are removed, the frontend will expect proper `200`/`400` responses. Keep `404` for unknown ids, `400` for malformed input.
