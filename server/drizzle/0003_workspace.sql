ALTER TABLE `clients` ADD `phone` text;
--> statement-breakpoint
ALTER TABLE `clients` ADD `tax_id` text;
--> statement-breakpoint
ALTER TABLE `clients` ADD `notes` text;
--> statement-breakpoint
CREATE TABLE `__new_invoices` (
	`id` text PRIMARY KEY NOT NULL,
	`number` text,
	`client_id` text NOT NULL,
	`description` text NOT NULL,
	`status` text NOT NULL,
	`payment_terms` integer NOT NULL,
	`created_at` text NOT NULL,
	`payment_due` text NOT NULL,
	`currency` text,
	`tax_label` text,
	`tax_rate` real DEFAULT 0 NOT NULL,
	`discount_percent` real DEFAULT 0 NOT NULL,
	`subtotal` integer NOT NULL,
	`discount_amount` integer DEFAULT 0 NOT NULL,
	`tax_amount` integer DEFAULT 0 NOT NULL,
	`total` integer NOT NULL,
	`amount_paid` integer DEFAULT 0 NOT NULL,
	`notes` text,
	`client_snapshot` text,
	`sender_snapshot` text,
	`sent_at` integer,
	`sent_on` text,
	`emailed_at` integer,
	`last_reminder_at` integer,
	`reminder_stage` integer,
	`paid_on` text,
	`archived` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "invoices_status_check" CHECK("__new_invoices"."status" in ('draft','pending','paid','void'))
);
--> statement-breakpoint
INSERT INTO `__new_invoices`("id", "number", "client_id", "description", "status", "payment_terms", "created_at", "payment_due", "currency", "tax_label", "subtotal", "total", "amount_paid", "client_snapshot", "sender_snapshot", "sent_at", "sent_on", "paid_on", "archived")
SELECT
	i."id",
	CASE WHEN i."status" <> 'draft' THEN i."id" END,
	i."client_id",
	i."description",
	CASE WHEN i."status" = 'overdue' THEN 'pending' ELSE i."status" END,
	i."payment_terms",
	i."created_at",
	i."payment_due",
	CASE WHEN i."status" <> 'draft' THEN 'AUD' END,
	CASE WHEN i."status" <> 'draft' THEN 'GST' END,
	CAST(ROUND(i."total" * 100 + 0.0000001) AS INTEGER),
	CAST(ROUND(i."total" * 100 + 0.0000001) AS INTEGER),
	CASE WHEN i."status" = 'paid' THEN CAST(ROUND(i."total" * 100 + 0.0000001) AS INTEGER) ELSE 0 END,
	CASE WHEN i."status" <> 'draft' THEN json_object(
		'name', c."name", 'email', c."email", 'phone', NULL, 'taxId', NULL,
		'address', json_object('street', c."street", 'city', c."city", 'postCode', c."post_code", 'country', c."country")
	) END,
	CASE WHEN i."status" <> 'draft' AND COALESCE(i."sender_street", i."sender_city", i."sender_post_code", i."sender_country") IS NOT NULL THEN json_object(
		'name', '', 'legalName', NULL, 'email', NULL, 'phone', NULL, 'taxId', NULL, 'website', NULL,
		'address', json_object('street', i."sender_street", 'city', i."sender_city", 'postCode', i."sender_post_code", 'country', i."sender_country")
	) END,
	CASE WHEN i."status" <> 'draft' THEN (SELECT MIN(e."created_at") FROM `events` e WHERE e."invoice_id" = i."id" AND e."type" = 'invoice_sent') END,
	CASE WHEN i."status" <> 'draft' THEN COALESCE((SELECT date(MIN(e."created_at") / 1000, 'unixepoch', 'localtime') FROM `events` e WHERE e."invoice_id" = i."id" AND e."type" = 'invoice_sent'), i."created_at") END,
	CASE WHEN i."status" = 'paid' THEN COALESCE((SELECT date(MAX(e."created_at") / 1000, 'unixepoch', 'localtime') FROM `events` e WHERE e."invoice_id" = i."id" AND e."type" = 'payment_received'), MIN(i."payment_due", date('now', 'localtime'))) END,
	i."archived"
FROM `invoices` i JOIN `clients` c ON c."id" = i."client_id"
ORDER BY i.rowid;
--> statement-breakpoint
DROP TABLE `invoices`;
--> statement-breakpoint
ALTER TABLE `__new_invoices` RENAME TO `invoices`;
--> statement-breakpoint
CREATE UNIQUE INDEX `invoices_number_idx` ON `invoices` (`number`);
--> statement-breakpoint
CREATE INDEX `invoices_client_idx` ON `invoices` (`client_id`);
--> statement-breakpoint
CREATE INDEX `invoices_status_idx` ON `invoices` (`status`);
--> statement-breakpoint
CREATE INDEX `invoices_due_idx` ON `invoices` (`payment_due`);
--> statement-breakpoint
CREATE INDEX `invoices_created_idx` ON `invoices` (`created_at`);
--> statement-breakpoint
CREATE INDEX `invoices_archived_idx` ON `invoices` (`archived`);
--> statement-breakpoint
CREATE TABLE `__new_invoice_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`invoice_id` text NOT NULL,
	`name` text NOT NULL,
	`quantity` real NOT NULL,
	`price` integer NOT NULL,
	`total` integer NOT NULL,
	`position` integer NOT NULL,
	FOREIGN KEY (`invoice_id`) REFERENCES `invoices`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_invoice_items`("id", "invoice_id", "name", "quantity", "price", "total", "position")
