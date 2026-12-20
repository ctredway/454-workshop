# 454 Workshop: notes for Claude

Read this first in every session. It's what a new session needs to work on this project safely. The detail is
in `DEVELOPING.md`, `apps/control/README.md`, `apps/design/README.md` and `CHANGELOG.md`.

## What this is

**454 Workshop** is free, open-source (MIT) CNC software for GRBL routers like the Shapeoko and Nomad, in beta:

- **454 Design**: browser CAD with CAM (toolpaths, G-code, job sheets). The page is `design.html`; the CAM
  engine is `cam.js` and `geom.js` beside it.
- **454 Control**: a GRBL sender (connect, home, jog, probe with BitZero and BitSetter, run jobs). The page is
  `index.html`.
- **454 Workshop desktop app**: both, plus the docs, in one Electron app for Windows and Linux (an AppImage)
  (`apps/desktop`), updating itself from GitHub Releases.
- **Website**: https://454workshop.com, with the docs at /docs (Cloudflare).
- **Repository**: https://github.com/ctredway/454-workshop (`main`).
- **Working folder**: `C:\projects\454-workshop`, cloned fresh on 2026-09-29. Two old folders are left over
  and hold nothing GitHub doesn't: `C:\projects\kerf-repo` (the previous clone, from when the repository
  was named `kerf-repo`) and `C:\projects\454-workshop-old` (an unzipped website build mixed with older
  copies of project files). Don't work in either; they can be deleted.

The owner is Clint Tredway, who runs a Shapeoko XXL (VFD spindle, BitSetter, BitZero v2) and a Shapeoko 5
Pro (run from Linux Mint). He's a woodworker, not a git expert: explain git and GitHub steps plainly, and offer to run
them.

**This software moves a spinning cutter.** A wrong depth, a missed lift or a thin tab can ruin work or throw a
part. Correctness beats speed. Prove changes; don't assume them.

## Layout

