'use strict';
// Confirms a subscription. Result is published to status/<token>.json so the
// confirm page can report the real outcome (unlike a bare dispatch, which only
// proves the request was accepted).

const db = require('./lib/db');

const TOKEN_RE = /^[0-9a-f]{32}$/;

function main() {
  const tok = (process.env.TOKEN || '').trim();

  if (!TOKEN_RE.test(tok)) {
    console.log('confirm: malformed token');
    db.writeStatus(tok || 'invalid', 'error', 'This confirmation link is malformed.');
    return;
  }

  const store = db.read();
  const row = store.subscribers.find((s) => s.confirm_token === tok);

  if (!row) {
    console.log(`confirm: no row for token ${tok}`);
    db.writeStatus(tok, 'error', 'This link is invalid or has already been used.');
    return;
  }

  if (row.confirmed) {
    console.log(`confirm: ${row.email} already confirmed`);
    db.writeStatus(tok, 'success', 'You were already subscribed.');
    return;
  }

  row.confirmed = true;
  row.confirmed_at = new Date().toISOString();
  // The token is kept (not rotated) so a reload of the confirm page stays
  // idempotent instead of erroring; re-subscribing mints a fresh one.
  db.write(store);

  console.log(`confirm: ${row.email} confirmed`);
  db.writeStatus(tok, 'success', 'Your subscription is confirmed.');
}

try {
  main();
} catch (err) {
  console.error(err);
  process.exit(1);
}
