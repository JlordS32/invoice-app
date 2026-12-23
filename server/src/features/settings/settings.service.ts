import type { InvoicingSettings, Settings } from "@shared/contract";
import { inTransaction } from "@/db/client";
import { errors } from "@/utils/errors";
import { defaultSettings } from "./settings.defaults";
import { settingsRepository } from "./settings.repository";
import type { SettingsChange } from "./settings.validation";

const SECTIONS = ["business", "banking", "invoicing", "email", "template"] as const;
const DEMO_KEY = "demo";
const BEFORE_DEMO_KEY = "before_demo";

const stored = (key: string): Record<string, unknown> =>
	(settingsRepository.read(key) as Record<string, unknown> | undefined) ?? {};

export const formatNumber = (invoicing: InvoicingSettings, value: number): string =>
	`${invoicing.prefix}${String(value).padStart(invoicing.padding, "0")}`;

const firstFree = (
	invoicing: InvoicingSettings,
	from: number,
	reserved: ReadonlySet<string> = new Set(),
): number => {
	let value = from;
	for (;;) {
		const number = formatNumber(invoicing, value);
		if (!reserved.has(number) && !settingsRepository.isNumberUsed(number)) return value;
		value += 1;
	}
};

export const settingsService = {
	get(): Settings {
		const settings = defaultSettings();
		for (const section of SECTIONS) Object.assign(settings[section], stored(section));
		return settings;
	},

	update(change: SettingsChange): Settings {
		return inTransaction(() => {
			const before = this.get();
			const currency = change.business?.currency;
			if (
				currency &&
				currency !== before.business.currency &&
				settingsRepository.hasIssuedInvoice()
			)
				throw errors.currencyLocked();

			for (const section of SECTIONS) {
				const part = change[section];
				if (!part) continue;
				const next = { ...stored(section), ...part };
				if (section === "business" && change.business?.address)
					Object.assign(next, {
						address: { ...before.business.address, ...change.business.address },
					});
				settingsRepository.write(section, next);
			}
			if (change.invoicing) {
				const { invoicing } = this.get();
				this.setNextNumber(firstFree(invoicing, invoicing.nextNumber));
			}
			return this.get();
		});
	},

	setNextNumber(nextNumber: number): void {
		settingsRepository.write("invoicing", { ...stored("invoicing"), nextNumber });
	},

	nextFree(reserved: ReadonlySet<string>): { value: number; number: string } {
		const { invoicing } = this.get();
		const value = firstFree(invoicing, invoicing.nextNumber, reserved);
		return { value, number: formatNumber(invoicing, value) };
	},

	advancePast(value: number): void {
		const { invoicing } = this.get();
		this.setNextNumber(firstFree(invoicing, Math.max(invoicing.nextNumber, value + 1)));
	},

	isSetUp(): boolean {
		return this.get().business.displayName !== "";
	},

	isDemo(): boolean {
		return settingsRepository.read(DEMO_KEY) === true;
	},

	startDemo(): void {
		const before = settingsRepository.all();
		settingsRepository.clear();
		settingsRepository.write(BEFORE_DEMO_KEY, before);
		settingsRepository.write(DEMO_KEY, true);
	},

	endDemo(): void {
		const before = (settingsRepository.read(BEFORE_DEMO_KEY) ?? []) as {
			key: string;
			value: unknown;
		}[];
		settingsRepository.clear();
		for (const { key, value } of before) settingsRepository.write(key, value);
	},
};
