# Cloudflare deployment — Lehan Studio V2

This application uses a Cloudflare Worker + D1 for durable workspace persistence. It is not live until the steps below are completed in the owner's Cloudflare account.

## 1. Create the D1 database
1. Open Cloudflare Dashboard → Workers & Pages → D1 SQL Database.
2. Create a database named `lehan-studio`.
3. Copy its database ID into `wrangler.toml`, replacing `REPLACE_WITH_CLOUDFLARE_D1_DATABASE_ID`.

## 2. Protect the application with Cloudflare Access
Create a Cloudflare Zero Trust Access application for the deployed hostname. Require the owner's identity. Protect both the website and `/api/*`.
The Worker reads `Cf-Access-Authenticated-User-Email`; this is only trusted when Cloudflare Access is enabled for this hostname. Do not expose the API publicly without Access.

## 3. Install and migrate
Run from the repository root:
```bash
npm install
npx wrangler d1 migrations apply lehan-studio --remote
```

## 4. Build and deploy
```bash
npm run build
npx wrangler deploy
```
Use the Worker URL or attach the desired custom domain in Cloudflare.

## 5. Verify persistence
1. Sign in through the Cloudflare Access login.
2. Open `https://YOUR_HOSTNAME/api/health` and confirm `{"ok":true,"storage":"cloudflare-d1"}`.
3. Open the app and create/edit project data.
4. Confirm `/api/workspace` returns the saved workspace.
5. Refresh the page or open the same app on another device; the same Access identity should see the same workspace.

## Security and scope
- Access identity scopes each snapshot by email address.
- Do not store API keys or provider credentials in the workspace JSON.
- The current API persists the workspace snapshot (projects and master asset metadata) in D1, scoped to the verified Access email identity. Binary image/audio/video uploads require a separate R2 bucket and signed upload endpoints; those are not included in this milestone.
- Cloudflare D1 is durable remote storage. Browser localStorage remains a temporary offline cache/fallback only.
