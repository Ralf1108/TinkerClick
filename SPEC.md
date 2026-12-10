# TinkerClick – Spezifikation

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
| Level wechseln | Zahlenknöpfe oben, nach dem Sieg „Nächstes Level“ | – |

Bei Touch erscheint ein neues Teil 30 px über dem Finger, damit es sichtbar bleibt. Ungültige
Positionen (rot gestrichelt) werden nicht angenommen: neue Teile gehen zurück in die Leiste,
verschobene Teile springen an ihre alte Stelle.

## Physik (`js/sim.js`)
- Fester Zeitschritt 1/120 s mit 2 Teilschritten, Schwerkraft 600 px/s², Tempolimit 1500 px/s.
- Bewegliche Körper sind Kreise. Alles Feste besteht aus Kapseln (Strecke a–b mit Radius `t`).
  Das Feld hat Boden, zwei Wände und eine Decke.
- Kollision Körper–Kapsel: Körper wird herausgeschoben, die Normalgeschwindigkeit mit `rest`
  gespiegelt (unter 40 px/s ohne Rückprall, damit Körper ruhig liegen), entlang der Fläche bremst
  `fric` (px/s²) relativ zur Bandgeschwindigkeit `sv`.
- Körper–Körper: Stoß mit Massen, Rückprall 0,6.
- Windzonen (Ventilator): Rechteck, Beschleunigung fällt linear mit dem Abstand auf null und wird
  mit der Windempfindlichkeit des Körpers multipliziert.

### Körperarten (`TM.KINDS`)
| Art | Radius | Schwerkraft | Luftwiderstand | Masse | Wind |
|---|---|---|---|---|---|
| `ball` Kugel | 8 | 1 | 0 | 1 | 1 |
| `heavy` schwere Kugel | 10 | 1 | 0 | 4 | 0,4 |
| `balloon` Ballon | 11 | −0,3 (steigt) | 1,2 /s | 0,15 | 1,6 |

## Strom
- **Quellen** haben eine Kennung `id` und sind anfangs aus. Der **Schalter** springt an, sobald ihn
  ein Körper berührt; das **Hamsterrad**, sobald etwas an den Käfig stößt. Beide bleiben danach an.
- **Steckdosen** gehören über `src` zu einer Quelle und führen Strom, wenn diese an ist. Ohne `src`
  führen sie immer Strom.
- **Geräte** (Ventilator, Lampe) hängen automatisch an der nächsten Steckdose im Umkreis von 120 px
  (`TM.POWER_RANGE`) und laufen nur, wenn diese Strom führt. Das Kabel wird gezeichnet (gelb = Strom);
  ein Gerät ohne Steckdose in Reichweite zeigt im Baumodus einen roten Blitz.

## Siegbedingungen (`level.win`)
- `'basket'` (Standard): Körper 0 liegt 0,4 s lang mit weniger als 60 px/s in der Zielzone eines Korbs.
- `'lamp'`: Alle Lampen leuchten 0,4 s lang.

## Bauteile (`js/parts.js`)
| Typ | Größe | Verhalten |
|---|---|---|
| `ramp` Rampe | 80 × 28 | schräges Brett, fällt nach rechts ab; umgedreht nach links |
| `conveyor` Förderband | 96 × 14 | trägt Körper mit 90 px/s nach rechts; umgedreht nach links; braucht keinen Strom |
| `trampoline` Trampolin | 52 × 22 | Fläche mit Rückprall 0,92 |
| `fan` Ventilator | 30 × 34 | braucht Strom; bläst 130 px weit nach rechts (1100 px/s² direkt davor); umgedreht nach links |
| `lamp` Lampe | 20 × 30 | braucht Strom; kein Hindernis |
| `socket` Steckdose | 18 × 18 | `src` = Quelle; kein Hindernis; nur festes Levelteil |
| `switch` Schalter | 30 × 12 | Quelle `id`; nur festes Levelteil (nahe der Decke hängend gezeichnet) |
| `hamster` Hamsterrad | 44 × 40 | Quelle `id`; fester Kasten; nur festes Levelteil |
| `basket` Korb | 56 × 40 | Ziel; nur festes Levelteil |
| `beam` Balken | frei (`x1,y1,x2,y2,t`) | nur festes Levelteil |

Platzierung ist gültig, wenn das Teil ganz im Feld liegt, keine seiner Kapseln einer anderen näher
als 2 px kommt und es keinen Körper an seiner Startposition berührt.

## Levelformat (`js/levels.js`)
```js
{ id, title, goal, hint,
  win: 'basket' | 'lamp',               // optional, Standard 'basket'
  balls: [{ x, y, kind }],              // Körper 0 ist der Zielkörper
  fixed: [{ type, ... }],               // feste Teile
  inventory: { ramp: 2, ... },          // verfügbare Teile
  solution: [{ type, x, y, flip }] }    // Referenzlösung für den Test
```

## Level
| Nr. | Titel | Idee | Inventar | Referenzlösung |
|---|---|---|---|---|
| 1 | Der erste Wurf | Bahn zum Korb verlängern | 2 Rampen, Förderband, Trampolin | 2 Rampen + Förderband |
| 2 | Gegenwind | Ventilator in Kabelreichweite; Abstand bestimmt die Flugweite | Ventilator, Rampe | Ventilator links neben der Kugel |
| 3 | Schaltkreis | Schwere Kugel über die Schwelle auf den Schalter leiten, dann pustet der feste Ventilator | 2 Rampen, Trampolin | 2 Rampen |
| 4 | Hamsterkraft | Hamster mit der Kugel wecken, Lampe an die Steckdose (Ziel: Lampe) | Lampe, Trampolin, Rampe | Trampolin + Lampe |
| 5 | Auftrieb | Ballon unter dem Brett hervorpusten und zum Deckenschalter lenken (Ziel: Lampe) | Ventilator, 2 Rampen | Ventilator + umgedrehte Rampe |
| 6 | Kettenreaktion | Schwere Kugel nach links zum Hamster, Ventilator pustet die rote Kugel in den Korb | 2 Rampen, Ventilator, Trampolin | umgedrehte Rampe + Ventilator |

Andere Lösungen als die Referenzlösung sind erlaubt.

## Grafik
Alles wird im Code gezeichnet (`js/render.js`), es gibt keine Bilddateien: Lochwand als Hintergrund,
Holzbretter, blaues Trampolin, graues Band mit gelben Pfeilen, grüner Ventilator, geflochtener Korb,
rote Kugel mit Streifen, Stahlkugel, lila Ballon, Steckdose mit Kontrolllicht, Schalter mit Knopf,
Lampe mit Lichtschein, Hamsterrad mit eigenem, schlicht gezeichnetem Hamster (schläft oder rennt).
