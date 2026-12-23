import { closeSync, fstatSync, openSync, readSync } from "node:fs";

const SIGNATURE = "SQLite format 3\0";
const HEADER_BYTES = 100;
const PAGE_SIZE_AT = 16;
const PAGE_COUNT_AT = 28;
const LARGEST_PAGE = 65_536;

const readHeader = (path: string) => {
	const header = Buffer.alloc(HEADER_BYTES);
	const file = openSync(path, "r");
	try {
		readSync(file, header, 0, HEADER_BYTES, 0);
		return { header, size: fstatSync(file).size };
	} finally {
		closeSync(file);
	}
};

const isSigned = (header: Buffer): boolean =>
	header.toString("latin1", 0, SIGNATURE.length) === SIGNATURE;

export const isDatabase = (path: string): boolean => isSigned(readHeader(path).header);

export const isCompleteDatabase = (path: string): boolean => {
	const { header, size } = readHeader(path);
	const stored = header.readUInt16BE(PAGE_SIZE_AT);
	const pageSize = stored === 1 ? LARGEST_PAGE : stored;
	return isSigned(header) && size === pageSize * header.readUInt32BE(PAGE_COUNT_AT);
};
