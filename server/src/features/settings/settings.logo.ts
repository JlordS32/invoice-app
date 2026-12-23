const DATA_URL = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/;
export const MAX_LOGO_BYTES = 300 * 1024;

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG = [0xff, 0xd8, 0xff];

const startsWith = (bytes: Buffer, signature: number[]) =>
	signature.every((byte, i) => bytes[i] === byte);

const isWebp = (bytes: Buffer) =>
	bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP";

const matchesType: Record<string, (bytes: Buffer) => boolean> = {
	png: (bytes) => startsWith(bytes, PNG),
	jpeg: (bytes) => startsWith(bytes, JPEG),
	webp: isWebp,
};

export const isLogo = (value: string): boolean => {
	const [, type, data] = DATA_URL.exec(value) ?? [];
	if (!type || !data) return false;
	const bytes = Buffer.from(data, "base64");
	return bytes.length <= MAX_LOGO_BYTES && (matchesType[type]?.(bytes) ?? false);
};
