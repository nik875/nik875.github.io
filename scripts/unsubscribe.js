'use strict';
// Removes a subscriber by unsubscribe token.

const db = require('./lib/db');

const TOKEN_RE = /^[0-9a-f]{32}$/;

try {
  const tok = (process.env.TOKEN || '').trim();
  const store = db.read();
  const before = store.subscribers.length;
  store.subscribers = store.subscribers.filter((s) => s.unsubscribe_token !== tok);

  if (store.subscribers.length === before) {
    // Same answer whether or not the row existed: never leak list membership.
    console.log('unsubscribe: no matching row, reporting success anyway');
    db.writeStatus(tok || 'invalid', 'success', 'That address is no longer subscribed.');
    return;
  }

  db.write(store);
  console.log(`unsubscribe: removed a row (${before} -> ${store.subscribers.length})`);
  db.writeStatus(tok, 'success', 'You have been unsubscribed.');
} catch (err) {
  console.error(err);
  process.exit(1);
}
