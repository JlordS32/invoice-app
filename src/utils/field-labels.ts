// Frontend-friendly labels keyed by zod issue path. Array indices in the
// path are normalised so `items.0.quantity` and `items.7.quantity` both look
// up `items[].quantity`. Keep this list short and domain-flavoured - the
// frontend reads `details.issues[].label` to label form errors without
// shipping its own path-to-label mapping.

const labels: Record<string, string> = {
	// generic
	ids: "Selection",
	// clients
	name: "Name",
	email: "Email",
	"client.name": "Client name",
	"client.email": "Client email",
	clientId: "Client",
	// addresses
	"address.street": "Street",
	"address.city": "City",
	"address.postCode": "Postcode",
	"address.country": "Country",
	"senderAddress.street": "Your street",
	"senderAddress.city": "Your city",
	"senderAddress.postCode": "Your postcode",
	"senderAddress.country": "Your country",
	// invoices
	description: "Description",
	status: "Status",
	paymentTerms: "Payment terms",
	createdAt: "Issue date",
	paymentDue: "Payment due date",
	archived: "Archived",
	items: "Line items",
	"items[].name": "Item name",
	"items[].quantity": "Quantity",
	"items[].price": "Price",
	// events
	type: "Event type",
	invoiceId: "Invoice",
	amount: "Amount",
	message: "Message",
	// payments
	number: "Card number",
	cvv: "CVV",
	expiryMonth: "Expiry month",
	expiryYear: "Expiry year",
	postalCode: "Postal code",
	cardholderName: "Cardholder",
};

const normalisePath = (path: string) =>
	path.replace(/\.\d+\./g, "[].").replace(/\.\d+$/, "[]");

export const labelForPath = (path: string): string | undefined =>
	labels[normalisePath(path)];
