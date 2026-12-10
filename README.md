# Python-IDE voor examens

Statische Python-IDE op https://ide.ratatoskrtje.com. Leerlingen testen er tijdens een afgeschermd examen hun code en kopiëren die daarna naar een antwoordformulier.

- Alles draait in de browser: [Skulpt](https://skulpt.org) 1.2.0 voert de Python-code uit, [CodeMirror 6](https://codemirror.net) is de editor. Er is geen backend en geen CDN: de pagina laadt alleen bestanden van haar eigen domein, zodat het examennetwerk maar één domein hoeft toe te laten.
- Code boven, console onder (60/40). De balk ertussen is versleepbaar (pijltjes werken ook; dubbelklik zet hem terug op 60/40).
- Editor met regelnummers, Python-kleuring en inspringen. Geen autocomplete.
- `input()` werkt via een invoerveld in de console.
- Interactieve console (`>>>`): werkt in de variabelen van de laatste run (ook na een fout of Stop), toont de waarde van een expressie zoals Python, pijltjes omhoog/omlaag voor eerdere regels. Een blok na `:` loopt door tot een lege regel; Shift+Enter geeft altijd een nieuwe regel. "Clear" (rechts in de titelbalk van de console) wist alleen de uitvoer, niet de variabelen.
- Foutmeldingen zoals Python: traceback met `File "main.py", line N`, de regel code en het fouttype met uitleg.
- Knop ⓘ klapt onder de kopbalk een paneel open met uitleg voor leerlingen, wat de schakelaars in deze sessie doen (bv. "**F**outmeldingen worden verborgen", de beginletter is de naam van de parameter), een adres met alle parameters en de waarden van deze sessie en de gebruikte pakketten (versies: zie `lib/codemirror-LICENSE`).
- Licht of donker (knop ☾/☀ rechtsboven); zonder eigen keuze volgt de pagina het toestel. Editor en console wisselen mee.
- Kleuren: [Modus themes](https://github.com/protesilaos/modus-themes) van Protesilaos Stavrou (GPL-3), de varianten `modus-operandi-deuteranopia` (licht) en `modus-vivendi-deuteranopia` (donker): geschikt bij rood-groenkleurenblindheid, elke tekstkleur minstens 7:1 contrast (WCAG AAA). Alle kleuren staan als CSS-variabelen bovenaan `index.html`; wie er een wijzigt, rekent het contrast na. Commentaar is ook cursief, fouten zijn oranjebruin (geen rood). Oude parameters `fouten`, `kleur`, `console` bestaan niet meer (waarschuwing in de browserconsole).

## Schakelaars (voor de leerkracht)

Drie booleans, standaard `true`. Per examen uit te zetten via het adres, bv.
`https://ide.ratatoskrtje.com/?f=false&c=false&i=false`

| Parameter | In de code | `false` betekent |
|---|---|---|
| `f` (foutmeldingen) | `SHOW_ERRORS` | elke fout toont alleen "Error: er is een fout opgetreden" |
| `c` (code inkleuren) | `HIGHLIGHT` | geen syntaxkleuring |
| `i` (interactieve console) | `INTERACTIVE` | geen `>>>`-regel (`input()` werkt wel) |

Alleen `true` en `false` tellen (hoofdletters maken niet uit). Een andere waarde wordt genegeerd met een waarschuwing in de ontwikkelaarsconsole; dan geldt `true`. In een vergrendelde examenbrowser kan de leerling het adres niet wijzigen; in een gewone browser wel.

## Opslag in de browser

| Sleutel | Waar | Inhoud | Hoe lang |
|---|---|---|---|
| `python-ide-code` | sessionStorage | de code in de editor | tot het tabblad sluit (overleeft herladen) |
| `python-ide-split` | localStorage | stand van de balk (getal) | blijvend |
| `python-ide-theme` | localStorage | `light` of `dark`, alleen na een klik op de knop | blijvend |

De code staat bewust niet in localStorage: niets van een vorige sessie (bv. een oefensessie vóór het examen) komt terug. Oudere versies bewaarden de code wel in localStorage; de pagina wist die sleutel bij elke laadbeurt. Variabelen van de console, de geschiedenis met pijltjes en ongedaan maken staan alleen in het geheugen.

## Bestanden

| Bestand | Wat |
|---|---|
| `index.html` | de IDE (HTML, CSS, JS) |
| `lib/skulpt.min.js`, `lib/skulpt-stdlib.js`, `lib/LICENSE` | uit het npm-pakket `skulpt@1.2.0` (`package/dist/…` en `package/LICENSE`) |
| `lib/codemirror.min.js`, `lib/codemirror-LICENSE` | CodeMirror 6, gebundeld door `build/` (ca. 365 KB, 123 KB gecomprimeerd) |
| `build/` | bouwt `lib/codemirror.min.js`: `codemirror.js` zegt welke delen erin zitten, `package-lock.json` legt de versies vast; `stempel.mjs` zet de versiecodes in `index.html` |
| `CNAME` | custom domain voor GitHub Pages |
| `.nojekyll` | GitHub Pages serveert de bestanden zoals ze zijn |

## Versiecodes (cache)

GitHub Pages laat de browser elk bestand 10 minuten bewaren (`max-age=600`). Krijgt een browser na een update de nieuwe `index.html` maar nog een oude `lib/codemirror.min.js`, dan valt de hele IDE uit (op 2026-12-10 gebeurd: lege knop, geen editor). Daarom laadt `index.html` elk script met een versiecode die van de inhoud afhangt, bv. `lib/codemirror.min.js?v=d70b3403c5`.

**Na elke wijziging in `lib/`:** `cd build && npm run stempel` (zit ook in `npm run build`) en `index.html` mee committen.

## CodeMirror bijwerken

```bash
cd build && npm install && npm run build
```

Andere versies: de versies in `build/package.json` aanpassen, `npm install`, `npm run build`, en de lijst in `lib/codemirror-LICENSE` nakijken. Alleen wat in `build/codemirror.js` staat komt mee; autocomplete, zoeken en lint bewust niet. `@codemirror/autocomplete` zit wel in de bundel omdat het Python-pakket het gebruikt, maar staat niet aan.

## Publicatie

- GitHub Pages: branch `main`, map `/`, custom domain `ide.ratatoskrtje.com`, HTTPS verplicht. Een push naar `main` staat binnen een minuut of twee live.
- DNS in Cloudflare (zone `ratatoskrtje.com`): CNAME `ide` → `ateliervlier.github.io`, proxy uit ("DNS only"). Met proxy aan kan GitHub geen certificaat uitgeven.
- Het certificaat komt van GitHub en vernieuwt vanzelf. Komt het er niet: in de Pages-instellingen het custom domain wissen en opnieuw invullen (GitHub maakt dan zelf commits "Delete CNAME"/"Create CNAME").

## Limieten tegen vastlopen

Instellingen bovenaan het script in `index.html`; ze gelden voor het programma en voor de console:

- `MAX_OUTPUT_CHARS` = 20 MB: meer uitvoer stopt het programma; dezelfde gele balk meldt "Programma gestopt: de console toont maximaal 20 MB uitvoer." met alleen Sluiten (Esc). Run begint altijd met een lege console en een nieuwe teller. Alle tribonaccitermen tot n = 7624 printen is ongeveer 7,7 MB.
- `ASK_EVERY_MS` = 10 s: na elke 10 s rekentijd pauzeert het programma en verschijnt onder de kopbalk een gele balk "Programma loopt al N s en is gepauzeerd." met Doorgaan (Enter, heeft de focus) en Stoppen (Esc). Wachten op `input()` en op die vraag telt niet mee.
- Uitvoer wordt per 50 ms gebundeld in de console. Na elke `print` apart scrollen maakte grote uitvoer tientallen seconden traag.

Een oneindige lus herkennen kan in het algemeen niet (stopprobleem); daarom grenzen op tijd en uitvoer. Eén enkele enorme bewerking (`2 ** 10**9`) gebeurt in één stap en is niet te onderbreken; dat zou alleen kunnen door Skulpt in een Web Worker te draaien.

## Skulpt 1.2.0: valkuilen en verschillen met Python

- **Geen `yieldLimit`.** Met `yieldLimit` pauzeert Skulpt midden in een functie; valt die pauze in een recursieve functie, dan raakt de terugkeerwaarde stil kwijt (`print(trib(25))` gaf een lege regel, `r = trib(25)` een NameError). Daarom `yieldLimit: null`, `debugging: true` (correcte pauzeplek op elke regel) en een eigen `breakpoints`-functie die maar één pauze per 100 ms doorlaat (`PAUSE_EVERY_MS`). Kost ongeveer 1,5× snelheid bij diepe recursie, bij lussen nauwelijks.
- **Geen `exec()`.** De console compileert elke regel met `Sk.compile` en roept de gecompileerde module aan met de globals van de laatste run (`Sk.sysmodules['__main__'].$d`).
- `Sk.builtin.KeyboardInterrupt` bestaat niet; stoppen gooit een gewone `Error`.
- Sommige meldingen verschillen van gewone Python: `1/0` geeft "integer division or modulo by zero" (Python: "division by zero"), een syntaxfout meestal "bad input". Fouttype en regelnummer kloppen.
- De traceback toont geen functienamen (`in f`): Skulpt geeft die niet mee.
- Geen recursielimiet van 1000 zoals gewone Python; de grens is die van de browser en hangt af van de functie: ongeveer 4000 tot 7500 niveaus (Chrome). Recursieve tribonacci met memo tot n = 7624 geeft dus een RecursionError, net als in gewone Python; iteratief werkt wel.
- In de console toont `a; b` geen waarde (Python toont elke expressie op zo'n regel); `b` alleen wel.

## Lokaal testen

`python3 -m http.server` kan op een Mac blijven hangen bij het opstarten (reverse-DNS-lookup via mDNS). Dan werkt dit wel:

```bash
python3 -c 'import functools,http.server,socketserver as s;s.TCPServer.allow_reuse_address=True;s.ThreadingTCPServer(("127.0.0.1",8000),functools.partial(http.server.SimpleHTTPRequestHandler,directory=".")).serve_forever()'
```

Daarna http://127.0.0.1:8000 openen. Testgevallen die moeten slagen:

1. `naam = input("Naam? ")` en `print(f"Hallo {naam}")`: invoerveld, daarna de begroeting; daarna in de console `naam.upper()` → `'EWOUT'`.
2. `print(y)`: traceback met `File "main.py", line 1` en `NameError: name 'y' is not defined`. Met `?f=false` alleen "Error: er is een fout opgetreden".
3. `while True: pass`: na 10 s de gele balk, Enter = Doorgaan, opnieuw na 20 s; Esc of Stoppen stopt; daarna werkt de console weer.
4. Naïeve recursieve `trib(25)` (trib(0) = trib(1) = 0, trib(2) = 1): 755476.
5. Iteratieve tribonacci voor n = 7624: getal van 2017 cijfers; alle termen printen gaat in minder dan een seconde.
6. `while True: print("spam")`: stopt bij 20 MB uitvoer, gele balk met Sluiten; Run daarna werkt meteen weer.
7. Console na `x = 5`: `type(x)` → `<class 'int'>`; een `for`-blok over twee regels; `z` → NameError-traceback met `File "<console>"`.
8. Opslag: herladen houdt de code; een nieuw tabblad start leeg; in localStorage staat geen code.
9. Licht/donker: de knop wisselt editor en console; zonder eigen keuze volgt de pagina het toestel.
10. Editor: Enter na `:` springt in, Backspace haalt een niveau weg, Ctrl/Cmd+Enter voert uit, geen suggesties bij typen. Met `?c=false` geen kleuring, met `?i=false` geen `>>>`.
