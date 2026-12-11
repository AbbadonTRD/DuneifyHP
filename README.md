# Duneify Übergangsseite

Statische Seite ohne Build. Den Ordner als Web-Wurzel ausliefern (index.html liegt im Wurzelordner).

- index.html, intro.css, intro.js: die Seite. Keine Fremdanfragen, keine Bibliotheken.
- assets/film-desktop.mp4: fertiger Film mit Ton, 1792 mal 1000, 20,5 s, 30,2 MB (aus dem verlustfreien Bild kodiert: x264 mit -tune grain, CRF 19, die ersten 4,6 s mit festem QP 17; stärker komprimiert wird das Korn im Dunkeln zu Klümpchen). Die Vorgängerfassung (21,6 MB) steht im Tag film-v1-grain-zone-q15.
- assets/poster-start.jpg und assets/end.jpg: Startbild und Endbild.
- favicon.svg, favicon.ico, apple-touch-icon.png: das Duneify-Symbol (Sonne über Dünen).

Wichtig fürs Hosten: Der Server muss Range-Anfragen mit 206 beantworten (nginx und Caddy tun das von sich aus, python -m http.server nicht), sonst streikt Safari beim Film.

Später:
- Handy: kein eigener Hochformat-Film (Entscheid vom 11.12.2026). Derselbe Film läuft mit schwarzen Balken. Der Haken data-src-portrait in index.html bleibt ungenutzt.
- Vom Übergang zum Vorspann: im body das Attribut data-mode="rebuilding" entfernen.

## Dank

Danke an Kenney und unicaegames. Ihre freien CC0 Töne sind im Film. CC0 verlangt keine Nennung, sie bekommen sie trotzdem.

- Kenney: [Impact Sounds](https://kenney.nl/assets/impact-sounds) für die schweren Schläge unter beiden Titeln, [Interface Sounds](https://kenney.nl/assets/interface-sounds) für die Körner in den zwei Glitches.
- unicaegames: [Keyboard Soundpack #1](https://opengameart.org/content/keyboard-soundpack-1-typing-and-single-keystrokes) für die Tastenanschläge beim Tippen.

Alles andere, was man hört, ist im Bau synthetisiert.
