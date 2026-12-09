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

Az alkalmazás telepítés nélkül is használható a fenti címen, böngészőből. Telepítve saját ikonnal indul, és az első megnyitás után internet nélkül is működik. Minden a készüléken történik, semmi nem kerül fel sehova.

### iPhone / iPad

1. Nyisd meg a címet **Safariban** (iPhone-on csak Safariból lehet a kezdőképernyőre tenni).
2. Koppints a **Megosztás** gombra (négyzet felfelé mutató nyíllal).
3. Válaszd a **Főképernyőhöz adás** pontot, majd a **Hozzáadás** gombot.
4. Nyisd meg egyszer az ikonról internetkapcsolattal; utána offline is indul.

Használat: válassz játékot, add meg a szelvények számát és az ismétlést, majd **Sorsolás**. A **Másolás** gombbal a számok szövegként a vágólapra kerülnek (pl. üzenetbe vagy jegyzetbe illeszthetők).

### Android

1. Nyisd meg a címet **Chrome-ban**.
2. Ha alul megjelenik az **Alkalmazás telepítése** sáv, koppints rá. Ha nem, a jobb felső **⋮** menüben válaszd az **Alkalmazás telepítése** pontot (régebbi Chrome-ban: **Hozzáadás a kezdőképernyőhöz**).
3. Erősítsd meg a **Telepítés** gombbal. Az app az alkalmazások közé és a kezdőképernyőre kerül.

Samsung Internet böngészőben: menü (☰) → **Oldal hozzáadása** → **Kezdőképernyő**.

Használat: ugyanúgy, mint iPhone-on; a **Másolás** gombbal a számok bármely appba beilleszthetők.

### Mac / Windows

- **Chrome vagy Edge:** a címsor jobb szélén megjelenő telepítés ikon (monitor lefelé mutató nyíllal), vagy menü → **Mentés és megosztás** / **Alkalmazások** → **Telepítés**.
- **Safari (macOS Sonoma vagy újabb):** **Fájl** menü → **Hozzáadás a Dockhoz**.

A telepített app saját ablakban indul, böngészősáv nélkül.

### Frissítés

Új verzió a `main` ágra feltöltés után néhány perccel kikerül; a telepített app a következő, internettel történő megnyitáskor magától frissül.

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
