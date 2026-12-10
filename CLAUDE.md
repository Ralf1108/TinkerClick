# TinkerClick

Eigenständiges Physik-Rätselspiel für den Browser (Genre: Kettenreaktions-Maschinen).
Eigener Name, eigene prozedurale Grafik, eigene Level. **Kein Nachbau eines bestehenden Spiels:**
Der Ordner `binaries/` enthält fremde Spieldateien, wird nicht entpackt, nicht verwendet und ist
per `.gitignore` vom Repo ausgeschlossen.

GitHub: https://github.com/Ralf1108/TinkerClick (Branch `main`, Lizenz MIT). README, Lizenz und
Commit-Messages sind auf Englisch; der Spieltext ist noch Deutsch. Der README-Screenshot liegt in
`docs/screenshot.png` (erzeugt mit `?level=6&debug=run&t=4`).

Details zu Spielregeln, Physik und Datenformaten: siehe [SPEC.md](SPEC.md).

## Starten und Testen
- Spielen: `index.html` im Browser öffnen (kein Build, kein Server nötig).
- Test: `node test/levels.test.js` (prüft, dass jedes Level ohne Teile ungelöst bleibt und die
  Referenzlösung gewinnt; `--trace` gibt die Kugelbahn aus).
- Debug-URLs: `?level=3` öffnet Level 3, `?debug=solution` setzt die Referenzlösung,
  `?debug=run&t=5` startet sie und spult 5 s vor (kombinierbar: `?level=3&debug=run&t=3`).
- Screenshots (Edge headless): `msedge --headless --screenshot=out.png --window-size=1280,800 file:///.../index.html`.
  Achtung: Headless-Fenster sind mindestens ~500 px breit. Smartphone-Breiten deshalb über eine
  Hilfsseite mit `<iframe style="width:390px">` prüfen.

## Aufbau
| Datei | Inhalt |
|---|---|
| `index.html`, `css/style.css` | Seite und Layout (Hochformat, Querformat-Handy, Desktop) |
| `js/sim.js` | Physik, Körperarten, Stromverteilung, Weltaufbau, Siegprüfung, Platzierungsregeln (läuft auch in Node) |
| `js/parts.js` | Bauteile: Größe und Kollisionsformen |
| `js/levels.js` | Leveldaten samt Referenzlösung |
| `js/render.js` | Zeichnen aller Teile auf Canvas |
| `js/game.js` | Eingabe (Pointer Events), Bauteilleiste, Levelauswahl, Spielschleife |

Alle Skripte hängen sich an `globalThis.TM` (keine Module, damit `file://` funktioniert).

## Arbeitsregeln
- Nach jeder thematischen Änderung committen; CLAUDE.md und SPEC.md aktuell halten.
- Jede Layout-Änderung auch bei 360–390 px Breite und im Handy-Querformat prüfen.
- Neue Level brauchen eine `solution`, damit der Test die Lösbarkeit prüft.

## Stand
- 6 Level spielbar und lösbar (Test prüft alle). Levelauswahl oben, gelöste Level werden in
  `localStorage` (`tinkerclick.solved`) gemerkt; der Aufbau je Level bleibt bis zum Neuladen erhalten.
- Deployment: `.github/workflows/pages.yml` testet und veröffentlicht `index.html`, `css/`, `js/`
  bei jedem Push auf `main` nach https://ralf1108.github.io/TinkerClick/ (Pages-Quelle: GitHub Actions).
- Teile: Rampe, Förderband, Trampolin, Ventilator, Lampe, Steckdose, Schalter, Hamsterrad, Korb, Balken.
  Körper: Kugel, schwere Kugel, Ballon.
- Level abstimmen: Positionen nicht raten, sondern per Node-Skript abtasten (Welt mit `TM.buildWorld`
  bauen, `TM.step` laufen lassen, Gewinnbereiche ausgeben) und dann die Referenzlösung eintragen.
- Offen: Hauptmenü, Ton, weitere Teile (Seil, Zahnrad), Drehung der Körper als echte Physik
  (derzeit nur optisch), echter Touch-Test auf einem Gerät.
