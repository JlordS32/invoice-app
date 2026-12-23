ALTER TABLE `invoices` ADD `deductions` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
UPDATE `invoices` SET "deductions" = (SELECT COALESCE(SUM(-i."total"), 0) FROM `invoice_items` i WHERE i."invoice_id" = `invoices`."id" AND i."total" < 0);--> statement-breakpoint
UPDATE `invoices` SET "subtotal" = "subtotal" + "deductions" WHERE "deductions" <> 0;
