# Polyduck Tech Dashboard

Einzelne HTML-Datei (`index.html`) als Firmen-Dashboard: Projekte, Tageziele, Gewinn & Steuer, Rechnungen, B2B-Pipeline, Mindmap, Simulator.

- Öffnen: `index.html` im Browser (Internet nötig für Tailwind- und Chart.js-CDN, Schriften)
- Daten liegen im `localStorage` des Browsers; Backup über Einstellungen (JSON/CSV)
- Themes: 4 Designs, jeweils Dark und Light (Einstellungen)

## Tailwind-CSS (fest eingebaut)

Das CSS ist vorab berechnet und steckt in `index.html` zwischen `<!--TW-START-->` und `<!--TW-END-->`. Es gibt keine Tailwind-Warnung mehr und die Seite lädt schneller. Nur Chart.js kommt noch vom CDN.

Nach neuen Tailwind-Klassen in `index.html` neu bauen:

```
npm i tailwindcss@4
node tools/build-css.mjs
```
