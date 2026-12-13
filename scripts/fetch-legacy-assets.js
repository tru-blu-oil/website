// One-off migration helper: download product images and SDS PDFs from the old WordPress site
// into content/products/ using the <code>.<ext> naming convention. Skips files that already exist.
//   node scripts/fetch-legacy-assets.js  (from the repo root)
import fs from 'node:fs';
import path from 'node:path';

const dir = new URL('../packages/website/content/products/', import.meta.url).pathname;
const legacy = JSON.parse(
	fs.readFileSync(
		new URL('../packages/website/content/legacy-assets.json', import.meta.url),
		'utf8'
	)
);
const slug = (s) =>
	s
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');

const jobs = Object.entries(legacy).flatMap(([code, a]) => [
	...(a.image
		? [[a.image, `${code}${path.extname(new URL(a.image).pathname).toLowerCase()}`]]
		: []),
	...(a.sds ? [[a.sds, `${code}.pdf`]] : []),
	...(a.docs ?? []).map((d) => [d.url, `${code}--${slug(d.label)}.pdf`])
]);

let got = 0,
	failed = 0;
for (const [url, name] of jobs) {
	const dest = path.join(dir, name);
	if (fs.existsSync(dest)) continue;
	const res = await fetch(url).catch(() => null);
	if (!res?.ok) {
		console.warn(`skip ${name}: ${res?.status ?? 'network error'} ${url}`);
		failed++;
		continue;
	}
	fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
	got++;
}
console.log(`downloaded ${got}, failed ${failed}, of ${jobs.length}`);
