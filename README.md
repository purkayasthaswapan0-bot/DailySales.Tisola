# Tisola Daily Sales

A daily sales register for Team Tisola. This hosted edition keeps the existing sales screens and uses **Supabase Auth + Supabase Postgres** for secure sign-in and shared cloud records. It no longer requires Claude artifact capabilities.

## Features
- Record, edit and delete sales; daily logs and party balances
- Summary charts, totals and product/channel reports
- Admin-only Users, History and Products tabs
- Supabase authenticated login and shared sales data with row-level security
- Excel workbook download generated in the browser using SheetJS
- Admin user creation through a Supabase Edge Function

## Hosting
Follow [HOSTING.md](./HOSTING.md) to create/configure Supabase, run the SQL schema, deploy the account creation function, set the public URL/key, and host this repository on GitHub Pages or Netlify.

## Repository files
- `index.html`: existing sales app, updated for Supabase auth, database sync and browser Excel download
- `supabase-config.js`: public Supabase project URL and anon key placeholders
- `supabase-runtime.js`: data adapter for shared records and protected admin tabs
- `supabase/schema.sql`: database tables, trigger and RLS policies
- `supabase/functions/create-user/index.ts`: admin-only user creation function
- `HOSTING.md`: setup and deployment instructions

## Important
Do not put a Supabase `service_role` key in frontend files or commit it to GitHub. Only the public anon key belongs in `supabase-config.js`; the service role key must be stored as an Edge Function secret. Existing Google Sheet and browser-local data are not imported automatically; see HOSTING.md.
