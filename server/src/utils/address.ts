export interface Address {
	street: string | null;
	city: string | null;
	postCode: string | null;
	country: string | null;
}

export const emptyAddress = (): Address => ({
	street: null,
	city: null,
	postCode: null,
	country: null,
});

interface AddressColumns {
	street: string | null;
	city: string | null;
	postCode: string | null;
	country: string | null;
}

export const addressFromColumns = (cols: AddressColumns): Address => ({
	street: cols.street,
	city: cols.city,
	postCode: cols.postCode,
	country: cols.country,
});

export const addressFromPrefixed = (
	row: Record<string, unknown>,
	prefix: string,
): Address => ({
	street: (row[`${prefix}Street`] as string | null) ?? null,
	city: (row[`${prefix}City`] as string | null) ?? null,
	postCode: (row[`${prefix}PostCode`] as string | null) ?? null,
	country: (row[`${prefix}Country`] as string | null) ?? null,
});

export const addressToColumns = (a?: Partial<Address>): AddressColumns => ({
	street: a?.street ?? null,
	city: a?.city ?? null,
	postCode: a?.postCode ?? null,
	country: a?.country ?? null,
});

export const addressToPrefixedColumns = (
	a: Partial<Address> | undefined,
	prefix: string,
) => ({
	[`${prefix}Street`]: a?.street ?? null,
	[`${prefix}City`]: a?.city ?? null,
	[`${prefix}PostCode`]: a?.postCode ?? null,
	[`${prefix}Country`]: a?.country ?? null,
});
