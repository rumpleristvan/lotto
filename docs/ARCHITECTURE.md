# Architektúra és kódtérkép

A felépítés, a nyelvek és az eszközök ugyanazok, mint a [Swim FIT Mergernél](https://github.com/rumpleristvan/swim-fit-merger/blob/main/docs/ARCHITECTURE.md): **TypeScript**, HTML, CSS, a **Vite** fordít, a **Vitest** tesztel, a **GitHub Actions** ellenőriz és tesz ki a **GitHub Pagesre**, és az egész telepíthető **PWA**. Ez a projekt a legkisebb a három közül: egy motorfájl és egy felület.

```mermaid
flowchart TD
  UI["src/ui/main.ts — felület"] --> L["src/lotto/lotto.ts — játékok és sorsolás"]
  T["tests/unit/lotto.test.ts"] --> L
```

## `src/lotto/lotto.ts`

| Elem | Mit csinál | Megfelelője az eredeti programokban |
|---|---|---|
| `GAMES` | A hét játék szabályai: hány fő szám, milyen tartományból, és hány pótszám, milyen tartományból. | a `lotto()` függvény `if/elif` (Python) és `switch` (Swift) ágai |
| `cryptoRandomInt()` | Véletlen egész szám 0 és n−1 között a böngésző kriptográfiai generátorából. **Elutasításos mintavétellel** dolgozik: ha a nyers érték a legnagyobb, n-nel osztható határ fölé esik, újat kér. Így minden szám pontosan egyforma eséllyel jön ki (nincs „modulo-torzítás”). A számokat 1024-es csomagokban kéri le, ettől gyors. | `random.Random()` (Python), `Int.random` (Swift), `math/rand` (Go) |
| `drawUnique()` | `count` darab különböző szám `min` és `max` között, rendezve: húz egyet, és ha már szerepelt, újat húz. | `random_egeszek_duplikatum_nelkul` (Python, Swift), `rangeInt` + `inArray` (Go) |
| `generate()` | Szelvényenként `repetitions`-szor sorsol (fő számok + pótszámok), és az utolsót tartja meg. | a két egymásba ágyazott `for` ciklus (`huzas` × `ismetles`) |
| `validate()` | Szelvényszám 1–100, ismétlés 1–10 000. A felső határ azért van, hogy a felület ne álljon meg: 100 × 10 000 kb. 0,7 mp. | – |
| `toText()` | Szöveges lista a másoláshoz, az eredeti programok kiírásához hasonlóan. | `print(...)` |

A `generate()` és a `drawUnique()` paraméterként kapja a véletlenszám-forrást (`rnd`). Az app a kriptográfiai forrást használja, a tesztek viszont egy rögzített kezdőértékű („seedelt”) generátort, így ugyanaz a teszt mindig ugyanazt az eredményt adja.

## `src/ui/main.ts`

- A játékválasztó gombokat a `GAMES` listából építi, és kiírja a kiválasztott játék szabályát.
- **Sorsolás** → `validate()` → `generate()` → a szelvények golyókként (`render()`). A szövegek `textContent`-tel kerülnek az oldalra.
- **Másolás**: a `toText()` eredménye a vágólapra (régebbi böngészőben tartalék megoldással).
- A választott játékot, a szelvényszámot és az ismétlést a böngésző helyi tárolójába menti (`localStorage`).
- iPhone-on telepítési tipp, és a service worker regisztrálása (offline működés).

## `public/sw.js`

- Az első megnyitáskor az egész appot elmenti (a hashelt JS/CSS neveket az `index.html`-ből olvassa ki), így utána offline is indul.
- Csak a `lotto-` kezdetű gyorsítótárakat törli, mert a `rumpleristvan.github.io` címen futó appok közös tárolót használnak. Szerverhibát nem ment el.

## Tesztek (`tests/unit/`)

- a játékszabályok pontosan egyeznek az eredeti programokéval;
- a kriptográfiai generátor tartományon belül marad, minden értéket kiad, és khi-négyzet próbával egyenletes;
- minden játéknál 500-500 húzás: a számok különbözőek, rendezettek, tartományon belüliek;
- az ismétlés valóban megtörténik, és a megtartott szelvény az utolsó húzás (rögzített kezdőértékkel kézzel ellenőrizve);
- a hibás bemenetet elutasítja, a szöveges lista formátuma helyes;
- `sw.test.ts`: a service worker telepítése, takarítása és viselkedése hálózati és szerverhibánál.

## Az eredeti programok (`tools/`)

- `tools/python/lotto.py` – bekéri a játékot, a szelvényszámot és az ismétlést. (A menüben szerepel a „putto” is, de az nincs megírva.)
- `tools/swift/lotto.playground` – Xcode playground; a játék, a szelvényszám és az ismétlés a kód elején van megadva.
- `tools/go/lotto.go` – csak Eurojackpot, 13 szelvény és 588 ismétlés, a kódba írva.
