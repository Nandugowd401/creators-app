const nodemailer = require('nodemailer');

let transporter = null;

function isEmailConfigured() {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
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
  });
  return transporter;
}

async function verifyEmailTransport() {
  if (!isEmailConfigured()) {
    console.warn('[Email] SMTP_USER / SMTP_PASS not set — reset links will be printed to this console instead of emailed.');
    return;
  }
  try {
    await getTransporter().verify();
    console.log(`[Email] SMTP ready (${process.env.SMTP_HOST || 'smtp.gmail.com'})`);
  } catch (err) {
    console.error('[Email] SMTP connection failed:', err.message);
  }
}

async function sendPasswordResetEmail(to, resetUrl, name) {
  if (!isEmailConfigured()) {
    console.log(`\n[Email:DEV] Password reset link for ${to}:\n${resetUrl}\n`);
    return { delivered: false, dev: true };
  }

  const greeting = name ? `Hi ${name},` : 'Hi,';
  const from = process.env.MAIL_FROM || `Creators.app <${process.env.SMTP_USER}>`;
  const minutes = Number(process.env.RESET_TOKEN_TTL_MINUTES || 30);

  await getTransporter().sendMail({
    from,
    to,
    subject: 'Reset your Creators.app password',
    text: `${greeting}\n\nWe received a request to reset your Creators.app password.\nOpen this link to choose a new password (valid for ${minutes} minutes):\n\n${resetUrl}\n\nIf you didn't request this, you can ignore this email.`,
    html: `
      <div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#18171d">
        <h2 style="margin:0 0 12px">Reset your password</h2>
        <p style="color:#5f5f69;font-size:14px;line-height:1.5">${greeting}<br/>We received a request to reset your Creators.app password. Click the button below to choose a new one. This link is valid for ${minutes} minutes.</p>
        <p style="margin:24px 0">
          <a href="${resetUrl}" style="background:#18171d;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:600;font-size:14px;display:inline-block">Reset Password</a>
        </p>
        <p style="color:#6c6c77;font-size:12px;line-height:1.5">Or paste this link into your browser:<br/><a href="${resetUrl}" style="color:#6c4cf5;word-break:break-all">${resetUrl}</a></p>
        <p style="color:#6c6c77;font-size:12px">If you didn't request this, you can safely ignore this email.</p>
      </div>`,
  });
  return { delivered: true };
}

module.exports = { isEmailConfigured, verifyEmailTransport, sendPasswordResetEmail };
