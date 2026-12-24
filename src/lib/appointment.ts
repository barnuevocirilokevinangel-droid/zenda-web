import { modes, type Lead } from '../config/funnel';

type Appointment = Pick<Lead, 'name' | 'business' | 'date' | 'time' | 'modality'> & {
  whatsappSent: boolean;
};
const key = 'zenda:appointment';

export function remember(
  { name, business, date, time, modality }: Lead,
  whatsappSent: boolean,
): Appointment {
  const info = { name, business, date, time, modality, whatsappSent };
  try {
    sessionStorage.setItem(key, JSON.stringify(info));
  } catch {
    /* La navegación también lleva el resumen. */
  }
  return info;
}

export function readAppointment(state: unknown): Appointment | null {
  try {
    const data = state || JSON.parse(sessionStorage.getItem(key) || 'null');
    if (
      !data ||
      typeof data.name !== 'string' ||
      typeof data.business !== 'string' ||
      !modes.includes(data.modality) ||
      !/^\d{4}-\d\d-\d\d$/.test(data.date) ||
      !Number.isFinite(Date.parse(data.date)) ||
      !/^\d\d:\d\d$/.test(data.time)
    )
      return null;
    return data;
  } catch {
    return null;
  }
}
