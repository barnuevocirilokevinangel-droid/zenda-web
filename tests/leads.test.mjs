import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { default: leads } = await vite.ssrLoadModule('/api/leads.ts');
const { workingDays, issues, industries, modes, funnel } =
  await vite.ssrLoadModule('/src/config/funnel.ts');
const data = {
  name: 'Prueba local',
  business: 'Prueba',
  industry: industries[0],
  bottleneck: issues[0],
  whatsapp: '987 654 321',
  modality: modes[0],
  date: workingDays()[0],
  time: funnel.morning[0] ?? funnel.afternoon[0],
};

async function submit(body, method = 'POST') {
  const res = {
    setHeader() {},
    end(json) {
      this.json = JSON.parse(json);
    },
  };
  await leads({ method, headers: { 'content-type': 'application/json' }, body }, res);
  return res;
}

test('La agenda calcula cinco días hábiles en Lima', () => {
  const days = workingDays(new Date('2026-12-25T02:00:00Z'));
  assert.equal(days.length, 5);
  assert.equal(days[0], '2026-12-28');
  assert.equal(days.at(-1), '2027-01-04');
});

test('Sin webhook se acepta la solicitud válida y se rechazan campos inválidos', async () => {
  delete process.env.N8N_WEBHOOK_URL;
  assert.equal((await submit(data, 'GET')).statusCode, 405);
  for (const bad of [
    { name: ' ' },
    { whatsapp: '812345678' },
    { industry: '?' },
    { date: '2000-01-01' },
    { time: '26:99' },
    { modality: '' },
    { bottleneck: '' },
  ]) {
    assert.equal((await submit({ ...data, ...bad })).statusCode, 400);
  }
  const res = await submit(data);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.json, { ok: true, forwarded: false, whatsappSent: false });
});

test('Se normaliza el teléfono, se filtran campos extra y se verifica el acuse de WhatsApp', async (t) => {
  process.env.N8N_WEBHOOK_URL = 'https://n8n.invalid/test';
  let sent;
  const mock = t.mock.method(globalThis, 'fetch', async (url, options) => {
    sent = JSON.parse(options.body);
    return Response.json({ whatsappSent: true });
  });
  const result = await submit({ ...data, unexpected: 'descartar' });
  assert.equal(mock.mock.callCount(), 1);
  assert.equal(sent.whatsapp, '+51987654321');
  assert.equal(sent.timeZone, 'America/Lima');
  assert.equal(sent.unexpected, undefined);
  assert.equal(result.json.whatsappSent, true);
  mock.mock.mockImplementation(async () => new Response('ok'));
  assert.deepEqual((await submit(data)).json, { ok: true, forwarded: true, whatsappSent: false });
  mock.mock.mockImplementation(async () => new Response(null, { status: 503 }));
  assert.deepEqual((await submit(data)).json, { ok: true, forwarded: false, whatsappSent: false });
});
