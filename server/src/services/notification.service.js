import { sendMail, buildICS } from '../lib/mail.js';
import { sendSMS } from '../lib/sms.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isEmail = (v) => EMAIL_RE.test(String(v || '').trim());
const isPhone = (v) => String(v || '').replace(/\D/g, '').length >= 7;

function labels(type) {
  if (type === 'cancelled') return { subject: 'تم إلغاء الموعد', verb: 'أُلغي' };
  if (type === 'confirmed') return { subject: 'تم تأكيد الموعد', verb: 'تأكد' };
  return { subject: 'حجز جديد / تأكيد استلام', verb: 'تم استلام' };
}

function buildBodies(booking, type) {
  const { subject, verb } = labels(type);
  const when = `${booking.date} — ${booking.startTime}`;
  return {
    subject,
    when,
    summary: `${subject}: ${booking.name} | ${booking.topic} | ${when}`,
    client: `مرحباً ${booking.name}، ${verb} موعدك الاستشاري بتاريخ ${when}. الموضوع: ${booking.topic}.`,
    admin: `${subject}\nالعميل: ${booking.name}\nالتواصل: ${booking.contact}\nالموضوع: ${booking.topic}\nالموعد: ${when}`,
  };
}

// Sends email + SMS for a booking event. Never throws.
export async function notifyBooking({ booking, settings, type }) {
  const bodies = buildBodies(booking, type);
  const ics = type === 'cancelled'
    ? null
    : buildICS({ dateStr: booking.date, startTime: booking.startTime, slotMinutes: settings.slotMinutes, topic: booking.topic });

  const results = { adminEmail: null, clientEmail: null, adminSMS: null, clientSMS: null };

  if (settings?.adminEmail) {
    results.adminEmail = await sendMail({ to: settings.adminEmail, subject: `[Mohamad Booking] ${bodies.subject}`, text: bodies.admin, ics });
  }
  if (settings?.clientNotifications && isEmail(booking.contact)) {
    results.clientEmail = await sendMail({ to: booking.contact, subject: `[Mohamad Booking] ${bodies.subject}`, text: bodies.client, ics });
  }
  if (settings?.adminPhone) {
    results.adminSMS = await sendSMS({ to: settings.adminPhone, body: bodies.summary });
  }
  if (settings?.clientNotifications && isPhone(booking.contact)) {
    results.clientSMS = await sendSMS({ to: booking.contact, body: bodies.client });
  }
  return results;
}