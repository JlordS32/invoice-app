import type { ClientInput } from "@shared/contract";

const client = (
	name: string,
	mailbox: string,
	street: string,
	city: string,
	postCode: string,
	extra: Partial<ClientInput> = {},
): ClientInput => ({
	name,
	email: `${mailbox}@example.com`,
	address: { street, city, postCode, country: "Australia" },
	...extra,
});

export const DEMO_CLIENTS = {
	bakery: client("Copper Kettle Bakery", "accounts.copperkettle", "12 Sample Lane", "Newtown", "NSW 2042", { phone: "0491 570 156", notes: "Prefers invoices on a Monday." }),
	physio: client("Tidewater Physio", "office.tidewater", "4 Placeholder Parade", "Manly", "NSW 2095"),
	books: client("Lantern & Quill Books", "hello.lanternquill", "88 Specimen Street", "Fitzroy", "VIC 3065"),
	garden: client("Fernhollow Gardens", "admin.fernhollow", "3 Model Road", "Hobart", "TAS 7000"),
	cycles: client("Wattlebend Cycles", "shop.wattlebend", "51 Mockup Avenue", "Brunswick", "VIC 3056", { phone: "0491 570 157" }),
	brewery: client("Saltmarsh Brewing Co", "pay.saltmarsh", "7 Dummy Wharf", "Fremantle", "WA 6160"),
	clinic: client("Marlowe Vet Clinic", "billing.marlowevet", "19 Trial Terrace", "Norwood", "SA 5067"),
	architects: client("Oriel Building Design", "accounts.orieldesign", "Level 2, 5 Example Place", "Brisbane", "QLD 4000"),
	person: client("Jordan Example", "jordan", "22 Pretend Crescent", "Geelong", "VIC 3220", { phone: "0491 570 158" }),
} satisfies Record<string, ClientInput>;

export type DemoClient = keyof typeof DEMO_CLIENTS;
