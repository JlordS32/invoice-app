type Status = "paid" | "pending" | "overdue" | "draft";
interface Addr {
	street: string;
	city: string;
	postCode: string;
	country: string;
}
interface Item {
	name: string;
	quantity: number;
	price: number;
	total: number;
}
interface Invoice {
	id: string;
	createdAt: string;
	paymentDue: string;
	description: string;
	paymentTerms: number;
	clientName: string;
	clientEmail: string;
	status: Status;
	senderAddress: Addr;
	clientAddress: Addr;
	items: Item[];
	total: number;
}

const SENDER = {
	street: "Level 4, 18 Sussex Street",
	city: "Sydney",
	postCode: "NSW 2000",
	country: "Australia",
};

export const MOCK_INVOICES: Invoice[] = [
	{
		id: "RT3080",
		createdAt: "2026-04-22",
		paymentDue: "2026-05-22",
		description: "Re-branding",
		paymentTerms: 30,
		clientName: "Jensen Huang",
		clientEmail: "jensen@northstack.com.au",
		status: "paid",
		senderAddress: SENDER,
		clientAddress: {
			street: "12 Macquarie Place",
			city: "Sydney",
			postCode: "NSW 2000",
			country: "Australia",
		},
		items: [
			{
				name: "Brand Guidelines",
				quantity: 1,
				price: 1800.9,
				total: 1800.9,
			},
		],
		total: 1800.9,
	},
	{
		id: "XM9141",
		createdAt: "2026-04-15",
		paymentDue: "2026-05-15",
		description: "Graphic Design Sprint",
		paymentTerms: 30,
		clientName: "Alex Grim",
		clientEmail: "alex@grimco.com.au",
		status: "pending",
		senderAddress: SENDER,
		clientAddress: {
			street: "84 Smith Street",
			city: "Collingwood",
			postCode: "VIC 3066",
			country: "Australia",
		},
		items: [
			{ name: "Banner Design", quantity: 1, price: 156.0, total: 156.0 },
			{ name: "Email Design", quantity: 2, price: 200.0, total: 400.0 },
		],
		total: 556.0,
	},
	{
		id: "RG0314",
		createdAt: "2026-03-10",
		paymentDue: "2026-04-09",
		description: "Website Redesign",
		paymentTerms: 30,
		clientName: "John Morrison",
		clientEmail: "john@morrison.co",
		status: "paid",
		senderAddress: SENDER,
		clientAddress: {
			street: "79 Brunswick Street",
			city: "Fitzroy",
			postCode: "VIC 3065",
			country: "Australia",
		},
		items: [
			{
				name: "Website Redesign",
				quantity: 1,
				price: 14002.33,
				total: 14002.33,
			},
		],
		total: 14002.33,
	},
	{
		id: "RT2080",
		createdAt: "2026-05-08",
		paymentDue: "2026-05-22",
		description: "Logo Re-design",
		paymentTerms: 14,
		clientName: "Alysa Werner",
		clientEmail: "alysa@werner.studio",
		status: "pending",
		senderAddress: SENDER,
		clientAddress: {
			street: "63 Warwick Road",
			city: "Adelaide",
			postCode: "SA 5000",
			country: "Australia",
		},
		items: [
			{
				name: "Logo Re-design",
				quantity: 1,
				price: 102.04,
				total: 102.04,
			},
		],
		total: 102.04,
	},
	{
		id: "AA1449",
		createdAt: "2026-04-04",
		paymentDue: "2026-05-04",
		description: "Brochure Design",
		paymentTerms: 30,
		clientName: "Mellisa Clarke",
		clientEmail: "mel@clarkestudio.com.au",
		status: "pending",
		senderAddress: SENDER,
		clientAddress: {
			street: "46 Abbey Row",
			city: "Brisbane",
			postCode: "QLD 4000",
			country: "Australia",
		},
		items: [
			{
				name: "New Brochure",
				quantity: 1,
				price: 4032.33,
				total: 4032.33,
			},
		],
		total: 4032.33,
	},
	{
		id: "TY9141",
		createdAt: "2026-03-17",
		paymentDue: "2026-04-16",
		description: "Landing Page Design",
		paymentTerms: 30,
		clientName: "Thomas Wayne",
		clientEmail: "tw@waynegroup.com.au",
		status: "overdue",
		senderAddress: SENDER,
		clientAddress: {
			street: "3964 Queens Road",
			city: "Perth",
			postCode: "WA 6000",
			country: "Australia",
		},
		items: [
			{
				name: "Hero Illustration",
				quantity: 1,
				price: 2200.5,
				total: 2200.5,
			},
			{
				name: "Landing Page",
				quantity: 1,
				price: 3955.41,
				total: 3955.41,
			},
		],
		total: 6155.91,
	},
	{
		id: "FV2353",
		createdAt: "2026-05-06",
		paymentDue: "2026-05-13",
		description: "Logo Project",
		paymentTerms: 7,
		clientName: "Anita Wainwright",
		clientEmail: "",
		status: "draft",
		senderAddress: SENDER,
		clientAddress: { street: "", city: "", postCode: "", country: "" },
		items: [
			{
				name: "Logo concept",
				quantity: 1,
				price: 3102.04,
				total: 3102.04,
			},
		],
		total: 3102.04,
	},
	{
		id: "FBLDI4",
		createdAt: "2026-05-02",
		paymentDue: "2026-06-01",
		description: "Mobile App Designs",
		paymentTerms: 30,
		clientName: "Conor Goulding",
		clientEmail: "conor@goulding.io",
		status: "draft",
		senderAddress: SENDER,
		clientAddress: {
			street: "12 Ash Lane",
			city: "Hobart",
			postCode: "TAS 7000",
			country: "Australia",
		},
		items: [
			{
				name: "Onboarding flow",
				quantity: 1,
				price: 1240.0,
				total: 1240.0,
			},
		],
		total: 1240.0,
	},
	{
		id: "MK4521",
		createdAt: "2026-04-05",
		paymentDue: "2026-04-19",
		description: "Marketing Site Sprint",
		paymentTerms: 14,
		clientName: "Maya Kapoor",
		clientEmail: "maya@northwind.co",
		status: "overdue",
		senderAddress: SENDER,
		clientAddress: {
			street: "12 Long Acre",
			city: "Melbourne",
			postCode: "VIC 3000",
			country: "Australia",
		},
		items: [
			{
				name: "Discovery workshop",
				quantity: 1,
				price: 1200.0,
				total: 1200.0,
			},
			{
				name: "Home + 4 sub-pages",
				quantity: 5,
				price: 1450.0,
				total: 7250.0,
			},
		],
		total: 8450.0,
	},
	{
		id: "DH7720",
		createdAt: "2026-02-12",
		paymentDue: "2026-03-14",
		description: "Annual report layout",
		paymentTerms: 30,
		clientName: "Maya Kapoor",
		clientEmail: "maya@northwind.co",
		status: "paid",
		senderAddress: SENDER,
		clientAddress: {
			street: "12 Long Acre",
			city: "Melbourne",
			postCode: "VIC 3000",
			country: "Australia",
		},
		items: [
			{
				name: "44-page editorial layout",
				quantity: 1,
				price: 5640.0,
				total: 5640.0,
			},
		],
		total: 5640.0,
	},
	{
		id: "PQ4490",
		createdAt: "2026-01-22",
		paymentDue: "2026-02-21",
		description: "Packaging refresh",
		paymentTerms: 30,
		clientName: "Jensen Huang",
		clientEmail: "jensen@northstack.com.au",
		status: "paid",
		senderAddress: SENDER,
		clientAddress: {
			street: "12 Macquarie Place",
			city: "Sydney",
			postCode: "NSW 2000",
			country: "Australia",
		},
		items: [
			{
				name: "SKU refresh × 6",
				quantity: 6,
				price: 980.0,
				total: 5880.0,
			},
		],
		total: 5880.0,
	},
];
