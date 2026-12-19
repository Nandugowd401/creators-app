const nodemailer = require('nodemailer');

// Email delivery for password reset links.
// - If BREVO_API_KEY is set, emails are sent through Brevo's HTTPS API. This works on hosts
//   that block outgoing SMTP ports (e.g. Render's free plan).
// - Otherwise, if SMTP_USER / SMTP_PASS are set, emails are sent over SMTP with Nodemailer (e.g. Gmail).
// - Otherwise, the reset link is printed to the server console (local development).

let transporter = null;

function getEmailProvider() {
  if (process.env.BREVO_API_KEY) return 'brevo';
  if (process.env.SMTP_USER && process.env.SMTP_PASS) return 'smtp';
  return 'console';
}

function isEmailConfigured() {
  return getEmailProvider() !== 'console';
}

function getSender() {
  const email = process.env.MAIL_FROM_EMAIL || process.env.SMTP_USER || '';
  const name = process.env.MAIL_FROM_NAME || 'Creators.app';
  return { name, email };
}

function getTransporter() {
  if (transporter) return transporter;
  const port = Number(process.env.SMTP_PORT || 465);
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
  });
  return transporter;
}

async function verifyEmailTransport() {
  const provider = getEmailProvider();
  if (provider === 'console') {
    console.warn('[Email] No email provider configured — reset links will be printed to this console instead of emailed.');
    return;
  }
  if (provider === 'brevo') {
    const { email } = getSender();
    if (!email) console.warn('[Email] BREVO_API_KEY is set but MAIL_FROM_EMAIL is empty — set it to your verified Brevo sender.');
    console.log(`[Email] Provider: Brevo API (sender: ${email || 'not set'})`);
    return;
  }
  try {
    await getTransporter().verify();
    console.log(`[Email] SMTP ready (${process.env.SMTP_HOST || 'smtp.gmail.com'})`);
  } catch (err) {
    console.error('[Email] SMTP connection failed:', err.message);
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function buildResetEmail(resetUrl, name) {
  const minutes = Number(process.env.RESET_TOKEN_TTL_MINUTES || 30);
  const greeting = name ? `Hi ${name},` : 'Hi,';
  const subject = 'Reset your Creators.app password';
  const text = `${greeting}\n\nWe received a request to reset your Creators.app password.\nOpen this link to choose a new password (valid for ${minutes} minutes):\n\n${resetUrl}\n\nIf you didn't request this, you can ignore this email.`;
  const html = `
      <div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#18171d">
        <h2 style="margin:0 0 12px">Reset your password</h2>
        <p style="color:#5f5f69;font-size:14px;line-height:1.5">${escapeHtml(greeting)}<br/>We received a request to reset your Creators.app password. Click the button below to choose a new one. This link is valid for ${minutes} minutes.</p>
        <p style="margin:24px 0">
          <a href="${resetUrl}" style="background:#18171d;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:600;font-size:14px;display:inline-block">Reset Password</a>
        </p>
        <p style="color:#6c6c77;font-size:12px;line-height:1.5">Or paste this link into your browser:<br/><a href="${resetUrl}" style="color:#6c4cf5;word-break:break-all">${resetUrl}</a></p>
        <p style="color:#6c6c77;font-size:12px">If you didn't request this, you can safely ignore this email.</p>
      </div>`;
  return { subject, text, html };
}

async function sendViaBrevo(to, { subject, text, html }) {
  const sender = getSender();
  if (!sender.email) throw new Error('MAIL_FROM_EMAIL is not set (must be a verified Brevo sender).');
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': process.env.BREVO_API_KEY,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      sender,
      to: [{ email: to }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Brevo: ${data.message || res.statusText}`);
  return data;
}

async function sendPasswordResetEmail(to, resetUrl, name) {
  const provider = getEmailProvider();
  if (provider === 'console') {
    console.log(`\n[Email:DEV] Password reset link for ${to}:\n${resetUrl}\n`);
    return { delivered: false, dev: true };
  }

  const message = buildResetEmail(resetUrl, name);

  if (provider === 'brevo') {
    await sendViaBrevo(to, message);
    return { delivered: true };
  }

  const { name: fromName, email: fromEmail } = getSender();
  await getTransporter().sendMail({ from: `${fromName} <${fromEmail}>`, to, ...message });
  return { delivered: true };
}

module.exports = { isEmailConfigured, verifyEmailTransport, sendPasswordResetEmail };
