// Sync product data between the local Directus CMS and content/*.json (the copy the site builds from).
//   node scripts/cms.js pull   Directus -> content/*.json
//   node scripts/cms.js push   content/*.json -> Directus (replaces everything in Directus)
import fs from 'node:fs';

const BASE = process.env.DIRECTUS_URL ?? 'http://localhost:8055';
const env = Object.fromEntries(
	fs
		.readFileSync(new URL('../cms/.env', import.meta.url), 'utf8')
		.split('\n')
		.filter((l) => l.includes('='))
		.map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()])
);

// Parents before children: push in this order, delete in reverse.
const TABLES = [
	{
		collection: 'categories',
		file: 'categories',
		pk: 'slug',
		fields: ['slug', 'name', 'sort', 'intro']
	},
	{
		collection: 'sub_categories',
		file: 'sub-categories',
		pk: 'slug',
		fields: ['slug', 'name', 'sort', 'intro']
	},
	{
		collection: 'specifications',
		file: 'specifications',
		pk: 'slug',
		fields: ['slug', 'name', 'sort', 'description']
	},
	{
		collection: 'products',
		file: 'products',
		pk: 'code',
		fields: [
			'code',
			'name',
			'slug',
			'description',
			'applications',
			'benefits',
			'spec_details',
			'packaging',
			'more'
		]
	},
	{
		collection: 'product_matrix',
		file: 'product-matrix',
		pk: 'id',
		fields: ['category', 'sub_category', 'specification', 'product']
	}
];

const file = (name) => new URL(`../content/${name}.json`, import.meta.url);

let token;
async function api(method, path, body) {
	const res = await fetch(BASE + path, {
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
	for (const t of TABLES) {
		const sort = t.collection === 'products' ? 'name' : t.pk === 'id' ? 'id' : 'sort';
		const rows = await api('GET', `/items/${t.collection}?limit=-1&sort=${sort}`);
		fs.writeFileSync(
			file(t.file),
			JSON.stringify(
				rows.map((r) => tidy(r, t.fields)),
				null,
				'\t'
			) + '\n'
		);
		console.log(`Pulled ${rows.length} ${t.collection}`);
	}
}

async function push() {
	for (const t of [...TABLES].reverse()) {
		const ids = (await api('GET', `/items/${t.collection}?limit=-1&fields=${t.pk}`)).map(
			(r) => r[t.pk]
		);
		if (ids.length) await api('DELETE', `/items/${t.collection}`, ids);
	}
	for (const t of TABLES) {
		const rows = JSON.parse(fs.readFileSync(file(t.file), 'utf8'));
		if (rows.length) await api('POST', `/items/${t.collection}`, rows);
		console.log(`Pushed ${rows.length} ${t.collection}`);
	}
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
