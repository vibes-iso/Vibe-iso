# VIBE ISO

Isometric massing studio + social feed by **Vibe Studio** (@vibe_studio1).

- `index.html`, `css/`, `js/` — the website (static, no build step). Hosted on Cloudflare Pages.
- `backend/schema.sql` — Supabase database: tables, Row Level Security, triggers, Remix and delete-account functions.

Edits are made by Claude and pushed here; Cloudflare Pages publishes every push to `main` automatically.

**Never commit secrets** (Supabase `service_role` key, PayPal secret). Only the public Supabase URL and anon key belong in the site.
