# Love Is Isibor

V1 is the saved ChatGPT Sites version 46. The site entry point remains at the repository root. It includes the gallery and other assets from the saved version. Browser-only edits were outside that saved version.

## Preview in VS Code

Open this repository folder in VS Code. In its terminal, run `python -m http.server 8000 --bind 127.0.0.1` (use `python3` if needed), then open http://localhost:8000.

## Deployment status

This snapshot still uses browser-local editing. Before deploying publicly, replace the existing browser-based invitation gate with server-side access controls, protect private media, and connect the admin editor to shared storage. A GitHub commit does not publish the guest site.

## Development

Serve the repository root over HTTP. Open `/?edit=photos` for the local editor.
The old `music-test.html` address forwards to the same invitation, including its query string.
Keep the same host and port to access existing IndexedDB drafts.

- `index.html` contains the invitation markup.
- `css/invitation.css` holds the styles and embedded fonts.
- `assets/` groups audio, decorative images, story photos and party portraits
  in `audio/`, `images/`, `photos/` and `party/`.
- `legacy/` preserves the unused standalone player and stylesheet.
- `tests/` contains unit and browser tests. `.github/workflows/` runs them in CI.
- `js/app.js` coordinates the UI, browser draft storage and downloads.
- `js/rules.js` validates backups and formats guest links and rates.
- `js/media.js` prepares photos, resolves export assets and builds archives.
  Keep the classic scripts in order and mark them with `data-app` so downloads
  can embed them. Serve all three files with the page.

Run `npm ci`, `node --test` and `node scripts/build.mjs` with Node 24 before running the browser test. For the browser test, use Python 3.12 in a
virtual environment and run the following from the repository root.

```sh
python -m pip install playwright==1.56.0
python -m playwright install chromium
python tests/browser.py
```

The browser test starts a temporary server and exercises the invitation gate,
editor, image conversion, backup, ZIP and offline HTML. It uses system Chromium
when available. The local static editor needs no package installation.

## Netlify and private Supabase media

Netlify builds the site from Git with Node 24. Use the repository root as the base
and the `dist` publish directory specified in netlify.toml. Never deploy the repository
root or an editor export as the private site. The local editor still uses bundled
files and the old demo PIN. Editor changes stay local.

Before merging the private media branch, set production variables in Netlify.
Keep privileged credentials out of preview builds, branch deploys and agent runs.
If contexts inherit production values, override those with inert values and use
only trusted builds. Restrict who can change deployed code.

- `SUPABASE_URL` and `SUPABASE_SECRET_KEY` must be available to the production
  build and Functions. Use the project URL and an sb_secret_ key. Browser
  authentication is not used, so SUPABASE_PUBLISHABLE_KEY is optional.
- `WEDDING_GUEST_CODE` is a new 10–128 character password shared with guests.
  Generate a random passphrase, mark it secret and make it available to the
  production build and Functions. Never reuse a Supabase key as this password.
- Set `SEED_WEDDING_MEDIA=true` for the first production build only to copy
  the 6 story photos and 5 portraits to wedding-media under photos/ and party/,
  and audio/golibe-live.mp3 to wedding-audio. Existing objects are preserved.
  For manual uploads instead, match the paths in server/storage.mjs.
  Ensure the audio bucket permits audio/mpeg and files above 10 MB.

All three buckets must be private. Review storage.objects policies and remove
unintended public read/write grants. guest-uploads is checked only. No guest
upload endpoint is enabled. Production checks bucket visibility and signing.
After the first successful deployment remove SEED_WEDDING_MEDIA, redeploy,
and test a wrong password, the correct password, photo loading and music
in a private window. Check that /assets/photos/photo-0.webp returns 404.
Preview builds omit private media and need an isolated staging configuration
to unlock. Never enable production credentials for untrusted previews.

Only the listed media are gated. The HTML and event details remain public.
Signed URLs can be shared and expire after one hour. Reload and unlock again
to refresh them. Old deploys, downloads and Git history can still contain
personal media. Restrict those separately. The original photos remain in the
repository for the local editor and first upload.

## Wedding party editor

Set a unique random production secret named `WEDDING_ADMIN_CODE` in Netlify
(16+ ASCII characters, different from the guest password and API keys).
Redeploy and visit `/admin/`. Enter this password to edit names and roles,
select portraits and add bridesmaids or groomsmen. Publish once to share
changes with guests when they reopen the invitation. Empty entries stay hidden.
Use one editing session at a time because publishing replaces the entire list.

The private wedding-media bucket must allow JPEG and JSON. Photos are resized
in the browser and uploaded under party/portraits/. The roster is stored at
party/members.json. Removing an entry hides it without deleting stored files.
The local invitation editor and its exports do not sync this roster.
