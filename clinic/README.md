# PerioYalla Clinic (separate from the pilot app)

Not part of the live app. The pilot `index.html` is unchanged. `sh clinic/build.sh` copies it to `clinic/dist/` and adds one script tag.

- `clinic.js`: branding, email-code sign-in, roles, clinic case list, team, activity log. No SDK, plain fetch.
- `schema.sql`: database for ONE clinic (one Supabase project per clinic). Tested on Postgres 16 with stubbed auth.
- `clinic.json.example`: per-clinic settings. Put the real file next to the built `index.html`.
- `tests/`: `node clinic/tests/clinic1.mjs` (browser test against a fake server).

Made-up patients only. Not for real patient data until legal, security and data-law checks are done.
