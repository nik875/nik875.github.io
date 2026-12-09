# nik875.github.io

Source code for my personal website.

## Mailing list

Subscriptions are handled entirely in GitHub Actions — no external service and
no server.

- `list` branch: `data/list.enc` is the subscriber database, one AES-256-GCM
  blob. The key is the `LIST_DB_KEY` repository secret; without it the file is
  opaque. `status/` holds short-lived per-token result files the pages poll.
- `layouts/partials/subscribe.html` dispatches a workflow with a fine-grained
  PAT (Actions write, this repo only) held in `[params] dispatch_token`. Nothing
  else is granted, so a leaked token can fire runs but not push code.
  Subscribe → confirmation email → `/confirm/`.
- `scripts/notify.js` runs on pushes that *add* a post and mails confirmed
  subscribers through Proton SMTP, paced and resumable; `notified` in the db
  prevents re-sends on edits.
- Unsubscribe deletes the row via `/unsubscribe/?token=…`.

Rotating the key: generate 32 random bytes as hex, set `LIST_DB_KEY`, then
re-encrypt the db with a small node run (`scripts/lib/db.js` read → write) and
push to `list`.
