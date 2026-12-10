# Python-IDE voor examens

Statische Python-IDE op https://ide.ratatoskrtje.com. Leerlingen testen er tijdens een afgeschermd examen hun code en kopiëren die daarna naar een antwoordformulier.

- Alles draait in de browser met [Skulpt](https://skulpt.org) 1.2.0 (MIT, zie `lib/LICENSE`). Er is geen backend en geen CDN: de pagina laadt alleen bestanden van haar eigen domein, zodat het examennetwerk maar één domein hoeft toe te laten.
- Geen autocomplete en geen syntaxkleuring, wel regelnummers. `input()` werkt via een invoerveld in de console. Elke fout toont alleen "Error: er is een fout opgetreden".
- Code blijft bewaard in de browser (localStorage).

## Bestanden

| Bestand | Wat |
|---|---|
| `index.html` | de hele IDE (HTML, CSS, JS) |
| `lib/skulpt.min.js`, `lib/skulpt-stdlib.js`, `lib/LICENSE` | uit het npm-pakket `skulpt@1.2.0` (`package/dist/…` en `package/LICENSE`) |
| `CNAME` | custom domain voor GitHub Pages |
| `.nojekyll` | GitHub Pages serveert de bestanden zoals ze zijn |

## Publicatie

- GitHub Pages: branch `main`, map `/`, custom domain `ide.ratatoskrtje.com`, HTTPS verplicht. Een push naar `main` staat binnen een minuut of twee live.
- DNS in Cloudflare (zone `ratatoskrtje.com`): CNAME `ide` → `ateliervlier.github.io`, proxy uit ("DNS only"). Met proxy aan kan GitHub geen certificaat uitgeven.
- Het certificaat komt van GitHub en vernieuwt vanzelf. Komt het er niet: in de Pages-instellingen het custom domain wissen en opnieuw invullen (GitHub maakt dan zelf commits "Delete CNAME"/"Create CNAME").

## Limieten tegen vastlopen

Instellingen bovenaan het script in `index.html`:

- `MAX_OUTPUT_CHARS` = 20 MB: meer uitvoer stopt het programma ("te veel uitvoer"). Alle tribonaccitermen tot n = 7624 printen is ongeveer 7,7 MB.
- `ASK_AFTER_MS` = 10 s rekentijd: daarna pauzeert het programma en vraagt de kopbalk "Doorgaan of stoppen?". Na Doorgaan opnieuw na `ASK_AGAIN_MS` = 30 s. Wachten op `input()` en op die vraag telt niet mee.
- Uitvoer wordt per 50 ms gebundeld in de console. Na elke `print` apart scrollen maakte grote uitvoer tientallen seconden traag.

Een oneindige lus herkennen kan in het algemeen niet (stopprobleem); daarom grenzen op tijd en uitvoer. Eén enkele enorme bewerking (`2 ** 10**9`) gebeurt in één stap en is niet te onderbreken; dat zou alleen kunnen door Skulpt in een Web Worker te draaien.

## Valkuil in Skulpt 1.2.0: geen `yieldLimit`

Met `yieldLimit` pauzeert Skulpt midden in een functie. Valt die pauze in een recursieve functie, dan raakt de terugkeerwaarde stil kwijt: `print(trib(25))` met naïeve recursie gaf een lege regel, `r = trib(25)` gaf een NameError.

Daarom: `yieldLimit: null`, `debugging: true` (correcte pauzeplek op elke regel) en een eigen `breakpoints`-functie die maar één pauze per 100 ms doorlaat (`PAUSE_EVERY_MS`). Kost ongeveer 1,5× snelheid bij diepe recursie, bij lussen nauwelijks. Zo blijven recursie en lussen stopbaar.

Verder: `Sk.builtin.KeyboardInterrupt` bestaat niet in 1.2.0; stoppen gooit een gewone `Error`.

Verschil met gewone Python: Skulpt heeft geen recursielimiet van 1000; recursie met memo tot n = 7624 werkt hier wel.

## Lokaal testen

`python3 -m http.server` kan op een Mac blijven hangen bij het opstarten (reverse-DNS-lookup via mDNS). Dan werkt dit wel:

```bash
python3 -c 'import functools,http.server,socketserver as s;s.TCPServer.allow_reuse_address=True;s.ThreadingTCPServer(("127.0.0.1",8000),functools.partial(http.server.SimpleHTTPRequestHandler,directory=".")).serve_forever()'
```

Daarna http://127.0.0.1:8000 openen. Testgevallen die moeten slagen:

1. `naam = input("Naam? ")` en `print(f"Hallo {naam}")`: invoerveld, daarna de begroeting.
2. `print(y)`: alleen "Error: er is een fout opgetreden".
3. `while True: pass`: na 10 s de vraag in de kopbalk; Stop werkt.
4. Naïeve recursieve `trib(25)` (trib(0) = trib(1) = 0, trib(2) = 1): 755476.
5. Iteratieve tribonacci voor n = 7624: getal van 2017 cijfers; alle termen printen gaat in minder dan een seconde.
6. `while True: print("spam")`: stopt bij 20 MB uitvoer.
