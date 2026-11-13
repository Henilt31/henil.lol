# cool shit: personal journal (Cloudflare Worker)
Everyone can read. Only you can write. Log in with your passcode or fingerprint.

1. `npm i -g wrangler && wrangler login`
2. `wrangler kv namespace create KV` -> paste the printed id into `wrangler.toml`
3. `wrangler secret put ADMIN_PASSWORD`  -> type your passcode when asked (never put it in a file)
4. `wrangler secret put SESSION_SECRET`  -> any long random string
5. `wrangler deploy`
6. Open your site, go to the footer "owner" link (or `/#/login`), log in with the passcode.
7. Tap "enable fingerprint" in the owner bar. Next time use "use fingerprint" on the login page.
   Repeat on each device (phone, laptop). If you change domain, enable it again.

5 wrong tries lock that network out for 15 minutes.
