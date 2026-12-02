/**
 * Seeds the test Directus (docker-compose.test.yml, port 8096) and PROVES the
 * pieces of the Print extension that an API can prove:
 *
 * - the `print-setup` hook created `print_settings` with every field;
 * - a demo collection `print_demo` (title, status, art) with 5 active items and
 *   1 inactive, and a row in `print_settings` WITHOUT `sheet_print_url` — the
 *   composed-sheet strategy of the `print` module;
 * - per-item printable art uploaded as files, so both cell strategies of the
 *   composed sheet are exercised against real same-origin URLs: an `<article>`
 *   fragment (inlined into one document) and a full page (in an iframe);
 * - a global preset opening `print_demo` in the `print` layout;
 * - roles: Supervisor reads `print_settings` (200), Operator does not (403) —
 *   the layout shows the "forbidden" notice to the Operator.
 *
 * The compose database is ephemeral (tmpfs), so this runs on every boot.
 * What the browser proves (cards, selection, sheet) is listed at the end.
 */

const URL_BASE = process.env.DIRECTUS_URL ?? 'http://localhost:8096';
const ADMIN = { email: 'admin@example.com', password: 'PrintTest123!' };
const SUPERVISOR = {
  email: 'supervisor@example.com',
  password: 'SupervisorTest123!',
};
const OPERATOR = {
  email: 'operator@example.com',
  password: 'OperatorTest123!',
};

const SETTINGS = 'print_settings';
const DEMO = 'print_demo';
const ACTIVE = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'];
const INACTIVE = 'Foxtrot';

/**
 * The printable art of one item, as a file served from `/assets/<id>` — same
 * origin, so the session authenticates it and no CSP change is needed.
 *
 * `fragment` is what a collection that implements the fragment contract
 * returns: an `<article>` plus its `<style>`, no document. `page` is a whole
 * document, the `item_print_url` case, which the sheet embeds in an iframe.
 * Both draw themselves at exactly 76×106mm (70×100 art + 3mm bleed on each
 * side), which is the contract the cell asks of the item.
 */
const artFragment = (title: string): string => `<style>
.demo-art{box-sizing:border-box;width:76mm;height:106mm;margin:0;padding:8mm 6mm;display:flex;flex-direction:column;
justify-content:space-between;background:var(--storytype-print-ink,#071d35);color:#fff;font:600 12pt Inter,system-ui,sans-serif;
print-color-adjust:exact;-webkit-print-color-adjust:exact}
.demo-art h1{margin:0;font-size:20pt;letter-spacing:.04em}
.demo-art small{opacity:.8;font-weight:400}
</style>
<article class="demo-art"><small>print_demo</small><h1>${title}</h1><small>fragment · 70×100mm + 3mm</small></article>`;

/**
 * Miniatura do item para o cartão da listagem. SVG com atributos de
 * apresentação, sem `<style>`: `/assets` responde com `default-src 'none'`, que
 * bloquearia CSS interno (o mesmo motivo documentado no README).
 */
const artThumb = (
  title: string
): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 70 100" width="70" height="100">
<rect width="70" height="100" rx="3" fill="#071d35" />
<text x="35" y="46" fill="#ffffff" font-family="Inter, system-ui, sans-serif" font-size="9" font-weight="700" text-anchor="middle">${title}</text>
<text x="35" y="58" fill="#8fa6bd" font-family="Inter, system-ui, sans-serif" font-size="4" text-anchor="middle">print_demo</text>
</svg>`;

const artPage = (title: string): string => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${title}</title>
<style>html,body{margin:0}${artFragment(title).split('</style>')[0].replace('<style>', '')}</style>
</head><body>${artFragment(title).split('</style>')[1].replace('fragment ·', 'page ·')}</body></html>`;

const DEMO_FIELDS = [
  'id',
  'title',
  'status',
  'art_fragment',
  'art_page',
  'art_thumb',
];

