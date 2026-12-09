# Encrypted subscriber database

Single AES-256-GCM blob (`data/list.enc`), written only by the list workflows.
Ciphertext is useless without the `LIST_DB_KEY` repository secret.

`status/` holds short-lived per-token result files the confirm and
unsubscribe pages poll (no addresses in them; pruned after 7 days).
