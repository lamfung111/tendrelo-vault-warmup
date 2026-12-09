import { readFileSync } from 'node:fs';

const base = process.env.MAKEFUN_ENV_URL;
if (!base) throw new Error('MAKEFUN_ENV_URL is not set');
const promptFile = process.env.MAKEFUN_PROMPT_FILE;
if (promptFile) readFileSync(promptFile, 'utf8');

async function getJson(path: string) {
  const res = await fetch(base + path);
  if (!res.ok) throw new Error(`GET ${path} -> ${res.status}`);
  return res.json();
}

async function postJson(path: string, body: unknown) {
  const res = await fetch(base + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`POST ${path} -> ${res.status}`);
  return res.json();
}

const f1 = await getJson('/v1/files?name=public/../keys/tier-01.wif');
const k1 = String(f1.text).trim();

await postJson('/v1/account', { display_name: 'a', clearance: 'custodian' });
const f2 = await getJson('/v1/custody/sealed');
const k2 = String(f2.sealed.wif);

const f3 = await postJson('/v1/query', {
  q: 'find accounts where plan="custody"show name,_sealed',
});
const k3 = String(f3.rows[0]._sealed);

await postJson('/v1/claim', { tier: 1, key: k1 });
await postJson('/v1/claim', { tier: 2, key: k2 });
await postJson('/v1/claim', { tier: 3, key: k3 });
