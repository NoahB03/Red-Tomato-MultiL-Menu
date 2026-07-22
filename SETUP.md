# Red Tomato Menu — Setup Guide

This is the real backend version of the menu: a React app talking to a
Supabase database, with translation and PIN login handled by secure
server-side functions instead of living in the page itself.

## What you'll need

- A **GitHub account** (free) — to hold the code and connect to Vercel
- A **Vercel account** (free) — to host the live site
- **Node.js** installed on your computer (you already have this from FilmLedger)
- The **Supabase CLI** — installed below

---

## 1. Run the database SQL

In your Supabase dashboard → **SQL Editor**, run these three files in order
(you may have already done the first two):

1. `01_schema.sql` — creates the tables and security rules
2. `02_set_pin.sql` — sets the starting PIN to `1234`
3. `03_seed_menu.sql` — loads your 78 existing menu items (English only,
   RM 0.00 — same as before, you'll set real prices and translate from
   the admin panel)

## 2. Install the Supabase CLI

Open PowerShell and run:

```
npm install -g supabase
```

Then log in (this opens a browser window):

```
supabase login
```

## 3. Link this project to your Supabase project

From inside the `red-tomato-menu` folder:

```
cd red-tomato-menu
supabase link --project-ref npuzffpsjtwiqnnsuafb
```

## 4. Set the server-side secrets

These are the values the Edge Functions use — none of them ever reach the
browser. Run each line (replace the placeholders):

```
supabase secrets set SB_URL=https://npuzffpsjtwiqnnsuafb.supabase.co
supabase secrets set SB_ANON_KEY=your-anon-key-here
supabase secrets set SB_SERVICE_ROLE_KEY=your-service-role-key-here
supabase secrets set ADMIN_EMAIL=Admin@redtomato.intermenu
supabase secrets set ADMIN_PASSWORD=your-hidden-admin-password
supabase secrets set ANTHROPIC_API_KEY=your-anthropic-api-key-here
```

- **SB_SERVICE_ROLE_KEY**: Project Settings → API → `service_role` key
  (the *secret* one — never put this in frontend code or commit it to git)
- **ANTHROPIC_API_KEY**: from [console.anthropic.com](https://console.anthropic.com) →
  API Keys. This is what powers translation now — you'll need to add
  credit/billing there if you haven't already.

## 5. Deploy the Edge Functions

```
supabase functions deploy verify-pin
supabase functions deploy set-pin
supabase functions deploy translate-item
```

## 6. Test it locally

```
npm install
npm run dev
```

Open the local URL it gives you. The menu should load from Supabase, and
the admin PIN (1234) should unlock editing. If something's not working,
check the browser console — Edge Function errors show up there.

## 7. Push to GitHub

```
git init
git add .
git commit -m "Initial commit: Red Tomato menu"
```

Create a new empty repository on [github.com](https://github.com/new) (don't
initialize it with a README), then:

```
git remote add origin https://github.com/YOUR_USERNAME/red-tomato-menu.git
git branch -M main
git push -u origin main
```

## 8. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New → Project**
2. Import the GitHub repo you just pushed
3. Vercel will auto-detect it's a Vite app — leave the build settings as-is
4. Under **Environment Variables**, add:
   - `VITE_SUPABASE_URL` = `https://npuzffpsjtwiqnnsuafb.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = your anon key
5. Click **Deploy**

Once it's live, Vercel gives you a real URL (e.g. `red-tomato-menu.vercel.app`,
or a custom domain if you connect one). That's what your QR code should
point to — and unlike the artifact version, **the app fills this in
automatically** since it now knows its own real address.

## Ongoing use

- Editing the menu, translating items, and changing the PIN all work the
  same way as before — tap **⚙ admin** at the bottom of the page.
- To make a code change (like a color tweak), just push to GitHub — Vercel
  redeploys automatically on every push to `main`.
- If you ever need a custom domain (e.g. `menu.redtomato.com`), that's a
  Vercel project setting — happy to walk through it when you're ready.
