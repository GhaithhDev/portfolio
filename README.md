# Portfolio

Static site for GitHub Pages. No framework and no dependencies.

- `content.json` holds all text, projects and links.
- `build.mjs` turns it into `index.html` and `projects/*.html`. `drawings.mjs` holds the illustrations.
- `assets/` holds the styles, font, images and the small hero script.

To change something, edit `content.json`, run `node build.mjs`, and commit the result.

To add a CV: put the PDF in `assets/`, set `site.cv` to its path (for example `"assets/ghaith-alabsi-cv.pdf"`) and rebuild. The button appears by itself.

Archivo is used under the SIL Open Font License (`assets/fonts/OFL.txt`).
