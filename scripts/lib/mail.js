'use strict';
// Proton SMTP transport shared by the list workflows.

const nodemailer = require('nodemailer');

function sender() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_TOKEN;
  if (!user || !pass) throw new Error('SMTP_USER / SMTP_TOKEN are not set');
  return { user, pass };
}

function siteUrl() {
  return (process.env.SITE_URL || 'https://crosscurrents.ink').replace(/\/$/, '');
}

// DRY_RUN=1 swaps the SMTP transport for a JSON stream so the scripts can be
// exercised locally without credentials.
function transporter() {
  if (process.env.DRY_RUN) return nodemailer.createTransport({ jsonTransport: true });
  const { user, pass } = sender();
  return nodemailer.createTransport({
    host: 'smtp.protonmail.ch',
    port: 587,
    secure: false,
    auth: { user, pass },
  });
}

function from() {
  return `CrossCurrents <${process.env.SMTP_USER || 'noreply@example.invalid'}>`;
}

async function send(message) {
  const info = await transporter().sendMail({ from: from(), ...message });
  if (process.env.DRY_RUN) console.log(`  [dry-run] ${message.to}: ${message.subject}`);
  return info;
}

module.exports = { send, siteUrl };
