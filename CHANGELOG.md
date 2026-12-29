# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- `markilo commission`: three symbols drawn for one business with the help of a model. An endpoint the caller names answers
  four fixed questions (brief, competitors, drawing, a second look); Markilo collects the competitors' logos, compiles the
  drawings, measures them, compares them and shows only three that pass. It holds no model key and knows no provider.

## [1.11.0] - 2026-12-29

### Added

- `markilo start` draws from 68 recipes instead of 25. Technology alone has eleven symbols (it had three), every
  trade five or more, and there are nine ways to draw the first letter.

### Changed

- The most telling symbol of a trade no longer leads for most names, so two businesses of one trade rarely get the same
  proposals. The same input still always gives the same result; names drawn before 1.11.0 get other proposals now.

## [1.10.0] - 2026-12-29

### Added

- `markilo start --primary` takes light brand colours too. A colour that cannot be read on paper (a yellow, a mint)
  becomes the accent beside a dark ink of its own hue, and the ink turns into a near white on dark grounds.
- `starter.json` says which colour was asked for (`primary`, or `null`).

### Fixed

- `markilo start --primary` could give one proposal instead of three: the derived accent was always equally light, and
  next to a colour of the same lightness the drawings failed the lightness check. It is now chosen to differ.

## [1.9.0] - 2026-12-28

### Added

- **`markilo start`**: a first identity without a language model. A name, a subject (food, home, pets, ...) and a mood
  give three different proposals: one symbol that says the subject, one abstract, one from the first letter, each with
  its own face, colours, wordmark and lockups. The symbols come from 25 drawing recipes; the quality checks decide which
  drawings may be shown. The same input always gives the same result, `--round 2` gives the next set, and a set takes
  about a second. Each proposal has a `preview.png` that shows it on paper, small and on dark. `starter.json` lists what was not done: competitor research, originality check, name check and custom
  drawing remain the work of the full studio.

### Fixed

- `concept revert` and `render --out-dir` print their paths with forward slashes on Windows too.

## [1.8.0] - 2026-11-19

Refreshing an existing mark is a first-class path. A raster logo is traced to SVG, rebuilt as clean geometry against a
fidelity gate, drawn in the owner's own proportions and exported to phones, TVs and stores in one run. From a field
report on 1.7.0, the items parked from 1.6.0 and the minors deferred from 1.7.0. Locked identities and the logo files
of existing kits are byte-for-byte what 1.7.0 wrote.

### Added

- **`markilo trace`**: a PNG, JPEG or WebP mark becomes SVG (it warns when the ground looks inverted); `score` reads
  PNG and JPEG too.
- **`markilo rebuild --against <svg> --min-iou <n>`**: fits lines, arcs and curves to a traced path, snaps shared
  angles and accepts the result only when every path alone keeps the silhouette above the IoU gate.
- **Refresh stage and `finalize --equity`**: a stage for the owner's own mark, and an equity mode in which the
  owner's mark is kept as drawn and originality compares the refresh with it.
- **`markilo refresh`**: trace, rebuild, small sizes and lockups in one command that stops at the owner's decisions and
  keeps the owner's edits on a rerun.
- **Rich renderings** (gradients, shadows, tints) beside the flat master: checked against the master, exported next to
  it, and `--icon-art` chooses the artwork of an app icon.
- **Small sizes are asked early.** `render --small-compare` shows the main and the small symbol side by side and the
  export waits for the owner's answer.
- **TV and store surfaces** (`tv`): Fire TV, webOS, Android TV (a 640x360 banner in `drawable-xxxhdpi`) and the Play
  feature graphic. Tizen's 512 icon is left out until its size is confirmed. Symbol-only surfaces give no lettering
  warning.
- **`install-assets --framework android`** reads the project's own resource names and densities; `--map` states the
  mapping explicitly.
- **`render --out-dir`, `--pad` and `--zoom`**: batch output, padding and zoomed before/after crops sharing one frame;
  `wordmark --pad`.
- **Lettering operations on outlines**: `construct` ops `cut-terminals`, `slit`, `detach-bowl` and `point-apex`.
- **Turkish boards and guidelines**: `--lang en|tr`; a kit with a Turkish-first brief gets a Turkish `guidelines.md`
  when it is exported again. Logo files do not change.
- **In-situ references and `audit in-situ`**: a photo of the real screen is kept as a reference and the mark is found
  in it and measured there. `references dedupe` and `list` leave in-situ photos alone.
- **WebP input everywhere** (lossless, lossy, alpha) without a dependency: references, calibration, competitor logos,
  trace and refresh.
- The 1.6.0 leftovers: family stems and non-Latin family members, nested hidden text and kerned pairs in research;
  `style` block colours, recolours that keep the critique, navy and black as one colour and the review nits.

### Changed

- The owner's `existing` mark is reported as likeness, not as risk; only an existing reference counts as the owner's
  mark.
- Proposal ids in the gallery are `<slug>--<key>`; old hashes still resolve. `--` is refused in new slugs and concept
  ids.
- Names in mixed scripts slug differently: "Acme Нива" is now `acme-niva`.
- The JPEG decoding budget follows the pixel cap (up to about 960 MB for a 40 MP image).
- Skill and agent text covers the refresh stage, trace and rebuild, rich art, the early small-size question and
  `audit in-situ`.

### Fixed

- A colour carries a critique only across an exact colour map; `color` and `flood-color` are recoloured too.
- A dark lockup in navy and black reads as one colour.
- An in-situ match is verified against the photo's colours before it is measured.
- `rebuild` never reverses a neighbour it has already re-solved.
- `render --out-dir` is atomic and case-safe; zoom crops share the before frame.
- Gallery: arrow keys respect focus, element ids are unique, the flag label and stricter tests.
- Interface text of the equity guidelines follows the board language.

## [1.7.0] - 2026-11-16

A calmer review. The gallery puts the marks first and folds the reading away, uses only Markilo's three colours, and
is shown in every round — also in the Claude desktop app, where decisions come back by pasting them into the chat.

### Changed

- **Gallery layout.** A round opens with a board of its proposals; one is shown large at a time (its mark, the icon on
  dark, small sizes and the lockup) with the idea in one sentence, any problem in a word ("1 check failing",
  "originality: needs review", "critic: below the bar") and Select / Request changes / Drop. Strengths and weaknesses,
  checks, originality, the critic, the rationale, the palette and the surfaces are under **Details**. ←/→ and the
  board switch proposals; without script every proposal is listed. Compare, pins, sketch picks and rejecting a round
  work as before. On a phone the board is a swipe strip and the action bar is one row.
- **Three interface colours.** The gallery, kit preview and guidelines use paper `#f2ece1`, ink `#16120f` and oxblood
  `#7e1d2a` only (dark theme: the same, swapped and lifted). Status greens and ambers are gone; a problem is oxblood
  with a word. Brand artwork keeps its own colours. Quieter top bar with the workflow as a thin line.
- **The gallery is shown by default.** The design, gallery and concepts skills regenerate and show
  `brand/gallery/index.html` every round — sent for display in the desktop app, otherwise as a link or the served
  URL — and still send the round's PNG for a quick look.
- `src/gallery/gallery.ts` is split into `cards.ts`, `style.ts` and `client.ts`.

### Added

- **Copy decisions** in the gallery (replaces Copy request): a short list of the decisions plus a fenced
  `markilo-feedback` block, ready to paste into chat; when the clipboard is blocked the text is shown to select.
- `feedback --import` reads a downloaded `markilo-feedback.json` or any text holding a pasted `markilo-feedback` block
  (the last one wins), with a clear error when there is none.

## [1.6.0] - 2026-11-13

Keeps what the user chose. From two field reports on 1.5.0 (two products joining a family whose words are
custom-drawn) and one headless integration. Locked identities and the logo files of existing kits are byte-for-byte
what 1.5.0 wrote.

### Added

- `concept revert --brand --concept --to chosen [--note "<the user's words>"]`: restores the drawing the user chose
  from `chosen/` (by file key, so a renamed master comes back), recolours it to the current palette, unregisters files
  made after the choice and moves them to `rejected/<timestamp>/` (never deletes), restores an earlier critique of that
  drawing and logs the decision. It checks everything before moving a file. `chosen/files.json` records the files and
  the palette at the time of the choice.
- `proposals` measures how far a developed drawing moved from the chosen one: `formChange { symbol, wordmark }`
  (silhouette IoU; letter by letter for a wordmark, so spacing alone does not count) and a warning below 0.85.
- `concept update --primary|--secondary|--accent|--ink` rewrites the old colour to the new one in the concept's SVGs
  and lists `recolored`; `--no-recolor` keeps the files; `--recolor-from <#hex>` rewrites a leftover colour to a role.
  Replaced colours are kept in `paletteHistory`.