const SETTINGS_FIELDS = [
  'id',
  'collection',
  'item_print_url',
  'sheet_print_url',
  'item_fragment_url',
  'key_field',
  'item_width_mm',
  'item_height_mm',
  'bleed_mm',
  'crop_marks',
  'status_field',
  'active_values',
  'item_download_url',
  'item_download_filename',
  'card_template',
  'max_items',
  'copies_max',
];

interface ICallOptions extends RequestInit {
  token?: string;
  headers?: Record<string, string>;
}

interface ICredentials {
  email: string;
  password: string;
}

// biome-ignore lint/suspicious/noExplicitAny: Directus answers untyped JSON here
type Json = any;

async function call(
  path: string,
  { token, ...options }: ICallOptions = {}
): Promise<Response> {
  return fetch(`${URL_BASE}${path}`, {
    ...options,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
}

async function api(path: string, options: ICallOptions = {}): Promise<Json> {
  const response = await call(path, options);
  if (!response.ok)
    throw new Error(
      `${options.method ?? 'GET'} ${path} → ${response.status}: ${await response.text()}`
    );
  return response.status === 204 ? null : (await response.json()).data;
}

/** Uploads one HTML file and returns its id — `/assets/<id>` serves it same-origin. */
async function uploadArt(
  token: string,
  name: string,
  body: string,
  type = 'text/html',
  extension = 'html'
): Promise<string> {
  const form = new FormData();
  form.append('title', name);
  form.append('file', new Blob([body], { type }), `${name}.${extension}`);
  const response = await fetch(`${URL_BASE}/files`, {
    body: form,
    headers: { Authorization: `Bearer ${token}` },
    method: 'POST',
  });
  if (!response.ok)
    throw new Error(
      `POST /files → ${response.status}: ${await response.text()}`
    );
  return (await response.json()).data.id;
}

async function login({ email, password }: ICredentials): Promise<string> {
  const { access_token } = await api('/auth/login', {
    body: JSON.stringify({ email, password }),
    method: 'POST',
  });
  return access_token;
}

/** The hook creates the collection on boot; on a cold machine that lands after the health check. */
async function waitForSettings(token: string) {
  for (let attempt = 0; attempt < 30; attempt++) {
    const response = await call(`/collections/${SETTINGS}`, { token });
    if (response.ok) return;
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error(
    `collection ${SETTINGS} did not show up — did the print-setup hook run?`
  );
}

async function proveSettingsSchema(token: string) {
  const fields = (await api(`/fields/${SETTINGS}`, { token }))
    .map((f: { field: string }) => f.field)
    .sort();
  const missing = SETTINGS_FIELDS.filter((f) => !fields.includes(f));
  if (missing.length > 0)
    throw new Error(`print_settings is missing fields: ${missing.join(', ')}`);
}

async function cleanPrevious(token: string) {
  for (const email of [SUPERVISOR.email, OPERATOR.email]) {
    const [user] = await api(
      `/users?filter[email][_eq]=${encodeURIComponent(email)}`,
      { token }
    );
    if (user) await api(`/users/${user.id}`, { method: 'DELETE', token });
  }
  for (const name of ['Supervisor', 'Operator']) {
    const [role] = await api(
      `/roles?filter[name][_eq]=${encodeURIComponent(name)}`,
      { token }
    );
    if (role) await api(`/roles/${role.id}`, { method: 'DELETE', token });
  }
  for (const name of [
    'Print demo — settings reader',
    'Print demo — items only',
  ]) {
    const [policy] = await api(
      `/policies?filter[name][_eq]=${encodeURIComponent(name)}`,
      { token }
    );
    if (policy)
      await api(`/policies/${policy.id}`, { method: 'DELETE', token });
  }
  const rows = await api(
    `/items/${SETTINGS}?filter[collection][_eq]=${DEMO}&fields=id`,
    { token }
  );
  for (const row of rows)
    await api(`/items/${SETTINGS}/${row.id}`, { method: 'DELETE', token });
  const presets = await api(
    `/presets?filter[collection][_eq]=${DEMO}&fields=id`,
    { token }
  );
  for (const preset of presets)
    await api(`/presets/${preset.id}`, { method: 'DELETE', token });
  if ((await call(`/collections/${DEMO}`, { token })).ok)
    await api(`/collections/${DEMO}`, { method: 'DELETE', token });
}

async function createDemoCollection(token: string) {
  await api('/collections', {
    body: JSON.stringify({
      collection: DEMO,
      fields: [
        {
          field: 'id',
          meta: { hidden: true, interface: 'input', readonly: true },
          schema: { has_auto_increment: true, is_primary_key: true },
          type: 'integer',
        },
        {
          field: 'title',
          meta: { interface: 'input', required: true },
          schema: { is_nullable: false },
          type: 'string',
        },
        {
          field: 'status',
          meta: {
            interface: 'select-dropdown',
            options: {
              choices: ['active', 'archived'].map((v) => ({
                text: v,
                value: v,
              })),
            },
          },
          schema: { default_value: 'active', is_nullable: false },
          type: 'string',
        },
        // Plain text, not a `file` relation: the sheet only needs the id to
        // build `/assets/<id>`, and a file field would need a relation to
        // directus_files that a single POST /collections does not create.
        {
          field: 'art_fragment',
          meta: {
            interface: 'input',
            note: 'File id of this item printable fragment (article + style).',
          },
          schema: { is_nullable: true, max_length: 36 },
          type: 'string',
        },
        {
          field: 'art_thumb',
          meta: {
            interface: 'input',
            note: 'File id of this item thumbnail for the list card.',
          },
          schema: { is_nullable: true, max_length: 36 },
          type: 'string',
        },
        {
          field: 'art_page',
          meta: {
            interface: 'input',
            note: 'File id of this item printable page (whole document).',
          },
          schema: { is_nullable: true, max_length: 36 },
          type: 'string',
        },
      ],
      meta: {
        display_template: '{{title}} ({{status}})',
        icon: 'badge',
        note: 'Demo collection of directus-extension-print (test seed).',
        // Same origin: the Print layout falls back to it when there is no item_print_url.
        preview_url: `/items/${DEMO}/{{id}}`,
      },
      schema: {},
    }),
    method: 'POST',
    token,
  });
  for (const [title, status] of [
    ...ACTIVE.map((t) => [t, 'active']),
    [INACTIVE, 'archived'],
  ]) {
    const [artFragmentId, artPageId, artThumbId] = await Promise.all([
      uploadArt(token, `print_demo ${title} fragment`, artFragment(title)),
      uploadArt(token, `print_demo ${title} page`, artPage(title)),
      uploadArt(
        token,
        `print_demo ${title} thumb`,
        artThumb(title),
        'image/svg+xml',
        'svg'
      ),
    ]);
    await api(`/items/${DEMO}`, {
      body: JSON.stringify({
        art_fragment: artFragmentId,
        art_page: artPageId,
        art_thumb: artThumbId,
        status,
        title,
      }),
      method: 'POST',
      token,
    });
  }
}

/*
 * Deliberately WITHOUT `sheet_print_url`: the sheet is then composed by the
 * print module, which is the strategy this environment exists to exercise. The
 * item URLs point at the uploaded art, so both cell strategies of the composed
 * sheet run against real same-origin URLs.
 *
 * The comment lives here, above the object: `eslint --fix` sorts these keys
 * alphabetically and a comment inside would travel with whatever key it sat on.
 */
async function createSettingsRow(token: string) {
  return api(`/items/${SETTINGS}`, {
    body: JSON.stringify({
      active_values: 'active',
      bleed_mm: 3,
      card_image_url: '/assets/{{art_thumb}}',
      card_template: '{{title}}',
      collection: DEMO,
      copies_max: 10,
      crop_marks: true,
      item_fragment_url: '/assets/{{art_fragment}}',
      item_height_mm: 100,
      item_print_url: '/assets/{{art_page}}',
      item_width_mm: 70,
      key_field: 'id',
      max_items: 200,
      status_field: 'status',
    }),
    method: 'POST',
    token,
  });
}

async function createPreset(token: string) {
  await api('/presets', {
    body: JSON.stringify({
      bookmark: null,
      collection: DEMO,
      icon: 'bookmark',
      layout: 'print',
      layout_options: {
        print: {
          activeOnly: true,
          bleed: true,
          copies: 1,
          mode: 'auto',
          paper: 'a4',
        },
      },
      layout_query: { print: { limit: 24, page: 1, sort: ['id'] } },
      role: null,
      user: null,
    }),
    method: 'POST',
    token,
  });
}

async function createRoles(token: string) {
  const policy = async (
    name: string,
    description: string,
    collections: string[]
  ): Promise<Json> => {
    const p = await api('/policies', {
      body: JSON.stringify({
        admin_access: false,
        app_access: true,
        description,
        icon: 'badge',
        name,
      }),
      method: 'POST',
      token,
    });
    for (const collection of collections)
      await api('/permissions', {
        body: JSON.stringify({
          action: 'read',
          collection,
          fields: ['*'],
          permissions: {},
          policy: p.id,
        }),
        method: 'POST',
        token,
      });
    return p;
  };
  const reader = await policy(
    'Print demo — settings reader',
    'Reads print_demo, its art (directus_files) and print_settings.',
    [DEMO, SETTINGS, 'directus_files']
  );
  const itemsOnly = await policy(
    'Print demo — items only',
    'Reads print_demo and its art (directus_files), not print_settings.',
    [DEMO, 'directus_files']
  );

  const role = async (
    name: string,
    policyId: string,
    credentials: ICredentials
  ): Promise<void> => {
    const r = await api('/roles', {
      body: JSON.stringify({ icon: 'person', name }),
      method: 'POST',
      token,
    });
    await api('/access', {
      body: JSON.stringify({ policy: policyId, role: r.id }),
      method: 'POST',
      token,
    });
    await api('/users', {
      body: JSON.stringify({
        email: credentials.email,
        password: credentials.password,
        role: r.id,
        status: 'active',
      }),
      method: 'POST',
      token,
    });
  };
  await role('Supervisor', reader.id, SUPERVISOR);
  await role('Operator', itemsOnly.id, OPERATOR);
}

/** The permission the layout depends on: Supervisor reads the row, Operator gets 403. */
async function provePermissions() {
  const supervisor = await login(SUPERVISOR);
  const ok = await call(`/items/${SETTINGS}?filter[collection][_eq]=${DEMO}`, {
    token: supervisor,
  });
  if (ok.status !== 200)
    throw new Error(
      `supervisor: expected 200 on print_settings, got ${ok.status}`
    );
  const rows = (await ok.json()).data;
  if (rows.length !== 1 || rows[0].card_template !== '{{title}}')
    throw new Error(
      `supervisor: expected the print_demo row, got ${JSON.stringify(rows)}`
    );
  const [withArt] = await api(
    `/items/${DEMO}?fields=art_thumb,art_fragment&limit=1`,
    { token: supervisor }
  );
  for (const id of [withArt.art_thumb, withArt.art_fragment]) {
    const art = await call(`/assets/${id}`, { token: supervisor });
    if (art.status !== 200)
      throw new Error(
        `supervisor: expected 200 on the art in /assets, got ${art.status}`
      );
  }

  const operator = await login(OPERATOR);
  const denied = await call(`/items/${SETTINGS}`, { token: operator });
  if (denied.status !== 403)
    throw new Error(
      `operator: expected 403 on print_settings, got ${denied.status}`
    );
  const items = await call(`/items/${DEMO}?fields=id`, { token: operator });
  if (items.status !== 200)
    throw new Error(
      `operator: expected 200 on print_demo, got ${items.status}`
    );
}

/** The composed sheet: the module route exists and both cell strategies resolve. */
async function proveSheetArt(token: string) {
  const items = await api(
    `/items/${DEMO}?fields=${DEMO_FIELDS.join(',')}&sort=id&limit=-1`,
    { token }
  );
  if (items.length !== ACTIVE.length + 1)
    throw new Error(`demo: expected 6 items, got ${items.length}`);
  for (const item of items) {
    if (!item.art_thumb)
      throw new Error(`demo: item ${item.title} has no thumbnail uploaded`);
    if (!item.art_fragment || !item.art_page)
      throw new Error(`demo: item ${item.title} has no art uploaded`);
    const miniatura = await call(`/assets/${item.art_thumb}`, { token });
    const svg = await miniatura.text();
    if (
      miniatura.status !== 200 ||
      !svg.includes('<svg') ||
      !svg.includes(item.title)
    )
      throw new Error(
        `thumb of ${item.title}: expected the item SVG, got ${miniatura.status}`
      );
    for (const [kind, id] of [
      ['fragment', item.art_fragment],
      ['page', item.art_page],
    ] as Array<[string, string]>) {
      const response = await call(`/assets/${id}`, { token });
      const body = await response.text();
      if (response.status !== 200)
        throw new Error(
          `art ${kind} of ${item.title}: expected 200, got ${response.status}`
        );
      if (!body.includes(item.title) || !body.includes('76mm'))
        throw new Error(
          `art ${kind} of ${item.title}: not the printable art (${body.slice(0, 80)})`
        );
    }
  }
  const row = (
    await api(`/items/${SETTINGS}?filter[collection][_eq]=${DEMO}`, { token })
  )[0];
  if (row.sheet_print_url)
    throw new Error(
      'demo: the row must NOT have a sheet_print_url (strategy b)'
    );
  if (
    !row.item_fragment_url.includes('{{art_fragment}}') ||
    !row.item_print_url.includes('{{art_page}}')
  )
    throw new Error(
      `demo: item URLs do not point at the art (${JSON.stringify(row)})`
    );
}

async function main() {
  const token = await login(ADMIN);
  await waitForSettings(token);
  await proveSettingsSchema(token);
  await cleanPrevious(token);
  await createDemoCollection(token);
  await createSettingsRow(token);
  await createPreset(token);
  await createRoles(token);
  await provePermissions();
  await proveSheetArt(token);

  console.log(
    `✓ hook proved: print_settings has all ${SETTINGS_FIELDS.length} fields`
  );
  console.log(
    `✓ seed: ${DEMO} with ${ACTIVE.length} active + 1 archived, preview_url, row in print_settings (composed sheet), preset layout=print`
  );
  console.log(
    '✓ permissions proved: Supervisor reads print_settings and the art in /assets (200), Operator does not read print_settings (403)'
  );
  console.log(
    `✓ art proved: thumbnail, fragment and page of each of the ${ACTIVE.length + 1} items served 200 from /assets`
  );
  console.log(`Layout .......... ${URL_BASE}/admin/content/${DEMO}`);
  console.log(`Settings ........ ${URL_BASE}/admin/content/${SETTINGS}`);
  console.log(`Admin ........... ${ADMIN.email} / ${ADMIN.password}`);
  console.log(`Supervisor ...... ${SUPERVISOR.email} / ${SUPERVISOR.password}`);
  console.log(`Operator ........ ${OPERATOR.email} / ${OPERATOR.password}`);
  console.log(
    `Sheet ........... ${URL_BASE}/admin/print/sheet?collection=${DEMO}&keys=1,2,3,4,5&paper=a4&copies=1&bleed=3&mode=`
  );
  console.log(
    'Browser: cards via render-template; 2 selected → "Print selected (2)" opens the composed sheet; "active only" off shows Foxtrot dimmed; pt-BR user sees translated texts; Operator sees the forbidden notice.'
  );
  console.log(
    "The sheet inlines the fragment of each item (one document). Clearing item_fragment_url in the row switches to the iframe strategy — the art then renders unstyled, because Directus serves /assets with `default-src 'none'`."
  );
}

export {};

await main();
