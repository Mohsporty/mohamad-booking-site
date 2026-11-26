import twilio from 'twilio';
import { config } from '../config.js';

const hasTwilio = Boolean(config.sms.accountSid && config.sms.authToken && config.sms.fromPhone);

export async function sendSMS({ to, body }) {
  if (!hasTwilio || !to) return { skipped: true };
  try {
    const client = twilio(config.sms.accountSid, config.sms.authToken);
    const msg = await client.messages.create({ from: config.sms.fromPhone, to, body });
    return { ok: true, sid: msg.sid };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

export const notificationsSmsEnabled = hasTwilio;