- `family word --fill <#hex>` (default `#111111`); `family glyphs` warns about outlier advances and sidebearings (the
  symbol may be merged into the word); `family word` reports stems per source and warns when they differ by more than
  15 %.
- `research site` records `outboundHosts` and returns `familyHint` from sibling links (a shared name stem with the
  page or the organization); `research family --member` accepts a bare host. Family references are named after the
  mark (`data-lockup-art`, `aria-label`, `<title>`) when it has a name.
- `research competitors` returns `missingLogos` with a warning.
- `lock --secondary --accent`; a locked kit with a symbol and a wordmark but no lockup gets composed lockups.
- `brand add` gives a name without Latin letters or digits a `brand-<hash>` slug (`slugNote`).
- `cost` reports `busyMinutes` (the union of agent intervals) and `elapsedMinutes`.

### Changed

- The critic gate status `failed` is now `below-threshold` (the critique is advice, not a rejection; `next` is
  unchanged). Kits written before 1.6 with `gate.status: "failed"` are read as `below-threshold`.
- The time budget and `cost --plan`'s `fits` compare busy time, not first-to-last time, so waiting for the user no
  longer counts; `wallMinutes` is an alias of `elapsedMinutes` and will be removed in a later release; the plan's
  shortfall field is `shortfall.busyMinutes` (was `agentMinutes`).
- `familyHint.hub` and `siblings` are URLs on every path.
- `svg lint` exits 1 when a file is not ok (the JSON is printed as before).
- `finalize --force` removes master files in `final/` that the new kit no longer lists.
- The skills ask the scope of a develop pass first (craft only · small revision · the form may change) and offer three
  visual probes when the user cannot say what is missing. The critic labels each fix `craft` or `silhouette`;
  silhouette fixes are shown before and after and applied only on the user's yes; traits the user likes are protected
  and readings the user forbade are named. The family question offers the users' own rule (the parent's letters, the
  siblings' letters, the rest drawn in the same style). A family word keeps the family ink.

### Fixed

- Arcs drawn through PathKit (boolean operations, transforms, `family word --draw`) bulged outward: conics were
  written as plain quadratics without their weight. They are now exact.
- A palette change left the masters in the old colour and `finalize`/`export` shipped them silently. A master that
  still uses a replaced palette colour now stops `finalize` (with the `--recolor-from` remedy) unless
  `--accept-colours`; other off-palette colours are warnings in `verify` and `finalize` only.
- A critique is kept in `concept.critiques[]` with the drawing it judged; when the artwork returns byte-identical, it
  is current again. A critique of a changed drawing starts clean. The critic agent checks that its scores were
  recorded before saying so.
- `concept update --small none` / `--wordmark-small none` unregister the file; a kit with `smallSizes: main` no longer
  lists or copies the small symbol.
- A visually hidden name (`sr-only` etc.) beside a drawn word no longer makes it `live-text`.
- `render --compare --tile --primary` drew the tile row in the default blue unless `--on-dark`/`--on-light` was given.
- Competitor logos skip review-site badges, social marks and close/menu/arrow icons.
- A one-colour lockup no longer gets palette-separation and lightness-contrast warnings; the artboard-fit message shows
  one decimal.
- A trademark search on a registry host logged as a `search` source counts as a registry search.
- Recolouring is written only after every option is validated.
- The default `research site` output now carries `nameRendering`, `outboundHosts` and `familyHint` (they were only in
  `--full`).

## [1.5.0] - 2026-11-13

Fixes from two field reports on 1.4.0, both products joining a family whose words are custom-drawn. Locked identities
and the logo files of existing kits are byte-for-byte what 1.4.0 wrote, unless a kit sets `onLight`/`onDark` (see
Fixed).

### Added

- `family glyphs --ref <id|svg> --text <letters> [--part word|auto]`: split a family member's custom-drawn word (or the
  word part of a lockup) into one glyph per letter under `work/family/glyphs/<ref>/`, normalized to cap height 100,
  with measured cap height, baseline, overshoot, advance, sidebearings, stem, bar and terminals (`glyphs.json`). An
  ambiguous split returns the groups it found instead of guessing.
- `family word --text <WORD> --take <ref>:<LETTERS>[,…] [--draw <char>=<file.svg>…] [--tracking <units>]`: assemble a
  word from family glyphs and drawn letters; a taken run keeps its own spacing; the word carries `data-baseline` and
  `data-cap-height`; letters with no source are listed in `missing`.
- `render <new.svg> --family <ref.svg>[,…]`: the new word below the family's words at one cap height;
  `palette --sheet --brand --concept --palettes`: one mark in several palettes on tiles and lockups;
  `render --compare --tile`: a tile row per option, labelled by option.
- `research site` and `research family` report how each site renders its name (`nameRendering`: outlined, live-text,
  image) and the family's `systems`; when members differ, a finding says the drawn one is likely the current system.
  `research site` returns `familyHint` when a `sameAs` hub or sibling lockups are found.
- `cost --plan explore:3,develop:1,critic:1`: estimated agent minutes, wall minutes and dollars before a round, from
  this brand's recorded agents or defaults, and whether it fits the budget.
- `concept update --letter <L>`; `proposals.letterConflicts`.

### Changed

- The design skill asks family questions first when a family is found (which members show the current system; is the
  family word custom-drawn and which part is shared; a newer lockup with the needed letters), describes the family
  lettering workflow, asks before spending a develop pass on an ambiguous request, asks icon and wordmark decisions
  separately, runs `cost --plan` before each round and records a resumed agent's usage as the difference.
- A family reference is named after the member host it was found on.
- With custom or family lettering, the kit's typography keeps a stand-in font under `standIn`, not as `fontId`.
- `proposals` and `svg lint` warn when a word has no baseline; `verify` warns when a master uses a ground colour
  instead of the primary.

### Fixed

- Two designers starting `concept new --round` at once no longer get the same letter (a brand lock); a stored
  duplicate is shown once.
- `logos/*-color` files use the colour the palette chose for their ground (`onLight` on paper), as the other exports
  already did; a master drawn in one ground colour shows the other ground's colour on that ground.
- `finalize` and `proposals` say where the critique is, or that a critic ran but its scores were not recorded.
- `research app --competitor` without `--as-reference` says nothing was stored.
- An icon beside a typed name is no longer read as a drawn name.

## [1.4.0] - 2026-11-13

Fixes from four field reports on 1.3.0, all products inside one existing product family. Locked identities and the
logo files of existing kits are byte-for-byte what 1.3.0 wrote.

### Added

- Round letters: `concept new --round` gives each concept the next free letter (A, B, C) in the order it was proposed;
  `proposals` returns `order` (`letter`, `id`, `title`, `status`), and the board, single proposal captions and the
  gallery all use it. A 1.3.0 round is ordered by creation time, and `proposals` returns `orderNote` when that differs
  from the old id order.
- Tile colours: `concept new|update --on-brand <#hex|auto> --tile <#hex>` set the mark colour on a brand-filled tile and
  the tile ground for app icons, launcher icons, the business card and previews; `--<slug>-on-brand`/`--<slug>-tile`
  tokens when set.
- `concept adopt --from <id> --files symbol,wordmark,small,lockup`: build on another concept's drawing and re-pin the
  chosen state.
- Family products: `reference add --category family` (reported as family likeness, never an originality risk);
  `research family --member <url>…` saves the current members' lockups as `family` references and returns
  `takenColors`; `concept update --lettering font|custom|family [--supporting-font <id> --supporting-weight <n>]`.
- Small sizes: `concept update --small-sizes small|main` (the user may keep the main symbol at 16/32 px) and
  `--wordmark-small <file>`, exported as `logos/wordmark-small.svg` and `.png` (one colour).
- `brand update --name`, `reference update --category|--notes`, `answers --amend <Qn>` and `answers --file <json>`,
  `concept update --semantics`, `cost --agent <name> --part <n>` for an agent stopped by a usage limit and resumed.
- `research site` keeps inline logos in the profile's existing identity, reads `hsl()`, `oklch()`, `oklab()` and
  `var(--…)` colours, icon `color` attributes and dark-theme colours, reports an identity inconsistency when favicon,
  header logo and social image disagree, and returns `suggest.name` from `nameCase`.

### Changed

- Previews, the gallery and the export use one ground resolver: `onDark`/`onLight` are used on the opposite panels of
  `proposals`, `render --compare` and review sheets, as in the export.
- The critic gate advises `present`, `fix` or `present-with-notes` and never says reject; it turns `stale` when the
  symbol or wordmark changed after the critique. `finalize` points at a critique recorded on another concept.
