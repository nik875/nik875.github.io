
## Mailing list — invariants

- The subscriber database **never** goes on `main`: it lives encrypted
  (`data/list.enc`) on the `list` branch, keyed by the `LIST_DB_KEY` secret.
  Never commit a decrypted copy.
- `scripts/lib/db.js` is the only reader/writer of that file. Writes go through
  `scripts/commit-db.sh`, which rebases and retries; all four list workflows
  share `concurrency: group: list-db` because the blob cannot merge.
- Subscription is double opt-in: a row only receives posts once `confirmed`.
  Do not weaken `notify.js`'s `--diff-filter=A` / `notified` pair — it is what
  stops edits from re-mailing the list.
- `scripts/shots.py` drives the subscribe/confirm/unsubscribe pages in headless
  Chromium with `fetch` stubbed; use it for visual checks of those pages.
