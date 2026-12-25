# Torsha Birthday Website

## Files
- `index.html`
- `style.css`
- `script.js`
- `assets/slider/before.webp` — baby photo for the comparison slider
- `assets/slider/after.webp` — recent photo for the comparison slider
- `assets/timeline/baby.webp` — baby photo for Exhibit A
- `assets/timeline/` — optional era photos
- `assets/music.mp3` — optional background music

## Preview locally
Open `index.html` in a browser. For testing the unlocked experience, open:
`index.html?preview=true`

For microphone blow detection, serve the folder from `localhost` or HTTPS. Browsers generally block microphone access on ordinary `file://` pages. The tap-to-blow button works regardless.

## Add timeline photos
In `script.js`, find `const timeline = [...]`. Change an entry's `enabled: false` to `enabled: true`, add the matching `.webp` file in `assets/timeline/`, and edit its `front` and `back` captions. The baby Exhibit A card is already enabled and shown first.

## GitHub Pages
1. Upload the three files and the `assets` folder to the repository root.
2. In GitHub, open **Settings → Pages**.
3. Choose **Deploy from a branch**, select your branch (usually `main`) and folder `/ (root)`.
4. Save and wait for the Pages URL to appear.

The `noindex, nofollow` meta tag is included as requested, but search engines are not guaranteed to honor it. Do not share the URL publicly if you want the page to remain private. The preview query parameter is for testing only; remove it from the public link.

No analytics, tracking pixels, form submissions, webhooks, or backend are included.