- With `--lettering custom|family`, `typeset` is skipped and the guidelines and tokens name no stand-in typeface.
- `concept update` and `answers` print a compact result (`concept update --show` prints the concept).
- `cost` reports `agentMinutes` and `wallMinutes`, labels the dollars "subagents only", and adds a per-agent rollup.
- Competitor and site logos prefer the home-link mark and skip UI glyphs, flags, clients' and parent companies' logos;
  a doubtful pick is saved as low confidence. Competitor logo and icon downloads respect robots.txt.
- Name risk lines in `originality` and `verify` carry their reasons.
- Design skill: four first questions (mode and scope, kind of mark, feel and colour, network and budget, with separate
  consents for competitor marks and registry searches); present rounds in board order and read the choice back;
  multiple-choice questions after a rejection, a sketch round before polishing, a probe for "curious" and an
  early-close protocol; one abstract direction for icon-led work and the name's own idea kept; a requested
  transformation is shown before a taste-based send-back; a path for a product joining an existing family.

### Fixed

- `research site --download-assets` no longer stops on one malformed inline SVG; inline SVG is sanitized at scan time.
- A one-proposal round writes its board; the icon-options sheet is titled "Options" and keeps the caller's labels.

## [1.3.0] - 2026-11-12

Fixes from a field report on 1.2.0 (a full company-website identity run). Locked identities and the logo files of
existing kits are byte-for-byte what 1.2.0 wrote.

### Added

- `research site` reports `nameCase` when the name is written in capitals (or lower case) in every source that shows it,
  so the letter case can be kept from the start.
- Per-ground brand colours: `concept new|update --on-dark <#hex> --on-light <#hex>`. Reversed logos, social images,
  the TV banner, the guidelines' reversed tile and dark-appearance icons use them instead of a computed shade;
  `--<slug>-on-dark`/`--<slug>-on-light` in `tokens.css` (`onDark`/`onLight` in `tokens.json`). `concept update` warns
  when one is under 3:1 on its ground.
- `proposals` returns `typesetBase`: the font, weight and case each `typeset` score is measured against.
- `cost --budget-minutes <m>`: a time budget next to the money budget; the status turns `warn`/`over` at either.
- The guidelines open the originality section with a visible band when originality was not verified.
- Design skill: first questions (letter case, icon or word first, network) with a rule for unattended runs; "The icon
  stands on its own" (a beautiful app tile first, letters as the exception, no borrowed fame); draw at least four
  icon variants and cull them as tiles; a `First read:` line in every pitch; word options
  (`review/wordmark-options.png`) and a weight ladder in development; explicit critic, family and chat-choice steps.

### Changed

- `verify`: when a concept has a small version, the main symbol's 16 and 32 px checks become `info` — export draws
  those sizes from the small version, which carries the checks.
- `concept update --symbol|--wordmark|…` accepts a path relative to the current folder (it must still be inside the
  concept folder) and always stores it relative to the concept.
- `concept update --status shortlisted` keeps the chosen drawing, as `feedback --apply` does, so a choice made in chat
  still gets `chosen-vs-now.png`.
- Agent cost is recorded from the harness's `subagent_tokens` and `duration_ms`, not from the agent's own estimate;
  `--session-usd` only when Claude Code shows a session total.
- The "warmer or more human" direction is a suggestion when the brief asks for it, no longer a quota.

### Fixed

- The table row for `research app` in the command reference was split by unescaped `|`.
- A test of old kits compared the dated guidelines pages and failed on any day but the fixture's.

## [1.2.0] - 2026-11-03

Fixes from two field reports on 1.1.3. Locked identities and the logo files of existing kits are byte-for-byte what
1.1.3 wrote.

### Added

- `finalize --wordmark-only`: an identity that is the word itself gets no symbol lockups, and the social images and
  watermarks no longer carry the symbol; the guidelines say the symbol is never set next to the wordmark.
- `export --out <dir>` (a kit to a folder of your choice) and `--progress` (one JSON line per group on stderr);
  `--theme-color primary|paper|#hex`.
- `tokens/tailwind.css` (a Tailwind v4 `@theme`) and the Android TV banner `android/res/drawable-xhdpi/banner.png`,
  both promised by the deliverables and now emitted.
- `markilo center`: optical centring for a mark.
- `construct --set role=#hex` sets palette colours, and construct reports placeholder colours left in the artwork.
- A letter-split check in `verify`: a letter that falls into two parts (an "h" read as "ln") is caught, and the report
  says when the check could not run.
- `cost --session-usd` records the main session's own share of the cost; `cost` says when the total is a lower bound.
- The design skill draws a named craft's direction with that craft's construction rules.

### Changed

- `tokens.css` carries the semantic colours, spacing, font and a colour-scheme swap, as `tokens.json` does.
- `theme-color` (meta and manifest) is the paper colour for a dark-first brand, else the primary.
- `deliverables`: "web (mobile first)" no longer suggests iOS and Android; "mobile" means mobile web only when a web
  word is in the same platforms entry.
- `cost --session-usd` subtracts agent work recorded since the last session mark, so nothing is counted twice.
- Clearer messages: `concept update` lists title and direction as editable; the originality note without references
  says what is missing.

### Fixed

- The SVG authoring guide says the renderer has no system fonts: text in mockups and previews must be outlined with
  `markilo wordmark` or drawn as paths.
- `export --out` refuses unsafe targets (a non-empty folder, any brand's `final/` in any letter case, the workspace or an
  ancestor of it), and `--clean` deletes only a folder that holds an `asset-manifest.json`, after every option is
  validated. `center` refuses to write into a brand's `final/`.

## [1.1.3] - 2026-11-01

Same content as 1.1.2, published again because npm appeared to have lost 1.1.2.

### Notes

