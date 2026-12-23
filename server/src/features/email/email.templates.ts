const PLACEHOLDER = /\{(\w+)\}/g;
const ESCAPES: Record<string, string> = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	'"': "&quot;",
	"'": "&#39;",
};

export const fillTemplate = (template: string, values: Record<string, string>): string =>
	template.replace(PLACEHOLDER, (whole, name: string) =>
		Object.hasOwn(values, name) ? (values[name] ?? "") : whole,
	);

const escapeHtml = (text: string): string => text.replace(/[&<>"']/g, (c) => ESCAPES[c] ?? c);

export const toHtml = (body: string): string => {
	const paragraphs = escapeHtml(body)
		.split(/\r?\n\s*\r?\n/)
		.map((part) => `<p>${part.replace(/\r?\n/g, "<br>")}</p>`)
		.join("\n");
	return `<!doctype html><html><body style="font-family:sans-serif;font-size:15px;line-height:1.5">\n${paragraphs}\n</body></html>`;
};
