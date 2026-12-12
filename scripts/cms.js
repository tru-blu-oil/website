// Sync product data between the local Directus CMS and content/*.json (the copy the site builds from).
//   node scripts/cms.js pull   Directus -> content/*.json
//   node scripts/cms.js push   content/*.json -> Directus (replaces everything in Directus)
import fs from 'node:fs';

const URL = process.env.DIRECTUS_URL ?? 'http://localhost:8055';
const env = Object.fromEntries(
	fs
		.readFileSync(new globalThis.URL('../cms/.env', import.meta.url), 'utf8')
		.split('\n')
		.filter((l) => l.includes('='))
		.map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()])
);
const file = (name) => new globalThis.URL(`../content/${name}.json`, import.meta.url);

const PRODUCT_FIELDS = [
	'code',
	'name',
	'slug',
	'description',
	'applications',
	'benefits',
	'specifications',
	'packaging',
	'more'
];
const CATEGORY_FIELDS = ['slug', 'name', 'parent', 'sort', 'intro'];

let token;
async function api(method, path, body) {
	const res = await fetch(URL + path, {
		method,
		headers: {
			'content-type': 'application/json',
			...(token && { authorization: `Bearer ${token}` })
		},
		body: body && JSON.stringify(body)
	});
	if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
	return res.status === 204 ? null : (await res.json()).data;
}

// Drop empty fields and keep a fixed key order so diffs stay readable.
const tidy = (obj, keys) =>
	Object.fromEntries(keys.filter((k) => obj[k] != null && obj[k] !== '').map((k) => [k, obj[k]]));

async function pull() {
	const categories = await api('GET', '/items/categories?limit=-1&sort=sort');
	const products = await api(
		'GET',
		'/items/products?limit=-1&sort=name&fields=*,categories.categories_slug'
	);
	fs.writeFileSync(
		file('categories'),
		JSON.stringify(
			categories.map((c) => tidy(c, CATEGORY_FIELDS)),
			null,
			'\t'
		) + '\n'
	);
	fs.writeFileSync(
		file('products'),
		JSON.stringify(
			products.map((p) => ({
				...tidy(p, PRODUCT_FIELDS),
				categories: p.categories.map((c) => c.categories_slug).filter(Boolean)
			})),
			null,
			'\t'
		) + '\n'
	);
	console.log(
		`Pulled ${categories.length} categories and ${products.length} products into content/`
	);
}

async function push() {
	const categories = JSON.parse(fs.readFileSync(file('categories'), 'utf8'));
	const products = JSON.parse(fs.readFileSync(file('products'), 'utf8'));
	const keys = async (c, pk) =>
		(await api('GET', `/items/${c}?limit=-1&fields=${pk}`)).map((r) => r[pk]);
	const del = async (c, pk) => {
		const ids = await keys(c, pk);
		if (ids.length) await api('DELETE', `/items/${c}`, ids);
	};
	await del('products', 'code');
	// Children first so parent references never dangle.
	await api('PATCH', '/items/categories', {
		keys: await keys('categories', 'slug'),
		data: { parent: null }
	}).catch(() => {});
	await del('categories', 'slug');
	await api(
		'POST',
		'/items/categories',
		categories.map((c) => ({ ...c, parent: null }))
	);
	for (const c of categories.filter((c) => c.parent))
		await api('PATCH', `/items/categories/${encodeURIComponent(c.slug)}`, { parent: c.parent });
	await api(
		'POST',
		'/items/products',
		products.map((p) => ({
			...p,
			categories: p.categories.map((slug) => ({ categories_slug: slug }))
		}))
	);
	console.log(
		`Pushed ${categories.length} categories and ${products.length} products into Directus`
	);
}

const cmd = process.argv[2];
if (cmd !== 'pull' && cmd !== 'push') {
	console.error('Usage: node scripts/cms.js pull|push');
	process.exit(1);
}
({ access_token: token } = await api('POST', '/auth/login', {
	email: env.ADMIN_EMAIL,
	password: env.ADMIN_PASSWORD
}));
await (cmd === 'pull' ? pull() : push());
