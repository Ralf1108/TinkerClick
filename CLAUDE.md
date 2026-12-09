# Kettenwerk

Eigenständiges Physik-Rätselspiel für den Browser (Genre: Kettenreaktions-Maschinen).
Eigener Name, eigene prozedurale Grafik, eigene Level. **Kein Nachbau eines bestehenden Spiels:**
Der Ordner `binaries/` enthält fremde Spieldateien, wird nicht entpackt, nicht verwendet und ist
per `.gitignore` vom Repo ausgeschlossen.

Details zu Spielregeln, Physik und Datenformaten: siehe [SPEC.md](SPEC.md).

## Starten und Testen
- Spielen: `index.html` im Browser öffnen (kein Build, kein Server nötig).
- Test: `node test/level1.test.js` (prüft, dass jedes Level ohne Teile ungelöst bleibt und die
  Referenzlösung gewinnt; `--trace` gibt die Kugelbahn aus).
- Debug-URLs: `?debug=solution` setzt die Referenzlösung, `?debug=run&t=5` startet sie und spult 5 s vor.
- Screenshots (Edge headless): `msedge --headless --screenshot=out.png --window-size=1280,800 file:///.../index.html`.
  Achtung: Headless-Fenster sind mindestens ~500 px breit. Smartphone-Breiten deshalb über eine
  Hilfsseite mit `<iframe style="width:390px">` prüfen.

## Aufbau
| Datei | Inhalt |
|---|---|
| `index.html`, `css/style.css` | Seite und Layout (Hochformat, Querformat-Handy, Desktop) |
| `js/sim.js` | Physik, Weltaufbau, Siegprüfung, Platzierungsregeln (läuft auch in Node) |
| `js/parts.js` | Bauteile: Größe und Kollisionsformen |
| `js/levels.js` | Leveldaten samt Referenzlösung |
| `js/render.js` | Zeichnen aller Teile auf Canvas |
| `js/game.js` | Eingabe (Pointer Events), Bauteilleiste, Spielschleife |

Alle Skripte hängen sich an `globalThis.TM` (keine Module, damit `file://` funktioniert).

## Arbeitsregeln
- Nach jeder thematischen Änderung committen; CLAUDE.md und SPEC.md aktuell halten.
- Jede Layout-Änderung auch bei 360–390 px Breite und im Handy-Querformat prüfen.
- Neue Level brauchen eine `solution`, damit der Test die Lösbarkeit prüft.

## Stand
- Level 1 spielbar und lösbar: Teile setzen, verschieben, umdrehen, entfernen, Start/Stopp, Siegmeldung.
- Offen: weitere Level und Levelwechsel, Hauptmenü, Ton, weitere Teile (Seil, Zahnrad, Ballon),
  Drehung der Kugel als echte Physik (derzeit nur optisch).
