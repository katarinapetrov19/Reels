# trg.si reel ad — source

Source files for the second-hand listing reel (1080×1920, four directions).
Plain HTML + React via in-browser Babel — no build step. Just serve the folder.

## Run
Any static server from this folder, e.g.:
    npx serve .
then open index.html. (Opening the file directly with file:// will not load the
fonts/scripts that need http; use a server.)

## Files
- index.html          App shell: loads React/Babel, mounts the design canvas + Tweaks.
- Reels.jsx           The four reel directions + the LISTING content object (edit here).
- reel-styles.css     All reel styling: scaffold, scrims, the 4 directions, animations.
- arc/colors_and_type.css   Arc design-system tokens (colors, type, spacing, motion).
- assets/jeep-srt8.png      Listing photo.
- design-canvas.jsx   Pan/zoom canvas that lays the 4 directions side by side.
- tweaks-panel.jsx    In-page Tweaks controls (accent, wordmark, motion).
- image-slot.js       Drag-and-drop photo placeholder web component.

## Edit the listing
All content lives in the `LISTING` object at the top of Reels.jsx
(title, price, category, subtitle, chips, specs, kicker, tagline, cta).

## Notes
- Brand mauve wash: --scrim-mauve / --scrim-deep in reel-styles.css (.reel).
- Deal/accent color: set via the Tweaks panel, or change --accent usage.
- Fonts: Poppins (UI + item names) loaded from Google Fonts in index.html;
  Arc tokens also import DM Sans/Serif/Mono.
