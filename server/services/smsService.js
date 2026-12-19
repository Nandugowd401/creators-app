// SMS delivery for OTP codes.
// SMS_PROVIDER: 'twilio' | 'fast2sms' | 'console' (default: console — prints the code in the server log)

function getProvider() {
  return String(process.env.SMS_PROVIDER || 'console').trim().toLowerCase();
}

// Convert user input like "98765 43210" or "+91 98765-43210" into E.164 (+919876543210).
function toE164(phone) {
  const raw = String(phone || '').trim();
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (raw.startsWith('+')) return `+${digits}`;
  const cc = String(process.env.DEFAULT_COUNTRY_CODE || '91').replace(/\D/g, '');
  if (digits.length === 10) return `+${cc}${digits}`;
  return `+${digits}`;
}

async function sendViaTwilio(to, body) {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_PHONE_NUMBER;
  if (!sid || !token || !from) {
    throw new Error('Twilio is not configured (TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN / TWILIO_PHONE_NUMBER).');
  }
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ To: to, From: from, Body: body }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Twilio: ${data.message || res.statusText}`);
  return data;
}

async function sendViaFast2Sms(to, code) {
  const key = process.env.FAST2SMS_API_KEY;
  if (!key) throw new Error('Fast2SMS is not configured (FAST2SMS_API_KEY).');
  // Fast2SMS only supports Indian numbers — send the last 10 digits.
  const numbers = to.replace(/\D/g, '').slice(-10);
  const res = await fetch('https://www.fast2sms.com/dev/bulkV2', {
    method: 'POST',
    headers: { authorization: key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ route: 'otp', variables_values: code, numbers }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.return === false) {
    throw new Error(`Fast2SMS: ${Array.isArray(data.message) ? data.message.join(', ') : data.message || res.statusText}`);
  }
  return data;
}

async function sendOtpSms(phone, code) {
  const to = toE164(phone);
  const minutes = Number(process.env.OTP_TTL_MINUTES || 5);
  const body = `${code} is your Creators.app verification code. It expires in ${minutes} minutes. Do not share it with anyone.`;
  const provider = getProvider();

  if (provider === 'twilio') {
    await sendViaTwilio(to, body);
    return { delivered: true };
  }
  if (provider === 'fast2sms') {
    await sendViaFast2Sms(to, code);
    return { delivered: true };
  }
  console.log(`\n[SMS:DEV] OTP for ${to}: ${code}\n`);
  return { delivered: false, dev: true };
}

function logSmsConfig() {
  const provider = getProvider();
  if (provider === 'console') {
    console.warn('[SMS] SMS_PROVIDER not set — OTP codes will be printed to this console instead of texted.');
  } else {
    console.log(`[SMS] Provider: ${provider}`);
  }
}

module.exports = { sendOtpSms, toE164, logSmsConfig };
