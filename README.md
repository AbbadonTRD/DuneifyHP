# Duneify Übergangsseite

Statische Seite ohne Build. Den Ordner als Web-Wurzel ausliefern (index.html liegt im Wurzelordner).

- index.html, intro.css, intro.js: die Seite. Keine Fremdanfragen, keine Bibliotheken.
- assets/film-desktop.mp4: fertiger Film mit Ton, 1792 mal 1000, 20,5 s, 30,2 MB (aus dem verlustfreien Bild kodiert: x264 mit -tune grain, CRF 19, die ersten 4,6 s mit festem QP 17; stärker komprimiert wird das Korn im Dunkeln zu Klümpchen). Die Vorgängerfassung (21,6 MB) steht im Tag film-v1-grain-zone-q15.
- assets/film-portrait.mp4: derselbe Film im Hochformat für Handys, 1080 mal 1920, 20,5 s, 34,7 MB (eigene Ebenen aus Blender im 9:16 Ausschnitt, gleicher Ton, gleiche Kodierung, H.264 Level 4.1). Bildschirme, die höher als breit sind, bekommen ihn, alle anderen den Querformat-Film. Mit ?film=landscape oder ?film=portrait an der Adresse lässt sich jeder erzwingen, beide bleiben online.
- assets/poster-start.jpg und assets/end.jpg: Startbild und Endbild des Querformats. assets/poster-start-portrait.jpg und assets/end-portrait.jpg: dasselbe im Hochformat.
- favicon.svg, favicon.ico, apple-touch-icon.png: das Duneify-Symbol (Sonne über Dünen).
- Ladeverhalten: intro.js hält den Film zurück (Zustand data-state="wait", Anzeige "Loading" mit Balken, Skip bleibt; der Balken füllt sich, solange ein Anteil bekannt ist, sonst wandert ein Licht darüber; nach 20 Sekunden Warten erscheint darunter der Hinweis "Your connection is too weak. Switch to mobile data or another network", damit niemand im Leeren steht), bis er mit der gemessenen Ladegeschwindigkeit ohne Halt durchlaufen kann. Wird die Leitung mitten im Film langsamer, hält er einmal an und lädt nach, statt immer wieder zu stocken. Der Film ist ungleichmässig schwer (zuerst kaum Daten, um Sekunde 4 bis zu 34 Mbit/s, am Ende etwa 5): die Tabelle BYTES in intro.js stammt aus ffprobe und muss bei einem neuen Film neu gemessen werden, sonst rechnet die Seite mit gleichmässiger Datenrate. Chromium meldet "geladen bis Sekunde X" gleichmässig über die Bytes verteilt, andere Browser über den Index des Films. Getestet nur in Chromium. Chromium lädt bei pausiertem Film nur etwa die Hälfte vor; reicht das nicht und lädt der Browser nicht mehr (networkState), startet der Film nach drei Sekunden ohne Wachstum wie früher. Lädt er noch, ist eine Lücke im Datenstrom die Leitung und nicht ein aufgebender Browser: dann wird bis zu 30 Sekunden ohne Wachstum gewartet, spätestens aber 90 Sekunden. Der 20-Sekunden-Hinweis zählt über den ganzen Ladevorgang, auch über den Wechsel vom Warten zum Abspielen. Das Tor läuft auch auf iPhone und iPad, ist dort aber auf keinem Gerät getestet: Safari lädt bei angehaltenem Film oft nichts. Wächst dort acht Sekunden lang nichts (sonst drei) und lädt der Browser nicht, spielt der Film von selbst an wie vor dem Tor, und die Start-Überwachung fängt es auf.
- Replay und Stillstand: Auf iPhone und iPad springt Replay nicht mit currentTime = 0 zurück, sondern lädt den Film frisch (load) wie beim ersten Start, weil ein bereits abgespieltes Video dort nach diesem Sprung oft kein Bild zeigt oder stehen bleibt (WebKit-Fehler 225963). Zusätzlich beobachtet eine Start-Überwachung in intro.js jeden Start: Bewegt sich der Film 1,5 Sekunden lang nicht, erscheint Loading mit wanderndem Licht; nach 20 Sekunden kommt derselbe Hinweis wie oben; nach 6 Sekunden Stillstand wird er noch einmal frisch geladen, aber nur wenn bis dahin gar nichts angekommen ist (sonst ginge der laufende Download verloren); nach einer Minute ohne Bewegung zeigt die Seite das Endbild, wo Replay wieder da ist. Es gibt also keinen toten schwarzen Schirm mehr. Die Ursache auf dem iPhone ist aus dem bekannten Fehler abgeleitet, nicht auf einem Gerät nachgestellt; getestet ist der Ablauf in Chromium mit einer gedrosselten Leitung.

Wichtig fürs Hosten: Der Server muss Range-Anfragen mit 206 beantworten (nginx und Caddy tun das von sich aus, python -m http.server nicht), sonst streikt Safari beim Film.

Später:
- Handy: eigener Hochformat-Film seit dem 12.12.2026 (der Entscheid vom 11.12. dagegen ist aufgehoben). Der Haken data-src-portrait in index.html trägt seinen Pfad, die Wahl trifft ein kleines Skript im Kopf der Seite vor dem ersten Zeichnen.
- Vom Übergang zum Vorspann: im body das Attribut data-mode="rebuilding" entfernen.

## Dank

Danke an Kenney und unicaegames. Ihre freien CC0 Töne sind im Film. CC0 verlangt keine Nennung, sie bekommen sie trotzdem.

- Kenney: [Impact Sounds](https://kenney.nl/assets/impact-sounds) für die schweren Schläge unter beiden Titeln, [Interface Sounds](https://kenney.nl/assets/interface-sounds) für die Körner in den zwei Glitches.
- unicaegames: [Keyboard Soundpack #1](https://opengameart.org/content/keyboard-soundpack-1-typing-and-single-keystrokes) für die Tastenanschläge beim Tippen.

Alles andere, was man hört, ist im Bau synthetisiert.
