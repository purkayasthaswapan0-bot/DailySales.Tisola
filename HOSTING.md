# Daily Sales Tisola — hosted edition
This version replaces Claude artifact-only sign-in, Google Sheets MCP sync and Claude downloads with Supabase Auth + a shared Supabase database and browser-native XLSX export.

## 1. Supabase project setup
1. Create a project at https://supabase.com.
2. In SQL Editor, run `supabase/schema.sql`.
3. Copy the project URL and **anon/public key** into `supabase-config.js`. Do not use the service_role key in browser code.
4. In Supabase Dashboard > Authentication > Providers, enable **GitHub**. Create a GitHub OAuth App in GitHub Settings > Developer settings > OAuth Apps. Set its callback URL to the Supabase Auth callback shown in the provider setup (usually `https://YOUR-PROJECT.supabase.co/auth/v1/callback`), then paste the GitHub Client ID and Client Secret into Supabase. Add your hosted app URL (and local test URL if needed) to Supabase Authentication > URL Configuration > Redirect URLs.
5. GitHub OAuth users get a default `user` profile from the database trigger. To restrict access, delete or set `active=false` on unwanted profiles after they first sign in.
6. To make your GitHub account an admin, let it sign in once, then run this SQL using the login ID shown in `user_profiles`:
```sql
update public.user_profiles set role='admin' where login_id='YOUR_GITHUB_LOGIN_ID';
```
7. Host the repository with GitHub Pages or Netlify. Publish the repo root; `index.html` is the entry point.

## Login and data
- Sign in using **Continue with GitHub** (OAuth). Supabase stores the account profile and app role.
- All authenticated staff share sales entries; admin-only sheet tabs are protected by database RLS.
- Admin can create user accounts via the deployed Edge Function.
- Excel export is generated in-browser with SheetJS and no Claude download permission.
- Data in the existing Google Sheet is not automatically imported. Export it first and import/seed it into Supabase, or ask for a migration script.
- Existing localStorage sales are per-device; they do not automatically merge into the shared cloud data until synced.

## Security
RLS protects rows. Only the Supabase public/anon key belongs in `supabase-config.js`. The service role key is server-only in Edge Function secrets.
