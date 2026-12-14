# Love Is Isibor

V1 is the saved ChatGPT Sites version 46. The site entry point remains at the repository root. It includes the gallery and other assets from the saved version. Browser-only edits were outside that saved version.

## Preview in VS Code

Open this repository folder in VS Code. In its terminal, run `python -m http.server 8000 --bind 127.0.0.1` (use `python3` if needed), then open http://localhost:8000.

## Deployment status

Netlify serves the private build from `dist`. Guest access and publishing run through Netlify Functions with Supabase Storage. Use the website editor below for live edits.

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
- `js/defaults.js` supplies the initial invitation content to the site and server.
- `js/app.js` coordinates the UI, browser draft storage and downloads.
- `js/rules.js` validates backups and formats guest links and rates.
- `js/media.js` prepares photos, resolves export assets and builds archives.
  Keep the classic scripts in order and mark them with `data-app` so downloads
  can embed them. Serve all four files with the page.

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

Set production variables in Netlify.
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

The original HTML and default details remain public. The current published content and signed media are returned after the guest password check.
Signed URLs can be shared and expire after one hour. Reload and unlock again
to refresh them. Old deploys, downloads and Git history can still contain
personal media. Restrict those separately. The original photos remain in the
repository for the local editor and first upload.

## Website editor

Use `/admin/` with the Netlify production secret `WEDDING_ADMIN_CODE`
(16+ random ASCII characters, different from guest access and API keys).
The same editor manages all invitation tabs. The local editor at
`/?edit=photos` remains separate and cannot publish changes to Supabase.

- Our story controls the opening scroll. Its last photo anchors the rotating
  Gallery. Reorder using a card heading or the arrows.
- Preview opens the current section inside the guest site without saving.
  Save draft persists the whole invitation. Publish changes sends all edited
  sections live the next time a guest unlocks. Reopen the editor to refresh
  expired media URLs. Save before leaving.
- Version history loads any of the last 20 publications or the initial
  invitation for editing. Publish to restore it. Settings changes guest
  access immediately using a salted scrypt hash. Reset to the Netlify
  password there. Password changes are separate from content restores.
- Concurrent saves use numbered, create-only revisions. Reload after a conflict
  and reapply any unsaved edits. There is one shared draft.
- Allow JPEG and JSON in private wedding-media, and MP3 in wedding-audio.
  The initial roster comes from party/members.json when present. The editor
  saves snapshots in cms/ and uploads resized images under party/portraits/.
  Music uploads go directly to Storage via a signed PUT URL (50 MB maximum
  or the bucket limit if lower). Uploads happen on selection. Removing an
  item does not erase its file, so earlier versions can still use it.
- Keep the cms/ directory private and reserved for the editor. All saved
  revisions remain in storage, including drafts and previous password hashes.
  Existing guest sessions and signed links are not revoked by password changes.

### Publishing invitation and fabric changes

Sign in at `/admin/` with the admin code. Use **Homepage** for the invitation wording
and **Wedding details** for the date and venue.

In **Ákwà Òtù**, use **Female Guests** and **Male Guests** to edit each fabric name,
description and **Ankoo order URL**. Use **Add fabric photo** and choose a file.
Choose a different file in the same row to replace it, or select **Remove** to
take it off the page. Removing a row preserves the file for version history.

Use **RSVP → Zola RSVP URL** for all guest RSVP links. Paste full HTTPS links.
Empty fields display a coming-soon message. Check the preview and select
**Publish changes**. Guests can reload and enter their password to see the update.
