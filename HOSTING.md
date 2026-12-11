# Daily Sales Tisola — hosted edition
This version replaces Claude artifact-only sign-in, Google Sheets MCP sync and Claude downloads with Supabase Auth + a shared Supabase database and browser-native XLSX export.

## 1. Supabase project setup
1. Create a project at https://supabase.com.
2. In SQL Editor, run `supabase/schema.sql`.
3. Copy the project URL and **anon/public key** into `supabase-config.js`. Do not use the service_role key in browser code.
4. In Authentication settings, turn off email confirmations (the app uses internal login IDs ending in `@tisola.local`, not real email addresses).
5. Deploy the account-creation Edge Function: install Supabase CLI, login, link this project, then run `supabase functions deploy create-user`. Set the function secrets `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
6. Create the first admin user in Supabase Dashboard > Authentication > Users. Use email `admin@tisola.local`, set a password, and user metadata `login_id=admin`, `display_name=Administrator`. Then run:
```sql
update public.user_profiles set role='admin' where login_id='admin';
```
7. Host the repository with GitHub Pages or Netlify. Publish the repo root; `index.html` is the entry point.

## Login and data
- Sign in using the Login ID (not email) and password.
- All authenticated staff share sales entries; admin-only sheet tabs are protected by database RLS.
- Admin can create user accounts via the deployed Edge Function.
- Excel export is generated in-browser with SheetJS and no Claude download permission.
- Data in the existing Google Sheet is not automatically imported. Export it first and import/seed it into Supabase, or ask for a migration script.
- Existing localStorage sales are per-device; they do not automatically merge into the shared cloud data until synced.

## Security
RLS protects rows. Only the Supabase public/anon key belongs in `supabase-config.js`. The service role key is server-only in Edge Function secrets.