SELECT "id", "invoice_id", "name", "quantity", CAST(ROUND("price" * 100 + 0.0000001) AS INTEGER), CAST(ROUND("total" * 100 + 0.0000001) AS INTEGER), "position" FROM `invoice_items`;
--> statement-breakpoint
DROP TABLE `invoice_items`;
--> statement-breakpoint
ALTER TABLE `__new_invoice_items` RENAME TO `invoice_items`;
--> statement-breakpoint
CREATE INDEX `invoice_items_invoice_idx` ON `invoice_items` (`invoice_id`);
--> statement-breakpoint
CREATE TABLE `__new_events` (
	`id` text PRIMARY KEY NOT NULL,
	`type` text NOT NULL,
	`invoice_id` text,
	`invoice_number` text,
	`client_id` text,
	`client_name` text,
	`amount` integer,
	`message` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	CONSTRAINT "events_type_check" CHECK("__new_events"."type" in ('invoice_created','invoice_edited','invoice_issued','invoice_emailed','reminder_sent','payment_received','payment_removed','invoice_paid','invoice_voided','email_failed','invoice_overdue'))
);
--> statement-breakpoint
INSERT INTO `__new_events`("id", "type", "invoice_id", "invoice_number", "client_id", "client_name", "amount", "message", "created_at")
SELECT
	e."id",
	CASE WHEN e."type" = 'invoice_sent' THEN 'invoice_issued' ELSE e."type" END,
	e."invoice_id",
	CASE WHEN i."id" IS NULL THEN e."invoice_id" ELSE i."number" END,
	COALESCE(e."client_id", i."client_id"),
	c."name",
	CAST(ROUND(e."amount" * 100 + 0.0000001) AS INTEGER),
	e."message",
	e."created_at"
FROM `events` e
LEFT JOIN `invoices` i ON i."id" = e."invoice_id"
LEFT JOIN `clients` c ON c."id" = COALESCE(e."client_id", i."client_id")
ORDER BY e.rowid;
--> statement-breakpoint
DROP TABLE `events`;
--> statement-breakpoint
ALTER TABLE `__new_events` RENAME TO `events`;
--> statement-breakpoint
CREATE INDEX `events_created_idx` ON `events` (`created_at`);
--> statement-breakpoint
CREATE INDEX `events_invoice_idx` ON `events` (`invoice_id`);
--> statement-breakpoint
CREATE INDEX `events_client_idx` ON `events` (`client_id`);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` text PRIMARY KEY NOT NULL,
	`invoice_id` text NOT NULL,
	`amount` integer NOT NULL,
	`date` text NOT NULL,
	`method` text NOT NULL,
	`note` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`invoice_id`) REFERENCES `invoices`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "payments_method_check" CHECK("payments"."method" in ('bank','card','cash','other')),
	CONSTRAINT "payments_amount_check" CHECK("payments"."amount" > 0)
);
--> statement-breakpoint
CREATE INDEX `payments_invoice_idx` ON `payments` (`invoice_id`);
--> statement-breakpoint
CREATE INDEX `payments_date_idx` ON `payments` (`date`);
--> statement-breakpoint
CREATE TABLE `recurring` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`description` text NOT NULL,
	`notes` text,
	`frequency` text NOT NULL,
	`next_date` text NOT NULL,
	`anchor_day` integer NOT NULL,
	`end_date` text,
	`active` integer DEFAULT true NOT NULL,
	`payment_terms` integer NOT NULL,
	`tax_rate` real NOT NULL,
	`discount_percent` real NOT NULL,
	`items` text NOT NULL,
	`total` integer NOT NULL,
	`last_invoice_id` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`last_invoice_id`) REFERENCES `invoices`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "recurring_frequency_check" CHECK("recurring"."frequency" in ('weekly','fortnightly','monthly','quarterly','yearly'))
);
--> statement-breakpoint
CREATE INDEX `recurring_client_idx` ON `recurring` (`client_id`);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`token_hash` text PRIMARY KEY NOT NULL,
	`created_at` integer NOT NULL,
	`expires_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
INSERT INTO `payments`("id", "invoice_id", "amount", "date", "method", "note", "created_at")
SELECT 'p_' || lower(hex(randomblob(6))), "id", "total", "paid_on", 'other', 'Recorded before payments were tracked', unixepoch() * 1000
FROM `invoices` WHERE "status" = 'paid' AND "total" > 0
ORDER BY rowid;