- After its publish, `markilo@1.1.2` stayed invisible on npm for about twelve minutes, and a retry was refused with
  `409 Conflict — Cannot publish over previously staged version "1.1.2"` while npm listed no such version and no
  staged entry (npm/cli#9889). 1.1.3 was published to get past it; 1.1.2 then appeared too. Both are on npm with
  the same files; use 1.1.3.

## [1.1.2] - 2026-11-01

Visual polish and presentation. No change to how Markilo designs, verifies or exports artwork: the logo files of a kit
are byte-for-byte what 1.1.1 wrote.

### Added

- The Gallery, the asset kit preview (`exports/index.html`) and the brand guidelines page (`guidelines/index.html`)
  share one interface: an English / Turkish switch and a light / dark / system theme, remembered in the browser.
  Interface text, labels, instructions and statuses are translated; brand names, evidence, file names and artwork are
  not. One small built-in dictionary (`src/ui/tr.ts`), no framework or dependency; a page carries only the entries it
  uses, and a test fails when interface text has no translation.
- The workflow is shown on every page: Three proposals → Compare → Select or request changes → Finalize → Export, with
  where the page stands.
- `docs/USAGE.md` (commands, a typical session, the Gallery, monorepos, outputs, the CLI on its own, limitations) and
  `docs/BENCHMARKS.md` (the full benchmark record), moved out of the README.

### Changed

- Markilo's own design language — ink, warm paper and oxblood from its approved identity — styles the interface of the
  three pages. Brand artwork, grounds and swatches keep each brand's own colors.
- Gallery: proposals are lettered A, B and C; the decision area lines up across cards; "Change" is now "Request
  changes" with a short hint; "Compare" is "Add to comparison" and the chosen cards are outlined; the compare dialog
  also shows strengths and weaknesses; the action bar wraps on phones; the approved identity labels its tiles and
  opens the asset kit from one primary link.
- Asset kit preview and guidelines: clearer hierarchy, labelled hero images, numbered guideline sections, mobile
  layouts.
- README rewritten as a short visual showcase: the Gallery, selection and comparison, the identities made for
  Relivaro, Searvex and Jourilo, the asset kit, installation, and plain statements of cost and evidence. Images use
  absolute URLs pinned to the release tag so they render on GitHub and npm.
- Package, plugin and marketplace descriptions say what Markilo makes.

### Fixed

- Gallery: the macOS Dock mockup shared the `.bar` class with the fixed action bar, so it could be pinned to the bottom
  of the window or hidden with it; the action bar is now `.actionbar`.

### Security

- The kit preview and guidelines pages, previously script-free, now run one script: the language and theme switch. It
  is pinned by its SHA-256 hash in the page's Content-Security-Policy, sets text with `textContent` only, stores two
  preferences in `localStorage` and has no network access (`default-src 'none'`). Without it the pages read the same,
  in English. The Gallery keeps its per-build nonce for both of its scripts.

## [1.1.1] - 2026-11-01

### Changed

- Markilo's own identity is redesigned with Markilo 1.1 (`branding/`): a monograph-style serif word cut with one
  45-degree chisel and dotted with an oxblood lozenge, and a symmetric serif M pointing to the same lozenge. README
  images and the plugin icon are its exports.
- README: "Made with Markilo" shows Relivaro, Searvex and Jourilo, whose identities were made with Markilo 1.1.

## [1.1.0] - 2026-11-01

Markilo 1.1 changes how it designs, and makes the export easier to read. 1.0's independent evaluation found 0 presentable concepts
of 43: the instructions produced mechanical marks (primitives assembled into UI icons, stock typefaces with one letter
changed, ideas judged at favicon size) behind a critic gate the user never saw past. 1.1 shows three visually developed
proposals, lets the user choose, and develops the choice only when asked. Validated on three real products, each
accepted by its owner from one round of proposals ($15, $11.27 and $5.29 measured): `docs/RELEASE-1.1.md`.

### Breaking

- `finalize` requires `--user-choice "<the user's words>"`: a critic's pass alone no longer finalizes.
- The default workflow no longer uses the idea longlist, sketch boards, the sketch review, the gate before the user
  or second looks. The commands remain (`ideas`, `sketches`, `concept update --sketch-pick/--look`) for compatibility.
- `concept-designer` runs on Opus (was Sonnet): on the same prompt it redrew 3 of 3 words where Sonnet redrew 1.
- Exports no longer write the `*-ink` logo variant (it was indistinguishable from `*-black` for most inks; the brand
  ink is in `tokens/`), nor a `logos/wordmark/` folder when the primary logo already is the wordmark. `logos/README.md`
  is replaced by `README.md` at the top of the export.

### Added

- `concept new --round <n> [--directed "<user's words>"]`: three proposals per round; a round beyond the second only
  on the user's direction.
- `concept update --idea --strengths --weaknesses`: the pitch shown with each proposal.
- `markilo proposals`: per-concept preview (identity on its paper and reversed, icon as app tile, avatar, 32 and
  16 px), the round side by side, `typeset` likeness of each word to its plain typeface (≥ 0.93 is listed as
  missing), a built-in icon tile flagged, and `chosen-vs-now.png` once the user chose the concept.
- `markilo cost`: per-phase tokens, minutes and dollars against a budget (default $12); `status: over` stops paid work.
- `reference add --category inspiration|dislike|existing`: the user's own references, compared for originality and
  never shown as competitors.
- Gallery: rounds side by side, Select / Change / Drop, "combine with another", "Reject all three" with a note; no
  concept is hidden because of a critic score. `feedback --apply` records round rejections and keeps the chosen drawing
  in `chosen/`.
- `status` stages: review (proposals waiting), refine, next round, ask for direction.
- Bench: `run … --stage concepts` stops after one round of proposals.
- `exports/index.html`: a preview of every exported file on the background it is made for, with links, sizes and
  purposes (works offline, no script); `exports/README.md`: the files most people need and what each folder holds.

### Changed

- Skills and agents rewritten: Understand → Explore (the orchestrator writes three directions, one designer per
  proposal, in parallel) → the user chooses → Develop (refine the choice, two or three icon options) → Verify (one cold
  critique, advice) → Export. `design-principles.md` rewritten as positive craft guidance (wordmark first, drawn not
  assembled, three proposals that differ in kind); `construction.md` and `svg-authoring.md` are tool references, and
  freeform Bézier paths are first-class.
- The design critic has two modes: `final` (one cold read with concrete craft fixes) and `compare` (on request).
- `agent-setup` writes the same workflow for Codex, Cursor and VS Code.
- After a plain selection with nothing missing and no failing checks, the user is offered "finish as chosen": no
  designer or critic run. Development runs only on requested changes or failing checks; small, precise changes are made
  with the toolchain directly.
- Develop mode draws two or three icon options, at least one of them not a letter.
- The critic's scores are advice in every message (`critic: above the bar / on the edge / below the bar`); they never
  decide for the user.
- Wordmark-led kits (`lead: wordmark`) export the word itself as the primary logo and on social cards, marketing and
  wide tiles, instead of the letter icon beside the word.

### Fixed

- The appmark SVG carries the brand name as its `<title>` for assistive technology.

## [1.0.0] - 2026-11-01

Markilo leaves beta. 1.0 makes everything around the design trustworthy — your files, untrusted input, the critique
process and the evidence — and reports plainly what it did not achieve: independently judged design quality did not
improve over 0.5.0-rc.1. On five briefs sealed before any 1.0 change and on three real developer tools, a blind panel
(Opus and Sonnet) would present none of the 1.0 concepts (0 of 43), as it would none of the baseline's; both 1.0 gate
passes were edge passes the panel rejected. Unattended, Markilo reliably refuses weak work; it does not yet reliably
make strong work. Use it as a studio you steer. Evidence: `bench/results/1.0.0/`, `docs/RELEASE-1.0.md`.

### Breaking

- `finalize` refuses any concept that has not passed the gate — failed, undecided or never reviewed — unless the user
  chose it (`--user-choice`). It used to refuse only failed ones.
- The gate has a new status, `undecided` (`next: second-look`), for a first look on the edge of the bar.
- `install-assets --group` reports paths with forward slashes on every OS (as `--framework` always did), and returns
  `planId`, `unchanged` and `journal`.
- `lock` refuses SVGs with scripts, event handlers, foreign content or external references.
- New error codes: `STALE_PLAN`, `IO`.
- The sanitizer drops every element that is not an SVG drawing element (it used to drop a list of known bad ones).

### Benchmark

- Isolated runs (only Markilo loaded, from a snapshot of `--plugin`), `--scenarios` for private projects, `--work`
  for run folders outside the OS temp folder, a judge panel (`--panel opus:2,sonnet:2`), gate precision and recall with
  95 % Wilson intervals, idea counts per run, `report --title`.
- Five holdouts sealed at `241af5e`; the 1.0.0 evaluation in `bench/results/1.0.0/`, including an anonymized
  real-project report.

### Changed

- **The gate takes a second look at the edge of the bar.** Every concept that passed the gate in the benchmark
  through 0.5.0-rc.1 passed with its lowest required score exactly at 6, and the independent judge rejected two of
  those four; around 6.0–6.4 one look flips about half the time. A first look that passes with its lowest required
  score ≤ 6.5, or says yes with one required score in 5.5–6, is now `undecided` (`next: second-look`): two fresh
  critics look at it cold, from the brief and the images alone (`concept update --look … --look-present …`), and the
  majority of the three decides. Thresholds are unchanged. A changed mark clears its looks.
- `finalize` refuses a concept that is not reviewed or undecided, not only a failed one, unless the user chose it
  (`--user-choice`): the designer cannot approve its own work.

- The wordmark board's contrasting faces come from the brief: families are scored by how their traits match the
  brief's personality, values and tone, and each pick is a different kind of face (grotesque, geometric, humanist,
  display, slab, serif; monospace last). It used to be one fixed list — Inter, Fraunces, Sora, Space Grotesk — for
  every brand.

### Security

- **SVG sanitizer and lint compared names case-sensitively** (found in this release's security review, reproduced end
  to end): `<SCRIPT>`, `<foreignobject>` or `<A HREF="javascript:…">` in a collected or locked logo passed both and ran
  when the gallery or guidelines inlined the SVG into HTML, whose parser lowercases names; a script there could post
  "feedback" that the agent then read as the user's request. The sanitizer is now an allowlist of SVG drawing elements
  compared in lower case (anything else is dropped with its content), attributes are compared in lower case, and CSS
  that escapes the url() rewrite (backslash escapes, `image-set()`) is removed. Lint reports active content in any
  case. The gallery allows only its own script (a per-build nonce in a Content-Security-Policy), the guidelines page
  none.
- `lock` refused only unparseable files; it now also refuses SVGs with scripts, event handlers, foreign content or
  external references, since a locked file is reproduced byte for byte in every export and may be installed into a
  site. `svg optimize` removes scripts, handlers and `javascript:` links, so a clean copy can be locked instead.
- A malformed percent-escape in a request path crashed `gallery --serve`; it now answers 400.
- IPv6 forms that carry an IPv4 address (NAT64 `64:ff9b::/96`, 6to4 `2002::/16`, IPv4-compatible and -translated)
  are judged by that IPv4 address, and `fec0::/10` is refused.
- Downloads have a total deadline (four socket timeouts), so a server that drips bytes cannot hold research forever.
- Web text stored in findings can no longer close the quotes it is shown in, and `profile show` and
  `research competitors` mark quoted web text as data, not instructions.

### Fixed

- A second-look critic could see the designer's direction through `concept list`, so a look meant to be cold was not
  (found in a real-project run, where it decided an edge case). Second-look critics now run only `brief show` and the
  command that records their look; the caller tells them whether the concept is wordmark-led.

- `agent-setup` wrote the 0.5 workflow for Codex, Cursor, VS Code and other agents: it now includes the idea
  longlist, the second look at the edge of the gate and the new `finalize` rule.

