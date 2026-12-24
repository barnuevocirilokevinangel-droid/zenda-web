import type { IncomingMessage, ServerResponse } from 'node:http';
import { validateLead } from '../src/config/funnel.js';

export default async function leads(req: IncomingMessage & { body?: unknown }, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  const reply = (status: number, body: object) => {
    res.statusCode = status;
    res.end(JSON.stringify(body));
  };
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return reply(405, { error: 'Usa POST.' });
  }
  if (req.headers['content-type']?.split(';')[0] !== 'application/json')
    return reply(415, { error: 'Se requiere JSON.' });
  if (Number(req.headers['content-length']) > 8192)
    return reply(413, { error: 'Solicitud demasiado grande.' });
  let body: unknown;
  try {
    body = req.body;
    if (body === undefined) {
      let raw = '';
      req.setEncoding('utf8');
      for await (const piece of req) {
        raw += piece;
        if (raw.length > 8192) return reply(413, { error: 'Solicitud demasiado grande.' });
      }
      body = JSON.parse(raw);
    } else if (typeof body === 'string') body = JSON.parse(body);
  } catch {
    return reply(400, { error: 'JSON inválido.' });
  }
  const lead = validateLead(body);
  if (!lead) return reply(400, { error: 'Revisa tus datos y selecciona un horario vigente.' });
  const url = process.env.N8N_WEBHOOK_URL?.trim();
  let forwarded = false;
  let whatsappSent = false;
  if (url) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        redirect: 'error',
        signal: AbortSignal.timeout(5500),
        body: JSON.stringify({
          ...lead,
          source: 'web-zenda',
          timeZone: 'America/Lima',
          createdAt: new Date().toISOString(),
        }),
      });
      forwarded = response.ok;
      if (forwarded) whatsappSent = (await response.json().catch(() => null))?.whatsappSent === true;
      else console.warn('n8n rechazó un lead', response.status);
    } catch {
      console.warn('No se pudo conectar con n8n.');
    }
  }
  return reply(200, { ok: true, forwarded, whatsappSent });
}
