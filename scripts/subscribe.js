'use strict';
// Adds a subscriber and sends the double opt-in confirmation.
//
// Triggered by repository_dispatch `subscribe` from the public form. Input
// arrives via env so a payload can never be read as shell.

const db = require('./lib/db');
const mail = require('./lib/mail');

const MAX_SUBSCRIBERS = 5000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

async function main() {
  const email = (process.env.EMAIL || '').trim().toLowerCase();
  const honeypot = (process.env.WEBSITE || '').trim();

  if (!EMAIL_RE.test(email) || email.length > 254) {
    console.log(`subscribe: rejected address ${JSON.stringify(email)}`);
    return;
  }
  if (honeypot) {
    console.log(`subscribe: honeypot tripped (${honeypot}), dropping ${email}`);
    return;
  }

  const store = db.read();
  let row = store.subscribers.find((s) => s.email === email);

  if (row && row.confirmed) {
    if (!row.confirm_token) {
      row.confirm_token = db.token();
      db.write(store);
    }
    console.log(`subscribe: ${email} already confirmed, nothing to send`);
    return;
  }

  if (store.subscribers.length >= MAX_SUBSCRIBERS && !row) {
    throw new Error(`subscriber cap reached (${MAX_SUBSCRIBERS})`);
  }

  const confirmToken = db.token();
  if (row) {
    row.confirm_token = confirmToken;
    console.log(`subscribe: ${email} exists unconfirmed, new confirmation token`);
  } else {
    row = {
      email,
      confirm_token: confirmToken,
      unsubscribe_token: db.token(),
      confirmed: false,
      created_at: new Date().toISOString(),
    };
    store.subscribers.push(row);
    console.log(`subscribe: added ${email}`);
  }

  db.write(store);

  const confirmUrl = `${mail.siteUrl()}/confirm/?token=${confirmToken}`;
  await mail.send({
    to: email,
    subject: 'Confirm your CrossCurrents subscription',
    text: [
      'Hi,',
      '',
      'Click the link below to confirm your subscription to CrossCurrents:',
      '',
      confirmUrl,
      '',
      "If you didn't sign up, you can ignore this email.",
      '',
      '— Nikhil',
    ].join('\n'),
    html: `
      <p>Hi,</p>
      <p>Click the link below to confirm your subscription to CrossCurrents:</p>
      <p><a href="${confirmUrl}">Confirm my subscription</a></p>
      <p style="color:#888;font-size:0.9em">If you didn't sign up, you can ignore this email.</p>
      <p>— Nikhil</p>
    `,
  });
  console.log(`subscribe: confirmation sent to ${email}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
