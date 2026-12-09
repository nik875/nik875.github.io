'use strict';
// Encrypted subscriber store.
//
// The database is a single AES-256-GCM blob committed to the `list` branch as
// data/list.enc. Nothing in it is readable from the public repo; the key lives
// only in the LIST_DB_KEY repository secret.
//
// Envelope: xc1.<ver>.<salt>.<iv>.<tag>.<ciphertext>, each part base64.
// Key = scrypt(LIST_DB_KEY, salt). Header is bound as AAD, so a tampered salt,
// IV or version fails authentication.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const MAGIC = 'xc1';
const VERSION = '1';
const SCRYPT = { N: 32768, r: 8, p: 1, maxmem: 128 * 1024 * 1024 };

function dbPath() {
  const p = process.env.LIST_DB_PATH;
  if (!p) throw new Error('LIST_DB_PATH is not set');
  return p;
}

function statusDir() {
  const p = process.env.STATUS_DIR;
  if (!p) throw new Error('STATUS_DIR is not set');
  return p;
}

function masterKey() {
  const hex = (process.env.LIST_DB_KEY || '').trim();
  if (!/^[0-9a-f]{64}$/i.test(hex)) {
    throw new Error('LIST_DB_KEY must be set to 64 hex characters (32 bytes)');
  }
  return Buffer.from(hex, 'hex');
}

function derive(salt) {
  return crypto.scryptSync(masterKey(), salt, 32, SCRYPT);
}

function empty() {
  return { version: 1, subscribers: [], notified: {}, send: null };
}

function deserialize(raw) {
  const parts = raw.trim().split('.');
  if (parts.length !== 6 || parts[0] !== MAGIC || parts[1] !== VERSION) {
    throw new Error('not an xc1 database envelope');
  }
  const [, , saltB64, ivB64, tagB64, ctB64] = parts;
  const salt = Buffer.from(saltB64, 'base64');
  const iv = Buffer.from(ivB64, 'base64');
  const tag = Buffer.from(tagB64, 'base64');
  const ct = Buffer.from(ctB64, 'base64');
  const aad = Buffer.from(`${MAGIC}.${VERSION}.${saltB64}.${ivB64}`);
  const decipher = crypto.createDecipheriv('aes-256-gcm', derive(salt), iv);
  decipher.setAAD(aad);
  decipher.setAuthTag(tag);
  const plain = Buffer.concat([decipher.update(ct), decipher.final()]);
  const db = JSON.parse(plain.toString('utf8'));
  if (db.version !== 1) throw new Error(`unsupported db version ${db.version}`);
  db.subscribers = db.subscribers || [];
  db.notified = db.notified || {};
  return db;
}

function serialize(db) {
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', derive(salt), iv);
  const saltB64 = salt.toString('base64');
  const ivB64 = iv.toString('base64');
  cipher.setAAD(Buffer.from(`${MAGIC}.${VERSION}.${saltB64}.${ivB64}`));
  const ct = Buffer.concat([
    cipher.update(Buffer.from(JSON.stringify(db), 'utf8')),
    cipher.final(),
  ]);
  return [
    MAGIC,
    VERSION,
    saltB64,
    ivB64,
    cipher.getAuthTag().toString('base64'),
    ct.toString('base64'),
  ].join('.') + '\n';
}

function read() {
  const file = dbPath();
  if (!fs.existsSync(file)) return empty();
  try {
    return deserialize(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    throw new Error(`could not decrypt ${file}: ${err.message}`);
  }
}

function write(db) {
  const file = dbPath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, serialize(db), { mode: 0o600 });
  fs.renameSync(tmp, file);
}

function token() {
  return crypto.randomBytes(16).toString('hex');
}

// Result files the confirm/unsubscribe pages poll. They carry no address, only
// the outcome, and are pruned by age on every write.
function writeStatus(tok, state, message) {
  const dir = statusDir();
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, `${tok}.json`),
    JSON.stringify({ state, message, at: new Date().toISOString() }) + '\n'
  );
  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    try {
      if (fs.statSync(p).mtimeMs < cutoff) fs.unlinkSync(p);
    } catch { /* raced */ }
  }
}

module.exports = { read, write, token, writeStatus, empty };