- Gallery: when every concept was rejected it said "No concepts yet." and hid what was tried. It now says that
  nothing passed the gate and why nothing is offered, opens the rejected concepts, and every card that did not pass
  shows the critic's verdict and what a stranger sees first. The Theme button was unreadable in dark mode.

- `install-assets --group … --into … --force` replaced existing files without backing them up, although the docs said
  they were backed up. Both install modes now share one transactional installer: replaced files are backed up first,
  each file is written through a temp file and a rename, and a failure halfway puts every file back.

### Added

- **Ideas before directions.** `markilo ideas` keeps an idea longlist — at least 12 one-line visual hooks from several
  sources (product, audience, name, type, abstract) — that a critic strikes or keeps and ranks from the words alone,
  before anything is drawn; directions are built from the kept ideas and the gallery shows the list with the critic's
  readings. On three real developer products run with 0.5.0-rc.1, all 18 concepts failed the gate on distinctiveness
  and memorability, and every symbol direction came from a mechanism metaphor (a round trip, a crossing, a threshold, a
  keystone) drawn as brackets, crosses, arches or gauges — readings a critic could have predicted from the sentence.
  The benchmark records how many ideas were written, kept and struck, from how many sources.
- `polygon` takes `smooth: true` (with `tension` and `sharp` corner indices) to draw one curved, filled silhouette
  through a few points — a drop, a leaf, a bean — instead of assembling an object from circles, bars and triangles,
  which in real-project runs kept reading as pictograms.
- 14 more bundled OFL type families (24 in all): Bricolage Grotesque, Instrument Serif, Young Serif, DM Serif Display,
  Syne, Unbounded, Archivo, Schibsted Grotesk, Newsreader, Zilla Slab, Space Mono, Atkinson Hyperlegible Next, Alegreya
  Sans and Familjen Grotesk, every weight checked for Turkish and other Latin-extended letters. In every benchmark run
  so far, designers used only the bundled faces (no run ever added one), mostly three geometric sans and one serif;
  judges kept calling the words "a stock font sample". Each family now carries traits (warm, editorial, industrial,
  accessible…) shown by `markilo fonts`.
- Letter legibility for built wordmarks: `construct`, `sketches` and `verify` measure each changed letter against the
  font's own alphabet. A letter that now looks more like another letter makes a sketch not `ready`; a letter that
  lost its counter (an e without its eye) or two letters merged into one shape is a note for the designer and the
  critic. On 46 wordmarks from earlier benchmark runs it raised no false block, and the counter note found the three
  misread letters the critic had named (an e that lost its eye, an e struck through like a euro sign, an o opened
  into a U); likeness alone found none of them, so the counter test carries the check. A separate small element
  added to the word is placed too: between letters it reads as a hyphen or a dot ("searve-x"), over a letter as an
  accent ("jourílo"), after the word as a full stop; inside a counter (a seed held by an n) it is left alone. Both
  readings were what critics rejected in real-project runs.
- `install-assets --undo` reverses the last installation from its journal (dry run unless `--apply`); files edited
  after the installation are kept, never deleted or restored over.
- `install-assets` returns a `planId`; `--apply --expect <planId>` refuses to apply when the project changed after
  the dry run (`STALE_PLAN`). Files already identical to the export are reported `unchanged` and left alone.

- Benchmark results for 0.5.0-rc.1 (`bench/results/0.5.0-rc.1/`, nine runs, four on two holdouts written for this
  round): two runs passed the gate, both wordmark-led (Quillnest; Pinehold on a fresh holdout), and the Opus judge —
  the majority of three looks per concept — agreed with the gate on all 29 critiqued concepts, both passes
  presentable. Wordmark-led concepts: 2 of 13 presentable; invented symbols: 0 of 16. The README's showcase now shows
  these two.
- The benchmark judge also sees the wordmark of a wordmark-led concept (the word is the identity).

## [0.5.0-rc.1] - 2026-10-31

Found in two real projects run with 0.4.0: eight directions, six developed, none passed the gate — and the critic
was right each time. The marks were assembled from rectangles, circles and polygons and read as UI icons; rework
rounds polished the same failing idea; the user saw nothing until the end.

### Changed

- **The gate takes a second look at the edge of the bar.** Every concept that passed the gate in the benchmark
  through 0.5.0-rc.1 passed with its lowest required score exactly at 6, and the independent judge rejected two of
  those four; around 6.0–6.4 one look flips about half the time. A first look that passes with its lowest required
  score ≤ 6.5, or says yes with one required score in 5.5–6, is now `undecided` (`next: second-look`): two fresh
  critics look at it cold, from the brief and the images alone (`concept update --look … --look-present …`), and the
  majority of the three decides. Thresholds are unchanged. A changed mark clears its looks.
- `finalize` refuses a concept that is not reviewed or undecided, not only a failed one, unless the user chose it
  (`--user-choice`): the designer cannot approve its own work.

- The gate says what to do next (`next` in its output, `concept list` and the decision log): `present`; `fix` once,
  when the cold scores clear the bar and only the critic's no stands in the way; otherwise `reject` and spend the
  budget on a new direction. In Markilo's benchmark 1 of 34 concepts sent back after a failed gate passed later
  (after three rounds); every other pass came from a first look. The skills no longer ask for two rework rounds.
- The concept designer runs on Sonnet (`model: sonnet`), as in every benchmark run; it used to inherit the session's
  model, so a session on Opus ran four Opus designers in parallel. The researcher stays on Sonnet, the critic on Opus.
- The gallery's button is "Send to your agent".

### Added

- Sketch boards in the gallery: directions still at the sketch stage show every sketch at 92, 32 and 16 px with its
  idea and the critic's reading and pick; the user picks one per direction (or none) and `feedback --apply` records
  it. A user's pick wins over the critic's; the critic's reading stays in the notes for the designer. The design skill
  shows the boards before anything is developed whenever the user is there.
- Wordmark-led directions (`concept new --lead wordmark`): the name built from a real typeface with one or two
  letters changed, and the icon cut from the same drawing. One direction is usually wordmark-led; where a category is
  full of pictograms, invented symbols tend to read as UI icons. `verify` writes `review/wordmark-sheet.png` (the word
  at 12–64 px on four grounds) and the critic reads it first for these concepts; the gallery leads with the word.
- `agent-setup --target vscode` and sub-agents for VS Code (`.github/agents`), Codex (`.codex/agents`) and Cursor
  (`.cursor/agents`): the researcher, designer and critic from the plugin's own instructions, each in its own context,
  on the model named with `--model role=<id>` (VS Code takes a preference list; the Codex critic gets high reasoning
  effort). docs/INTEGRATIONS.md says which model each role needs.
- `concept update --reviewer <model>`: the gate reports which model gave the cold scores and whether the gate was
  calibrated on it (Opus: measured; any other: "reviewer not calibrated" in the gate, `concept list` and the gallery).
- Markilo is on npm (`npm install -g markilo`, `npx markilo`), from 0.4.0. The package installs no dependencies
  (everything is bundled) and `prepublishOnly` runs CI and the smoke test.

### Changed

- **The gate takes a second look at the edge of the bar.** Every concept that passed the gate in the benchmark
  through 0.5.0-rc.1 passed with its lowest required score exactly at 6, and the independent judge rejected two of
  those four; around 6.0–6.4 one look flips about half the time. A first look that passes with its lowest required
  score ≤ 6.5, or says yes with one required score in 5.5–6, is now `undecided` (`next: second-look`): two fresh
  critics look at it cold, from the brief and the images alone (`concept update --look … --look-present …`), and the
  majority of the three decides. Thresholds are unchanged. A changed mark clears its looks.
- `finalize` refuses a concept that is not reviewed or undecided, not only a failed one, unless the user chose it
  (`--user-choice`): the designer cannot approve its own work.

- The wordmark board's contrasting faces come from the brief: families are scored by how their traits match the
  brief's personality, values and tone, and each pick is a different kind of face (grotesque, geometric, humanist,
  display, slab, serif; monospace last). It used to be one fixed list — Inter, Fraunces, Sora, Space Grotesk — for
  every brand.

### Fixed

- `decisions.md` logged a critique once per `concept update` call (blind scores and informed feedback are separate
  calls), so every verdict appeared twice; it is logged once per verdict.

### Not added

- A "reads as a UI icon" check. Measured first on 32 labelled sketches from those two projects against 45 generic UI
  icon silhouettes: AUC 0.72, the best match often the wrong icon, similarities 0.30–0.53. Silhouette similarity does
  not see what a stranger reads; that stays the critic's call.

## [0.4.0] - 2026-10-31

Quality and trust: Markilo's design quality is measured instead of claimed. A benchmark runs the installed plugin end
to end on seven realistic products with nobody steering, blind judges rate every critiqued concept from the brief and
the images alone, and the critic's quality gate is applied in code and calibrated against those judges. Every run,
image and score is in `bench/`; the README's "Measured quality" section reports them as they are.

