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
	CONSTRAINT "events_type_check" CHECK("__new_events"."type" in ('invoice_created','invoice_edited','invoice_issued','invoice_marked_sent','invoice_emailed','reminder_sent','payment_received','payment_removed','invoice_paid','invoice_voided','email_failed','invoice_overdue'))
);
--> statement-breakpoint
INSERT INTO `__new_events`("id", "type", "invoice_id", "invoice_number", "client_id", "client_name", "amount", "message", "created_at") SELECT "id", "type", "invoice_id", "invoice_number", "client_id", "client_name", "amount", "message", "created_at" FROM `events` ORDER BY rowid;--> statement-breakpoint
DROP TABLE `events`;--> statement-breakpoint
ALTER TABLE `__new_events` RENAME TO `events`;--> statement-breakpoint
CREATE INDEX `events_created_idx` ON `events` (`created_at`);--> statement-breakpoint
CREATE INDEX `events_invoice_idx` ON `events` (`invoice_id`);--> statement-breakpoint
CREATE INDEX `events_client_idx` ON `events` (`client_id`);--> statement-breakpoint
INSERT INTO `settings`("key", "value") SELECT 'invoicing', '{}'
WHERE EXISTS (SELECT 1 FROM `settings` WHERE "key" = 'business') AND NOT EXISTS (SELECT 1 FROM `settings` WHERE "key" = 'invoicing');--> statement-breakpoint
UPDATE `settings` SET "value" = json_patch('{"taxLabel":"GST","taxRate":10}', "value") WHERE "key" = 'invoicing';
