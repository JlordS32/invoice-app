import { isIP } from "node:net";

export const hostName = (host: string): string => {
	const lower = host.toLowerCase();
	if (lower.startsWith("[")) return lower.slice(1).split("]")[0] ?? "";
	if (isIP(lower) === 6) return lower;
	return lower.replace(/:\d+$/, "").replace(/\.$/, "");
};

export const isLoopback = (host: string): boolean => {
	const name = hostName(host);
	return (
		name === "localhost" ||
		name === "::1" ||
		(isIP(name) === 4 && name.startsWith("127."))
	);
};

export const isWildcard = (host: string): boolean =>
	["0.0.0.0", "::"].includes(hostName(host));

export const forUrl = (host: string): string =>
	isIP(host) === 6 ? `[${host}]` : host;
