ALTER TABLE `clients` ADD `archived` integer DEFAULT false NOT NULL;--> statement-breakpoint
CREATE INDEX `clients_archived_idx` ON `clients` (`archived`);--> statement-breakpoint
ALTER TABLE `invoices` ADD `archived` integer DEFAULT false NOT NULL;--> statement-breakpoint
CREATE INDEX `invoices_archived_idx` ON `invoices` (`archived`);