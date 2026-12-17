# Soulframe Eternium Garden

English | [中文](README.zh.md)

![Soulframe Eternium Garden home page](assets/img/readme-home.png)

A bilingual, offline-friendly Soulframe utility hub. Version **v0.3.1** ships the **World State** page at `#/live` (Midrath's clock, weather, Zenith's daily wares, and the Blessed Meeting), the **Temper Compendium** at `#/temper`, and the **Ancestral Archive** at `#/archive`.

- Live site: <https://zjm960929.github.io/soulframe-eternium-garden/>
- Source: <https://github.com/zjm960929/soulframe-eternium-garden>
- Latest release: <https://github.com/zjm960929/soulframe-eternium-garden/releases>
- Header language and theme controls are segmented switches, not dropdowns.

## Contents

- [Quick start](#quick-start)
- [GitHub Pages](#github-pages)
- [Features](#features)
- [Data and algorithms](#data-and-algorithms)
- [Localization](#localization)
- [Known limitations](#known-limitations)
- [Guide corrections](#guide-corrections)
- [Project structure](#project-structure)
- [Development](#development)
- [Browser support](#browser-support)
- [Legal notice](#legal-notice)
- [License](#license)
- [Version](#version)

## Quick start

### Open directly

Open `index.html` in a browser. All data, scripts, and portraits are local files; no server is required.

### Local preview server

Node.js 20 or newer is required for the server and test suite.

```bash
npm start
# http://127.0.0.1:4180/
```

Set `PORT` to use another port, for example `PORT=8080 npm start`.

### Tests

```bash
npm test
```

The suite uses the Node built-in test runner and has no third-party dependencies.

## GitHub Pages

The repository root is the static site and needs no build step.

1. Push the repository to GitHub.
2. Open **Settings → Pages**.
3. Choose **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`.
5. Wait for the site at `https://<user>.github.io/soulframe-eternium-garden/`.

`.nojekyll` disables Jekyll processing. The app uses hash routing and relative asset paths, so it works from a project subpath.

> GitHub Pages only serves static files. This project does not need a server or an API proxy.

## Features

### Home

A centered title, Bilibili / Douyin / GitHub / email icons, and a search box. Search filters the tool cards by name, description, and bilingual keywords. Enter opens the first visible result, Escape clears the query, and `/` focuses the search field. Cards are 184px squares with the icon above the title; the implemented entries are **World State**, **Temper Compendium**, **Ancestral Archive**, and the non-interactive **More tools in development** placeholder. The hero and search group is vertically centered when space allows and stays fixed while results change; only the page’s own clear button is shown. The footer reads **Powered by DeepSeek & ZJM**.

### World State

- **World time**: the in-game clock and official phase message (`Saphene Shines`, `Mora Rises`, `Iridis Awakens`), with Saphene / Mora / Iridis in the three-cell day bar. One game day is about 48 real minutes.
- **Weather**: current weather, tier, end time and countdown, weather effects, and the next four forecast periods.
- **Zenith's wares**: four weapons per day (one bow, two melee, one magick), Arc prices, reset countdown, and a tomorrow preview.
- **Blessed Meeting**: today's ancestor, days until the next appearance, the next seven days, reset countdown, and a note about Graces and rotation. Portraits use official game assets: seven extracted from the Soulframe cache and a cropped, soft-edged Dale Seer portrait supplied by the project author.

Everything is a pure function of UTC time and changes at 00:00 UTC. Clocks and countdowns update every second; crossing midnight redraws the day's data.

### Temper Compendium

![Temper Compendium page](assets/img/readme-temper.png)

The **Temper Compendium** at `#/temper` lists all **42 current Tempers** with their icon, origin frame, Chinese and English names, origin icon, applicable weapon-type icons (labels appear on hover), and the official in-game description text. A filter bar above the cards filters by origin and applicable weapon, with a reset control. The page uses the available screen width with a wider card grid. Temper icons use the current wiki art; all six origin frames (including the universal `ItemBorder`), origin icons, and eight combat-art icons are extracted from the game cache. Descriptions come from the official localization table and the [Soulframe Wiki Tempers page](https://wiki.avakot.org/Tempers).

### Ancestral Archive

![Ancestral Archive page](assets/img/readme-archive.png)

The **Ancestral Archive** at `#/archive` searches the complete Chinese/English localization table extracted with `ee-localization`: **25,491 key/English/Chinese entries**. It detects the input language automatically: Chinese input searches Chinese → English, and English input searches English → Chinese. Search is case-insensitive and supports fragments plus fuzzy subsequence matching; each result shows the matched source text, its key path, and the translation in the other language. Results are ranked by match quality and loaded 100 at a time. The archive data is loaded only when the page is first opened, so it does not delay the home page.

### Installable app

The site is a Progressive Web App. `manifest.json` provides the app name, colors, shortcuts, and 192/512/maskable icons; `sw.js` registers a service worker that precaches the small application shell. The 3.9 MB localization table and game artwork are **not** precached: they are cached on demand after first use. Install it from the browser's install control on GitHub Pages or any HTTPS/localhost origin. The site remains usable without installing it. When a new service worker is installed, an in-app banner offers **Refresh** or **Later**; the page never reloads without the user's action, and registration uses `updateViaCache: 'none'` so `sw.js` is revalidated.

### Custom module order

The World State page has a **Custom layout** panel. Drag cards or list items to reorder them, with mouse, touch, and keyboard `Alt + Arrow Up/Down` support. The width menu on the right offers `Auto / 1/3 / 1/2 / 2/3 / Full` according to each module's supported range and is stored in `sf-eg-world-layout-widths`; viewports at or below 900px always use full width. Other modules shift into place with a 240ms FLIP animation, skipped under `prefers-reduced-motion`; the dragged node stays the same DOM element. The order is stored in local storage under `sf-eg-world-layout` and can be reset together with widths. After a move, the masonry layout, DOM order, visual order, and keyboard Tab order all follow the new sequence.

### Measured masonry

The four World State modules use a 12-column grid with 8px rows rather than fixed rows:

- measure the real height of all four cards at 4/8, 5/7, and 6/6 column splits;
- choose the split with the lowest total height and the best balance;
- assign explicit `grid-row` spans so the next card in a column follows the previous one without a hole;
- recompute after resize, font load, weather refresh, phase change, and tomorrow-preview expansion;
- below 900px, fall back to a single CSS column without script intervention.

### No More page

There is no More page and no `#/more` route. The home page and header keep a non-interactive **More tools in development** placeholder only; it has no feature cards and no broken link.

## Data and algorithms

The algorithms are based on the Soulframe Wiki's client-reverse-engineered modules, with localization and edge-case handling:

| System | Source | Notes |
|---|---|---|
| Day/night clock | `MediaWiki:Gadget-MidrathSky.js` | Anchor 2014-02-10; 0.00833 game hours per real second |
| Weather | Same (build 2026-09-24) | 2D simplex + float32 rounding + native preset hash |
| Zenith wares | `Module:ZenithShop` | 64-bit LCG + Fisher–Yates shuffle sharing state across three pools |
| Blessed Meeting | `Module:MeetingRotationV2` | 64-bit LCG + weighted sampling; data from 2026-07-23 |

Key implementation details:

- The 64-bit LCG uses two 32-bit halves instead of `BigInt` for broader browser compatibility.
- Weather reproduction keeps every `Math.fround` rounding step and the `nativeFloor` / `Math.imul` order.
- All calculations use UTC and convert to the browser's local timezone only for display.
- No game or third-party API is requested; the tool works offline.

The Temper Compendium is data-driven from `assets/data/tempers.js`, with names and descriptions from the wiki and official localization. It is a static reference page.

The Ancestral Archive is data-driven from `assets/data/archive.js`, regenerated with `ee-localization` on 2026-12-17. The table keeps the extracted key path, English source, and Chinese source for every entry; rows without a translation on one side show **No corresponding text** instead of inventing a translation.

### Cross-check against the live wiki

On 2026-11-25 at 00:45 UTC, the wiki's `mw.midrathSky` runtime and the local implementation were compared at the same `serverNowMs`:

- `clockAt` turns / hour / phase / remaining matched exactly;
- `weatherAt` preset IDs matched exactly;
- all four forecast boundaries matched exactly.

The clock and weather algorithms therefore still match the wiki's live display.

### Portrait assets

Meeting portraits live in `assets/img/ancestors/`, with 128 and 256 variants:

- Garren Rood, Bromius, Orengall, Zenith, Tuvalkane, Verminia, Orlick: official full-body or half-body art extracted from the Soulframe `Cache.Windows` `Texture` package;
- Dale Seer: no official portrait exists in the current build, so the project uses a head-and-neck crop of a wallpaper supplied by the project author, with a transparent soft edge;
- the page uses `srcset` to choose 128 or 256 and displays the image at 52×52.

## Localization

Game names come from the official Simplified Chinese localization extracted with `ee-localization` (`Soulframe_zh_en.tsv`) and are compiled into `assets/data/game.js` by `scripts/build-data.py`:

```bash
python scripts/build-data.py --tsv /path/to/Soulframe_zh_en.tsv
```

- Weapon and character names prefer the official Simplified Chinese; the Chinese UI also shows the English name.
- Every Zenith weapon now has an official Simplified Chinese name and an Arc price (the old `Nazilk-Urytes-III` spelling is corrected to `Nasilk-Urytes-III`, 纳丝克-乌里特斯-III).

## Known limitations

- **The three specific meeting Graces cannot be predicted**: they are randomized by the server and can change on relogin. The tool shows only the daily character.
- **Zenith Temper attributes cannot be predicted**: Temper is randomized separately by the game.
- **Zenith pool data is a client snapshot** (Preludes 17.5, 2026-12-16): the in-game store order must be updated by hand whenever a weapon is added.
- **Times depend on the device clock**: a wrong system clock directly changes the predictions.
- **Weather names are community names**: the game exposes only preset IDs; display names such as `Clear Skies` come from the wiki.
- **Meeting rotation has no predictable data before 2026-07-23**.
- **Two Temper descriptions lack official Chinese text**: `Bypass` and `Unnerving Blow` show the English source and a `Source text` badge; names and all other descriptions use the official localization.
- **Temper data is a wiki/localization snapshot** (2026-11-27); a future game update may change names or descriptions before the data file is refreshed.
- **Archive data is a localization snapshot** (2026-12-17); rows where one language is empty are still listed but show **No corresponding text**. Untranslated entries are not machine-translated.

## Guide corrections

Compared with `Soulframe世界状态推算_复刻指南.md`, the wiki source, and the live API, the following issues were found and corrected:

1. **The melee pool had 43 entries, not 42** at the time of the guide. The guide's list contains 43 items (matching `Module:ZenithShop`), while its comment says 42. Preludes 17.5 later added Vylleis-I, making it 44.
2. **The Python reference anchor is off by one**. The guide uses `if dayNum < 20656` and labels it 2026-07-23, but the UTC day number for 2026-07-23 is **20657**; that condition would incorrectly reject 07-23. The JavaScript `Date.UTC(2026, 6, 23) / 86400000` is correct.
3. **The weather snippet is incomplete**. The guide only includes `simplex`; `gradient`, `corner`, `perm`, and the 256-entry `PERM` table are in `Gadget-MidrathSky.js` and are ported here.
4. **The official API is not completely empty**. `https://api.soulframe.com/cdn/worldState.php` still returns `Time`, `Conquests`, `Descents`, and `WorldSeed`, but weather, Zenith wares, and the meeting character are not included. The local-prediction conclusion is unchanged; this project does not depend on that API.
5. **`Nazilk-Urytes-III` was a misspelling**. The official English name is `Nasilk-Urytes-III`; it now has an Arc price (135) and an official Chinese name.

## Preludes 17.5 (2026-12-16) — Zenith pool update

The Thawtide update added one weapon to each Zenith pool. They are inserted at the in-game **store position** (the order comes from the client's `ProductsManifest` `StoreItems` list), not appended arbitrarily:

| slot | added | store index | Arc price (client `PremiumPrice`) |
|---|---|---|---|
| caster | Faider's Crook (老父的弯刀) | 5 (before The Erstroot) | 220 |
| ranged | Fletchnockt-X (锋羽-X) | 4 (last) | 240 |
| melee | Vylleis-I (维莱斯-I) | 40 (before Orst-III) | 150 |

`Nazilk-Urytes-III` → `Nasilk-Urytes-III` (index 25) is a spelling fix, now with Chinese name and price 135. New pool sizes: caster 7, ranged 5, melee 44.

Because the shuffle consumes the pool length and order, **every day's prediction changes** once the lists change: e.g. 2026-12-17 becomes `Fletchnockt-X, Stultin, Goody's Edge, Basker's Wrest` (the old lists predicted `Maestro, Needleseye, Ilverac, The Erstroot`). Arc prices of the new weapons use the client `PremiumPrice` field, which equals the wiki price for every older weapon.

## Project structure

```text
soulframe-eternium-garden/
  index.html
  .nojekyll
  assets/
    css/site.css
    data/game.js          # generated by build-data.py
    data/tempers.js       # 42 Tempers from the wiki + localization
    data/ui.js            # Chinese / English UI strings
    img/ancestors/        # 8 meeting portraits, 128 / 256
    img/tempers/          # Temper icons, origin frames/icons, combat-art icons
    img/readme-home.png   # README screenshot
    js/core.js            # clock / weather / shop / meeting algorithms
    js/app.js             # routing, rendering, theme, language, refresh
  scripts/
    build-data.py         # build game.js from the official localization table
    serve.js              # zero-dependency static server
  test/
    core.test.js          # algorithm anchors and data integrity
    tempers.test.js       # Temper data and asset integrity
    ui.test.js            # dictionary and page-key alignment
    release.test.js       # release assets, links, and version checks
  .github/workflows/test.yml
  CHANGELOG.md
  LICENSE
  NOTICE.md
  README.md
  README.zh.md
  package.json
```

## Development

```bash
npm start   # local preview
npm test    # test suite
```

`scripts/build-data.py` is only needed when updating official names, prices, or meeting weights. `scripts/serve.js` has no third-party dependencies and is only for local preview.

Releases are prepared only after all changes are complete. The version in `package.json` and the Git tag must match; the annotated tag is created on the release commit, and the release notes are bilingual.

## Browser support

Targets current evergreen browsers (recent Chrome, Edge, Firefox, and Safari) on desktop and mobile. The implementation uses:

- classic `<script>` tags rather than ES modules, so `file://` works;
- CSS custom properties, Grid, Flexbox, and `clamp()`, with light and dark token sets;
- compatibility fallbacks for `Math.fround`, `Math.trunc`, and `Math.imul`;
- no external fonts, images, or CDN resources.

## Legal notice

This is an unofficial, non-commercial fan project. It is not affiliated with, endorsed by, or sponsored by Digital Extremes. Soulframe, Warframe, Digital Extremes, and related names, game data, and game assets belong to their respective owners.

Some meeting portraits are official assets extracted from a local Soulframe game cache; the Dale Seer portrait comes from a wallpaper supplied by the project author. They are used only for non-commercial fan-tool display and are **not covered by the code license**. See [NOTICE.md](NOTICE.md) for details.

## License

The source code is licensed under the **MIT License**. See [LICENSE](LICENSE) for the full text.

MIT covers the source code only. Soulframe game names, data, portraits, and other game assets remain the property of their respective owners and are not licensed under MIT. See [NOTICE.md](NOTICE.md).

## Version

Current version: **0.3.1**. See [CHANGELOG.md](CHANGELOG.md) for the release history.
