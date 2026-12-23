import { existsSync, statSync } from "node:fs";
import { delimiter, join } from "node:path";
import { env } from "@/config/env";

const MAC = [
	"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
	"/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
	"/Applications/Chromium.app/Contents/MacOS/Chromium",
	"/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
];

const WINDOWS = [
	join("Google", "Chrome", "Application", "chrome.exe"),
	join("Microsoft", "Edge", "Application", "msedge.exe"),
	join("Chromium", "Application", "chrome.exe"),
];

const LINUX = [
	"google-chrome-stable",
	"google-chrome",
	"chromium",
	"chromium-browser",
	"microsoft-edge-stable",
	"microsoft-edge",
];
const LINUX_FOLDERS = ["/usr/bin", "/usr/local/bin", "/snap/bin", "/opt/google/chrome"];

const windowsPaths = () =>
	[process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA]
		.filter((folder) => folder !== undefined)
		.flatMap((folder) => WINDOWS.map((path) => join(folder, path)));

const linuxPaths = () => {
	const folders = [...LINUX_FOLDERS, ...(process.env.PATH ?? "").split(delimiter)];
	return LINUX.flatMap((name) => folders.filter(Boolean).map((folder) => join(folder, name)));
};

const candidates = (): string[] => {
	if (process.platform === "darwin") return MAC;
	return process.platform === "win32" ? windowsPaths() : linuxPaths();
};

const isFile = (path: string) => existsSync(path) && statSync(path).isFile();

export const findBrowser = (): string | null => {
	if (env.CHROME_PATH) return isFile(env.CHROME_PATH) ? env.CHROME_PATH : null;
	return candidates().find(isFile) ?? null;
};
