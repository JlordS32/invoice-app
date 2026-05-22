interface ItemInput {
	name: string;
	quantity: number;
	price: number;
}

const round2 = (n: number) => Number(n.toFixed(2));

export const sumItems = (items: ItemInput[]) =>
	round2(items.reduce((s, it) => s + it.quantity * it.price, 0));

export const buildItemRows = (items: ItemInput[]) =>
	items.map((it, position) => ({
		name: it.name,
		quantity: it.quantity,
		price: it.price,
		total: round2(it.quantity * it.price),
		position,
	}));
