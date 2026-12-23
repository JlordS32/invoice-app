import { lstatSync, readlinkSync, realpathSync } from "node:fs";
import { dirname, resolve } from "node:path";

const MAX_LINKS = 40;

const isLink = (path: string): boolean =>
	lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink() ?? false;

export const followLink = (path: string): string => {
	let file = path;
	for (let links = 0; isLink(file); links += 1) {
		if (links === MAX_LINKS) throw new Error(`${path} is a link that goes in circles.`);
		file = resolve(realpathSync(dirname(file)), readlinkSync(file));
	}
	return file;
};