### Known limitations

- Unattended, Markilo rarely reaches its own gate: 4 of the 38 validation runs since rc.5 (on briefs that were still
  untouched holdouts when they ran, 1 of 8). Its best unattended work sits on the line of "presentable": the strict
  Opus judge called the two identities that passed in the last round presentable in 2 of 4 and 0 of 4 looks. Markilo
  is built for working with you; unattended runs measure the floor.
- Around 6.0–6.4 of 10 a single judgment flips about half the time; the gate agrees with the Opus judge about as
  often as the judge agrees with itself (19 of 22 concepts in the last round, 48 of 57 across all runs).
- The design critic asks for Opus. Where an organization's model allowlist blocks it, Claude Code substitutes an
  allowed model and says so; the gate's calibration was measured on Opus only.

### Added

- Benchmark: `scripts/bench.mjs` runs the installed plugin in headless Claude Code on fixture projects
  (`bench/scenarios/`: an independent SaaS, a mobile app, a multi-product family, a developer tool, an online shop, a
  B2B platform and a learning app; holdouts are written before the changes they test). It measures success, the gate,
  checks, originality, exports, time, tokens and cost; `judge` rates every critiqued concept blind (`--times N` takes
  the majority of N looks), `report` writes `bench/results/<version>/`, `refresh` re-measures a kept run and `measure`
  prints the metrics for any workspace. Results for every release candidate are committed.
- The critic's quality gate is applied in code: blind brand fit, distinctiveness and memorability ≥ 6 and a yes to
  "would a senior identity designer present it as is?" (`concept update --blind …`, `--present yes|no:<reason>`).
  `concept list`, `concept update`, `concept show` and the gallery report `gate` (`passed`, `failed`, `not-reviewed`)
  and a `nearMiss`; `finalize` refuses a concept that failed unless the user chose it (`--user-choice "<reason>"`),
  and `brand.json` records the gate.
- Context sheets: `verify` shows the mark in browser tabs, on a home screen next to the collected competitors, in site
  headers and as avatars; the critic's first readings are recorded (`concept update --reads-as`).
- Sketch readiness: `markilo sketches` says which sketches are `ready` for review and gives each problem a `fix` in
  construction units (hairline gaps, failing checks, a near-copy of a collected reference).
- Families sketched as one system: a spec's `members` block gives each product its parameters and colours;
  `sketches` draws master and members on `sketches/family.png` and flags members that read as the same mark;
  `construct --member <name>` builds a product from the same spec.
- `markilo wordmarks`: the name in the concept's face and contrasting ones next to the symbol, measured; `--pick`
  commits one.
- A small version of the symbol for 32 px and below (`construct … --role small`): verify checks it still reads as the
  main symbol; favicons, Windows ICO and target sizes ≤ 32 use it.
- `markilo status` (where the work stands and the next step) and `concept show`.
- Decisions are logged by the toolchain to `decisions.md`: sketch picks, critiques with the gate result, rejections,
  deliverables, approvals and locks.
- `Fits a square icon` check for symbols twice as wide as they are tall.
- Originality evidence counts distinct brands and rates sources (official, store, catalog, unverified);
  `reference dedupe`; copies that add a small element are found by comparing marks without minor parts;
  `similarity calibrate` measures the engine on real logos (24 brands: AUC 0.99, 1.1 % false alarms at review);
  optional `MARKILO_EMBEDDER` hook.
- Product understanding: `research repo` and `research site` extract value proposition, features, audience, surfaces,
  platforms, languages and pricing with sources (stated vs inferred); `profile understanding`; unknowns become gaps.
- Gallery: pins with notes on the mark, side-by-side comparison, `gallery --serve` (127.0.0.1, token) so "Send to
  Claude" saves decisions; `feedback` reads them (`--import`, `--apply`).
- `install-assets --framework auto|next|laravel|flutter|static` with backups; `agent-setup` for Codex, Cursor and other
  agents; `web/favicon-32.png` export.
- `scripts/smoke.mjs`: an empty folder to installed assets with the bundle alone; CI runs it on every OS and on the
  copy that `claude plugin install` produces from the marketplace.

### Changed

- **The gate takes a second look at the edge of the bar.** Every concept that passed the gate in the benchmark
  through 0.5.0-rc.1 passed with its lowest required score exactly at 6, and the independent judge rejected two of
  those four; around 6.0–6.4 one look flips about half the time. A first look that passes with its lowest required
  score ≤ 6.5, or says yes with one required score in 5.5–6, is now `undecided` (`next: second-look`): two fresh
  critics look at it cold, from the brief and the images alone (`concept update --look … --look-present …`), and the
  majority of the three decides. Thresholds are unchanged. A changed mark clears its looks.
- `finalize` refuses a concept that is not reviewed or undecided, not only a failed one, unless the user chose it
  (`--user-choice`): the designer cannot approve its own work.

- The critic gate rests on a cold look: the critic scores each concept from the brief and the images before reading
  the designer's rationale, then adds informed scores as feedback. On 32 benchmark concepts the informed scores
  tracked the Opus judge at Spearman 0.20, a cold look at 0.51 (`bench/results/calibration-rc.7/`). A measured problem
  may still turn a yes into a no; reading the rationale never turns a no into a yes. Concepts reviewed before this
  keep the previous rule (required criteria ≥ 6, average ≥ 6.5).
- The design critic runs on Opus (`model: opus`).
- The sketch review reads every sketch before knowing its idea, strikes clear failures (UI icons, known logos,
  clichés, the product's own object drawn plainly, the name's initial with a cut, a form language that contradicts
  the brief, sketches that do not survive 16 px or are not ready) and sends the strongest sketch left to development;
  `none` only when every sketch is struck. The main agent never overrides a `none`.
- The concept designer lists 6–8 ideas before drawing, names each sketch's visual hook, looks at its board and redraws
  at least once; directions may use the product's own object or the name's initial with a cut at most once each, and
  at least one has no letter and no object. Form language follows the brief's adjectives (warm and handmade, precise,
  calm, bold, premium).
- The construction guide asks for gaps of at least 80 units on 1024 (it asked for 1/24 of the artboard, below verify's
  own failing threshold), frames its worked example as structure rather than a model idea and checks offsets and
  matching widths.
- Judgment criteria are checked against the critic's list and stored under one spelling (`brandFit` → `brand-fit`);
  unknown criteria are refused with the list.
- The brief's `constraints.colors` accepts colour directions in words as well as hex values.

### Changed

- **The gate takes a second look at the edge of the bar.** Every concept that passed the gate in the benchmark
  through 0.5.0-rc.1 passed with its lowest required score exactly at 6, and the independent judge rejected two of
  those four; around 6.0–6.4 one look flips about half the time. A first look that passes with its lowest required
  score ≤ 6.5, or says yes with one required score in 5.5–6, is now `undecided` (`next: second-look`): two fresh
  critics look at it cold, from the brief and the images alone (`concept update --look … --look-present …`), and the
  majority of the three decides. Thresholds are unchanged. A changed mark clears its looks.
- `finalize` refuses a concept that is not reviewed or undecided, not only a failed one, unless the user chose it
  (`--user-choice`): the designer cannot approve its own work.

- The wordmark board's contrasting faces come from the brief: families are scored by how their traits match the
  brief's personality, values and tone, and each pick is a different kind of face (grotesque, geometric, humanist,
  display, slab, serif; monospace last). It used to be one fixed list — Inter, Fraunces, Sora, Space Grotesk — for
  every brand.

### Fixed

- Same-colour layers that touch are merged into one shape instead of leaving a hairline seam; `construct` says so.
- Context sheets no longer draw blank app icons for empty home-screen slots, and light reference marks are shown on a
  dark tile.
- A changed mark no longer keeps the critique, first readings and present-as-is answer of the previous drawing.
- A colour typed without quotes (`--primary #1d4e89`) starts a shell comment; the error now says to quote colours, and
  every example is quoted.
- `research repo .` failed ("Cannot derive a slug"); a concept id that is not a slug gets a suggestion
  (`--id split-s`).
- An absolute path that reaches the workspace under another name (macOS `/var` and `/private/var`, a symlinked home)
  was refused as outside the workspace.
- `construct`'s usage line shows `--role symbol|wordmark|small`.

## [0.3.0-beta.7] - 2026-10-30

### Changed

- **The gate takes a second look at the edge of the bar.** Every concept that passed the gate in the benchmark
  through 0.5.0-rc.1 passed with its lowest required score exactly at 6, and the independent judge rejected two of
  those four; around 6.0–6.4 one look flips about half the time. A first look that passes with its lowest required
  score ≤ 6.5, or says yes with one required score in 5.5–6, is now `undecided` (`next: second-look`): two fresh
  critics look at it cold, from the brief and the images alone (`concept update --look … --look-present …`), and the
  majority of the three decides. Thresholds are unchanged. A changed mark clears its looks.