| Path | What |
| --- | --- |
| `index.html` | 454 Control, **generated** from `apps/control/src` |
| `design.html` | 454 Design, **generated** from `apps/design/src` |
| `cam.js`, `geom.js` | the CAM engine (edited directly) |
| `apps/control/` | Control's sources (`src/`), build (`build.mjs`), tests (`test/`), README |
| `apps/design/` | Design's sources, build, tests (with `test/harness.mjs`), README |
| `apps/desktop/` | the Electron app: `src/main.js`, `src/updater.js`, `scripts/build-app.js`, tests |
| `packages/gcode/src/parser.cjs` | **the G-code parser**, shared: Control's build includes it |
| `packages/grbl/` | a GRBL simulator, for the end-to-end tests |
| `apps/gadgets/` | the website's gadgets (`/gadgets/`): makers that run in the browser and download a file. The parts bin (`parts-bin/`) makes a 3MF with Manifold (`vendor/manifold-3d`, copied in: Cloudflare installs only the docs' packages) |
| `docs-site/` | the docs (Astro Starlight): `src/content/docs/*.mdx`, screenshots in `src/assets/shots` |
| `site/` | the website's landing page and `build.js` |
| `.github/workflows/` | `test.yml` (every push; the desktop app's tests in a Linux job of their own, for socat), `windows.yml` ("desktop build": Windows and Linux builds, one draft release), `codeql.yml` (code scanning, results under the Security tab) |
| `.github/dependabot.yml` | security fixes only, for the libraries in `/`, `apps/desktop` and `docs-site` (routine bumps off) |

## Rules

1. **Never edit `index.html` or `design.html` directly.** Edit `apps/control/src` or `apps/design/src`, then
   run `node apps/control/build.mjs` or `node apps/design/build.mjs`, and commit both. GitHub checks they
   match (`--check`), and the Windows build refuses to build if they don't.
2. **The website zip is for Cloudflare only, never the repository.** Unzipped into the repo, its landing page
   replaces Control's `index.html`, and its built copies (`control/`, `design/`, `docs/*.html`) land beside
   the sources. This has happened twice. The site is built with `node site/build.js` into `site-dist/`,
   which is git-ignored.
3. **Line endings are LF** (`.gitattributes`). The builds read either, but keep files LF.
4. **Versions:** Control's is in `apps/control/src/js/version.js`, Design's in `apps/design/src/js/version.js`,
   the desktop app's in `apps/desktop/package.json`. Bump the right one for any change in behaviour, and add a
   `CHANGELOG.md` entry that says what changed and why, in plain words.
5. **Confirm before anything leaves the machine**: pushing, publishing a release, deleting tags or releases.
   **After every push, check what GitHub made of it** (Clint, 2026-10-23: he doesn't watch the runs himself):
   wait for the runs (`gh run list`, `gh run watch`): `test` (with its `desktop` job), `code scanning`, and for a
   version bump `desktop build`. Tell him plainly whether they passed; a failure is fixed before anything else.
   Then look for code-scanning alerts that push added (`gh api repos/ctredway/454-workshop/code-scanning/alerts?state=open`;
   38 were open on 2026-10-23, from before, untriaged) and Dependabot alerts or pull requests
   (`.../dependabot/alerts?state=open`, `gh pr list`), and say what each means for him. A Dependabot fix is merged
   only after reading it, running the tests on it, and his OK. Ask him about GitHub emails on failed runs or alerts
   since the last session.
6. **Write for woodworkers.** On-screen text and docs are plain and specific: say what happens and what to do.
   Don't blame the connection for errors that aren't connection errors.

## Building and testing

```sh
npm ci                                            # root: the packages, and linkedom for Design's and Control's tests
npm run build                                     # the packages (plugin-api, gcode, grbl)
npm test                                          # package tests, including the parser's golden tests
node --test 'apps/control/test/*.test.mjs'        # Control: parser, job builder, BitSetter, Z nudge, help (needs npm ci)
node --test 'apps/design/test/*.test.mjs'         # Design: file formats and toolpaths, on its real sources
cd apps/desktop && npm ci && npx vitest run       # the desktop app: updater, serial
cd docs-site && npm ci && npm run build           # the docs (Node 22.12 or later)
node site/build.js && node site/serve.js          # the whole website on this computer: http://localhost:8454/
```

- **Design's tests** load its real source files into Node through `apps/design/test/harness.mjs` (Design's
  own markup as the page, linkedom for the DOM, page startup run, drawing a no-op). Its values come from
  another JavaScript context: compare plain copies (`JSON.parse(JSON.stringify(v))`), not the objects.
- **The end-to-end tests** (`apps/desktop/test/e2e.sh`, and the BitSetter and tool-offset variants in
  `DEVELOPING.md`) drive the real app against the simulated GRBL machine. They use `socat` and `xvfb-run`,
  which are Linux tools: on Windows they need WSL or adapting.
- **Running the real app in a test: always give it its own data folder** with `P454_USER_DATA=<folder>`. Electron
  ignores APPDATA, so without it a test run uses the real settings and drawings in %APPDATA%\454 (with the app open,
  a copy in memory; closed, the real ones). `P454_LIST_WINDOWS=<file>` records which windows opened at start.
- **Pause & lift and Resume, end to end, on any computer:** `node apps/desktop/test/e2e-pause.mjs` runs the real app
  with the simulated machine inside Control's page (`e2e-pause-page.js`), no virtual serial port needed. The same
  way can drive other jobs on Windows.
- **Screenshots for the docs**: `cd docs-site && npm run shots` retakes all of them (`SHOTS_ONLY=name` for one).
- **Check that tests can fail.** After writing a test, break the code it covers on purpose and confirm the
  test fails, then restore the code. Several tests here passed for the wrong reason until checked this way.
- **Prove refactors.** Moving code without changing behaviour was proven byte for byte (the source splits)
  or by running old and new side by side on many inputs (the job builder). Keep doing that.

## Releases (the desktop app)

1. Set the new version in `apps/desktop/package.json` (a suffix such as `-beta.13` makes a pre-release,
   offered only on the app's **Beta** update channel), commit, and push to `main`. From 2026-10-24 the versions are
   **0.7.0-beta.N** (Clint: "move the version to 0.7.0 from this point forward"; he chose beta numbers from 1 again).
2. The Windows workflow builds it and **drafts** a release with the installer, zip, `latest.yml` and blockmap.
   It creates **no tag**: GitHub creates the tag when the draft is published.
3. **Publish that draft.** Never create a release by hand: a hand-made release has no files, and installed
   copies can't update from it.

Why the tag waits: installed copies find updates through GitHub's release feed, which lists every tag. A tag
without a published release looks to them like a newest release with nothing in it, and they stop there.
(`gh release list`, `gh release view vX`, and `gh release edit vX --draft=false` publish from the command line.)

## How it behaves, on purpose

- **The menu bar is File, Edit, View, Window, Help**, with **Tools** after View in Design (`apps/desktop/src/app-menu.js`, built again whenever
  another window comes to the front). A menu item asks the page (`menuDo` in each app), which does what its
  button or keys do and nothing while a dialog is open. Keys the pages handle are shown, not registered.
  Design's Edit items are the drawing's (`menuEdit` in `shortcuts.js`); with the focus in a text box the page
  answers `'text'` and `main.js` does the box's own cut, copy, paste, delete or select all. Design's Tools items are
  `'tb:'` and a toolbar button's name in `PANEL_BTNS`; a test holds the menu to the toolbar, so a new tool on the
  toolbar must be added to the menu too. Clint chose Tools over a longer Edit menu (2026-10-20).
- **Design's tools are in a ribbon across the top** (Design 0.170.0, Clint 2026-11-21, chosen from a clickable mock-up): tabs
  Home, Draw, Modify, Arrange, Guides, each in labelled sections with the tool's name under its icon and an (i) per section;
  it folds to its tabs. A new toolbar button goes in `PANEL_BTNS`, a section of `RIBBON_TABS` and `RIBBON_NAMES` (move.js),
  and its section's help row in `HELP_ICONS`; `ribbon.test.mjs` checks every button is there once. Layers are a tab of the
  right-hand panel, beside Toolpaths (`rightTab`).
- **An AI may read the drawing, never change it** (Clint, 2026-12-19; Claude first): `aiRead` in Design's `ai-read.js` has four
  requests, answered by `apps/desktop/src/ai/ai-access.js` over a named pipe to `claude-helper.js`, which Claude runs (the
  `.mcpb` extension, `scripts/make-extension.js`). Off until File > AI access turns it on. Nothing in it may change a drawing,
  work out a toolpath, or reach 454 Control: adding anything that does is Clint's decision. Next, if he keeps using it: a
  picture of the drawing, and the docs.
- **Nothing interrupts a job.** A new version shows as a notice in Control's and Design's headers
  (`apps/desktop/src/renderer/update-badge.js`), never a window; **Restart to update** is refused while
  454 Control's `machineBusy()` is true. The menu's Check for updates… asks in windows, which wait for it.
- **Passes go down in steps of Per pass, the last taking what's left** (`passCount`, `passDepths` in `cam.js`;
  `tpPassCount` in Design's `toolpath-passes.js` must agree, and a test holds them together). A division a
  hair over a whole number (19.05 / 6.35) doesn't add a pass. The editor's Passes row shows every depth.
- **Profiles and pockets ramp in by default** (4× the cutter's diameter, at least 4 mm, or a set length);
  A ramp runs as fast as the feed allows with the bit coming down no faster than the plunge rate (`rampFeeds` in
  `cam.js`; **Ramp, slowly** keeps the plunge rate), and every sloping move down is held to that. **Ramp in: Plunge** goes straight down. A profile that ramps uses only its lead-out. (`tpRamp` in
  `toolpath-generate.js`; the CAM engine takes ramp length 0 as a plunge.)
- **Copy and paste bring dimensions** (`clipboard.js`): a dimension whose shapes were all copied is pasted
  measuring the copies; one to a shape left behind stays. Ctrl+V pastes at the pointer, Ctrl+Shift+V in place.
- **Sheets are separate from layers** (`sheets.js`): `DOC.sheets` lists them, each shape has `e.sheet`, each
  toolpath `tp.sheet`, and one sheet is shown at a time (`entOnSheet`, `tpOnSheet`). Sheets share one drawing
  space, so anything that looks at "the other shapes" must skip other sheets'. Save G-code saves the shown
  sheet only. All sheets use Job setup's material. A drawing with no sheets, or one, is a single job.
- **VCarve text is placed, not read as plain outlines** (`crv-text.js`): a `.crv` keeps each letter's outline
  centred on zero, with its advance, kerning and centre beside it, lines and words above, and a box and matrix
  for the block. Straight text (left, centred) and text on a curve are placed; anything not yet checked
  against a VCarve DXF export is left out and named. The material is two corners (`crvMaterial`), not a size.
  A shape can be one span (a lone line or arc), and is open unless its last span ends where its first starts;
  a block of text's own baseline or curve is part of the text, not a shape.
- **Carbide Create projects open** (`c2d-import.js`, `c2d-toolpaths.js`): both file kinds (SQLite database of
  zlib-packed JSON; older, one JSON text). A toolpath is converted only when its meaning is known from real
  files; otherwise it's left out and named. Don't add a mapping from a guess: get a file and its G-code.
- **File → Open recent** (the desktop app, `design-files.js`): the last ten projects opened, dropped or saved,
  in `design-recent.json` in the app's data folder. The page may reopen only a file on that list. The menu is
  built again whenever the list changes.
- **Design asks before closing an unsaved drawing** (not saved to a file since it changed; `unsaved.js`):
  the desktop app asks Save… / Don't save / Cancel, for the window, a quit and a restart to update.
  Don't save, New, or opening another drawing puts it aside; File → Recover last drawing brings it back.
- **The job builder** (`apps/control/src/js/job-builder.js`, tested) adds: a spin-up wait after every M3 **or
  M4** (default 7 s; a saved setting is never lowered), a lift before a spindle stop (never downwards), at a
  tool change a lift, a stop, and a restart if the file assumes the spindle is running, and at the end lift,
  stop, back to XY zero, park, with the file's M2 or M30 last.
- **Only about 4 s of a job is queued at the machine** (`JOB_AHEAD_MS` in `job-run.js`, from the parser's times,
  topped up on each status report), so a Z nudge or anything Control puts in the job lands in seconds; sent as fast as
  the controller took it, a nudge on 19-second surfacing rows landed 4 minutes later. The Z readout adds the nudge
  the controller has taken (`zShown`): the controller reports its work position without its tool length offset.
- **Every job starts with feed, spindle and rapid at 100% and no Z nudge** (`overrides.js`). The nudge lives in
  the controller's tool length offset (G43.1), so it's taken off when the job finishes; left on, it shifts the
  next job with the panel reading Z +0.00 (a square cut 1 mm shallow that way). **Keep for the next job**
  carries them over, and the next job asks first. Never send a line between Start and the job's first line:
  its answer would be counted as the job's.
- **Setting Z zero cancels the controller's tool length offset (G49) first**, by every route, so an old
  BitSetter offset can't be built into the new zero. (One once made a job cut 20 mm too deep.)
- **The BitSetter searches fast** (the speed that coasts at most 0.5 mm, from `$122`), then measures slowly.
- **A tab's thickness and length are the material it leaves**: thickness from the bottom of the material, length
  along the middle of the cut (the cutter stays up over the length plus its diameter). New toolpaths start with
  the last tabs used (`cutTabsStart`; 1.5 mm thick before any). Tabs are **Flat**
  or **3D (tapered)**. Added tabs go in the middles of straight edges, longest first (`Cam.edgeTabPoints`; evenly round a
  curve), and a cut with leads starts between two tabs (Clint, 2026-12-20). Profiles sit at the cutter's radius, padded by up to 0.011 mm on purpose (never closer).
- **The gadgets follow their designs exactly** (`apps/gadgets`): the parts bin is Clint's SolidCraft TrayConfigurator
  (2026-10-17), feature for feature, checked against the volumes SolidCraft measured. A change to its shapes is a
  change to that design: ask Clint. Its tests also check that inserts drop in and trays stack and interlock.
- **Shapes in a toolpath are cut a short way round** (`Cam.routeOrder`: nearest next from X0 Y0, then untangled),
  shapes inside others first, for drilling, chamfers and profiles (`tpOrderLoops`); not in the order picked. **Lift inside a
  part** (Job setup, `DOC.stock.hop`, `toolpath-hops.js`): moves that stay inside a part an Outside profile cuts out lift
  only that far; everything else 6 mm. Off unless set.
- **Make toolpaths** (`auto-toolpaths.js`, the wand in the Toolpaths panel) proposes and Clint adds: holes through, round
  holes a library bit fits drilled, parts out with the last tabs, the last bit used; what it can't decide is left out and
  said. It never adds without his OK. His rules (2026-10-26): ask before changing what it makes.
- **Tools are set up in panels, not typed codes** (Clint, 2026-10-26: "I want to start making tool dialogs for most of the
  tools"). Offset, Mirror, Fillet corners, Array (`array-panel.js`), Rotate (`rotate-panel.js`) and Copy (`copy-panel.js`) have one; the drawing tools (Rectangle, Circle, Ellipse, Polygon, Star) share one that stays open while the tool is (`shape-panel.js`), where a size set makes each click place one: a floating panel beside the drawing (the
  `.mirSlot` rows), the shapes clicked while it's open, a dashed preview, what's wrong said in it with OK off. Typed codes
  may stay as a shortcut that fills the panel in. More tools are to follow, one at a time.
- **Dimensions remember which edge they measure** (a rectangle's side, an outline's segment), not a point.
- **Construction lines stay attached** to the point each end was snapped to (`e.a1`, `e.a2`, `line-attach.js`; snap
  points are features of their shapes, `snapFeatures` / `snapFeatureAt`). **Mirrored copies stay mirrored** unless the
  Mirror panel's box is unticked (`mirror-keep.js`, `op: 'mirror'` in `DOC.keeps`). Both let go when the follower is
  changed by itself.
- **Keep lined up** (`keep-lined-up.js`, `DOC.keeps`): with it on, Align, Concentric and Same width / height / size also
  link each shape to the last one picked (or the material). A link is put back in line after every change (`persist`) and after every step the History bar does again,
  so steps after it work on the shape where it's kept. Shape to shape only, by the box round each shape; constraints
  within an outline (parallel, tangent...) are the next stages, offered to Clint (2026-10-23).

## Open items

- **Before version 1.0: the Edit menu** (Clint, 2026-10-20): filled out for Design in Design 0.143.0, and the
  tools went into a Tools menu instead (0.144.0). Check again before 1.0 that every edit and tool is in a menu.
- **Offered, not done:** publishing beta releases automatically instead of as drafts.
- **Next restructuring steps:** tests for Control's status parsing, time estimates and recovery; for Design,
  nesting and the geometry operations; the small quirks each README lists from the byte-identical splits.
- **Linux (beta.46):** built and tested against the simulator. **At a real machine:** Clint connected to his
  Shapeoko 5 Pro from Linux Mint on beta.56 (2026-10-20), through the port chooser, and it "worked very well"; by
  2026-10-29 he had run two whole jobs on Linux, on the 5 Pro. Not yet tried on Ubuntu 24.04 as a normal user (the launcher's --no-sandbox
  path was tested as root only). A Raspberry Pi (arm64) build was offered, not done.
- **Proven at Clint's machine** (as of 2026-10-29): Pause & lift and Resume, tabs, whole jobs from Linux; he uses Design
  daily, and most changes come from what he runs into. **Not yet:** anyone else. Installer downloads are 1–3 per
  release (Clint's own), so other machines, settings and ways of working are untested; outside testers are the
  biggest gap. Releases are to slow down as the changes settle (Clint, 2026-10-29). Code signing is on his list soon.
- **Control gaps worth having** (compared with ncSender, 2026-10-19, which is grblHAL-only and so doesn't run a stock
  Shapeoko; in this order): 1. BitZero XY and corner probing (XYZ), and centre-finding in a hole, as Carbide Motion
  does (waiting on Clint's caliper measurements of his plate); 2. probe a crooked edge and rotate the job to it;
  3. Quick actions that run on job start, end or tool change: set aside, as no stock Shapeoko board brings out an
  output for a dust-collector relay (Clint's is manual); a job-start checklist was offered instead; 4. gamepad
  jogging: done (Control 0.36.0, not yet tried with a real controller); 5. laser mode ($32, J Tech lasers);
  6. surface mapping for V-carving uneven boards. Maybe later: grblHAL, a Mac desktop app, translations. Not for us: network connections,
  tool changers, 4th axis. Control already checks the work area and the machine's travel before a job.
- **Later:** code signing (Windows shows a SmartScreen warning), GitHub Sponsors,
  and seeing the Shapeoko 5.1 Pro connect for real (Control should name it "Shapeoko 5 Pro 4×4, ballscrew Z").
