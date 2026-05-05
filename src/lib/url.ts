// Prefix internal links with the configured `base` (e.g. "/docs").
// External URLs and already-prefixed paths pass through.
const BASE = (import.meta.env.BASE_URL ?? "/").replace(/\/$/, "");

export function u(path: string): string {
	if (!path) return BASE + "/";
	if (/^[a-z]+:\/\//i.test(path) || path.startsWith("#") || path.startsWith("mailto:")) {
		return path;
	}
	if (BASE && path.startsWith(BASE + "/")) return path;
	return BASE + (path.startsWith("/") ? path : "/" + path);
}