- `finalize` refuses a concept that is not reviewed or undecided, not only a failed one, unless the user chose it
  (`--user-choice`): the designer cannot approve its own work.

- The wordmark board's contrasting faces come from the brief: families are scored by how their traits match the
  brief's personality, values and tone, and each pick is a different kind of face (grotesque, geometric, humanist,
  display, slab, serif; monospace last). It used to be one fixed list — Inter, Fraunces, Sora, Space Grotesk — for
  every brand.

### Fixed

- Workspaces git-ignore every `research/` capture folder (third-party logos and pages), and older workspaces get the
  new rules the next time Markilo opens them; the research guidance says where downloads belong.

### Changed

- **The gate takes a second look at the edge of the bar.** Every concept that passed the gate in the benchmark
  through 0.5.0-rc.1 passed with its lowest required score exactly at 6, and the independent judge rejected two of
  those four; around 6.0–6.4 one look flips about half the time. A first look that passes with its lowest required
  score ≤ 6.5, or says yes with one required score in 5.5–6, is now `undecided` (`next: second-look`): two fresh
  critics look at it cold, from the brief and the images alone (`concept update --look … --look-present …`), and the
  majority of the three decides. Thresholds are unchanged. A changed mark clears its looks.
- `finalize` refuses a concept that is not reviewed or undecided, not only a failed one, unless the user chose it
  (`--user-choice`): the designer cannot approve its own work.

- Markilo's own identity was redone by running Markilo on itself (`branding/`); README images and the plugin icon are
  unedited exports.

## [0.3.0-beta.6] - 2026-10-30

### Changed

- **The gate takes a second look at the edge of the bar.** Every concept that passed the gate in the benchmark
  through 0.5.0-rc.1 passed with its lowest required score exactly at 6, and the independent judge rejected two of
  those four; around 6.0–6.4 one look flips about half the time. A first look that passes with its lowest required
  score ≤ 6.5, or says yes with one required score in 5.5–6, is now `undecided` (`next: second-look`): two fresh
  critics look at it cold, from the brief and the images alone (`concept update --look … --look-present …`), and the
  majority of the three decides. Thresholds are unchanged. A changed mark clears its looks.
- `finalize` refuses a concept that is not reviewed or undecided, not only a failed one, unless the user chose it
  (`--user-choice`): the designer cannot approve its own work.

- The wordmark board's contrasting faces come from the brief: families are scored by how their traits match the
  brief's personality, values and tone, and each pick is a different kind of face (grotesque, geometric, humanist,
  display, slab, serif; monospace last). It used to be one fixed list — Inter, Fraunces, Sora, Space Grotesk — for
  every brand.

### Fixed

- Privacy: research profiles no longer store absolute local paths (they leaked the user name and folder layout when a
  workspace was committed); paths are kept relative to the project, and `profile tidy` rewrites older profiles.

## [0.3.0-beta.5] - 2026-10-30

### Changed

- **The gate takes a second look at the edge of the bar.** Every concept that passed the gate in the benchmark
  through 0.5.0-rc.1 passed with its lowest required score exactly at 6, and the independent judge rejected two of
  those four; around 6.0–6.4 one look flips about half the time. A first look that passes with its lowest required
  score ≤ 6.5, or says yes with one required score in 5.5–6, is now `undecided` (`next: second-look`): two fresh
  critics look at it cold, from the brief and the images alone (`concept update --look … --look-present …`), and the
  majority of the three decides. Thresholds are unchanged. A changed mark clears its looks.
- `finalize` refuses a concept that is not reviewed or undecided, not only a failed one, unless the user chose it
  (`--user-choice`): the designer cannot approve its own work.

- The wordmark board's contrasting faces come from the brief: families are scored by how their traits match the
  brief's personality, values and tone, and each pick is a different kind of face (grotesque, geometric, humanist,
  display, slab, serif; monospace last). It used to be one fixed list — Inter, Fraunces, Sora, Space Grotesk — for
  every brand.

### Fixed

- Horizontal lockups stand an ink-placed symbol on the wordmark baseline (it no longer hangs below it).

### Added

- `color compare <#hex> <#hex>…`: CIEDE2000 difference and WCAG contrast between colors.

## [0.3.0-beta.4] - 2026-10-30

### Changed

- **The gate takes a second look at the edge of the bar.** Every concept that passed the gate in the benchmark
  through 0.5.0-rc.1 passed with its lowest required score exactly at 6, and the independent judge rejected two of
  those four; around 6.0–6.4 one look flips about half the time. A first look that passes with its lowest required
  score ≤ 6.5, or says yes with one required score in 5.5–6, is now `undecided` (`next: second-look`): two fresh
  critics look at it cold, from the brief and the images alone (`concept update --look … --look-present …`), and the
  majority of the three decides. Thresholds are unchanged. A changed mark clears its looks.
- `finalize` refuses a concept that is not reviewed or undecided, not only a failed one, unless the user chose it
  (`--user-choice`): the designer cannot approve its own work.

- The wordmark board's contrasting faces come from the brief: families are scored by how their traits match the
  brief's personality, values and tone, and each pick is a different kind of face (grotesque, geometric, humanist,
  display, slab, serif; monospace last). It used to be one fixed list — Inter, Fraunces, Sora, Space Grotesk — for
  every brand.

### Fixed

- Lockups place the symbol by its ink rather than its artboard, so the artboard margin no longer widens the gap or
  shrinks the symbol next to the type (horizontal, stacked, compact and social images).

### Added

- `finalize --note "<usage rule>"` (repeatable): usage rules decided at approval appear in the guidelines.

## [0.3.0-beta.3] - 2026-10-30

### Changed

- **The gate takes a second look at the edge of the bar.** Every concept that passed the gate in the benchmark
  through 0.5.0-rc.1 passed with its lowest required score exactly at 6, and the independent judge rejected two of
  those four; around 6.0–6.4 one look flips about half the time. A first look that passes with its lowest required
  score ≤ 6.5, or says yes with one required score in 5.5–6, is now `undecided` (`next: second-look`): two fresh
  critics look at it cold, from the brief and the images alone (`concept update --look … --look-present …`), and the
  majority of the three decides. Thresholds are unchanged. A changed mark clears its looks.
- `finalize` refuses a concept that is not reviewed or undecided, not only a failed one, unless the user chose it
  (`--user-choice`): the designer cannot approve its own work.

- The wordmark board's contrasting faces come from the brief: families are scored by how their traits match the
  brief's personality, values and tone, and each pick is a different kind of face (grotesque, geometric, humanist,
  display, slab, serif; monospace last). It used to be one fixed list — Inter, Fraunces, Sora, Space Grotesk — for
  every brand.

### Fixed

- App marks on a dark brand fill keep the brand's colors (adapted to the fill) instead of dropping to one color.
- Guidelines state what the originality verdict rests on and say plainly when no trademark registry search was done
  (Markdown and HTML).
- A relative `--workspace` is also found from folders inside the workspace.

### Added

- `reference remove`; PNG-in-ICO favicons are accepted as reference marks.
- `lockup --brand --concept` composes a concept's own symbol and wordmark.

## [0.3.0-beta.2] - 2026-10-30

### Changed

- **The gate takes a second look at the edge of the bar.** Every concept that passed the gate in the benchmark
  through 0.5.0-rc.1 passed with its lowest required score exactly at 6, and the independent judge rejected two of
  those four; around 6.0–6.4 one look flips about half the time. A first look that passes with its lowest required
  score ≤ 6.5, or says yes with one required score in 5.5–6, is now `undecided` (`next: second-look`): two fresh
  critics look at it cold, from the brief and the images alone (`concept update --look … --look-present …`), and the
  majority of the three decides. Thresholds are unchanged. A changed mark clears its looks.
- `finalize` refuses a concept that is not reviewed or undecided, not only a failed one, unless the user chose it
  (`--user-choice`): the designer cannot approve its own work.

- The wordmark board's contrasting faces come from the brief: families are scored by how their traits match the
  brief's personality, values and tone, and each pick is a different kind of face (grotesque, geometric, humanist,
  display, slab, serif; monospace last). It used to be one fixed list — Inter, Fraunces, Sora, Space Grotesk — for
  every brand.

### Fixed

- The installed plugin could not load the path engine (`pathkit-wasm` was required at run time from `node_modules`,
  which a plugin install does not have); it is now bundled. A test runs the bundle from a folder with no
  `node_modules` above it.

### Added

- Construction kit: `markilo construct` builds marks from JSON construction specs (primitives, booleans, gaps,
  offsets, fillets, repeats, mirrors, font glyphs, parameter expressions) with Skia PathKit geometry and curve
  refitting; `--vary` builds and ranks parameter variants; construction drawings and `construction.json` are saved
  with the concept.
