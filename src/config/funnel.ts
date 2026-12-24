// Videos MP4 locales en public/videos o URL HTTPS directa. Horas en Lima (24 h).
export const funnel = {
  presentation: '/videos/vsl-zenda.mp4',
  confirmation: '/videos/confirmacion-zenda.mp4',
  whatsapp: '51904610510',
  morning: ['09:00', '10:00', '11:00'],
  afternoon: ['15:00', '16:00', '17:00'],
  closedDates: [] as string[], // fechas adicionales de cierre, AAAA-MM-DD
};

export const industries = [
  'Restaurante / Café',
  'Barbería / Estética',
  'Comercio / Tienda',
  'Servicios / Otros',
];
export const issues = [
  'Faltan clientes',
  'Se pierden ventas en WhatsApp',
  'Desorden en caja/stock',
  'Todo lo anterior',
];
export const modes = ['Videollamada 15 min', 'Visita presencial en Chimbote / Nuevo Chimbote'];

export type Lead = {
  name: string;
  business: string;
  industry: string;
  bottleneck: string;
  whatsapp: string;
  modality: string;
  date: string;
  time: string;
};

export function workingDays(now = new Date()) {
  const local = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Lima' }).format(now);
  const cursor = new Date(local + 'T12:00:00Z');
  const days: string[] = [];
  while (days.length < 5) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    const date = cursor.toISOString().slice(0, 10);
    if (
      cursor.getUTCDay() % 6 &&
      ![
        '01-01',
        '05-01',
        '06-07',
        '06-29',
        '07-23',
        '07-28',
        '07-29',
        '08-06',
        '08-30',
        '10-08',
        '11-01',
        '12-08',
        '12-09',
        '12-25',
      ].includes(date.slice(5)) &&
      !funnel.closedDates.includes(date)
    )
      days.push(date);
  }
  return days;
}
export function dayLabel(date: string, short = false) {
  return new Intl.DateTimeFormat('es-PE', {
    weekday: short ? 'short' : 'long',
    day: 'numeric',
    month: short ? 'short' : 'long',
    timeZone: 'America/Lima',
  })
    .format(new Date(date + 'T12:00:00Z'))
    .replaceAll('.', '');
}
export function peruPhone(value: string) {
  const phone = value.replace(/[\s()-]/g, '').replace(/^\+?51/, '');
  return /^9\d{8}$/.test(phone) ? '+51' + phone : '';
}
export function validateLead(value: unknown, days = workingDays()): Lead | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const read = (key: keyof Lead) => {
    const str = (value as Record<string, unknown>)[key];
    return typeof str === 'string' && !/[\p{Cc}]/u.test(str) ? str.trim() : '';
  };
  const name = read('name'),
    business = read('business'),
    industry = read('industry'),
    bottleneck = read('bottleneck');
  const whatsapp = peruPhone(read('whatsapp')),
    modality = read('modality'),
    date = read('date'),
    time = read('time');
  if (
    !/\p{L}/u.test(name) ||
    name.length < 2 ||
    name.length > 90 ||
    !business ||
    business.length > 100 ||
    !whatsapp ||
    !industries.includes(industry) ||
    !issues.includes(bottleneck) ||
    !modes.includes(modality) ||
    !days.includes(date) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ||
    ![...funnel.morning, ...funnel.afternoon].includes(time)
  )
    return null;
  return { name, business, industry, bottleneck, whatsapp, modality, date, time };
}
