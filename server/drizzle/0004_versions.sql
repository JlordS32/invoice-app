ALTER TABLE `invoices` ADD `version` integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `invoices` ADD `recurring_id` text;--> statement-breakpoint
ALTER TABLE `invoices` ADD `recurring_date` text;--> statement-breakpoint
CREATE UNIQUE INDEX `invoices_recurring_idx` ON `invoices` (`recurring_id`,`recurring_date`);--> statement-breakpoint
ALTER TABLE `recurring` ADD `version` integer DEFAULT 1 NOT NULL;