- Early sketch gate: `markilo sketches` builds a concept's sketch specs onto one board; the critic reviews boards
  before any concept is developed and records `--sketch-pick <id|none>`; designers run in `sketch` and `develop`
  modes, so weak ideas are dropped before the expensive finishing work.
- `markilo deliverables`: suggests the asset groups a product needs from its type and platforms; `export` produces
  the chosen groups by default (`--all` for everything).

### Changed

- **The gate takes a second look at the edge of the bar.** Every concept that passed the gate in the benchmark
  through 0.5.0-rc.1 passed with its lowest required score exactly at 6, and the independent judge rejected two of
  those four; around 6.0–6.4 one look flips about half the time. A first look that passes with its lowest required
  score ≤ 6.5, or says yes with one required score in 5.5–6, is now `undecided` (`next: second-look`): two fresh
  critics look at it cold, from the brief and the images alone (`concept update --look … --look-present …`), and the
  majority of the three decides. Thresholds are unchanged. A changed mark clears its looks.
- `finalize` refuses a concept that is not reviewed or undecided, not only a failed one, unless the user chose it
  (`--user-choice`): the designer cannot approve its own work.

- The concept designer builds every mark from construction specs, explores 3–5 different moves and tunes the winner
  by measured variants; the critic answers "would a senior designer present this?" and concepts that miss the gate
  are rejected instead of shown.
- Review sheets show colors adapted to the dark ground, as exports ship them.
- The balance check allows the optical-centre lift (up to 5 % high) and says which way a mark leans.
- `concept update` takes `--construction`, `--title`, `--direction`, `--rationale` and every palette role
  (`--secondary/--accent none` removes one); committing a new mark clears the previous critic scores.
- Construction specs: params may be expressions over earlier params, `{expr}` works inside `path` data, and
  wordmarks drawn without a font take explicit `metrics` for lockup alignment, and `repeat` exposes the copy index `i`.

## [0.3.0-beta.1] - 2026-10-30

### Added

- Evidence-based originality verdicts (`insufficient-evidence`, `no-conflicts-found`) with confidence levels and a list
  of what would raise them; structured registry search records; finalize gates on originality and failing checks.
- Multi-page site research, `research competitors` (logos/icons collected as references) and `research app`.
- `fonts search` / `fonts add`: ~1,800 open-licensed families from Fontsource into the workspace.
- `render … --compare`: side-by-side sketch comparison; designer agents explore 3–5 sketches before refining.
- Dark-first brands: grounds follow the brand's paper color across gallery, exports, guidelines and checks
  ("Visible on its paper").
- Compact review gallery: decision cards with Keep / Refine / Drop, revision tags and a copyable request for Claude.
- Critic quality gate and calibrated scoring in the design workflow.
- Gallery switches to an approved-identity view after finalize; explored concepts are folded away for reference.
- `logos/overview.png` shows every logo file on the background it is made for, with a `logos/README.md` guide
  (white and black variants are transparent and look empty in file previews).
- Name similarity compares word by word and ignores generic category words ("play", "app", "cloud"…).

### Security

- SSRF-safe HTTP client, symlink-safe file access, SVG sanitizer, XML/image/render limits, kit path containment,
  broader secret patterns, untrusted web text handling.


## [0.2.0] - 2026-10-30

### Added

- `research monorepo`: detects workspace globs (npm/yarn/pnpm/lerna) and conventional folders (products, apps, sites,
  clients, packages…), classifies packages as site/app/client/library/service and brandable or not, and with
  `--register --scan` creates the brands (with `codePaths`) and researches each one in a single call.
- `research repo` without a path scans the brief's `codePaths`; `--max-files` budget (default 25,000, was 6,000) and an
  explicit `truncated` flag.
- Scanner finds icon sets (folders of small SVGs), `*-icon.*` files, icon/logo/brand folders, and design-system / brand
  docs with the colors they mention; these become profile findings.
- `install-assets --project <dir>` installs into another project folder (still a dry run unless `--apply`).

### Changed

- **The gate takes a second look at the edge of the bar.** Every concept that passed the gate in the benchmark
  through 0.5.0-rc.1 passed with its lowest required score exactly at 6, and the independent judge rejected two of
  those four; around 6.0–6.4 one look flips about half the time. A first look that passes with its lowest required
  score ≤ 6.5, or says yes with one required score in 5.5–6, is now `undecided` (`next: second-look`): two fresh
  critics look at it cold, from the brief and the images alone (`concept update --look … --look-present …`), and the
  majority of the three decides. Thresholds are unchanged. A changed mark clears its looks.
- `finalize` refuses a concept that is not reviewed or undecided, not only a failed one, unless the user chose it
  (`--user-choice`): the designer cannot approve its own work.

- CLI prints compact JSON when piped (fewer tokens for Claude); `MARKILO_PRETTY=1` restores indentation.
- `research repo` and `research site` print a digest; the full scan is cached in the workspace (`--full` to print it).
- The `brand-researcher` agent runs on Sonnet.
- Examples are fully synthetic (Tidepool, Lumen, Acme); the repository contains no real customer or product data.
- Skills require each toolchain command as one full `node "${CLAUDE_PLUGIN_ROOT}/dist/markilo.mjs" …` call (pre-approved),
  and never offer to unlock or redesign a locked brand.

## [0.1.0] - 2026-10-30

### Added

- Claude Code plugin with the `design` workflow skill plus `research`, `originality`, `concepts`, `refine`,
  `export`, `gallery` and `audit` stage skills, and `brand-researcher`, `concept-designer` and `design-critic` agents.
- Self-contained marketplace (`/plugin marketplace add cihantopac/markilo`).
- Bundled `markilo` CLI (no install step): workspace and brief management, repository and website research with
  sourced findings, SVG lint/optimize, WASM rendering, outlined wordmarks with real kerning, lockups, OKLCH palettes.
- Originality engine: silhouette IoU under rotation/mirroring, perceptual hashes, structural descriptors, color
  distance, stock-primitive genericity, concept diversity, name similarity and trademark pre-screening plans.
- Quality scorecard: small-size legibility, thin detail, balance, artboard fit, complexity, one-color reproduction,
  contrast and palette separation.
- Asset export for logos, web/PWA, iOS (incl. dark/tinted and Icon Composer layers), macOS (.icns), Android
  (adaptive + themed), Windows (ICO + MSIX assets), social, marketing, design tokens and guidelines.
- Self-contained HTML Brand Preview Gallery with mockups and a feedback export.
- Locked identities that are reproduced byte-for-byte and never redesigned.

[Unreleased]: https://github.com/cihantopac/markilo/compare/markilo--v1.1.3...HEAD
[1.1.3]: https://github.com/cihantopac/markilo/compare/markilo--v1.1.2...markilo--v1.1.3
[1.1.2]: https://github.com/cihantopac/markilo/compare/markilo--v1.1.1...markilo--v1.1.2
[1.1.1]: https://github.com/cihantopac/markilo/compare/markilo--v1.1.0...markilo--v1.1.1
[1.1.0]: https://github.com/cihantopac/markilo/compare/markilo--v1.0.0...markilo--v1.1.0
[1.0.0]: https://github.com/cihantopac/markilo/compare/markilo--v0.4.0...markilo--v1.0.0
[0.4.0]: https://github.com/cihantopac/markilo/compare/markilo--v0.3.0-beta.7...markilo--v0.4.0
[0.3.0-beta.7]: https://github.com/cihantopac/markilo/compare/markilo--v0.3.0-beta.6...markilo--v0.3.0-beta.7
[0.3.0-beta.6]: https://github.com/cihantopac/markilo/compare/markilo--v0.3.0-beta.5...markilo--v0.3.0-beta.6
[0.3.0-beta.5]: https://github.com/cihantopac/markilo/compare/markilo--v0.3.0-beta.4...markilo--v0.3.0-beta.5
[0.3.0-beta.4]: https://github.com/cihantopac/markilo/compare/markilo--v0.3.0-beta.3...markilo--v0.3.0-beta.4
[0.3.0-beta.3]: https://github.com/cihantopac/markilo/compare/markilo--v0.3.0-beta.2...markilo--v0.3.0-beta.3
[0.3.0-beta.2]: https://github.com/cihantopac/markilo/compare/markilo--v0.3.0-beta.1...markilo--v0.3.0-beta.2
[0.3.0-beta.1]: https://github.com/cihantopac/markilo/compare/markilo--v0.2.0...markilo--v0.3.0-beta.1
[0.2.0]: https://github.com/cihantopac/markilo/compare/markilo--v0.1.0...markilo--v0.2.0
[0.1.0]: https://github.com/cihantopac/markilo/releases/tag/markilo--v0.1.0
