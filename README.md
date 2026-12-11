# Duneify Übergangsseite

Statische Seite ohne Build. Den Ordner als Web-Wurzel ausliefern (index.html liegt im Wurzelordner).

- index.html, intro.css, intro.js: die Seite. Keine Fremdanfragen, keine Bibliotheken.
- assets/film-desktop.mp4: fertiger Film mit Ton, 1792 mal 1000, 20,5 s, 21,6 MB (x264 mit -tune grain, CRF 19, die ersten 4,5 s mit festem QP 15; stärker komprimiert wird das Korn im Dunkeln zu Klümpchen).
- assets/poster-start.jpg und assets/end.jpg: Startbild und Endbild.

Wichtig fürs Hosten: Der Server muss Range-Anfragen mit 206 beantworten (nginx und Caddy tun das von sich aus, python -m http.server nicht), sonst streikt Safari beim Film.

Später:
- Handy: kein eigener Hochformat-Film (Entscheid vom 11.12.2026). Derselbe Film läuft mit schwarzen Balken. Der Haken data-src-portrait in index.html bleibt ungenutzt.
- Vom Übergang zum Vorspann: im body das Attribut data-mode="rebuilding" entfernen.
