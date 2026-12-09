# Kettenwerk – Spezifikation

## Spielprinzip
Jedes Level zeigt eine unfertige Maschine und ein Ziel. Der Spieler zieht Teile aus der Leiste aufs
Feld, drückt Start und sieht zu, ob die Kettenreaktion das Ziel erreicht. Stopp setzt alles auf den
Bauzustand zurück; Teile bleiben liegen und können weiter verändert werden.

## Spielfeld
- Logische Größe 640 × 400, y zeigt nach unten. Boden-Oberkante bei y = 392, Wände links und rechts.
- Das Canvas skaliert auf die Fensterbreite; alle Spielkoordinaten bleiben logisch.
- Teile rasten auf ein 2-px-Raster ein.

## Bedienung
| Aktion | Maus/Touch | Tastatur |
|---|---|---|
| Teil setzen | aus der Leiste aufs Feld ziehen | – |
| Teil verschieben | auf dem Feld ziehen | – |
| Teil auswählen | antippen | – |
| Umdrehen | Knopf „Umdrehen“ | R |
| Entfernen | Knopf „Entfernen“ oder zurück in die Leiste ziehen | Entf |
| Start/Stopp | Knopf | Leertaste |

Bei Touch erscheint ein neues Teil 30 px über dem Finger, damit es sichtbar bleibt. Ungültige
Positionen (rot gestrichelt) werden nicht angenommen: neue Teile gehen zurück in die Leiste,
verschobene Teile springen an ihre alte Stelle.

## Physik (`js/sim.js`)
- Fester Zeitschritt 1/120 s mit 2 Teilschritten, Schwerkraft 600 px/s², Tempolimit 1500 px/s.
- Bewegliche Körper sind Kugeln (Kreis). Alles Feste besteht aus Kapseln (Strecke a–b mit Radius `t`).
- Kollision Kugel–Kapsel: Kugel wird herausgeschoben, die Normalgeschwindigkeit mit `rest`
  gespiegelt (unter 40 px/s ohne Rückprall, damit Kugeln ruhig liegen), entlang der Fläche bremst
  `fric` (px/s²) relativ zur Bandgeschwindigkeit `sv`.
- Kugel–Kugel: gleich schwere Kreise, Rückprall 0,6.
- Windzonen (Ventilator): Rechteck, Beschleunigung fällt linear mit dem Abstand auf null.
- Sieg: Kugel 0 liegt 0,4 s lang mit weniger als 60 px/s in der Zielzone eines Korbs.

## Bauteile (`js/parts.js`)
| Typ | Größe | Verhalten |
|---|---|---|
| `ramp` Rampe | 80 × 28 | schräges Brett, fällt nach rechts ab; umgedreht nach links |
| `conveyor` Förderband | 96 × 14 | trägt Kugeln mit 90 px/s nach rechts; umgedreht nach links |
| `trampoline` Trampolin | 52 × 22 | Fläche mit Rückprall 0,92 |
| `fan` Ventilator | 30 × 34 | bläst 130 px weit nach rechts (1100 px/s² direkt davor); umgedreht nach links |
| `basket` Korb | 56 × 40 | Ziel; nur als festes Levelteil |
| `beam` Balken | frei (`x1,y1,x2,y2,t`) | nur als festes Levelteil |

Platzierung ist gültig, wenn das Teil ganz im Feld liegt, keine seiner Kapseln einer anderen näher
als 2 px kommt und es keine Kugel an ihrer Startposition berührt.

## Levelformat (`js/levels.js`)
```js
{ id, title, goal, hint,
  balls: [{ x, y, r }],                 // Kugel 0 ist die Zielkugel
  fixed: [{ type, ... }],               // feste Teile
  inventory: { ramp: 2, ... },          // verfügbare Teile
  solution: [{ type, x, y, flip }] }    // Referenzlösung für den Test
```

## Level 1 – „Der erste Wurf“
Die Kugel rollt von einem festen Balken links oben und fällt zu Boden. Der Korb steht rechts auf
einem Pfosten. Inventar: 2 Rampen, 1 Förderband, 1 Trampolin, 1 Ventilator. Referenzlösung: zwei
Rampen verlängern die Bahn, das Förderband trägt die Kugel über den Korbrand (gelöst nach ca. 4,8 s).
Andere Lösungen sind erlaubt.

## Grafik
Alles wird im Code gezeichnet (`js/render.js`), es gibt keine Bilddateien: Lochwand als Hintergrund,
Holzbretter, blaues Trampolin, graues Band mit gelben Pfeilen, grüner Ventilator, geflochtener Korb,
rote Kugel mit Streifen.
