import 'server-only';

import nodemailer from 'nodemailer';

import { lei } from './format';
import { SITE_URL } from './site';
import type { Reservation } from './types';

function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function transporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  const port = Number(SMTP_PORT ?? 465);
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    // Fail fast: the reservation is already saved in the panel.
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 15000,
  });
}

const from = () => process.env.MAIL_FROM || process.env.SMTP_USER || 'noreply@aquanick.ro';

/** E-mail to the shop for every new reservation. Returns false if e-mail is not configured or fails. */
export async function emailShop(r: Reservation) {
  const t = transporter();
  const to = process.env.RESERVATION_TO;
  if (!t || !to) {
    console.warn('reservation: SMTP or RESERVATION_TO not configured, e-mail not sent');
    return false;
  }
  const rows = r.lines
    .map(
      (l) =>
        `<tr><td>${escapeHtml(l.name)}${l.variant ? ` – ${escapeHtml(l.variant)}` : ''}</td><td style="text-align:center">${l.qty}</td><td style="text-align:right">${l.price != null ? lei(l.price * l.qty) : 'în magazin'}</td></tr>`,
    )
    .join('');
  const known = r.lines
    .filter((l) => l.price != null)
    .reduce((s, l) => s + (l.price ?? 0) * l.qty, 0);
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#0d1d26">
<h2 style="margin:0 0 12px">Rezervare nouă de pe site</h2>
<p><b>${escapeHtml(r.name)}</b> · <a href="tel:${escapeHtml(r.phone)}">${escapeHtml(r.phone)}</a>${r.email ? ` · ${escapeHtml(r.email)}` : ''}</p>
${r.message ? `<p>Mesaj: ${escapeHtml(r.message)}</p>` : ''}
<table cellpadding="6" style="border-collapse:collapse;border:1px solid #ddd">
<tr style="background:#f3f0ea"><th align="left">Produs</th><th>Buc.</th><th align="right">Total</th></tr>${rows}
</table>
<p>Total cunoscut: <b>${lei(known)}</b>${r.lines.some((l) => l.price == null) ? ' + produse cu preț în magazin' : ''}</p>
<p><a href="${SITE_URL}/admin/rezervari/${r.id}">Deschide rezervarea în panou</a></p>
</div>`;
  try {
    await t.sendMail({
      from: from(),
      to,
      replyTo: r.email || undefined,
      subject: `Rezervare nouă: ${r.name}, ${r.lines.reduce((s, l) => s + l.qty, 0)} produse`,
      html,
    });
    return true;
  } catch (err) {
    console.error('reservation: e-mail failed', err);
    return false;
  }
}
