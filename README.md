# Lottószám-generátor

Véletlen lottószámok a kiválasztott játékhoz, szelvényenként. Ugyanazt csinálja, mint az eredeti Python, Swift és Go program (`tools/`), webes, telepíthető (PWA) formában.

**App:** https://rumpleristvan.github.io/lotto/

## Mit csinál?

- Játék kiválasztása: Ötöslottó, Hatoslottó, Skandináv lottó, Eurojackpot, EuroMillions, UK Lotto, Set For Life.
- Szelvények száma (1–100) és **ismétlés szelvényenként** (1–10 000): minden szelvénynél a húzást ennyiszer megismétli, és az utolsót tartja meg – ahogy az eredeti programok.
- A fő számok ismétlődés nélkül, rendezve; a pótszámok (Eurojackpot, EuroMillions, Set For Life) külön húzásból.
- A számok lottógolyókként jelennek meg, és egy gombbal szövegként a vágólapra másolhatók.
- A választott játékot és a két számot megjegyzi a következő megnyitásra.

Minden a böngészőben történik, semmi nem kerül fel sehova. A véletlen számokat a böngésző kriptográfiai generátora adja (`crypto.getRandomValues`), torzításmentes módszerrel.

| Játék | Fő számok | Pótszámok |
|---|---|---|
| Ötöslottó | 5 / 1–90 | – |
| Hatoslottó | 6 / 1–45 | – |
| Skandináv lottó | 7 / 1–35 | – |
| Eurojackpot | 5 / 1–50 | 2 / 1–12 (Euroszámok) |
| EuroMillions | 5 / 1–50 | 2 / 1–12 (Lucky Stars) |
| UK Lotto | 6 / 1–59 | – |
| Set For Life | 5 / 1–47 | 1 / 1–10 (Life Ball) |

## Telepítés

- **iPhone:** Safari → Megosztás → **Főképernyőhöz adás**.
- **Android:** Chrome → ⋮ → **Alkalmazás telepítése**.
- **Mac/Windows:** Chrome/Edge címsor → telepítés ikon; Safari → Fájl → **Hozzáadás a Dockhoz**.

## Projekt

```
src/lotto/lotto.ts   a játékok és a sorsolás (ugyanaz a logika, mint az eredeti programokban)
src/ui/              felület (magyar)
public/              manifest, service worker, ikonok (scripts/make_icons.py)
tests/unit/          tesztek: játékszabályok, tartományok, ismétlődés, egyenletes eloszlás, ismétlés
tools/python|go|swift  az eredeti programok
```

```
npm ci
npm run dev
npm test
npm run build
```

A `main` ágra feltöltés után a GitHub Actions lefuttatja a típusellenőrzést, a teszteket és a fordítást, majd kirakja az oldalt GitHub Pagesre.

A kód részletes leírása: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). A PWA működéséről: [swim-fit-merger/docs/PWA.md](https://github.com/rumpleristvan/swim-fit-merger/blob/main/docs/PWA.md).
