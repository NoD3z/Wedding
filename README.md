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

Run `node --test` with Node 24. For the browser test, use Python 3.12 in a
virtual environment and run the following from the repository root.

```sh
python -m pip install playwright==1.56.0
python -m playwright install chromium
python tests/browser.py
```

The browser test starts a temporary server and exercises the invitation gate,
editor, image conversion, backup, ZIP and offline HTML. It uses system Chromium
when available. The application itself needs no package installation.

## Before connecting Vercel and Supabase

1. Keep deployments private during migration. The current browser PIN and
   editor URL are visible to visitors. Protect guest routes and require an
   authenticated admin for changes. Enforce authorization on every server request.
2. Store personal media in a private Supabase Storage bucket. Apply row-level
   security to storage objects and invitation records. Allow only authorized
   guests to read their invitation and only admins to upload or delete.
   Keep privileged keys in server-only Vercel environment variables.
3. Store stable object paths with captions and display order in Postgres.
   Resolve short-lived signed URLs after authorization. Upload directly to
   Storage with scoped upload permissions and bucket size and type limits.
   Avoid persisting expiring URLs in drafts.
4. Migrate existing photos and audio, then exclude private originals from
   static deployments. Verify unauthenticated requests cannot retrieve them.
   Existing Git history and previously downloaded copies remain accessible
   to anyone who already has them.
5. Decide who may export permanent copies. Restrict export access before
   enabling shared media and update backup validation for object paths.
   Test guest, admin and expired-session behavior against a staging project.
