'use strict';
// Mails new posts to the confirmed list.
//
// Fires on push to main and only ever considers files *added* in the push, so
// editing or reformatting an existing post never re-notifies. `notified` in the
// database is a second belt: a post path that is already recorded is skipped,
// which also makes manual re-runs and resumed runs safe.
//
// Proton SMTP tolerates roughly 100 recipients/hour, so sending is paced and
// resumable: progress lands in db.send and a follow-up scheduled run picks up
// where a timeout left off.

const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const db = require('./lib/db');
const mail = require('./lib/mail');

const AUTHOR_EMAIL = 'nikhil@kalidasu.com';
// Runs are short and frequent on purpose: the datastore is one opaque file, so
// every writer serialises on the same branch. ~25 mails per run keeps a
// subscription from waiting long behind a campaign while staying under
// Proton's hourly ceiling.
const PACE_MS = 45_000;
const MAX_PER_RUN = Number(process.env.MAX_PER_RUN || 25);
const BUDGET_S = Number(process.env.BUDGET_S || 1_500); // < job timeout
const SAVE_EVERY = 5;

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-');
}

function deriveUrl(filepath, title, frontmatterSlug) {
  const filename = path.basename(filepath, '.md');
  const match = filename.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const [, year, month, day] = match;
  return `/${year}/${month}/${day}/${frontmatterSlug || slugify(title)}/`;
}

function readPost(filepath) {
  const { data, content } = matter(fs.readFileSync(filepath, 'utf8'));
  const title = data.title || path.basename(filepath, '.md');
  let excerpt = '';
  if (data.abstract) {
    excerpt = String(data.abstract).replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  } else {
    const para = content.split(/\n{2,}/).map((p) => p.trim()).find((p) => p && !p.startsWith('#'));
    excerpt = (para || '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_]/g, '');
  }
  const url = deriveUrl(filepath, title, data.slug);
  return url ? { path: filepath, title, excerpt, url } : null;
}

function candidates(store) {
  const listed = (store.send ? [store.send.path] : [])
    .concat((process.env.NEW_POST_FILES || '').split('\n'))
    .concat(process.env.POST_PATH || '')
    .map((s) => s.trim())
    .filter(Boolean);

  const out = [];
  for (const file of [...new Set(listed)]) {
    if (!/^content\/posts\/.*\.md$/.test(file)) continue;
    if (store.notified[file]) {
      console.log(`notify: ${file} already notified, skip`);
      continue;
    }
    if (!fs.existsSync(file)) {
      console.log(`notify: ${file} missing, skip`);
      continue;
    }
    const post = readPost(file);
    if (post) out.push(post);
    else console.log(`notify: ${file} has no date prefix, skip`);
  }
  return out;
}

function body(post, unsubscribeUrl) {
  const link = `${mail.siteUrl()}${post.url}`;
  return {
    subject: `CrossCurrents: ${post.title}`,
    text: [
      `New on CrossCurrents: ${post.title}`,
      '',
      ...(post.excerpt ? [post.excerpt, ''] : []),
      `Read it here: ${link}`,
      '',
      '—',
      `Unsubscribe: ${unsubscribeUrl}`,
    ].join('\n'),
    html: `
      <div style="max-width:600px;margin:0 auto;padding:2rem 1.5rem;font-family:Georgia,serif;color:#333;">
        <p style="margin:0 0 0.5rem;color:#555;font-size:0.9em">New on CrossCurrents</p>
        <h2 style="margin:0 0 1rem;font-size:1.5rem;line-height:1.3">${esc(post.title)}</h2>
        ${post.excerpt ? `<p style="margin:0 0 1.5rem;color:#555;font-style:italic;line-height:1.6">${esc(post.excerpt)}</p>` : ''}
        <p style="margin:0 0 2rem">
          <a href="${link}" style="display:inline-block;padding:0.75rem 1.5rem;background:#333;color:white;text-decoration:none;border-radius:4px;font-family:sans-serif;font-size:0.95rem">
            Read the full post
          </a>
        </p>
        <p style="margin:0;font-size:0.8em;color:#aaa;border-top:1px solid #eee;padding-top:1rem">
          You're receiving this because you subscribed to CrossCurrents.
          <a href="${unsubscribeUrl}" style="color:#aaa">Unsubscribe</a>
        </p>
      </div>
    `,
  };
}

async function main() {
  const store = db.read();
  const posts = candidates(store);
  if (posts.length === 0) {
    console.log('notify: nothing to send');
    return;
  }

  const audience = store.subscribers.filter((s) => s.confirmed);
  if (audience.length === 0) {
    console.log('notify: no confirmed subscribers, marking posts as notified');
    for (const p of posts) store.notified[p.path] = new Date().toISOString();
    db.write(store);
    return;
  }

  const started = Date.now();
  let sent = 0;
  let failures = 0;
  let streak = 0;

  for (const post of posts) {
    const resumeAt = store.send && store.send.path === post.path ? store.send.index : 0;

    if (!store.send || store.send.path !== post.path) {
      store.send = { path: post.path, index: 0, started_at: new Date().toISOString() };
      db.write(store);

      await mail.send({
        to: AUTHOR_EMAIL,
        subject: `[author copy] CrossCurrents: ${post.title}`,
        text: `Sent to ${audience.length} confirmed subscriber(s).\n${mail.siteUrl()}${post.url}\n`,
      });
    }

    console.log(`notify: ${post.path} to ${audience.length} subscriber(s), from index ${resumeAt}`);

    for (let i = resumeAt; i < audience.length; i++) {
      if ((Date.now() - started) / 1000 > BUDGET_S) {
        console.log('notify: out of time budget, leaving the rest for the next run');
        return;
      }

      const sub = audience[i];
      const unsubscribeUrl = `${mail.siteUrl()}/unsubscribe/?token=${sub.unsubscribe_token}`;
      const message = body(post, unsubscribeUrl);

      try {
        await mail.send({ to: sub.email, ...message });
        sent++;
        streak = 0;
      } catch (err) {
        failures++;
        streak++;
        console.error(`notify: ${sub.email} failed: ${err.message}`);
        if (streak > 5) {
          store.send = { path: post.path, index: i, started_at: store.send.started_at };
          db.write(store);
          throw new Error('notify: six consecutive send failures, aborting');
        }
        continue;
      }

      if (sent % SAVE_EVERY === 0) {
        store.send = { path: post.path, index: i + 1, started_at: store.send.started_at };
        db.write(store);
      }
      if (sent >= MAX_PER_RUN) {
        store.send = { path: post.path, index: i + 1, started_at: store.send.started_at };
        db.write(store);
        console.log(`notify: batch of ${MAX_PER_RUN} reached, next run continues`);
        return;
      }
      if (i < audience.length - 1) await new Promise((r) => setTimeout(r, PACE_MS));
    }

    store.notified[post.path] = new Date().toISOString();
    store.send = null;
    db.write(store);
    console.log(`notify: finished ${post.path}`);
  }

  console.log(`notify: done, ${sent} sent, ${failures} failed`);
  if (failures > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
