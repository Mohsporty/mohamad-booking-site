import { Resend } from 'resend';
import { config } from '../config.js';

const hasResend = Boolean(config.mail.apiKey);

function icsDate(dateStr, startTime) {
  // Build a UTC timestamp for the event start given "YYYY-MM-DD" + "HH:mm" in tz.
  // Luxon is used elsewhere; here we rely on the caller passing an ISO with offset
  // when available. For simplicity we treat the slot as floating local time.
  return `${dateStr.replace(/-/g, '')}T${startTime.replace(':', '')}00`;
}

export function buildICS({ dateStr, startTime, slotMinutes, topic }) {
  const start = icsDate(dateStr, startTime);
  const end = icsDate(dateStr, addMinutes(startTime, slotMinutes));
  const uid = `${dateStr}-${startTime.replace(':', '')}@mohamad-booking`;
  const escape = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mohamad Booking//EN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
    `DTSTART;TZID=${config.timezone}:${start}`,
    `DTEND;TZID=${config.timezone}:${end}`,
    `SUMMARY:${escape(topic || 'Consultation Session')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

function addMinutes(timeStr, minutes) {
  const [h, m] = timeStr.split(':').map(Number);
  const total = h * 60 + m + minutes;
  const hh = String(Math.floor(total / 60) % 24).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export async function sendMail({ to, subject, text, ics }) {
  if (!hasResend || !to) return { skipped: true };
  const resend = new Resend(config.mail.apiKey);
  const payload = {
    from: config.mail.from,
    to: [to],
    subject,
    text,
    ...(ics ? { attachments: [{ filename: 'invite.ics', content: ics }] } : {}),
  };
  try {
    const { data, error } = await resend.emails.send(payload);
    if (error) return { ok: false, error };
    return { ok: true, id: data?.id };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

export const notificationsEmailEnabled = hasResend;