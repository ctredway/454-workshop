# 454 changelog

What changed, and why. Newest first. Behaviour that affects the machine is marked **(machine)**.

Kept alongside the docs: every change to how either app behaves goes here in the same pass as
the code, so the reasoning isn't lost.

**Guiding principle:** follow Carbide Motion's process step for step (when you're prompted, what
you press, when the machine moves), so people's habits stay safe. 454's extra safety lives in
quiet guards that don't change that process; any unavoidable difference is flagged in the docs.

---

## The 454 logo

- **454 Workshop: the logo with WORKSHOP underneath** (`docs/images/logo-workshop.svg`), in the logo's blue with the
  same white edge, lettered in Russo One (chosen by Clint, 2026-10-20) and turned into outlines so it needs no font.
  WORKSHOP sits close under the 5, and one white edge goes round both (Clint, 2026-10-21).
  It's at the top of the README, in the website's header (where it replaces the logo and the word Workshop), cut as
  the hero's toolpath (WORKSHOP is cut letter by letter after the 454; the cut runs a little faster so it doesn't take
  longer), and in the docs' header beside "docs". `node docs/images/make-logo-workshop.cjs` makes it again.
- **Your logo throughout**, traced from the PNG into a crisp SVG (checked against the original: the only
  differences are the PNG's soft edges). Two colours: the logo blue #0083ff and its white outline.
- **The website:** in the header beside "Workshop"; the hero now cuts **your logo** on a wide gridded plate
  (dashed outlines, then each piece traced by the cutter, then the finished logo fills in; still for
  reduced motion); beside the "Why 454?" story; the browser-tab and home-screen icons; and a new
  link-preview picture for sharing. The site's blue is now the logo's: #0083ff for the logo, the main
  button, the Beta badge and the hero, and a lighter #52abff for links and small text (7.3:1 on the page).
- **The app:** the program, taskbar and window icons; the About window (whose accent is now blue); and the
  headers of Control, Design and the docs, with the app's name in white beside the logo.
- **Icons per size:** the full logo from 48 px up; at 16 to 32 px, where a wide logo becomes a sliver,
  the 5 with its ring, which stays recognisable.

## 454 Workshop (the desktop app, in testing)

### 0.7.0-beta.13 — tabs in the middles of straight edges
- Includes Design 0.177.0 **(machine)**: added tabs go in the middles of straight edges, longest first (evenly round a
  curve), and a cut with leads starts between two tabs instead of on one.

### 0.7.0-beta.12 — Claude can look a job over, reading only
- Includes Design 0.176.0: File → AI access lets Claude read the open drawing, its toolpaths and Design's warnings. Off
  until it's turned on, and it can't change anything or reach 454 Control.
- Includes Design 0.175.2 and Control 0.42.1: fixes from GitHub's code-scanning alerts.

### 0.7.0-beta.11 — leads and ramps leave the tabs whole
- Includes Design 0.175.1 **(machine)**: a lead in or out stays above any tab it comes to (a finishing pass with a lead
  that started at a tab cut it right off), and a ramp ending just inside a flat tab lifts at its edge.
- Library updates: semver 7.8.6 in the app's lock file (Dependabot alerts 107 and 108).

### 0.7.0-beta.10 — a Nest step can be changed on the History bar
- Includes Design 0.175.0: a Nest step keeps its settings, and Change… on the History bar lays the parts out again with
  new copies, spacing, edge margin, rotation or As many as fit.

### 0.7.0-beta.9 — Nest: copies as typed, and As many as fit
- Includes Design 0.174.0: Copies of each in the Nest panel takes effect as it's typed (it needed Apply to all pressed,
  and without it each part was nested once), and As many as fit fills the material and says how many fit.

### 0.7.0-beta.8 — saved materials and New from template
- Includes Design 0.172.0 and 0.173.0: saved materials in Job setup (a board's size, thickness, XY zero and Z zero, picked
  for any drawing), and New from template (a saved drawing opened as the start of a new, untitled one).
- **File → New from template…** in Design's menu. The template is read through a file window of its own, kept off Open
  recent and off the files Save may write to, so it can't be saved over by mistake.

### 0.7.0-beta.7 — tabs stay with their shapes
- Includes Design 0.171.0 **(machine)**: tabs and start points stay with a shape that's moved, turned, mirrored or
  resized; each outline of a group or text gets its own tabs; tabs that run together are asked about before saving; a
  shape left behind inside one that was aligned or resized is said; an SVG dropped in is vectors.
- The installers' build uses minimatch 11 where it asked for 9 or 10 (a security fix, Dependabot alert 94; build only, not
  in the app). The two packagings compared: the same files but for package.json, which gained the setting.
- And with cross-spawn 7.1.2 and tar 8 (alerts 95 and 96, build only too): proven the same way, with the build's downloads
  fetched and unpacked again.

### 0.7.0-beta.6 — the tools in a ribbon across the top
- Includes Design 0.170.0: the tools are in a ribbon of tabs across the top of the drawing (Home, Draw, Modify,
  Arrange, Guides), with each tool's name under its icon; it folds to its tabs. Layers moved to a tab beside Toolpaths.

### 0.7.0-beta.5 — Back to Jog, and electron-builder 26
- Includes Control 0.42.0: Probe… on the Jog & zero panel opens the BitZero panel with **← Back to Jog**.
- The installers are built with electron-builder 26 (was 25), for security fixes in tar, app-builder-lib and
  builder-util-runtime (Dependabot). Checked before merging: on Windows the packaged app bundles the same library
  versions as beta.4, lists serial ports, and beta.4 found and downloaded an update built with 26 (checksum OK); on
  Linux the AppImage ran a job against the simulated machine. The Windows installer is about 6 MB larger (packing
  only) and now carries elevate.exe.
- The root's test tools are vitest 5, with Node 22's type definitions (`@types/node` ^22), which vitest 5 asks for.

### 0.7.0-beta.4 — tool panels, Make toolpaths, drawings keep their units
- Includes Design 0.161.1 to 0.169.1: Array, Rotate, Copy and the drawing tools (Rectangle, Circle, Ellipse, Polygon,
  Star) are set up in panels, with a dashed preview, in place of typed codes; Array does rows and columns; Make
  toolpaths proposes toolpaths for a drawing; a drawing keeps its units; dimensions stay on their edges after Fillet
  corners; Fit fits what's drawn; Extend works on joined shapes; and fixes to History ids and remembered settings.

### 0.7.0-beta.3 — construction lines and mirrored copies that follow, Shift+D, a tidier prompt bar
- Includes Design 0.160.0 to 0.161.0: construction lines stay attached to the points they were drawn from; mirrored
  copies stay mirrored (Mirror's new box, ticked by default); the prompt bar sits above the History bar and goes away
  with no tool chosen; dragging a dimension's value isn't a History step; Shift+D shows or hides the dimensions.

### 0.7.0-beta.2 — Electron 42
- **Electron 33 → 42** (Dependabot #6, done by hand so the lock file kept the app's version): Electron 33 is no longer
  given security fixes, and Dependabot flagged a high-severity one (compromised eMudhra intermediate certificates)
  among others.
- Includes Control 0.41.1: Control works on a computer without 3D graphics, saying the 3D preview can't be shown.
  GitHub's Linux build found it: Electron 42 no longer falls back to software 3D there, and Control's start-up stopped
  at the preview. The build now prints the pages' logs when its packaged job fails, and reads console messages the
  way Electron 42 gives them.
- Checked before release: the desktop app's tests (113 pass; the serial test runs on GitHub, needing socat); Pause &
  lift and Resume end to end in the real app against the simulated machine (`e2e-pause.mjs`); the app started with
  nothing in its log; 45 of the docs' 46 screenshots taken on it, looking as they did (cam-inlay fails on Electron 33
  too: the screenshot script, not the app). Not checked here: the installer (electron-builder needs Windows'
  Developer Mode on this computer; GitHub builds it), a real serial port, and the Linux AppImage.

### 0.7.0-beta.1 — 0.7.0 from here on; a shorter way round the holes, and a lower lift inside a part
- **The version moves to 0.7.0** (Clint, 2026-10-24), still a beta: betas count again from 1 (0.7.0-beta.2 next), and
  installed copies on the Beta channel update to it as usual (0.7.0-beta.1 comes after 0.6.2-beta.67).
- Includes Design 0.159.0: drilling, chamfers and profiles cut their shapes a short way round, shapes inside others
  first, not in the order picked (the rapids on Clint's arm inserts went from 9.1 m to 5.3 m); Job setup's Lift inside
  a part lifts less between cuts inside a part. **(machine)**

### 0.6.2-beta.67 — Keep lined up, Concentric and Same size
- Includes Design 0.157.0 and 0.158.0: with Keep lined up on, the Align buttons keep shapes lined up when something
  changes (a dimension, a parameter, a History step, a drag, the material); Concentric, and Same width, Same height and
  Same size, done once or kept.

### 0.6.2-beta.66 — the Z nudge lands in seconds, and the readout shows it
- Includes Control 0.41.0: only about 4 s of a job is queued at the machine, so a Z nudge lands in seconds (it took
  minutes on long surfacing rows); the Z readout includes the nudge.

### 0.6.2-beta.65 — the Z nudge moves Z
- Includes Control 0.40.1: the Z nudge moves Z on a file that gives the depth once (a surfacing pass), and is in
  millimetres in inch files.

### 0.6.2-beta.64 — Resume that carries on where it stopped, greyed-out moves, Z to +6 mm, and dimensions that survive
- Includes Control 0.39.0, 0.39.1 and 0.40.0: Z to +6 mm goes to 6 mm above Z zero; Resume after Pause & lift
  carries on from the line it stopped at (it went back to the start of the cut), waits for the lift, and says when
  there’s nothing to resume; every move is greyed out while the machine moves on its own; no spindle speed in Adjust
  for a router.
- Includes Design 0.152.0 to 0.156.1: ramps at the cutting feed; dimensions show their value and the parameters are
  listed as you type; a thickness or depth no machine could cut is asked about; dimensions survive Fillet, Trim, Join
  and Explode; the open file and whether it’s saved in the header; no note on the History bar when you’ve gone back.
- Code scanning (CodeQL), Dependabot security fixes, and the desktop app’s tests on every push.
- **Window → Open at start** chooses which app opens when 454 Workshop starts, on each computer (start-with.json in
  the app’s data folder): Clint, 2026-10-23, Design on his laptop, Control in the garage. Design until one is chosen,
  as before. (start-with.test.mjs, 3 tests; app-menu.test.mjs; in the real app, Control chosen opened Control, and
  Design or nothing chosen opened Design.)
- **Tests get a data folder of their own** (P454_USER_DATA): Electron takes no notice of APPDATA, so in-app test runs
  pointed at a scratch folder used the real one. With 454 Workshop open, as it was, they worked on a copy in memory and
  nothing was changed (checked: the saved settings are Clint’s own); closed, they would have used the real settings.

### 0.6.2-beta.63 — History steps that follow parameters, an easier History bar, and left-out toolpaths shown faint
- Includes Design 0.149.0, 0.150.0 and 0.151.0: steps on the History bar (offsets, fillets, arrays) can follow
  parameters, Array is on the History bar, and the bar has an icon, a marker to drag, and right-click to delete a
  step or the steps after the marker.
- Includes Control 0.38.1: toolpaths left out of a run show faint in the preview.

### 0.6.2-beta.62 — Pause & lift, Z +6 mm, a clearer Adjust panel, and a new thickness done right
- Includes Design 0.148.1: a new material thickness is worked out with the Working panel up, and with Z zero at the
  bottom every toolpath follows it (only through cuts did).
- Includes Control 0.37.2 and 0.38.0: Pause & lift lifts (Control does it, not the firmware), Z +6 mm moves, and the
  Adjust panel is four labelled rows. (The first beta.62 draft, without 0.38.0, was deleted unpublished.)

### 0.6.2-beta.61 — the right feed after the BitSetter, inch files, and the Windows icon
- Includes Control 0.37.1: a toolpath run after left-out ones, or after a tool change, cuts at the file's feed, not
  the BitSetter's 40 mm/min; and Control's own moves stay in millimetres in and after files in inches.
- Clint: "the app icon for windows only shows the 5 of the logo but the app icon on linux shows the whole logo."
  The Windows icon's 16, 24 and 32 px sizes, the ones on the taskbar, in title bars and small desktop icons, were
  drawn from a close-up of the 5 (`build/icon-small.svg`, now removed). Every size is now the whole logo, made from
  `build/icon.svg` by `build/make-icon.cjs`. Checked by reading each size back out of the new `icon.ico`.

### 0.6.2-beta.60 — run only some of a file's toolpaths
- Includes Control 0.37.0: the Toolpaths tab has a Run tick box on each toolpath, and Start runs only the ticked
  ones, putting the machine back in step (lift, tool change if needed, to the start, spindle on) before each one
  that follows a left-out one.

### 0.6.2-beta.59 — Change tool measures the new bit; dimensions can be dragged out of the way
- Includes Control 0.36.1: Change tool in the jog panel measures the new bit even when no BitSetter reference was
  taken, by measuring the bit that's in first. (The first beta.59 draft, without this, was deleted unpublished.)
- Includes Design 0.148.0: with the Select tool, drag a dimension's value to move it. A distance's line moves out to
  the side with extension lines back to the edges; a diameter or radius gets a leader. It follows the shapes.

### 0.6.2-beta.58 — handles as in VCarve, and midpoints you can see
- Includes Design 0.146.0: selecting shows the scale handles straight away, and clicking a selected shape again
  switches to rotate handles (and back), as in VCarve.
- Includes Design 0.147.0: every side of a shape has a midpoint to snap to, shown as a triangle and the word Midpoint.

### 0.6.2-beta.57 — a change made back in the history keeps the steps after it
- Includes Design 0.145.0: going back on the History bar and changing something puts the change in there, as in
  Fusion; the steps after it stay, and are done again on top of it going forward (red if one can't be).

### 0.6.2-beta.56 — the port chooser names the machine
Clint, on Linux Mint: "I cannot tell what device is the cnc machine, but if I do lsusb it shows up with Shapeoko in
the name." The list showed each port's path only, the machine's /dev/ttyACM0 among the 32 /dev/ttyS ports built
into the PC; and with a long list, Cancel scrolled away.
- **Each port by its name**, from the operating system: on Linux the USB id lsusb's name comes from
  (`usb-Carbide_3D_Shapeoko_5_Shapeoko5Pro-if00` is **Carbide 3D Shapeoko 5**), on Windows the device's name.
  Its path is under it, smaller (`src/machine/port-names.js`).
- **The machine first, chosen, and marked** "this looks like your machine": a port whose name or maker says
  Shapeoko, Carbide or Nomad. Other USB devices next.
- **Ports built into the computer** (not USB, never the machine) are under **Show all ports**, unless there's
  nothing else. ttyACM and ttyUSB ports count as USB even when Linux's details can't be read.
- **Only the list scrolls**: the title and Cancel stay in view, however many ports there are. Escape cancels.
- **Proven:** 7 tests, with Clint's Shapeoko 5 Pro's real id; each check broken on purpose and failed. In the app,
  with a pretend Linux Mint list (P454_SERIAL_LIST, for tests): the Shapeoko first and chosen, the 32 built-in
  ports hidden, and with 45 ports shown, the list scrolling and Cancel on screen.

### 0.6.2-beta.55 — a moved curved outline is drawn where it is
- Includes Design 0.144.1: a curved outline (such as one made with Join), moved, was still drawn where it had been.

### 0.6.2-beta.54 — a Tools menu
- Includes Design 0.144.0: in 454 Design, a Tools menu after View, with every toolbar tool in the toolbar's own groups.

### 0.6.2-beta.53 — the Edit menu edits the drawing
- Includes Design 0.143.0: in 454 Design, Edit holds Undo, Redo, Cut, Copy, Paste, Paste in place, Duplicate, Delete,
  Select all, Group and Ungroup, on the drawing (they used to be the browser's, which act on text boxes only).

### 0.6.2-beta.52 — jog with a game controller
- Includes Control 0.36.0: an Xbox-style game controller as a pendant (Settings → Accessories), jogging and stopping
  only.

### 0.6.2-beta.51 — the History bar as icons
- Includes Design 0.142.1: each step on the History bar is its tool's icon, with its name on hover.

### 0.6.2-beta.50 — the History bar: a design timeline, as in Fusion
- Includes Design 0.137.0: the History bar, every change a named step, kept with the drawing in its file.
- Includes Design 0.138.0: change a step by double-clicking it, and the steps after it are done again; a step that
  can't be turns red and is skipped.
- Includes Design 0.139.0 to 0.141.0: fillets (one corner and all), offsets, Mirror, Weld, Subtract, Intersect, Join,
  Explode, Trim, Extend, moves, resizes, rotations, the selection's handles and points moved follow a changed step;
  Undo takes back a change to a step.
- Includes Design 0.142.0: a new or opened drawing starts its own history.
- The desktop build now also starts when Control, Design or the CAM engine change, not only the app's own files:
  a fix pushed while a version waits to be released goes into its draft (one already drafted or released builds
  nothing). Beta.50's first draft was built without Design 0.142.0, deleted, and built again this way.

### 0.6.2-beta.49 — the Inlay wizard; a Working panel; undo without the wait
- Includes Design 0.135.0: the Inlay wizard (both halves from the bits chosen first, the plug on a sheet of its
  own, in groups), the + key for a new toolpath, and the Working panel for slow work.
- Includes Design 0.136.0: the toolpath editor works nothing out until Create or Update; Create checks the shapes
  first; undo and redo use toolpaths already worked out; the Working panel for Make editable, templates and
  opening drawings.
- Includes Control 0.35.0: "Loading…" while a big G-code file loads.

### 0.6.2-beta.48 — V-carving with a tapered ball nose; flat and ball tips stay inside the walls
- Includes Design 0.134.0 **(cutting)**: a tapered ball nose is carved with its ball; where a V-carve climbs to a
  corner, a flat or ball tip no longer cuts past the walls; Preview in wood shows sloping cuts as deep as they are.

### 0.6.2-beta.47 — Fillet corners, toolpath groups, and choosing a material by clicking it
- Includes Design 0.131.0: **Fillet corners** rounds every corner of the selected shapes at once, and rings in red
  any it can't do.
- Includes Design 0.132.0: **toolpath groups**.
- Includes Design 0.133.0: in the tool library, the material is chosen by clicking it in a tool's feeds and
  speeds, not from a dropdown.

### 0.6.2-beta.46 — a Linux version
- **454 Workshop for Linux**, as an AppImage (`454-Workshop-<version>-linux-x86_64.AppImage`, 64-bit Intel and AMD):
  one file that runs on most Linux systems without installing, and keeps itself up to date like the Windows
  version. Settings, tools and drawings are kept in `~/.config/454`. New: tried against the simulated machine,
  not yet at a real one.
- **The release build makes both.** The workflow (`windows.yml`, now called "desktop build") builds the Windows
  installer and zip and the Linux AppImage on GitHub's machines, and drafts **one** release with both and their
  update files (`latest.yml`, `latest-linux.yml`). Before it does, the AppImage runs a real job against the
  simulated machine and Design saves a toolpath (`test/e2e-packaged.sh`); a failure stops the release.
- **It starts on Ubuntu 24.04 and later.** There, AppArmor stops an AppImage from using what Chromium's sandbox
  needs, and an Electron AppImage quits at once ("The SUID sandbox helper binary was found, but is not configured
  correctly"); the usual advice is to start it with --no-sandbox by hand. The AppImage now starts through a small
  launcher (`scripts/linux-launcher.sh`, put in place by `scripts/after-pack.js`) that does that only where the
  sandbox can't work: AppArmor restricting it, user namespaces switched off, or running as root. The app's
  windows only show its own pages, and links elsewhere open in the web browser. Tested (`linux-launcher.test.mjs`,
  5 tests, broken on purpose 4 ways, all caught), and for real: run as root with nothing added, the AppImage
  quit at once before, and ran a job after.
- **Updates on Linux, tried for real:** an AppImage of version 9.9.1, pointed at a local update server offering
  9.9.2, found it, downloaded it, replaced its own file with it on Restart to update, and started as 9.9.2.
- **The guides** say how to install it (make it runnable; the `dialout` group for the USB port; `libfuse2` on
  newer Ubuntu), and the website offers **Download for Linux** once a published release has an AppImage.

### 0.6.2-beta.45 — long jobs: the computer stays awake; a tidier Machine tab; Change tool
- **(machine) The computer stays awake while the machine is busy:** a job, a probe, a jog or a quick action running,
  the spindle on, or the machine moving. A PC that sleeps partway through a job stops feeding the machine with
  the spindle running. The app asks Windows not to sleep (the screen can still turn off), checking every 10
  seconds, and lets it sleep again once the machine is idle. If 454 Control can't be asked (a page too busy to
  answer), it keeps what it had: it never lets the computer sleep on a guess. (`src/keep-awake.js`, 5 tests,
  broken on purpose 5 ways, all caught; and in the app against the simulated machine: awake for homing, the
  move to the work and the job, asleep again after each.)
- Includes Control 0.34.0 **(machine)**: the 3D view is drawn when it changes, not 60 times a second.
- Includes Control 0.33.0: **Change tool…** in the jog panel.
- Includes Control 0.32.0: the Machine tab in working order, the Spindle and Console in windows of their own, and
  raised keys in the jog panel.
- **The soak test** (`apps/desktop/test/soak.sh`, in DEVELOPING.md): a long, dense job in the real app against
  the simulated machine, recording whether the machine was ever left waiting with the spindle running, and
  memory over time. Its first results led to the two changes above.

### 0.6.2-beta.44 — the V-bit flattens the floor its clearing cutter can't reach; faster calculation
- Includes Design 0.130.0 **(cutting)**: a pocket with a stepover over half its cutter no longer leaves a thin
  strip standing down the middle of a channel.
- Includes Design 0.129.0 **(cutting)**: a V-carve with a clearing pocket, and an inlay, flatten the floor the
  clearing cutter can't get to, the way VCarve's V-bit does.
- Includes Design 0.128.0: a V-carve over many shapes, and a pocket with islands, calculate several times faster
  (the tutorial inlay's V-carve in 0.2 s, not 14 s). Not a move is different.

### 0.6.2-beta.43 — inlay plugs keep their start depth; clearing pockets say when they leave floor
- Includes Design 0.127.0 **(cutting)**: updating an inlay plug's V-carve in the editor no longer loses its start
  depth. And the clearing pocket of a V-carve or an inlay says when its cutter can't reach some of the floor,
  and how high that floor is left.

### 0.6.2-beta.42 — VCarve projects: lone lines and arcs, and open shapes
- Includes Design 0.125.0: a lone line or arc in a VCarve project comes across, and open shapes stay open.
- Includes Design 0.126.0 **(cutting)**: VCarve toolpaths made editable get their real depths in projects in
  inches and from newer VCarve, and the project's own cutter and feeds.

### 0.6.2-beta.41 — VCarve text and material
- Includes Design 0.124.0: text in a VCarve project opens where VCarve has it, and a project zeroed at the
  centre of its material opens at its real size.

### 0.6.2-beta.40 — recent files
- **File → Open recent**, in 454 Design: the last ten projects opened or saved, newest first, each with its
  folder. Click one to open it again; Save then goes straight back to it, as after Open. A project is a
  drawing, or a VCarve or Carbide Create file: what Open opens. Files brought in with Import aren't listed.
- A file gets on the list when it's opened (the Open window, or dropped on the window), saved, or saved as.
  Opening or saving one already there moves it to the top.
- **A file that's been moved, renamed or deleted** says so when clicked, and comes off the list. **Clear this
  list** empties it. With none yet, the menu says so.
- The list is kept in the app's data folder (`design-recent.json`), so it's there next time. The page can ask
  for a file to be opened this way only if it's on the list, so it can't name a file of its own choosing.
- Includes Design 0.123.0.
- Asked for by Clint.
- **Tested** (10 tests in `design-files.test.mjs`, 5 in `app-menu.test.mjs`, 5 in Design's `keys.test.mjs`;
  broken on purpose 26 ways: 23 caught, 1 more after fixing a test, and 2 that showed the same check written
  twice, one of which was taken out), and done in the app: opened, reopened from the menu, saved back, deleted.

### 0.6.2-beta.39 — watch the job cut
- Includes Design 0.122.0: Preview in wood plays the job, with Play, Pause and a slider.

### 0.6.2-beta.38 — checks for updates every 6 hours
- **The app checks for updates every 6 hours while it's open,** not every 30 minutes. The short gap was for
  testing betas with one person; with more people trying it, that's more asking of GitHub than is needed. It
  still checks 30 seconds after starting, and **Help → Check for updates…** checks straight away.
- **Tested** (the updater's test now expects 6 hours; with the old 30 minutes put back, it fails).

### 0.6.2-beta.37 — fixes from testing
- Includes Design 0.119.1: New starts with one sheet.
- Includes Design 0.120.0: Open and Import are separate, the File buttons have usual icons, and View & History's
  buttons are in File. The File menu has Import….
- Includes Design 0.121.0: the left panel folds away for more drawing room.
- Includes Design 0.120.2: a toolpath hidden and shown again shows its tabs.
- Includes Design 0.120.1: Trim works on rectangles, a group's shapes count as crossings, and trimming a closed
  shape no longer sometimes removes the wrong piece.

### 0.6.2-beta.36 — a File menu, and see every pass
- **The menu bar is the usual one: File, Edit, View, Window, Help.** There was no File menu: one "454
  Workshop" menu held the two apps, the docs, problem reports, About, updates, Close and Quit.
  - **File** follows the window in front. In 454 Design: New, Open…, Save, Save As…, Recover last drawing;
    Export DXF…, Export SVG…, Save G-code…; Job setup…, Settings…. In 454 Control: Open G-code file…,
    Settings…. Close window and Exit are at the bottom of both.
  - **Window** switches between 454 Design and 454 Control (still Ctrl+2 and Ctrl+1) and ticks the one in
    front.
  - **Help** has Help (F1), Docs, Report a problem…, Check for updates… and the Updates choices, and About
    454 Workshop.
  - **A menu item does what its button does.** The menu asks the page (`menuDo`, in each app), which presses
    the same button or calls the same function the keys do, and does nothing while a dialog or the help has
    the screen. The keys beside File's items are shown but left to the page, so Ctrl+S still follows the
    page's own rules and can't run twice.
  - The menu's layout is in `apps/desktop/src/app-menu.js`, with no Electron in it, so it's tested (10 tests);
    the pages' side is tested in each app (6 tests). Broken on purpose 32 ways, all caught, and tried in the
    real app: both File menus, a real Ctrl+N reaching the page once, and Help over an open dialog. A test
    caught the docs' front page being taken for 454 Control, which would have given the docs window
    Control's File menu.
- Includes Design 0.119.0: the toolpath editor lists every pass and its depth, and the number of passes can
  be typed; and the engine no longer cuts the final depth twice for some inch sizes.

### 0.6.2-beta.35 — a tidier Toolpaths panel
- Includes Design 0.118.0: the previews, the job sheet and the template buttons are a row of icons at the top
  of the Toolpaths panel.

### 0.6.2-beta.34 — an ⓘ beside each section, in both apps
- Includes Design 0.117.0: info icons on Design's section headings, with a tip on hover and the help window
  on click.
- Includes Control 0.31.23: Control's ⓘ buttons do the same, and what they used to say is now in the
  Control reference.

### 0.6.2-beta.33 — help inside the app; pictures in the toolpath editor's help
- Includes Design 0.116.1: the eye on a toolpath's card hides and shows it on the drawing; it didn't before.
- Includes Design 0.116.0 and Control 0.31.22: help inside the app. F1 opens the guides in a window over
  what you're doing, with search.
- Includes Design 0.115.1: small pictures in the toolpath editor's help, for every kind of cut and for
  Stepover, Ramp in, Lead in/out and Tabs.

### 0.6.2-beta.32 — name your toolpaths
- Includes Design 0.115.0: toolpaths can be named, their cards fold to the title, and the toolpath editor
  takes over the Toolpaths panel, with headings and help for every setting.

### 0.6.2-beta.31 — open Carbide Create projects
- Includes Design 0.114.0: `.c2d` files open, with their shapes, layers and material. The Open window lists
  `.c2d` files.
- Includes Control 0.31.21: a Z nudge ends with its job, quick presses leave the newest nudge on, and
  **Keep for the next job** carries the Adjust panel's settings over when you want that.

### 0.6.2-beta.30 — add sheets to a project
- Includes Design 0.113.0: sheets can be added, renamed and deleted, each with its own shapes, toolpaths and
  G-code; and only the shown sheet's toolpaths are drawn.

### 0.6.2-beta.29 — "Job setup", not "Settings"; a button that did nothing
- Includes Design 0.112.1: messages say the material's thickness is set in Job setup, where it is, and the
  "Set the material thickness first" window's button opens it (it did nothing before).
- **Releases now carry notes**, a few plain lines, so **Update available** has something to show when it's
  clicked. They were empty. The same lines are kept on the docs' new **What's new** page.

### 0.6.2-beta.28 — parameters; cutting past the material is always said
- Includes Design 0.111.0 and 0.112.0: parameters (the fx button) used in dimensions and in toolpath depths and
  tabs; arithmetic in every length box; and a warning, wherever it's seen and before saving, for any toolpath
  that goes past the bottom of the material.

### 0.6.2-beta.27 — a beta copy gets the next beta
- **A beta version starts on the Beta update channel.** Every copy used to start on Stable, and while every
  release is a pre-release, Stable offers nothing: someone who installed a beta would never have been offered
  the next one unless they found **Updates → Beta** in the menu. Now a copy whose version is a beta (like
  0.6.2-beta.27) starts on Beta, and a stable version on Stable. A channel chosen in the menu is kept.
  Copies that already saved a channel keep it: if you're a tester on Stable, switch to Beta once.
- Tested (the channel for beta and stable copies, a chosen channel kept, and kept after saving other
  settings); checked by breaking it on purpose (2 ways).

### 0.6.2-beta.26 — one file per bit, templates, start points
- Includes Design 0.108.0 to 0.110.0: Save G-code can save one file per bit; toolpath templates (Save template…,
  Apply template…, matched by layer name); Set start chooses where a profile's cut begins. Also fixes the toolpath
  editor showing Clean up after for every kind of toolpath.

### 0.6.2-beta.25 — tabs as long as you ask
- Includes Design 0.107.0: a tab's Length is the wood it leaves, whatever the bit (a 4 mm tab with a 1/4" bit
  used to leave two slivers); new toolpaths start with the tabs you used last, 1.5 mm thick the first time.
  And Design 0.106.1: tabs and nearly-cut-through wood show in amber in Preview in wood.

### 0.6.2-beta.24 — Preview in wood, in 3D
- Includes Design 0.106.0: Preview in wood is a 3D view you can turn, move and zoom, using the app's own copy of
  three.js, so it works offline. Problem reports from the menu arrive labelled `bug`.

### 0.6.2-beta.23 — Control starts again; report a problem
- **Control starts again** (Control 0.31.20): beta.20 to beta.22 shipped a Control that wouldn't open.
- **Report a problem…** in the 454 Workshop menu opens a form on GitHub (`.github/ISSUE_TEMPLATE/problem.yml`) with
  this build's version and the computer already filled in (`src/report.js`). The form asks, in plain words, which part,
  whether the machine moved or cut in a way it shouldn't (those come first), what happened, how to make it happen
  again, the machine, and files. There's a form for ideas too; blank issues are off, so every report has these.

### 0.6.2-beta.22 — the VCarve group: shapes, sizes, curved text, a wood preview, pocket clean-up
- Includes Design 0.100.0 to 0.105.0: Weld, Subtract and Intersect; the Ellipse, Polygon and Star tools; the
  Selection box (exact position, size and rotation); text on a curve; Preview in wood; and pockets that clean
  up after a larger bit.

### 0.6.2-beta.21 — Save back to the file; tools named at tool changes
- **Design's files are opened and saved by path** (src/design-files.js), so Save goes back to the file a
  drawing came from, even after a restart. Includes Design 0.99.3 (that, and Save as) and 0.99.2 (its G-code
  names each tool number, so Control's tool-change prompt says which bit to put in).

### 0.6.2-beta.20 — three fixes from testing
- Includes Control 0.31.19 (a job that starts with a tool change goes straight to it) and Design 0.99.1
  (ramped profiles without the back-and-forth; an opened drawing's toolpaths show straight away).

### 0.6.2-beta.19 — the usual keyboard shortcuts
- **Ctrl+W closes the window and Ctrl+Q quits**, through each window's own check (Control asks while the
  machine is busy; Design, about an unsaved drawing). Includes Control 0.31.18 and Design 0.99.0 (Ctrl+S,
  Ctrl+Shift+S, Ctrl+O, Ctrl+N, Ctrl+A, Ctrl+D, F1, and Ctrl+Shift+Z redoing). The docs have a new
  **Keyboard shortcuts** page listing every one.

### 0.6.2-beta.18 — Ramp in
- **Profiles and pockets: Ramp in, Ramp or Plunge, and how far** (see Design 0.98.0). Includes Design 0.98.0.

### 0.6.2-beta.17 — copy and paste
- **Copy, cut and paste shapes in Design, with their dimensions** (see Design 0.97.0). Includes Design 0.97.0.

### 0.6.2-beta.16 — the light theme, readable
- **The light theme's fixes, in the app:** the value box you type into in Design (it was black text in a
  black box), shapes drawn dark enough to see, and Control's Fit button, legend and run bar. Also the
  Settings panel that fits its text. Includes Control 0.31.17 and Design 0.96.2.

### 0.6.2-beta.15 — save the drawing before closing?
- **Closing 454 Design with a drawing that isn't saved to a file asks: Save…, Don't save, or Cancel.**
  Design keeps the drawing as you work, so it's there next time, but that isn't a file, and nothing said so.
  Now closing the window asks, and so do quitting 454 Workshop and **Restart to update**. **Save…** opens
  Design's Save As; cancelling that keeps the window open. **Don't save** puts the drawing aside (see Design
  0.96.0): Design opens empty next time, and File → Recover last drawing brings it back. **Cancel** keeps
  everything open, and stops a quit or a restart to update.
- Tested in the real app: Don't save, then reopening (empty, and Recover brought the drawing back), Cancel
  (the window stayed open), Save (saved, closed, and not asked again), and quitting with Don't save and with
  Cancel.
- Includes Design 0.96.0.

- **No changes to the app.** A release to see the new update notice working for real: copies on beta.13
  are offered it in the header. Also the first release whose tag is made after the fix below, so publishing
  it should build nothing.

### Publishing a release no longer rebuilds it
- **Fixed: publishing a draft started a second Windows build of the same version.** Publishing creates the
  release's tag, and the Windows build ran for every new tag: it rebuilt the version and went to draft a
  release over the one just published (caught and cancelled for beta.12). Now a tag whose release is
  already published builds nothing, and says so. A tag pushed by hand, with no release yet, builds as before.

### 0.6.2-beta.13 — updates show in the header
- **A new version shows as a notice in the header of 454 Control and 454 Design, not a window.** Before,
  a background check that found an update asked about it in a window, and asked again when the download
  finished. Both waited until the machine was idle, but a window still got in the way of whatever you were
  doing. Now a notice appears beside Docs, and nothing happens until you click it: **Update available**
  (what's new, **Download** or **Skip this version**), then **Downloading update** with how far it has
  got, then **Restart to update** (**Restart now**, or leave it and it installs when you next close the
  app). The same notice shows in both windows. It's shown only in the desktop app, never on the website.
- **(machine)** **Restart to update is refused while the machine is busy**, however it's reached: the
  notice turns grey and **Restart now** can't be pressed during a job, probe, jog or quick action, with the
  spindle on, or with the machine moving. The app checks again when it's pressed, so a job that starts
  just before is never cut off. Restarting disconnects the machine, and the notice says so.
- **A download that fails shows in the notice** (**Update didn't download**, with why and **Try again**)
  instead of a window, which could otherwise have popped up in the middle of a job.
- **The Windows notification when a download finished is gone**: the notice replaces it.
- **Check for updates…** in the menu still answers in a window, since you asked. What it finds shows in
  the notice as well.
- Changing channel clears an update found on the other one; a newer check that finds nothing clears the
  notice.
- Tested: the updater's decisions (28 tests), and the notice in each page's real header (22 tests,
  including release notes shown as text, never as page code). Each test was checked by breaking the code
  it covers. Also run in the real app against a local update server: the notice appeared in Design and
  Control, counted the download from 0 to 100%, became Restart to update, and with the machine reported
  busy, refused to restart and turned grey.
- Includes Control 0.31.16 and Design 0.95.1, which carry the notice.

### 0.6.2-beta.12 — tags wait for their releases
- **Fixed: installed copies couldn't see a new release while a newer draft was waiting.** The workflow
  created each version's tag when its build started, but its release stayed a draft until published.
  Installed copies find updates through GitHub's release feed, which lists every tag, so they took the
  newest tag (beta.11, a draft) as the newest release, found nothing in it, and stopped, never seeing the
  published beta.9. Now the workflow creates no tag: the draft records its commit, and GitHub makes the tag
  when the draft is published, so a tag never appears without its files. Pushing again while a draft
  waits builds nothing, and says so. Tested in each case against a scratch repository.

### 0.6.2-beta.11
- **Checks for updates every 30 minutes** while open (30 seconds after starting, then every half hour), for
  now, while beta releases come often. To change back to every 6 hours before the first public release:
  `CHECK_EVERY` in `apps/desktop/src/updater.js` (marked TODO), its test, and the docs' "The desktop app"
  page. DEVELOPING.md lists it under releasing.

### 0.6.2-beta.10
- **Check for updates… with nothing to install says "There are no new updates available."**, and nothing
  else. That now includes a newest release that can't be installed (published without its update files, as
  happens when a release is made by hand rather than by publishing the Windows build's draft) and no
  published release for the channel: before, both showed a "Couldn't check for updates" error. Real
  problems still show as errors: no connection, GitHub limiting requests, or a download that failed.

### 0.6.2-beta.5 to beta.9 — releases tag themselves
- **A new version in `apps/desktop/package.json`, pushed to main, is tagged, built and drafted as a
  release**: no separate tag step. A change that keeps the version builds nothing; pushing a tag by hand
  still works; a version with a suffix is a pre-release. (A workflow can't start another workflow with a tag
  it creates, so the Windows workflow does both: a first job decides the tag, and creates it.) Tested in
  each case against a scratch repository.
- beta.6 includes Control 0.31.15 and Design 0.93.0; beta.7, Design 0.94.0; beta.8, Design 0.94.1 (the tab fix); beta.9, Design 0.95.0 (3D tabs).

### 0.6.2-beta.4 — built only from the right files
- **Fixed: the new source check failed on GitHub's Windows machine**, on a correct repository. Git there
  checks files out with Windows line endings (\r\n), and Control's build matched its include lines by
  \n alone, so it found none of them. The build now reads either, and a `.gitattributes` keeps the
  repository's text files with \n endings on every computer. Tested with both kinds of line ending.
- **The desktop build refuses a repository whose `index.html` isn't 454 Control**, and the Windows workflow
  checks the apps' sources before building. The website zip had been unzipped into the repository: its
  landing page replaced Control's `index.html`, and the build fell back to the website's copies in
  `control/` and `design/`, shipping Design 0.90.1 (without the dimension fix) and an older Control without
  a word. That fallback is gone; the build now stops with a message saying what's wrong and how to put it
  right.
- Includes Control 0.31.11 and Design 0.91.0.

### Updates: saying what went wrong
- **A failed update check blamed the internet connection whatever the cause.** It now says what actually
  happened: the newest release is missing its update file (naming it), there's no published release for
  this channel (with a pointer to the Beta channel when only pre-releases exist), GitHub is limiting
  requests, or GitHub genuinely couldn't be reached. Found when v0.6.1-beta.1 was published with no files
  attached, and the app said to check a connection that was fine. A test covers each case.
- **The Windows workflow checks for, and attaches, whichever update file the build makes**: `latest.yml`,
  or for a pre-release `beta.yml` or `alpha.yml`. The app asks for the channel's file first, then
  `latest.yml`, so either works.

### 0.6.0 — automatic updates
- **The installed app updates itself from GitHub Releases** (electron-updater). It checks a little while
  after starting and every few hours, and offers a new version with what's new: Download, Later, or Skip
  this version. It downloads in the background (progress on the taskbar button), checks the download
  against the release, and asks to restart: Restart now, or Later, which installs when the app next closes.
- **Never during a job:** update questions, and restarting, wait while 454 Control is busy (its own
  `machineBusy()`: a job, probe, quick action or jog running, the spindle on, or the machine moving). If
  the machine gets busy while the restart question is open, it doesn't restart.
- **The 454 Workshop menu:** Check for updates… (tells you either way; becomes "Restart to update to…" once
  one is downloaded), Updates → Check automatically, and Updates → Stable releases or Beta: pre-releases
  too. Settings are kept in `updates.json` in the app's data folder.
- **Copies that can't update say so:** one run from a zip, or a development build, explains why and how to
  get one that can (the installer; settings, tools and drawings carry over).
- **A download you asked for that fails is always reported**, including one that doesn't match its
  checksum, which is thrown away rather than installed.
- **Tested:** 17 unit tests of every decision (with a fake updater, machine and timers), and the real app
  against a local update server offering a new version: found, offered, downloaded and checksum-checked,
  then offered for restart without restarting; a corrupted download refused and reported once; and, with
  a job running in the real 454 Control, the question held until the job ended (0.4 s after). The
  end-to-end job test passes, with the updater silent.
- **Releases:** the Windows workflow checks the tag matches the app's version, checks the update files
  (`latest.yml` and the blockmap) were made, attaches them to the draft release, and marks a tag with a
  suffix (`v0.6.1-beta.1`) as a pre-release, for the beta channel. See DEVELOPING.md, "Releasing".
- A docs page, "The desktop app": installing, updates, and the beta channel.

### Node 22 for the builds
- **The Windows build failed on GitHub with "Node.js v20 is not supported by Astro"**: the docs site needs
  Node 22.12 or newer, and the workflows used Node 20. Both workflows now use Node 22; the docs site
  declares it; and both builds check the Node version first, stopping with a plain message instead of
  failing inside the docs build.

### Repository tidy-up
- **The Windows build failed on GitHub**: the website's built files had been committed at the top of the
  repository, so the landing page replaced Control's source (`index.html`) and the build couldn't find
  Control. The build now recognises each app by its contents (`index.html` or `control/index.html`,
  `design.html` or `design/index.html`), and reports which it used.
- **The repository goes back to sources only** (`repo-sync.zip` with `tidy-repo.ps1`): Control restored as
  `index.html` (0.31.6; the only copy left was an old 0.31.3), the rest of the docs site, the website's
  built copies, stray images, old docs pages and the old site zip removed, and `.gitignore` fixed (it
  was saved without its dot). The website is still built from the sources and uploaded as a zip; nothing
  built needs committing. Checked on a copy of the repository: both builds succeed, with Control 0.31.6,
  Design 0.90.0 and the new docs.

### 0.5.4
- Design 0.90.0 (the job sheet, below), and the docs' CAM reference section about it.

### 0.5.3
- The new docs site, bundled (see Docs, above), and its docs window.
- Building from the repository needs the docs site installed (`npm ci --prefix docs-site`); the Windows
  workflow does it.

### 0.5.2
- The 454 logo (above). Control 0.31.6 and Design 0.89.1: the logo in their headers.

### 0.5.1
- 454 Control 0.31.5 (the browser check, below; the app always has Web Serial, so it never shows).

### 0.5.0
- Design 0.89.0 (CAM released as a beta, below). Builds from the repository now include CAM, since
  cam.js and geom.js are public.

## Docs

### Sheets (2026-10-01)
- **Design workspace** has a Sheets section, with a picture of the Sheet bar; the CAM reference's note on
  multi-sheet VCarve projects points to it. Every screenshot retaken, since the Toolpaths panel now always
  shows the Sheet bar (11 changed).

### What's new; pictures of the newest features (2026-10-01)
- **A What's new page**: each version's changes in a few plain lines, newest first, from beta.22, with changes
  that affect cutting marked. The change log here is long and detailed; this is the version for people cutting.
- **Four new screenshots**, made by the screenshot script like the rest: the Parameters list beside a
  dimensioned drawing, toolpath cards with a depth from a parameter and a depth warning, the "Cutting past the
  material" window, and a profile's chosen start point.
- **The Design quick start** has a short section on parameters. **Before you start** says to set the
  material's thickness from a measurement, and what the depth warning does and doesn't cover.

- **The desktop app page** points to the front page's Download button, names the installer file to pick from
  a release's Assets, and says a beta version starts on the Beta update channel.

### Every screenshot retaken (2026-09-29)
- **All 41 screenshots now match the current apps.** Several were out of date: Control's start dialog still
  said "a G4 P10 s dwell after each M3" (it's now a 7 s wait after every M3 or M4), the toolpath editor had no
  tab **Shape** row, Design's Settings had no Drawing section, and the File group had no Recover button. The
  text is in the apps' own typefaces now, where older shots showed a stand-in font.
- **Screenshots can be taken on Windows.** `npm run shots` set each window's size, and Windows shrinks a window
  to fit the screen: at twice the resolution most shots are taller than a 1080-pixel screen, so they came out
  cut short. The page is now laid out at the shot's size by Chromium's device emulation instead, whatever the
  screen (`docs-site/scripts/shots-electron.cjs`).

### Toolpath screenshots in the CAM reference
- **Each toolpath type pictured on a real drawing**, made through the editor as a user makes it: a profile
  with tabs, a pocket with an island in both clearing styles (offset rings and raster), drilling, a
  chamfer, a V-carve, and an inlay's pocket and plug; plus a profile's editor with tabs and leads.
- The pipeline can frame a shot on everything drawn, not just the material (the inlay's plug is made on a
  mirrored copy beside the design), and select a toolpath so its tabs show.

### Design workspace
- **A new page: everything in Design around the drawing tools**, with 9 screenshots: the screen, Job
  setup, layers, the tool library (with a neutral sample library), the Toolpaths panel and its editor,
  checking the drawing (with a drawing that has deliberate problems), Settings, and the status bar.
- The screenshot pipeline has 33 shots now; all were retaken to confirm them.

### Control reference
- **A new page: every part of 454 Control's screen**, with 10 screenshots: the whole window connected with a
  job loaded, the Machine tab section by section (connecting, homing, jogging and zeroing, the BitZero,
  the spindle, quick actions, running a job, the console), the Code, Toolpaths and Checks tabs, the
  position and playback bar, Settings, and the keyboard shortcuts. Written from Control's own help text
  and interface.
- **Screenshots of a connected machine without one:** the pipeline feeds Control the lines a GRBL 1.1
  controller sends (greeting, settings, work offset, status), so Control draws everything itself as it
  would with a Shapeoko attached. It reacted for real: with a factory Shapeoko's settings it warned that
  soft limits were off, and with no BitSetter, pressing Run asked how to handle the tool changes (now a
  screenshot of its own).
- The screenshot pipeline now reports the actual error when a shot's setup fails.

### The new docs site
- **The docs are now an Astro Starlight site**, in `docs-site/`, at 454workshop.com/docs and inside the
  desktop app: a sidebar of every section, an "On this page" outline, search (Ctrl+K; it works offline in
  the app too), dark and light modes, an "Edit this page on GitHub" link on every page, and the logo and
  its blue throughout. Headings use Archivo's wide cut, as on the main site; the fonts are bundled.
- **Every address is unchanged**: pages still build as `.html` files, so links from the apps, the desktop
  app and anything shared keep working.
- **All six pages moved across** by a converter, word for word: numbered steps became Starlight's Steps,
  warnings and tips became callouts (tips in green), the docs home page uses link cards, and the labelled
  "same as / different from" callouts kept their own labels (Carbide Motion, VCarve or Fusion).
- **Screenshots by code**: `npm run shots` drives the real apps through a list of shots and captures each
  at twice screen resolution; the docs show them true to the app's size and sharp on high-resolution
  screens. The Design tools page has 13: each tool group, typing values, Select's handles, Fillet's
  preview and radius box, Offset's preview, and the Text and Nest panels.
- **Links to Control and Design** are in the docs header, opening in a new tab.

### Desktop app: the docs window
- **Moving between docs pages stays in the docs window.** Every link in the docs opened another window;
  with the new sidebar, that would have meant a window per click. Opening the docs from elsewhere reuses
  an open docs window.
- **The website's addresses work in the app**: `/control/` and `/design/` open those apps, and
  `/docs/page` without `.html` finds `page.html`.
- **Fixed:** any address ending in "/" was sent to Control, so a link to `/docs/` would have opened Control.
- **Design tools**, a new page: every tool in Design's left panel, group by group (File, Create vectors,
  Edit vectors, Align and nest, Guides, View and history), with what each does, how to use it and its
  shortcut, and a guide to typing exact values. Written from Design's own tool definitions and prompts.
  Linked from the docs home page and the Design quick start.
- The docs' footer said "454 Werks", an old name; it now says 454 Workshop.

## 454workshop.com
- **Gadgets** (`/gadgets/`): makers that run in the browser, for the workshop. Clint: "I want to start adding some
  gadget creators to the website. First one is the parts bin creator", for 3D printing, as a 3MF.
  - **The parts bin maker** (`/gadgets/parts-bin/`): a tray with drop-in inserts 1 to 6 slots long, which stack
    and interlock. It's Clint's SolidCraft design (TrayConfigurator, 2026-10-17) made from the same parameters
    and features: slots, length, width, height (6 mm, 12 mm or any), clearance, finger notches, the stacking rim,
    and the walls, floors, corners and bevels under **More settings**. A 3D preview (in the tray, stacked, as
    printed), and **Download 3MF** with each part its own object, flat on the plate. Settings that can't make a
    sound part are refused, in words. Nothing is uploaded; the settings are remembered in the browser.
  - **Proven:** its parts match SolidCraft's measured volumes within 0.02%; inserts drop in, at both heights,
    and an oversize one wouldn't; stacked trays don't collide, rest on the walls and can't slide; the 3MF reads
    back in Python's own zip and XML readers, each part closed and the right volume. Each check was broken on
    purpose and failed. In a browser: every view, a refused setting, phone width, and a real download.
  - **STL as well as 3MF** (Clint: "we should make stl an option for the export"): a **File type** choice beside
    the download. An STL holds one part, so it's a file for each kind of part, named with how many to print
    (`Insert 1 slot - print 2.stl`), in a zip when there's more than one kind. Read back by Python in the test:
    each closed, every triangle facing out, the right volume; each check broken on purpose and failed. Each kind
    of part is now made once and used for its copies, so downloads are quicker.
  - Made with Manifold 3.5.4 (Apache-2.0), copied into `apps/gadgets/vendor`.
  - **Gadgets** is in the front page's menu and footer, and in the sitemap.
- **Easier for search engines to find and describe** (nothing changes in the apps):
  - The front page's title and description use the words people search with: free, CNC, CAD/CAM, G-code
    sender, Shapeoko, GRBL. Its text names them too: design (CAD), toolpath (CAM), a G-code sender for GRBL,
    Carbide Create projects, and Preview in wood.
  - The front page says it's software, free, for Windows and the browser, in the form search engines read
    (schema.org `SoftwareApplication`), and names its own address (a canonical link).
  - **454 Workshop** at the top is the page's one main heading again (`h1`), at the size it was set to.
  - A **sitemap** (`/sitemap.xml`) lists the front page, Design, Control and every docs page, and
    **`robots.txt`** points to it. The build checks every address in it is a page that's served.
  - Design's and Control's pages on the website have descriptions, and cards for when they're shared.
  - **Fixed: the docs named two addresses for each page.** Each page gave its own address with `.html`, which
    the website sends on to the one without. They now name the one that's served.
- **Download for Windows** on the front page: straight to the newest release's installer, with its version
  and size, found on GitHub when the page opens (GitHub's own "latest release" link skips betas, and every
  release is a beta for now). If GitHub can't be reached, it opens the Releases page. With it, what to do
  about Windows' unrecognised-publisher warning, and a link to installing and updating. The front page no
  longer says there's a Linux version: there isn't one yet.
- **The links to Design, Control and GitHub open in a new tab** on every page: the front page and all
  the docs (Control's and Design's own headers already did). Screen readers are told so; nothing changes
  on screen.
- **CAM on the website, clearly labelled beta:** a Beta label on the tagline, a notice under the
  buttons, toolpaths in the description and Design's features, and a "This is beta software" section
  with the four things to do before cutting and how to report a problem. The CAM engine is published
  beside Design, and the CAM reference in the docs.

### Building on GitHub
- **A "windows build" workflow** builds the installer and zip on GitHub's Windows machines: by hand from
  the Actions tab, or on a version tag, which also drafts a release with the files attached.
- **The app is built from the repository's own index.html, design.html and docs/** when it sits in the
  454-workshop repository (apps/desktop), so there's one copy of each app; outside it, from the pinned
  copies as before.
- **CAM goes in only if cam.js and geom.js are present.** Builds from the public repository have no CAM
  and open Design with it firmly off, which also clears a "CAM on" choice an earlier build left behind.
  The build records what went in (app/build-info.json).
- **Fixed: the tests workflow would have failed on GitHub**: the top-level lock file predated two of the
  packages, and a clean install refuses a mismatched lock file. Regenerated; 98 of 98 tests pass from a
  clean install.

### 0.4.9
- Design 0.88.6 (recalculate without editing, below).

### 0.4.8
- Design 0.88.5 (repeated points, below).
- Tests: the end-to-end job test failed now and then with "Machine isn't ready". It waited only for
  Idle after a long move, and the last status report before the move still said Idle, so it pressed Run
  while the machine was travelling, and Control rightly refused. It now waits for the machine to arrive
  and the work zero to register. Passed three runs in a row.

### 0.4.7
- Design 0.88.4 (corners from VCarve and DXF, below).

### 0.4.6
- Design 0.88.3 (remove a fillet, below).

### 0.4.5
- Design 0.88.2 (the fillet radius, below).

### 0.4.4
- **Opens on 454 Design.** The machine connection still starts at launch, so Control connects straight
  away when opened (454 Workshop menu, Ctrl+1, or its button in Design's header).
- 454 Control 0.31.4 (below).

### 0.4.3
- Design 0.88.1 (display fixes, below).

### 0.4.2
- The About window's versions (the app, Design, Control and Electron) are filled in when the app is
  built, and the build stops if one can't be found. The dedication's lines are balanced.
- `LICENSING.md` uses the new names throughout (454 Control, 454 Design, 454 Design Pro); the one
  remaining "Kerf" notes the rename. It also cautions against GM's trademarks in names.
- The project README describes 454 Workshop: all four packages, the desktop app, how it's tested.

### 0.4.1 — About 454 Workshop
- **454 Workshop → About 454 Workshop** shows the app's version, the versions of 454 Design and 454
  Control inside it (read from the apps when the app is built, so never out of date), the dedication,
  and links to the docs and the project. Follows the system's light or dark theme.
- Releases are published to the renamed repo, `ctredway/454-workshop`.

### 0.4.0 — named 454 Workshop
- The desktop app is **454 Workshop**: 454 Design and 454 Control, which keep their names, in one app.
  The program is `454 Workshop.exe` (Task Manager shows "454 Workshop"), the menu is "454 Workshop", and
  downloads are named `454-Workshop-<version>-<os>-<arch>`. The docs are "454 Workshop docs".
- **Saved data stays put**: Electron names its data folder after the app, so renaming would have
  switched to a new, empty "454 Workshop" folder and made the tool library, settings and drawings seem
  to vanish. The app keeps using the existing "454" folder (checked: a run of the renamed app wrote
  its data there, and no new folder appeared).

### 0.3.1 — the header buttons work
- **454 Design** in Control's header and **454 Control** in Design's now open (or bring forward) the
  other app's window; links to the docs open the docs window. They did nothing: the app's pages are at
  `app://454/`, but "454" looks like a number and the page side reads a numeric host as an IP address
  (`0.0.1.198`), so links didn't match the router's `app://454` and were ignored. The router now checks
  the scheme and both forms of the host. The address itself is unchanged, so saved data (tool library,
  settings, drawings) stays where it is.
- The CAM reference in the app now covers multi-sheet projects.

### 0.3.0
- Design 0.88.0: multi-sheet VCarve projects (below).

### 0.2.2
- The CAM engine fixes below (profiles: notches, links between passes, tabs on ramps).

### 0.2.1
- Design 0.87.2: converted VCarve profiles cut on the right side (below).

### 0.2.0 — 454 Design joins
- **Design in its own window**, from the 454 menu (Ctrl+2) or any link to it, with its CAM engine;
  Control opens first (Ctrl+1). Docs open in their own window, web links in the browser. View has the
  developer tools, for seeing the console when something goes wrong.
- **Works offline**: everything Design would fetch from the internet is bundled: opentype.js, the
  tool-database reader (sql.js, with its WebAssembly) and the Text tool's 20 fonts.
- **Shared data**: both apps share saved settings and the tool library, so Design's Machine area reads
  Control's work area.
- Pages are served through the app's own private scheme, so they can load their bundled files.
- Tested end to end, both apps at once, from source and as the packaged Linux AppImage: Control ran a
  real job over a virtual serial port; Design loaded CAM, a font and the tool-database reader, made a
  toolpath and saved its G-code, and read what Control had saved.
- Windows: a ready-to-run zip, built on Linux (not yet run on Windows).

### 0.1.0 — the shell
- 454 Control as a desktop app, running unchanged, with the machine connection in its own process;
  the icon; three.js bundled so it works offline; a Content Security Policy.

## 454 Control

### 0.42.1 — the 3D library is checked before it runs, and a strange file can't stall a job's preparation
From going through GitHub's code-scanning alerts (2026-12-19).
- **On the website, the 3D view's library (three.js, from cdnjs) carries its fingerprint**: if that server ever sent a
  different file, the browser refuses it instead of running it in the page that drives the machine. The old G-code
  inspector page too. The desktop app has its own copy and was never affected. Tests: cdn-scripts.test.mjs.
- **A line repeating M09 many times** made preparing the job stall, twice as long for each repeat (1.8 s at 26). It's
  read at once now. What Control adds to a job is the same.
- `site/serve.js` (shows the built website on this computer) could give out files from a folder beside the website's
  whose name starts the same, and a malformed address stopped it. Test: apps/gadgets/test/serve.test.mjs.

### 0.42.0 — Back to Jog from the BitZero panel
Clint asked (2026-10-26): Probe… on the Jog & zero panel closed it, and after probing he had to open it again by hand,
though he usually wasn't done jogging. Opened from there, the BitZero panel now has **← Back to Jog**, which returns to
the jog panel (`bzOpenFromJog`, `bzBackToJog` in bitzero.js). It's greyed out while a probe runs. ✕ and Esc still close
it all, and opened from the Machine tab there's no Back button. At a tool change, going to the probe from the jog
panel no longer brings the tool-change prompt up behind it (`jogModalHide`); it comes back when the panels are closed.
Tested in `probe-back.test.mjs`.

### 0.41.1 — works on a computer without 3D graphics
Found by the Linux build's packaged test on Electron 42 (2026-10-24): on a computer without 3D graphics (WebGL), the 3D
preview threw as Control started, and since it was the first thing set up (`wire` → `initThree`), nothing after it
was: no button worked, so "Start this job?" and "Home the machine?" couldn't be answered. Electron 33 had quietly fallen
back to software 3D there; Electron 42 doesn't. Now the preview says where it goes that it can't be shown, and
everything else works (`view3dOff`, viewer.js; `wire` carries on whatever the preview does). Reproduced in the real app
here with `--disable-gpu --disable-software-rasterizer` (the WebGL error, then "Start this job?" asked 150 times and
the job never starting); fixed, the same run homes, starts and finishes the job, with the note shown; with graphics, no
note and nothing different.

### 0.41.0 — the Z nudge lands in seconds, and the readout shows it **(machine)**
Clint, 2026-10-23, on beta.65: “the Z nudge still doesn’t work”. On his wasteboard file, on the simulated machine with
the real app and the real ▼ button, two things:
- **It landed minutes after the press.** Control sent the job as fast as the controller would take it, and with rows
  of 19 s the controller held 27 lines (15 planned, 12 waiting): the nudge took effect 4 minutes 22 seconds later.
  Now only about 4 s of the job’s own motion is queued (JOB_AHEAD_MS, from the parser’s times at the feed override
  now; topped up on every status report; a hold or a tool change doesn’t count). The next line is always there seconds
  before it’s needed, so the machine doesn’t wait: the whole job took 8:57 against an estimate of 8:58. The nudge
  went down 13 s after the press. This changes every job: it was the controller’s buffer that set how far ahead.
- **The Z readout didn’t show it.** The controller reports its work position without its tool length offset, which
  the nudge is part of, so the readout said nothing had moved when the bit had. The readout (run bar, jog panel, the
  3D view’s marker) now adds the nudge the controller has taken (when it answers the line; a reset clears it): the
  bit’s height from Z zero. It read -0.200 with the bit nudged 0.1 mm below a 0.1 mm cut.
- Nothing in the history changed the nudge, how far ahead Control sends, or the readout before 0.40.1: on files
  with short rows the nudge lands soon enough to see; on long rows it never did.
- nudge-sim.test.mjs, 4 more tests (a nudge in seconds on 18-second rows; the job as long as the file says, the
  machine never waiting; a hold not counted; the readout); broken on purpose 5 ways, all caught. The readout’s reset
  is not covered by a test.

### 0.40.1 — the Z nudge moves Z, on any file **(machine)**
Clint, 2026-10-23: “the numbers update in the panel but the Z doesn’t actually move”. The nudge is the controller’s
tool length offset (G43.1), which GRBL takes only on a move that gives Z: one giving only X and Y keeps the height it’s
at. Design’s pocket passes give Z at each depth, but a surfacing pass at one depth gives it once, so nothing moved until
the lift at the end. (Shown on the simulated machine, which keeps the same rule.) Not new in the last betas.
- **After the offset, Z goes to where the file has it** at the next line (znMoveNow), which the new offset makes the
  nudged height: straight up or down, at most 400 mm/min. Then the file’s own units, distance mode, move and feed
  again; in an arc, its G2 or G3 goes on the file’s next line (it can’t go on a line of its own).
- **In an inch file the nudge is in millimetres**, as the panel says (G21 with the offset, inches again after). It
  used to be read as inches: “0.1” was 2.54 mm.
- It still lands after the moves already handed to the controller (its queue holds about 15): on long rows, that can
  be a row or two.
- nudge-sim.test.mjs, 3 tests (Control’s real files streaming to the simulated machine: a surfacing pass in mm and in
  inches, nudged down then up, Z measured, the file’s feed back; an arc); broken on purpose 5 ways, all caught.

### 0.40.0 — only what can be done now can be pressed
Clint, 2026-10-23: “when the machine is moving, like a pause and lift, any other movement buttons need to be
disabled”, and the Adjust panel’s spindle speed hidden with a router: “I am very big on hiding or disabling UI elements
so its very clear what can or cannot be done.”
- **move-lock.js sets every button that moves the machine or sets a zero** from what it’s doing, on every status
  report and job change, and greys it out (a disabled button now looks it everywhere in Control). STOP never is.
  - Moving on its own (pausing, ending, lifting after a pause, probing, a quick action; outside a job, Run or Home):
    nothing else that moves; Hold stays to stop it, except while pausing.
  - A job cutting: only its own controls (Hold, Pause & lift, End job, Adjust); the jog panel at a tool change.
  - Jogging: the jog buttons, nothing else. Paused, at the top and still: Resume and End job, and jogging to look.
  - Resume only when there’s something to resume; Pause & lift only while a job cuts.
- **The keys and the game controller are refused the same way** (requireIdle, gpadMayJog), so a greyed button isn’t
  the only guard.
- **After a pause, it’s lifting until Z is at the top and still** (PAUSED.lifting): the controller says Idle for a
  moment after the lift is sent, and the buttons came back for that moment (caught by the end-to-end test).
- **The Adjust panel’s Spindle speed row is hidden for a router** (Settings → Spindle type).
- move-lock.test.mjs, 11 tests on Control’s real page; broken on purpose 8 ways, all caught. e2e-pause.mjs checks,
  in the real app, that Go to XY zero, the jog panel and Resume are greyed while Z lifts, and STOP isn’t.

### 0.39.1 — Resume after Pause & lift carries on from where it stopped **(machine)**
Clint, 2026-10-23, on the 5 Pro: “I got the carry on message but it skipped to the next tool path and then subsequent
tries, resume did nothing.” Reproduced in the real app against the simulated machine (paused at line 593, “Carry on
from line 12”).
- **It carried on from the wrong line.** Recover and Resume went back to the last line that said G0, G1, G2 or G3,
  as if a line with only coordinates couldn’t be started from. Design writes G1 once and only coordinates after, so
  it went back to the start of the cut, or before it. Now it carries on from the line itself (recoverySnap), with its
  move put on it (an arc’s G2 or G3 can’t go on a line of its own).
- **Resume pressed while Z was still lifting** said “Machine isn’t ready” and did nothing. It now waits for the
  lift to finish (up to 20 s), then asks to carry on.
- **Resume with nothing paused or held** (after End job, or once it had carried on) sent a resume the controller
  ignores, and said nothing. It now says so, and points to Recover.
- **Where it stopped is looked for among the lines the machine could be on** (from a little before the last line the
  controller took, or the line a Resume is carrying on from), not everything before: stopped while coming back down,
  it found an earlier pass along the same edge, and would have cut every pass since again, in the air.
- Tests: recovery-line.test.mjs (4), pause-lift.test.mjs (2 more); broken on purpose 4 ways, all caught. And
  apps/desktop/test/e2e-pause.mjs, the real app with the simulated machine inside the page (runs on Windows): a
  two-toolpath job, paused, Resume pressed while lifting, carried on from the line it stopped at, paused and resumed
  again, then ended, and Resume said Nothing to resume.

### 0.39.0 — Z to +6 mm goes to 6 mm above Z zero **(machine)**
Clint, 2026-10-23, on the Shapeoko 5 Pro: from near the top it lifted 4.5 mm. “The correct thing is to go down to the
current Z for the material, not the machine travel. This is so the Z is at a measurable spot to make sure its correct.”
- **Z +6 mm is now Z to +6 mm:** Z goes to 6 mm above the work’s Z zero, up or down, as in Carbide Motion, so the zero
  can be checked with a 6 mm block or a rule. X and Y stay. It’s a jog in the work’s coordinates (the tool length
  offset included), so Stop works and soft limits apply. It lifted 6 mm from where Z was, cut short at the top.
- Refused until the machine has been homed this session (until then the zero can’t be trusted), and with Z zero at
  or above the top of travel. A Z zero closer than 6 mm to the top: as high as travel allows, and it says so.
- jog-lift.test.mjs rewritten, 5 tests, the last on the simulated GRBL machine (from near the top and from below, Z
  ends at work Z 6, X and Y untouched); broken on purpose 4 ways, all caught. Not yet tried on a real machine.

### 0.38.1 — left-out toolpaths show faint in the preview
Untick a toolpath on the Toolpaths tab and its moves are drawn faint grey in the 3D view, and stay so as the preview
plays, so what will and won't be cut shows at a glance (`jobSkipMark` marks each move; `segColor` colours it).
Tested (`skip-preview.test.mjs`: faint when unticked, back when ticked, still faint when played past; broken on
purpose 2 ways, both caught), and checked in the real app.

### 0.38.0 — Pause & lift that lifts, Z +6 mm that moves, and a clearer Adjust panel
Clint, 2026-10-22: "in the jog dialog, the Z + 6mm button does nothing", "the pause and raise stops the movement and
spins down the spindle but it does not raise the spindle", and the run toolbar's Adjust panel wasn't clear.
- **Z +6 mm** measured the room above the bit from the position a held jog last started from (the top of travel,
  before any held jog), so it usually found none, said "already at the top" in the console, and didn't move. It now
  measures from where Z is (`jog-lift.test.mjs`, 3 tests; all fail without the fix).
- **Pause ⏏ is now Pause & lift, and lifts.** It sent the controller's safety-door signal, whose lift ("parking") isn't
  built into stock Shapeoko firmware, so it stopped the spindle but never lifted. Control now does it, as End job
  does: hold, wait until still, reset to clear what's queued (the position is kept), then lift Z to the top in
  millimetres and stay above the spot. **Resume** carries on from where it stopped, Recover's way (the spindle on with
  its spin-up wait, down carefully; with the BitSetter, the bit measured again, since the reset clears the
  controller's tool length), keeping the job's feed, spindle and depth adjustments. **End job** while paused finishes
  as a job does. Refused at a tool change or while measuring. (`pause-lift.test.mjs`, 5 tests; broken on purpose 4
  ways, all caught. Not yet run on a real machine.)
- **The Adjust panel** is four labelled rows, each with what it changes and what it's at now: Feed rate (how fast it
  cuts), Spindle speed (VFD only), Rapid moves (in the air, between cuts), and Depth nudge (▼ deeper · ▲ shallower,
  with No nudge to put it back). Buttons carry their units (−10%, ▼ 0.1); "Keep these for the next job" below.
  Checked in the real app; the run bar's buttons no longer wrap onto two lines.

### 0.37.2 — the Z nudge buttons say which way they go
Clint noticed that − in the Adjust panel's Z row cuts deeper and + shallower. That's meant (+Z is up, as everywhere
on the machine), but the buttons only said "−0.1" and "+0.1". Each now says so when you point at it: "Cut 0.1 mm
deeper (Z down), for the rest of this job", and so on; the Control reference says shallower and deeper too.

### 0.37.1 — the right feed after the BitSetter, and inch files kept in inches around Control's own moves
Clint: "I ran a job and skipped some tool paths and the one that ran, ran very very slowly." Design writes F only
when it changes, so a toolpath at the same feed as the one before has no F of its own; and the BitSetter's slow touch
leaves the controller at F40. Before a ticked toolpath after a left-out one, Control put the file's feed back only if
the file had been mid-G1 there; between toolpaths it has usually just made a G0, so the cuts ran at 40 mm/min.
Recover had the same gap. Both now always send the file's feed (with its motion mode).
Looking at the same path found a worse one, there all along: Control's own moves (lifts, parking, the tool-change
position, the BitSetter, the move back after a tool change, Change tool, the rapid-position buttons) are written in
millimetres but were sent without G21. In a file in inches (G20), or after one, since an inch job left the controller
in inches, they were read as inches: on the simulated machine "G53 G0 Z-2" lifted only to 50.8 mm below the top, and
parking at X-419 asked for X-10642 mm (refused there by soft limits; without them, into the end of the rails). And
after a tool change, the BitSetter left an inch file running in millimetres, at F40.
- The job builder (`inStep` in `job-builder.js`) now puts G21 before Control's moves in an inch file and the file's
  G20 back before its next line that could depend on it; after each tool change it puts back the file's units,
  distance mode, motion mode and feed; and a job leaves the controller in millimetres.
- Every move Control makes on its own starts with G21 G90: the BitSetter, parking at a tool change, the move back
  after one, Start high, Change tool, the rapid-position buttons, and the skip preamble. (End job already did.)
- Tested on the simulated machine (`tool-change-resume.test.mjs`, `tool-change-sim.test.mjs`, `job-skip.test.mjs`):
  an inch file with a tool change cuts at the right inch positions with every lift in millimetres; a cut with no F
  of its own after a tool change, or after a left-out toolpath, runs at the file's 1000 mm/min, not 40; Change tool
  and the BitSetter on their own, with the controller left in inches, go to the right places. Broken on purpose 5
  ways (no units or feed put back, no G21 around Control's moves, feed not put back after a tool change, the
  BitSetter without G21, the skip without its feed), all caught. Recover's matching fix is the same lines as the
  skip's, not tested on its own. Not yet run on a real machine.

### 0.37.0 — run only some of a file's toolpaths
Clint: "say I need to re-run a job but I only want to run a certain tool path ... I don't want to re-export a job if
at all possible." Design's tick boxes needed the G-code saved again. Now the Toolpaths tab has a **Run** tick box on
each toolpath (when the file has more than one), and Start runs only the ticked ones (`job-skip.js`).
- The left-out toolpaths' lines are blanked (the numbering is kept, so progress and the preview still match) and
  the job builder does everything it always does with the rest: lifts, spindle stops, tool changes, the ending.
- Before each ticked toolpath after a left-out one, Control puts the machine where the file expects, as Recover
  does: up to traverse height; a tool change if the left-out part loaded a different tool (with the BitSetter, it's
  measured); to the toolpath's start (straight to the end of its first move when that's a rapid above the work, so
  it doesn't go over the left-out one); the spindle on at the file's speed with the spin-up wait; down, straight if
  above the work, or close then at a slow plunge if in it; and the units, plane, modes and feed the file was using.
- Refused, with the reason, when nothing is ticked, when a toolpath starts partway along an arc, or when the file
  moves in machine coordinates or changes its offsets before one. The start dialog lists what runs and what's left
  out. Ticks are cleared when a file is opened, can't be changed during a job, and Recover keeps them (and won't
  resume inside a left-out toolpath). The time estimate and the Z-zero question at tool changes (no BitSetter)
  count only what runs.
- Tested (`job-skip.test.mjs`, 10 tests): a three-toolpath file as Design writes it, through Control's own parser,
  Toolpaths tab, job builder and skip code, run on the simulated GRBL machine in five combinations; what the machine
  cut is exactly the ticked toolpaths, each with the spindle on at its speed and its own tool in, and nothing rapid
  sideways below the top of the work. Broken on purpose 6 ways (left-out lines sent, spindle not restarted, tool not
  loaded, no move to the start, the route over a left-out toolpath, the arc check), all caught. In the real app: the
  tick boxes, the 2/3 count and the job it builds. Not yet run on a real machine, and the preview still shows the
  left-out toolpaths.

### 0.36.1 — Change tool measures the new bit even when no reference was taken
Clint: "from the jog panel I clicked change tool, the machine moved to the change position and then when I click
done, the machine does not move." His BitSetter was set up, but no reference had been taken: that only happened when
Measure now was answered after setting Z zero, and reconnecting clears it. Without one, Change tool quietly offered
Done instead of measuring. Now, with no reference, it first lifts, stops the spindle and measures the bit that's in
(the one Z zero was set with) as the reference, then goes to the tool-change position, waits, and measures the new
bit against it, so Z zero is kept. If a bit was already changed without being measured, the bit in the spindle
didn't set Z zero, so it isn't used as the reference: Control still says to set Z zero again.
- Tested (`tool-change.test.mjs`, 10 tests; broken on purpose 3 ways: the old rule, the unmeasured swap ignored, and
  measuring without stopping the spindle first, all caught), and against the simulated GRBL machine
  (`tool-change-sim.test.mjs`: Control's real Change tool, BitSetter and probing code; the spindle is off for every
  touch-off, the reference is the bit that was in, and a bit 2 mm longer gets G43.1 Z2.000; the old rule fails it).
  Not yet tried on a real machine.

### 0.36.0 — jog with a game controller
From comparing ncSender (Clint's list of gaps worth having, #4): an Xbox-style game controller, USB or Bluetooth,
as a pendant at the machine. Nothing to buy beyond the controller.
- **Settings → Accessories → Jog with a game controller**, off until ticked, so a controller left on the bench moves
  nothing. It says **Connected** and the controller's name once the browser shows it one (after a button is
  pressed: that press does nothing).
- **Left stick** jogs X and Y (eight directions) and the **right stick** Z, while held, at the Fast speeds; **LB**
  held makes it a fifth. **D-pad** steps X and Y, **Y**/**A** step Z, by the step chosen in the jog panel (1 mm when
  that's Fast); **X** picks the next step. **B** stops: cancels a jog, or Holds a job.
- **Built on the jog panel's own jogging** (jogging.js), so a held jog goes in short segments clamped to the
  machine's travel and is cancelled (GRBL's jog cancel) the moment the stick is let go.
- **Safety:** a jog starts past half the stick's travel and stops under a quarter. It keeps the direction it
  started in: pushed another way it stops, and the stick has to come back to the middle first; so does any jog
  stopped for another reason (B, the window losing focus, the page hidden, the controller gone or switched off).
  It jogs only when the jog panel could (connected, idle, no job except stopped at a tool change, not probing or
  running a quick action), and says once when it can't. **It can't start, resume, zero or run the spindle:** a
  knocked button only jogs or stops. If its polling stops (a page in the background has its timers slowed), the
  jog stops itself within 0.3 s.
- **Proven:** 14 tests on Control's real jogging, with a stand-in controller and machine recording what's sent:
  off by default, held jogs and letting go, the dead zone, eight directions, Z and slow, turning, steps one per
  press, step sizes, the waking press, B (cancel, Hold, and nothing else ever sent), during a job (also the
  moment GRBL says Idle), probing, quick actions, locked, disconnected, unplugged, hidden, switched off, and the
  watchdog. Each check was broken on purpose and failed. In the app: switched on, it found a stand-in controller
  and said Connected; with no machine it refused, once. Not yet tried with a real controller at a real machine.

### 0.35.0 — "Loading…" while a big file loads
- **Loading a big G-code file shows a panel first**, naming the file, with a spinner that keeps turning (a CSS
  transform animation, which the browser runs apart from the page). Reading and drawing Clint's biggest file,
  Spikes.gcode (5.8 MB, 370,000 lines), takes 0.7 s, and the page can't draw meanwhile. Files under a million
  characters load straight away, so the panel doesn't flash. For files opened, dropped, or sent from Design.
- If loading fails, the panel goes and it says why, instead of the error being lost.
- **Tested** (3 tests in `load-busy.test.mjs`; broken on purpose 3 ways, all caught).

### 0.34.0 — the 3D view is drawn when it changes; the screen stays on during a job in a browser
- **(machine) The 3D view is drawn when something in it changes,** not 60 times a second whatever happens. Turning,
  panning, zooming, resizing, the view cube and playback still draw every frame; a job's progress and the tool's
  position, at most 10 times a second; and once a second regardless. Why: the page that draws the view also feeds
  the job to the machine. In the soak test on a computer drawing without a graphics card (as an old laptop, a
  remote-desktop session or a graphics driver the browser won't use does), a 50,000-line job got 20 lines a
  second of the 83 it needed, the machine waiting with the spindle running about 80% of the time. Now it runs at
  83 a second, waiting 0.2 s in five minutes. Idle, the view is drawn once a second instead of 60 times.
- A change is noticed by comparing what's drawn (the camera, and each object's position, visibility, colours and
  geometry) with what was drawn last, so nothing has to remember to ask for a redraw. Tested (`viewer-draw.test.mjs`;
  broken on purpose 4 ways, all caught), and in a browser: idle, 1 frame a second; dragging and playback, every
  frame; a running job's progress, 9 a second; a theme change and a resize drawn within 80 ms.
- **In a browser, the screen stays on while a job runs** (a screen wake lock), which keeps the computer awake. The
  browser lets go of it when the tab is hidden, so Control asks again when the tab is back in front, and lets go
  when the job ends or the machine disconnects. If the browser refuses, the console says to set the computer not to
  sleep. Not used in the desktop app, which keeps the computer awake itself. (`keep-awake.test.mjs`, 5 tests,
  broken on purpose 6 ways, all caught.)
- **The guides** say to keep the computer awake for long jobs, and to turn off Windows' USB power saving.

### 0.33.0 — Change tool, in the jog panel
- **Change tool…** in the jog panel, beside Probe…, does what Carbide Motion's Change tool does: the machine lifts
  Z right up, stops the spindle (only once it's up, never in the material), goes to the tool-change position from
  Settings, and waits while you change the bit. Then, with the BitSetter set up, **Measure the new bit** measures
  it against the reference taken when Z was zeroed and applies its length, so your Z zero is kept. The jog panel
  opens again afterwards.
- **Without a working BitSetter, or with no reference yet,** the new bit can't be measured against the old one, so
  it says so before anything moves, and afterwards says to set Z zero again for the new bit. Until Z zero is set
  (Zero Z, Zero all or the BitZero), Start warns that the job would cut at the old bit's depth. The same happens if
  you choose **Don't measure**.
- It asks first, needs a homed, idle machine, and isn't offered during a job: a job's own tool changes have their
  tool-change prompt. With no tool-change position set, the machine lifts and stops the spindle where it is.
- Asked for by Clint.
- **Tested** (8 tests in `tool-change.test.mjs`; broken on purpose 7 ways, all caught, including stopping the
  spindle before lifting and measuring with no reference), and end to end against the simulated machine with a
  BitSetter (`e2e-toolchange.js`): Z went to the top with the spindle running, then the spindle stopped at the top,
  then the front centre, the BitSetter, and the offset applied.

### 0.32.0 — a tidier Machine tab; jog keys that stand out
- **The Machine tab is in the order you work at the machine:** Machine (Home, Unlock, Reset), **Set up**, **Run
  job**, **Quick actions**, then **Console**. It was seven sections of equal weight, with the console's log and
  the spindle controls taking up room that's needed for running jobs.
- **Set up** holds three buttons: **Jog & zero** (was Open jog panel), **Probe Z…** (was BitZero Z zero…) and
  **Spindle…**. The spindle's speed, Start and Spindle off are now in a small window of their own, with a STOP
  button like the jog and BitZero windows. Nothing about what they send has changed: Start still needs the
  machine idle, and the spindle chip in the header still stops it.
- **The console is a window**, opened with **Console…**. So an error isn't missed while it's shut, the tab shows
  the controller's latest message beside the button (red for an error), and a red number on the button counts
  the errors since the console was last opened. The log keeps every line as before. The Console button works
  while not connected, so the log can be read after a disconnect; typing a command needs a connection.
- **The jog panel's buttons are raised keys:** lighter than the panel, with a clear edge, in both the dark and
  light themes. They were the panel's own colour with a faint outline, and hard to pick out. The chosen step
  size and a key held down are still amber, and STOP is still red.
- Asked for by Clint.
- **Tested** (3 new tests in `machine-tab.test.mjs`, 2 more checks in `help.test.mjs`: F1 in the Spindle and
  Console windows opens their sections of the guides; broken on purpose 5 ways, all caught), and looked at in
  both themes.

### 0.31.24 — the desktop app's File and Help menus
- 454 Control answers the desktop app's new menus (`menuDo`): File → Open G-code file… and Settings… press
  their buttons (Open still refuses while a job runs), and Help opens the help. Nothing happens while Control
  is asking something (a dialog, the tool-change prompt, homing or connecting) or the help is open.

### 0.31.23 — the ⓘ icons show a tip and open the guides
- **Control's 19 ⓘ buttons now work the way Design's do.** Rest the pointer on one, or tab to it, for a tip
  of a sentence or two; click it and the help window opens at that section of the guides. Before, each
  opened a small box of text of its own.
- **Nothing that those boxes said is lost.** Seven were already covered by the guides. The twelve about
  Settings said more than the guides did, so each is now a section of the Control reference: Work area, Job
  zero, Stock thickness, Time estimate, Controller config, BitSetter, BitZero, Spindle type and spin-up,
  Start and stop high, Traverse height, Tool-change and end-of-job positions, Jog speeds. The app's own copy
  of the text (`HELP_TEXT`) is removed: the guides are the one set of words.
- **The BitZero section says to measure your own plate** (a v2 is about 15.5 mm), where the old box said only
  to measure it.
- **Fixed: the icons on the Machine tab couldn't be clicked before connecting.** That part of the screen is
  switched off until a machine is connected, and the icons were switched off with it, which is when help
  is wanted most. They work there now.
- The list is `HELP_ICONS` in `apps/control/src/js/help-where.js`; each place in the page is a
  `<span class="helpAt" data-k="...">`. The docs' build checks all 19 places exist in the guides.
- **Tested** (`apps/control/test/help.test.mjs`, 8 tests, Control's real page in a stand-in browser; broken
  on purpose 15 ways, all caught), and tried in the app with a real pointer on the Machine tab and on
  each tab of Settings.

### 0.31.22 — help inside the app
- **F1, or Help in the header, opens the guides in a window over 454 Control,** with a search box, instead of
  a separate window. It opens at what you're doing: connecting, loading a file, setting zero (with the jog
  panel or the BitZero window open), settings, or running a job. Control's own guides come first in a search.
- **(machine) While help is open, key presses don't reach Control,** so the jog keys can't move the machine
  from behind it. Key releases always do: a jog key held down when help opened still stops when it's let go.
- The Docs link is unchanged: it still opens the guides in their own window.

### 0.31.21 — a Z nudge ends with its job, unless you keep it
- **(machine) Fixed: a Z nudge from the Adjust panel stayed on after the job finished.** The nudge is held in
  the controller as part of the tool length offset, and nothing took it off at the end. The next job started
  with the Adjust panel reading Z +0.00 and the controller still shifted: nudge up 1 mm in one job, and the
  next cut 1 mm shallow; nudge down, and the next cut too deep. Setting Z zero again cleared it, which is why
  it could go unnoticed. Now the nudge comes off when the job finishes, and the log says so. If a job ends
  some other way (an alarm, a failed probe), it comes off before the next job or a resume is offered. The
  tool's own offset from the BitSetter is kept.
- **(machine) Fixed: nudge buttons pressed quickly could leave the wrong nudge in force.** On long cuts the
  controller's buffer is full, so a nudge waits its turn. Each new press was put in front of the ones already
  waiting, so they were sent newest first, and the oldest was the one left on, while the panel showed the
  newest total. Now a press replaces the nudge that is still waiting, so one line goes, with the newest total.
  Found on the machine: a square set 0.25 in deep came out 0.21 in, 1 mm shallow, after a nudge in the job
  before it.
- **(machine) Keep for the next job**, a tick box in the Adjust panel, off whenever Control opens. Off, every
  job starts with feed, spindle and rapid at 100% and no nudge, as before. On, the nudge stays when the job
  finishes, and the next job (or a resume) starts with the last job's feed, spindle, rapid and nudge. Because
  the Adjust panel can't be reached between jobs, starting a job with anything kept asks first, listing it:
  **Keep them**, **Back to normal** (which also takes the tick off) or Cancel. The Start window lists what
  was kept as well.
  - The percentages have to be put back, because a file's M2 or M30 sets them to 100% in the controller.
    Control remembers what the controller reported during the job and steps back to it, one step for each
    report: the controller notes that a step was asked for, not how many, so steps sent together count as one.
    It starts before the Start window, while the machine is idle. A press by hand stops it.
  - A kept nudge is sent again before the job, since a reset (End job, the red STOP) drops it.
- **The Adjust row keeps each label with its buttons** when it wraps onto more lines.
- **Tested** (`apps/control/test/z-nudge.test.mjs`, 28 tests): Control's own job code runs against a stand-in
  machine that records every line sent and steps its percentages the way GRBL does. Checked by breaking the
  code 45 ways; every one was caught. A job's start runs here as far as the question; past it, and for a
  resume, the test reads the source for the calls. Not yet run on a machine.

### 0.31.20 — Control starts again
- **Fixed: 454 Control didn't start at all in 0.31.19** (desktop beta.20 to beta.22). A message added in 0.31.19,
  for a job that starts with a tool change, had a line break in the middle of its text, which JavaScript can't
  read, so the whole page stopped before it began. It failed safe (nothing could move the machine), but nothing
  else worked either. The unit tests load only some of Control's files, so they didn't notice; it was found
  while retaking the docs' screenshots.
- **A new test reads every script in both pages as built** (`apps/control/test/pages-parse.test.mjs`), so a page
  that can't start can't pass the tests again. Checked: it fails on 0.31.19's page and passes now.

### 0.31.19 — straight to the tool change
- **(machine) Fixed: a job that starts with a tool change went to the first cut, then to the tool change.**
  "Start & stop high" travelled high to the file's first cut before anything else, even when the file's first
  line is a tool change (T1 M6), so the machine crossed the work and came straight back to the tool-change
  position. Now, when the file changes tools before it moves, the job goes to the tool change first: it
  lifts to the top and goes to the tool-change position, or, with none set, changes tools where the spindle
  is. After the change it travels high to the first cut, as it always has. Files that cut before their first
  tool change start as before (checked on 40 files side by side). The start dialog says which it will do.

### 0.31.18 — Ctrl+O and F1
- **Ctrl+O opens a G-code file** (refused while a job is running, as the Open button is), and **F1** opens the
  docs. Nothing on the keyboard outside the jog panel moves the machine. Checked in the desktop app.

### 0.31.17 — the light theme, readable
- **Fixed: on the light theme, parts of the 3D view were dark boxes.** The **Fit** button, the colour
  legend and the bar over the view while running (STOP, the state, X Y Z, Jog & zero) had dark backgrounds
  written in, so on the light theme their text (the position, in the run bar) was dark on dark. They now take
  the theme's panel colour. So do the Code tab's highlighted line and a chosen toolpath's card, which were a
  dark brown.

### 0.31.16 — the update notice
- In the desktop app, a notice in the header when there's a new version of 454 Workshop (see the desktop
  app's 0.6.2-beta.13). Nothing changes on the website.

### 0.31.15 — the Shapeoko 5 Pro and 5.1 Pro
- **The Shapeoko 5 Pro and 5.1 Pro**, in all three sizes, in the work area presets (2×2, 623 × 623 mm;
  4×2, 1237 × 623 mm; 4×4, 1237 × 1237 mm), and recognised from the controller's travel settings when
  connecting, with its ballscrew Z (166.67 steps/mm). The 5.1 Pro is the 5 Pro with a stiffer base
  frame, with the same travel, so one entry covers both.

### 0.31.14 — jobs from 454 Design
- **Takes jobs from Design's new "Preview in 454 Control"** (`apps/control/src/js/handoff.js`): an open
  Control loads the job without reloading, so a machine connection is never dropped; a Control that's just
  opening picks it up from storage. While a job is running, the loaded file isn't replaced, and Design is
  told why. Loading a file never runs it.

### 0.31.13 — a tool offset left from an earlier job no longer shifts the next one
- **Fixed: a job could cut far deeper than its file.** A BitSetter tool change sets a tool length offset in
  the controller (G43.1), and nothing ever cancelled it. Setting Z zero with that old offset still active
  built it into the new zero; the next tool change replaced the offset, and the whole job shifted by the
  old amount. A chamfer that started with a tool change cut far deeper than the 2.4 mm in its G-code this
  way. Now every way of setting Z zero (Zero Z, Zero all, the BitZero) cancels the old offset first (G49),
  and resets the Z nudge, so each zero and its BitSetter reference start clean. Reproduced on the simulated
  machine first (a 1 mm plunge landed 21 mm deep with a 20 mm leftover offset), then fixed (exactly 1 mm).
- **An offset found on connecting is reported**: if the controller already has a tool length offset
  Control didn't set this session, it says so, and to set Z zero again before cutting.
- **Fixed: answers to earlier commands could move a probe on early.** Control moved a probe sequence on at
  every ok, including oks still owed to commands sent just before it started (Zero all's two lines, for
  one), which put it a step out of step with the controller. It now counts the lines awaiting an answer,
  and sets aside those owed to earlier commands. Found by the test above.

### 0.31.12 — a faster BitSetter
- **The BitSetter searches down much faster**: the fastest speed that coasts at most 0.5 mm past the switch
  while the machine stops, worked out from the Z axis's acceleration ($122), no faster than 1000 mm/min or
  Z's own maximum ($112), and never slower than the old 200. A typical Shapeoko (400 mm/s²) searches at
  1000 mm/min, five times faster. The measurement itself is unchanged: the slow second touch at 40 mm/min.
  Rounded down, so the limit always holds (a test caught it rounding up). Before the controller's settings
  are read, 500 mm/min.
- **A probe move that reports no result stops the sequence** instead of carrying on to the next step. GRBL
  always reports a probe's result before its ok, so this should never happen; if it does, stopping is right.
- **When the BitSetter finds nothing**, the advice is about the BitSetter (its captured position and its
  cable), not the BitZero's "jog closer to the plate".
- Tested end to end: Control's own BitSetter test against the simulated machine, with a switch (found at
  the new speed, measured, reported) and without one (stopped, with the right advice). This needed the
  simulator fixed: it answered a probe move's ok before its result, unlike GRBL, which let the next command
  run while the probe was still moving. It now answers as GRBL does, and `npm run build` compiles it.

### 0.31.11 — one G-code parser, tested
- **The G-code parser is one file, shared by Control and the `@454/gcode` package**
  (`packages/gcode/src/parser.cjs`). The package had kept a copy of Control's parser, and its golden tests
  checked the copy, not the parser Control runs; the two hadn't drifted yet, which made now the time. The
  four real job files the golden tests pin were also parsed inside Control's built page, and matched
  every one of 28,696 moves, the times, distances, tools, issues and toolpath names.
- **The parser has tests of its own** (18, in `apps/control/test/parser.test.mjs`): inches, relative moves,
  line numbers, arcs (on their circle, each direction, full circles, and the arc problems GRBL rejects),
  missing feed, spindle or motion mode, missing units, commands GRBL or Carbide Motion can't run or ignore,
  G28 and G53, unknown words, repeated problems, VCarve's tool and toolpath comments, nested comments, and
  the time estimate. Each was checked by breaking the parser on purpose.
- **Fixed:** messages about ignored commands named the code twice ("M7: M7 mist coolant", likewise G40,
  G43 and G49). They now read "M7: mist coolant".
- Control's version is now in `apps/control/src/js/version.js`.

### 0.31.10 — spin-up: M4 too, and 7 seconds
- **A reverse spindle start (M4) gets the spin-up wait too**, as M3 always has. Before, a file starting the
  spindle with M4 could reach the material before the spindle was up to speed. The start summary now says
  "after each spindle start", and the setting "s dwell after M3 or M4". A new test covers it, checked to
  fail with the old M3-only rule.
- **The spin-up default is 7 seconds**, down from 10: the default, the minimum when you choose a VFD or
  Control detects one, and the floor for old profiles. A profile already saved with a longer wait keeps
  it; change it in Settings → Accessories → Spindle. The help text and the docs say 7.

### 0.31.9 — the job builder, tested (no change in behaviour)
- **The job builder has unit tests of its own**: what a job sends to the machine beyond the file itself,
  and the most safety-critical code in Control. 19 tests, one per rule: spin-up waits (and when a file's
  own wait counts), lifting before a spindle stop and never downwards, relative lifts when machine heights
  aren't known, never stopping the spindle in the material, tool changes (lift, stop, restart the spindle
  if the file assumes it's still running), the ending (lift, stop, back to XY zero, park, the file's M2 or
  M30 last), and the file's own lines. Run with `node --test 'apps/control/test/*.test.mjs'`; GitHub runs
  them on every push.
- **The tests were checked by breaking each rule on purpose.** One test passed for the wrong reason (its
  file hit a different rule first, so the guard against lifting downwards never ran); it now uses a case
  that reaches the guard (thick stock, work zero near the top of travel), and fails without it.
- **To make it testable, the job builder became a pure function**, `JobBuilder.build(lines, machine)`,
  with its logic unchanged line for line; `buildJobList()` gathers Control's state and calls it. The old
  and new builders were run side by side in the real Control page on 488 cases (15 files, including real
  VCarve output, each with every combination of homed, work offset, Start & stop high, spin-up and
  parking): identical in every case. The end-to-end job test passes.

### 0.31.8 — a loaded job, from the top
- **Loading a job animates the 3D view to the top view**, framing the whole job: the camera turns, moves
  and zooms together, easing to a stop in about 0.7 s, from wherever the view was. It ends looking
  straight down, X to the right and Y away from you, as the view cube's Top. With reduced motion turned on,
  it goes straight there.
- The view cube and the Fit button behave as before (Fit frames the job without changing the angle), and
  scrolling to zoom now cancels an animation in progress, as dragging already did.
- The first change made in Control's source files (`viewer.js`, `playback.js`, `wiring.js`).

### Source split into files (no change in behaviour)
- **Control is now worked on as 35 source files** in `apps/control/src` (its styles, and its code by
  subject: the parser, the 3D view, playback, each panel, the machine layer, jogging, probing, the
  BitSetter and BitZero, the connection, status, quick actions, the profile, and the job: building,
  running and recovery), assembled into the same single `index.html` by `node apps/control/build.mjs`.
  The website, the desktop app and the release workflow use `index.html` exactly as before.
- **Proven unchanged:** the split was cut at whole lines, and the build reassembles the original byte for
  byte (289,384 bytes, identical SHA-256). `index.html` now differs from before only by a note at its top
  saying it's generated. The end-to-end job test passes on it.
- **GitHub checks on every push** that `index.html` matches its source files, so a direct edit, or a
  source change without a rebuild, can't slip through. See `apps/control/README.md`.

### 0.31.7 — the work position, right away
- **The work position is right from the first status report after the work offset changes**, such as on
  connecting or straight after zeroing. GRBL lists the machine position before the work offset in a
  report, and Control worked out the work position as it read the machine position, with the previous
  offset: the position readouts (the bottom bar and the jog panel) lagged one report, about a quarter of a
  second, behind. Found while making the docs' screenshots; checked with reports as GRBL sends them, and
  the end-to-end job test passes.

### 0.31.5 — tells you when your browser can't connect
- **A browser that can't talk to the machine gets a clear message when Control opens**, in place of the
  connect prompt: 454 Control needs Chrome, Edge or another Chromium-based browser on a computer (or the
  desktop app), with links to Chrome and Edge. It says why in terms of the browser in use: Firefox and
  Safari lack Web Serial, Brave is Chromium but turns it off, and no phone or tablet browser has it.
  **Continue without a machine** still lets you open and check G-code; it isn't asked again that visit.
- Decided by whether the browser has Web Serial, not by its name, so Brave and phones are right too.
- The check has a script of its own, ahead of the rest, so it still appears if the rest of Control fails
  to start (for instance if the 3D view's library can't load).

### 0.31.4
- **The Machine tab comes first and is open when Control starts**: Machine, Code, Toolpaths, Checks.
  Connecting, homing, jogging and running a job are what you need first, so they're no longer a click
  away. Clicking a problem in Checks still jumps to its line in Code.

### 0.31.3
- The GitHub and Sponsor links point to the renamed repo, `ctredway/454-workshop`; the docs' links too.
- The sample file is `454-sample.nc` (was `kerf-sample.nc`). Settings saved under the old Kerf names are
  still read.

### 0.31.2 — the spindle never stops in the material
- **(machine)** With **Start & stop high** switched off, the lift before the spindle stops was skipped
  even when the tool was in the material, so a file's mid-cut M5 stopped the spindle with the bit
  buried (it can snap or burn as it spins down, and would restart buried). The setting now only skips
  the lift when the tool is already clear of the material. Well-behaved posts never trigger this.
  Found by the new safety suite. (Recorded late: this entry was missed when the fix was made.)

### 0.31.1 — the spindle restarts after a tool change
- **(machine)** When a file changes tools with the spindle running (no M5 before M6) and doesn't
  restart it afterwards, 454 stopped the spindle for the change, but nothing restarted it: the rest of
  the job would have plunged a stationary bit into the material. 454 now restarts it at the file's
  speed, with the spin-up wait, while the tool is still at the top, unless the file restarts or stops
  it itself before its next move. Well-behaved posts, which send M3 after M6, are unaffected. Found by
  the new safety suite. (Recorded late, as above.)

### 0.31.0 — Test the BitSetter
- A **Test** button beside Capture position touches off once with the tool in the spindle, using
  the same moves as a real measurement, and reports where it triggered, plus how much longer or
  shorter the tool is than the reference if one has been taken. It changes nothing: no reference,
  no offset. It refuses (with the reason) if the BitSetter isn't ready or the machine isn't idle.
- The idle check's message now says what the machine is doing ("moving", "on hold", "homing")
  instead of GRBL's state name ("the machine is Run").

### 0.30.1 — actual time against the estimate
- When a job finishes, Control reports how long it took and how that compares with the estimate:
  "Job finished in 11:28: machine time 10:00 against an estimate of 9:30 (+5%); also 0:20 spin-up
  waits, 0:45 at tool changes, 0:15 measuring tools, 0:08 held."
- Only machine time is compared, since the estimate knows nothing of tool changes, holds,
  BitSetter measuring or the spin-up waits Control inserts; those are listed separately. Time is
  sorted with every status report, and gaps in reports (a sleeping tab, a reconnect) aren't counted.
- The last 50 results are kept, and after three or more jobs the console says how estimates have
  been running on this machine overall.

### 0.30.0 — time estimates that allow for acceleration
- Once the controller's settings are read, job times are estimated the way GRBL's planner runs
  the machine: per-axis maximum rates ($110–112) and accelerations ($120–122), with corners limited
  by junction deviation ($11), a backward and forward pass to set the speed at each junction, and
  each move accelerating, cruising and decelerating within its length. The machine comes to rest
  where GRBL's does: at the start, at dwells, and at spindle, tool-change and program stops.
- Before, every move was assumed to run at its full feed rate from start to finish, which
  underestimates jobs with many short moves and corners. On real jobs: arm inserts 30:42 → 37:16,
  wing button 0:41 → 0:50, desktop pockets 0:32 → 0:55.
- Checked against exact physics: a 100 mm move at 50 mm/s with 400 mm/s² acceleration gives 2.13 s
  (exact 2.125; the old estimate said 2.00), and a 2 mm move that never reaches full speed 0.14 s
  (exact 0.141; old 0.04).
- Only the timing changes, never the moves. Without the controller's settings the estimate works
  as before. A file already loaded is re-timed when the settings arrive.

### 0.29.0 — more settings from the controller
The controller is the authority on the machine, so anything it reports is used rather than typed.
- **(machine)** Reporting units ($13): a controller set to report in inches had every position read
  25.4 times too small, which would have misled lifts, jog limits and the BitSetter. Positions and
  stored offsets are now converted.
- Spindle type from $30, unless you've chosen it: Carbide boards use 1000 for a trim router (speed
  set on its dial) and the real maximum, usually 24000, for a VFD. Choosing a type yourself keeps it.
- For a VFD, the spindle speed box is limited to $31–$30, and the start summary also warns when a
  file asks for less than the minimum ($31). For a router, the S-value warnings no longer appear:
  a file asking for S18000 on a router board ($30 = 1000) showed a red "RPM will be capped" every
  job, though the router ignores it.
- A work area you've chosen that differs from the controller's travel is reported as information
  by the controller check, not as "one of them is wrong".
- Fixed: the stock-thickness help claimed it was filled in from $130/$131; choosing VFD logged
  "raised to 6 s" while setting 10.

### 0.28.2 — the work area you choose stays chosen
- Picking a machine from the Work area list, or typing a size, now sticks. Before, every connect
  replaced it with the controller's own travel whenever they differed by more than 1 mm, and the
  list always showed "Custom…" after a reload. Saving also rebuilt the work-area record from the
  form, which would have discarded any setting not on it.
- The list gains **From the controller (automatic)**, the default and the way back to it. When a
  chosen size differs from the controller's travel, connecting notes it in the console instead.

### 0.28.1 — the light theme's 3D view
- The grid stayed near-black in the light theme. It's built from several line sets, and the code
  recolouring it for the theme looked for a single one, so it silently missed. The grid is now
  built in the theme's colours and rebuilt when the theme changes.
- Toolpath colours have a light-theme palette. On dark, cut paths turn brighter as they're done;
  on light they now turn darker and stronger instead. The old pale-yellow "done" colour was barely
  distinguishable from the light background (luminance gap 0.14; now 0.59).

### 0.28.0 — Z +6 mm, and two fixes found adding it
- **Z +6 mm** in the jog window's Work zero section, as in Carbide Motion: lifts Z 6 mm from where
  it is. It's sent as a jog, so it can be cancelled, and it stops short at the top of travel.
- **(machine)** The rapid-position grid (corners, edges, centre) still assumed coordinates count
  down from 0, which 0.26.1 fixed everywhere else. On a machine that counts up, all nine buttons
  targeted points off the machine. They now use the machine's real range.
- **(machine)** The idle check only refused commands in alarm, despite its name, so zeroing, rapid
  positions, Go to XY zero and spindle start could be sent while the machine was moving. These now
  need the machine stopped (jogs may also follow a jog under way), and during a job only the pause
  at a tool change counts as stopped.

### 0.27.2
- Controller config (Re-read, Check controller settings, and the settings table) moved from the
  main Machine tab into Settings → Machine, alongside the rest of the machine's setup.

### 0.27.1 — captured BitSetter positions are honoured
- A BitSetter position captured from the machine is used as captured. 0.26.1 fixed how each
  axis's range is worked out, but still second-guessed a captured position against that range,
  so a machine whose range was misjudged kept rejecting a position it had physically been to.
  Now a position is only refused if it can't be on the machine in either direction (beyond its
  full travel both ways), which means a typing slip or another machine's profile.
- When a captured position falls outside the range Control worked out, it's noted in the console,
  since that range also sets jog limits.
- Check controller settings now always reports each axis's range and how it was worked out.

### 0.27.0 — jobs end the Carbide Motion way
- **(machine)** Every job, finished or ended early, now lifts, stops the spindle, returns to the
  job's XY zero, then parks at the back centre of the machine, which is Carbide Motion's order.
  Before, it parked at a captured position *or* returned to XY zero, never both, with no default
  park. A captured end position still overrides the back centre.

### 0.26.2 — one measurement, when the first tool is loaded
- **(machine)** A file that loads its first tool (M6) before cutting now gets the tool prompt
  straight away and is measured there, once, as Carbide Motion does. Before, it was measured at
  Start and then again at the T1 prompt, with a trip to the tool-change position in between.
  A file with no M6 is still measured at Start.
- **(machine)** A tool can no longer be measured against a missing reference. With no reference,
  the arithmetic would have applied the tool's whole machine Z (around −60 mm) as its length offset;
  that measurement now becomes the reference instead. This couldn't happen before because Start
  always took a reference, but the change above made it possible, so it's guarded here.

### 0.26.1 — machines whose coordinates count up
- **(machine)** Control assumed every machine coordinate runs from −travel up to 0, as in standard
  GRBL. Firmware built to set the origin at home counts *up* from 0 on an axis that homes towards
  its minimum. On such a machine a correctly captured BitSetter position was reported as "outside
  travel", and worse: jog limits would have allowed running into the switches at one end,
  tool-change presets pointed off the machine, the fit check gave false overruns, and lifts
  assumed the top of Z was 0.
- Each axis's real range is now worked out in one place, from the controller's build options
  (the "origin at home" flag and homing directions) and confirmed by the positions the machine
  reports once homed. The BitSetter check, jog limits, tool-change positions, fit check and every
  lift use it.

### 0.26.0 — the BitSetter measures at every Start
- **(machine)** With the BitSetter set up, the tool is measured at the start of every job, as in
  Carbide Motion. Before, a file with no tool change (no M6) skipped the BitSetter entirely, so a
  bit swapped after zeroing went unnoticed.
- The BitSetter is never silently unavailable. If it's switched on but can't be used (position
  not captured, not homed, controller travel not read, position outside travel), zeroing says so,
  the start summary shows it in red, and the Probe section shows its status and the reason.

### 0.25.0 — tool changes without a BitSetter
- **(machine)** A job that changes tools after cutting starts, with no BitSetter set up, now asks
  at Start: set up the BitSetter, or re-zero Z at each change. Before, it warned and then let the
  new tool cut at the old tool's zero.
- **(machine)** At such a change the prompt offers Probe with BitZero and Jog & zero Z, and
  Continue stays disabled until Z has been zeroed. Jogging and probing are allowed only then,
  with the machine stopped and nothing queued. The first tool, before any cutting, is exempt.
- **(machine)** After a re-zero, continuing always lifts before moving back to the work, whatever
  the start-high setting: the tip is down on the stock, and moving at that height dragged the bit.

### 0.24.1
- The Machine tab's "Stop" is now "End job", matching the control bar. It was the controlled
  stop while the red STOP is the instant halt: same word, very different outcome.
- "Stop (M5)" is now "Spindle off"; the Reset tooltip explains itself in plain terms.

### 0.24.0 — BitSetter reference at Z zero
- **(machine)** Setting Z zero (Zero Z, Zero all or the BitZero) offers to measure that tool on
  the BitSetter straight away, as Carbide Motion does. Before, the reference was taken at job
  start, so a bit swapped after zeroing became the reference and shifted Z.
- **(machine)** At Start, the loaded tool is measured against that reference, so a swap after
  zeroing is compensated rather than silently wrong.

### 0.23.0 — End job is a controlled stop
- **(machine)** End job holds, waits until the controller reports the machine has stopped, clears
  the queued moves, then lifts, stops the spindle and parks like a finished job. Before, it reset
  after a fixed half-second (sometimes still moving, losing position) and left the bit in the cut.
- If the controller comes back in alarm, nothing is moved and the reason is shown.

### 0.22.1
- Tool changes written just before a toolpath's name are credited to that toolpath in the
  summary, not the previous one (Holes showed "19000, 22000 rpm").

### 0.21.x — themes and help
- Light and dark themes with a choice of accent, shared with 454 Design and kept out of the
  machine profile.
- Machine-tab explanations moved behind ⓘ help icons; only the safety line stays visible.
- Probe failures explain themselves and offer to unlock.

### Earlier (0.12–0.20), in brief
- **(machine)** Spin-up dwell detection fixed for "M3S20000" written without a space; default
  spin-up raised to 10 s.
- **(machine)** Lifts never move down, and are skipped when the tool is already clear.
- **(machine)** Every job ends the same way: lift, spindle off, park or return to XY zero.
- **(machine)** Homing required before a job.
- Tool-change position presets (front centre by default), controller settings check on connect,
  in-app dialogs instead of browser ones, Quick Actions in the control bar.

---

## 454 Design

### 0.177.0 — tabs in the middles of straight edges, and a cut with leads starts between them **(machine)**
Asked 2026-12-20: Clint, "putting tabs near the mid point of straight vectors would be preferable". Spread evenly by
distance round the outline from its first corner, tabs landed wherever that came to: a 200 × 100 rectangle's 4 were 25 mm
from corners on the short sides, its 3 put two exactly on corners, a square's 2 sat on two corners, and an L's 4 put one
3 mm from a corner.
- **Tabs go in the middles of straight edges** (`Cam.edgeTabPoints`, used by Add, Make toolpaths, templates, Carbide
  Create imports and older toolpaths that only kept a count). An edge counts if it has room for the tab, the bit's width
  and 3 mm either side. They're shared out longest edge first: a rectangle's 4 go one to each side, its 2 to the middles
  of the long sides; two edges as good go to the one furthest from the tabs already there. Several on one edge are spread
  along it. A circle, a shape mostly curved, or more tabs than the straight edges can take: evenly round, as before.
  Add again adds between the tabs that are there. Tabs already placed don't move.
- **With leads, the cut starts between two tabs**: it started in the middle of the longest edge, where a tab now usually
  is. It starts in the middle of that edge's widest stretch clear of tabs instead. (Since 0.175.1 a lead stays above a
  tab, so starting on one was safe, only not the best place to start.) A toolpath with leads and a tab on its longest edge
  starts in a new place when it's recalculated. A start set with **Set start** is kept.
- Tests: tab-middles.test.mjs, each part of it checked by breaking it.

### 0.176.0 — an AI can look a job over, reading only (the desktop app)
Asked 2026-12-19: Clint wondered about hooks for AI agents, chose the read-only plan, and to start with Claude.
- **File → AI access → Let an AI read my drawing**, off until it's turned on, after a question that says what it can read
  and that it goes to the company that runs the AI. **Set up Claude…** saves an extension for Claude's desktop app, or
  copies a command for Claude Code. While it's on, Design's header says **AI can read this drawing**; clicking that turns
  it off. It's remembered when the app closes.
- **Four requests and no more** (ai-read.js): the job, the shapes, the toolpaths, and what Design's own checks say. There
  is nothing to change a drawing, save, open a file or reach 454 Control with. Claude is told never to call a job safe to
  run, to say which points are Design's checks, and to treat names and text in a drawing as content, not instructions.
- **Reading changes nothing.** Design's own descriptions work out an out-of-date toolpath again as they're read, so they're
  read from a stand-in for the drawing, and an out-of-date toolpath is only said to be one.
- **The connection stays on this computer** (apps/desktop/src/ai/ai-access.js): a named pipe (a socket file on Linux), with
  an address and password that are new each time. Nothing listens on the network.
- Proven with the packaged Windows app and Claude Code on a job with mistakes in it: it reported the pocket going 6 mm
  into the spoilboard and the circle nothing cuts (Design's checks), and the missing tabs (its own). Not yet tried: Claude's
  desktop app with the extension, and Linux. Tests: ai-read.test.mjs, and the desktop app's ai-access.test.mjs.

### 0.175.2 — libraries are checked before they run, and a file of comments can't freeze an import
From going through GitHub's code-scanning alerts (2026-12-19).
- **On the website, the libraries Design loads from other servers carry their fingerprints** (opentype.js for text,
  sql.js for tool libraries, three.js for Preview in wood): the browser won't run a file that isn't the one expected.
  The fonts themselves and sql.js's WebAssembly part aren't checked this way. The desktop app has its own copies.
- **A file starting with dozens of comments that isn't an SVG** froze Design when it was imported, twice as long for each
  comment (3.4 s at 24). It's told from its first tag now, read once (`svgStarts` in svg-import.js).

### 0.175.1 — leads and ramps leave the tabs whole **(machine)**
Found 2026-12-19, checking for Clint that a finishing pass leaves the tabs. On its own it does; with a lead it didn't.
- **A lead in or out stays above any tab it comes to.** The lead went to the pass's full depth whatever was there, so a
  finishing pass (or a through cut in a single pass, plunging in) that started at a tab cut it right off. With a lead a
  cut starts in the middle of the longest side, which on a square is where Spread puts a tab. A lead out could cut into
  a tab near the end of the cut the same way. Now the whole lead runs at the tab's top, and the bit goes down to depth
  on the line; a lead out goes up before it leaves.
- **A ramp that ends just inside a flat tab lifts at the tab's edge.** Its last stretch sloped up into the tab instead,
  taking up to about 2 mm off its end. Ramps are on by default, so this could happen with no lead or finishing pass.
- Cuts without tabs are the same: 10,368 compared, old and new, every position identical. In 432, round a circle with
  **Ramp, slowly**, the ramp's last move now keeps the plunge rate; a rounding hair had let it go at the full feed.
- Tests (tab-leads.test.mjs): a tab at places all round a straight side and a circle, inside and out, flat and 3D, with
  each lead, ramped and plunged, with and without finishing: the tab's wood is whole, and the cut is through beside it.

### 0.175.0 — a Nest step can be changed on the History bar
Asked 2026-12-09: Clint couldn't change a Nest step on the History bar; its Change… was greyed out.
- **The Nest step keeps its settings** (a recipe, as Array's does): the shapes it nested, each part's copies, the
  spacing, edge margin, rotation and As many as fit. **Change…** shows them (Rotation and As many as fit as lists; Copies
  of each when every part has the same number), and Nest lays the parts out again with the new ones, on the drawing as
  it is then; the steps after it are done again. Copies made keep their ids, so a toolpath or step on one still finds it.
- Settings it can't lay out (a margin that leaves no room; As many as fit with nothing fitting) turn the step red, as
  any step that can't be done again, and leave the drawing as it was before it. Spacing and margin may be 0, not less.
- Nest steps made before this version have no settings kept, so they still can't be changed: nest again to get one.
- Tests (history-nest.test.mjs): copies changed with a later step kept, done again unchanged gives the same, a change
  lays out as the Nest panel would with those settings, red when it can't, the box's lists and a negative spacing
  refused, parts with different copies.

### 0.174.0 — Nest: Copies of each works as typed, and As many as fit
Found 2026-12-09: Clint nested a pad on 48 × 32 in material with 20 in Copies of each, and it only turned the pad 90°.
- **Copies of each sets every part's copies as it's typed.** It waited for an Apply to all button; a number typed without
  pressing it left each part at 1, so one pad was nested: moved in by the margin and laid flat, as the tightest fit for one.
  The button is gone.
- **As many as fit** (a box in the Nest panel, remembered): fills the material with copies, a copy of each part in turn,
  biggest first, until none fits, and says how many fit (of each, for several parts). Nothing is parked beside the
  material; a part that doesn't fit at all stays where it was, and if none fits nothing moves. It stops at 2000
  (`NEST_FILL_MAX`) and says there may be room for more. One Undo takes it back. Clint's pad: 115 on 48 × 32 in.
- Nest had no tests; it has now (nesting.test.mjs): copies as typed, the layout inside the margin with no two parts closer
  than the spacing, one more than As many as fit said doesn't fit, several parts taking turns, nothing fitting, the cap.

### 0.173.0 — New from template
The second half of Clint's request (2026-12-04); he chose templates as files he picks over a list kept inside Design.
- **New from template** (Home tab, File section; File menu in the desktop app): any drawing saved from Design, opened as
  the start of a new one (`template-start.js`). Its material, layers, shapes, toolpaths and parameters come with it; its
  file, its name (which names the G-code and the job sheet) and its history don't. The new drawing is untitled with
  nothing changed yet, so Save asks where, and Job setup opens as for a new drawing. An unsaved drawing that was open is
  put aside for Recover, as Open does. A file that isn't a drawing is said and nothing changes.
- **The desktop app** reads a template through a file window of its own (`files:open` with `template`;
  `design-files.js`): one .json drawing, not put on Open recent and not remembered as a file Save may write to, so a
  template can't be reopened by mistake and saved over. Checked in the real app: File → New from template…, a change,
  Save: the template's bytes unchanged, off Open recent, the new drawing in its own file without the template's name.
(tests template-start.test.mjs; design-files.test.mjs and app-menu.test.mjs in the desktop app)

### 0.172.0 — saved materials in Job setup
Asked for by Clint, 2026-12-04: "load a template that has certain material dimensions already set up".
- **Saved materials.** Job setup has a **Saved** list at the top. **Save as…** keeps the size, thickness, XY zero and Z
  zero set below under a name (the size, to start with); picking one fills them all in, as one Undo step. They're kept
  on this computer for every drawing (`UICFG.materials`, in mm; `material-presets.js`), not in a drawing. A thickness is
  set the way a typed one is, so toolpaths it affects are worked out again (`stockThickSet`, moved out of the box's
  handler unchanged); the size is set before XY zero, as in Job setup, so parts stay where they are from the corner. The
  list shows the saved material the drawing's matches, if any. The same name again asks before replacing; Forget asks.
  Not kept: the units (the drawing's own), Lift inside a part, and where the material sits on the machine.
- **Undo and Redo bring Job setup's boxes up to date** if it's open. They were only read again when it was opened.
- **Rows Job setup hides stay hidden.** The machine's Size boxes showed when the cutting area came from 454 Control or a
  listed machine, and "In from that corner" with the material in the centre: the rule laying out the rows came after the
  one hiding them.
(tests material-presets.test.mjs)

### 0.171.0 — tabs stay with their shapes, and a shape left behind is said **(machine)**
Found 2026-12-01, looking into Clint's letter Q, cut with its inner outline 1" out of place. The G-code was right: only
the outer outline had been selected when it was centred in the material. Looking turned up faults in the tabs.
- **Tabs and start points stay with their shapes.** A tab was a point on the sheet, and the cut took the nearest point on
  the outline to it. Move the shape and its tabs slid (about 26 mm on the Q, moved 1"), and a shape moved well away had
  all of them at one corner as a single tab, with no warning, which could let the part loose. Now where on the outline a
  tab sits is kept too (`tabAt`), and where it is now worked out from that and the shape as it is (`tab-follow.js`): moved,
  turned, mirrored or resized, by whatever does it. A cut's start point had the same fault (moving XY zero left it behind).
  Rectangles and circles remember being turned or mirrored if their tabs were placed (`turn`).
- **Drawings saved before this** get their tabs' places when opened, from where they'd have been cut. If a shape had been
  moved after its tabs were placed, a message names the toolpath to check. Two of Clint's drawings had that.
- **Groups and text: each outline gets its own tabs.** Every outline was given all of the shape's tabs, each at its nearest
  point, so stray ones crowded its corners. And a group's tabs made by themselves (from a toolpath with only a count) all
  went on its last outline. An outline with none of its own still gets the stray ones (a stray tab holds, none doesn't).
- **Tabs that run together**, and an outline in a group with none of its own, are noted on the toolpath's card, and Save
  G-code and Preview in 454 Control ask first.
- **A shape left behind is said.** Align, the Selection box and the resize handles say when a closed shape inside one that
  changed didn't change with it, with a button that brings it along (`left-behind.js`). Nothing moves unless it's pressed.
- **An SVG dropped in is vectors.** One given a picture's type, as browsers give it, opened Trace image instead.
Checked on Clint's 23 saved profile toolpaths: the same moves as before, but for rounding (under 0.001 mm) on the two whose
tabs had slid. (tests tab-follow.test.mjs, left-behind.test.mjs)

### 0.170.0 — the tools in a ribbon across the top
Clint, 2026-11-21: "rethink the drawing tools UI ... a floating bar with sections like Fusion and some other CAD
programs have", with tabs, foldable; after trying a clickable mock-up he chose names under the icons. The left
panel is gone: the tools are in five tabs across the top of the drawing (Home, Draw, Modify, Arrange, Guides), each in
labelled sections (Shapes, Corners, Copy & move, Line up...) with the tool's name under its icon and an (i) on each
section that opens the guide at it. The arrow at the right, or a double-click on a tab, folds it to its tabs; folded, a
tab clicked shows its tools over the drawing until one is picked. The tab and the fold are remembered, Draw the first
time. The drawing gets the full width the panel took. The Layers moved to a tab of the right-hand panel, beside
Toolpaths. The buttons are the same ones (ids, titles, keys, the Tools menu), so the tools don't change
(`RIBBON_TABS` in move.js, tool-panel.js, `rightTab` in ui-settings.js; test ribbon.test.mjs, which replaces
side-fold.test.mjs). The group order and folded groups the left panel remembered are no longer used.

### 0.169.1 — copies an Array step makes past its first count keep their ids
Clint, 2026-10-26 ("go ahead and fix it"). After an Array step's count was raised on the History bar, the copies past
the count it was made with got new ids each time the steps were done again. A dimension or toolpath on one of them
lost it at the next change to an earlier step. Each step keeps the ids it gave out, to give out the same ones again
(`made`); now, done again and giving out more, it keeps the extra ones too (`histRun`, history-replay.js), with the
drawing and in its file, so they come back even after the count goes down and up again. Since Design 0.150.0.

### 0.169.0 — Array: horizontal or vertical, and rows
Clint, 2026-10-26, on the Array panel: "it also needs a vertical or horizontal and it needs a row option, default it to 1".
- **Direction**: a row is **Horizontal** or **Vertical**, with one **Spacing** (centre to centre; negative goes left or
  down), in place of the Across and Up boxes. Typing `5@12,0` still makes any row, slanting ones too.
- **Rows** (1 every time it opens): more makes a grid, each row the same, **Row spacing** apart (remembered), stacking
  upwards; for a vertical row they're **Columns**, stacking to the right. Negative goes the other way. 2500 in all at most.
- The step keeps the rows (`nr`, `rdx`, `rdy` beside Array's row; `arrayMake` makes them), named `Array 3 × 2`; the
  History bar can change the rows and their spacing. One row records the step as it always was.
- The preview is made by `arrayMake` itself (on a copy of the list), so it can't differ from what OK makes.

### 0.168.0 — Rectangle, Circle and Ellipse have the panel too
The last of the tool panels in the order Clint and I chose (2026-10-26). Exact sizes were typed after the first click
(`120,80`, `D5`).
- **The drawing tools' panel** (`shape-panel.js`) opens with them as well: **Width** and **Height** for a rectangle or
  an ellipse, **Diameter** for a circle. Empty, they're drawn by eye as before. With a size, each click places one and a
  dashed one follows the pointer first: a circle or an ellipse centred where clicked, a rectangle with its bottom-left
  **Corner** or its **Centre** there (chosen in the panel). Each keeps its own size, kept between visits (`rectSize`,
  `ellSize`, `rectAt`, `circleD`).
- **A typed point is a click**: with a size set, typing `x,y` places one there.
- **Fixed: a rectangle's first corner can be typed**, as the guides have said all along (`x,y`); it was ignored.
- The panel's help button opens the part of the guides for the tool that's in use.

### 0.167.0 — Polygon and Star have a panel; a star is two clicks
The fourth of the tool panels (Clint, 2026-10-26). The number of sides or points was typed (S8), and an exact size typed
after clicking the centre (R, D or F).
- **A panel open while the tool is** (`shape-panel.js`): **Sides** or **Points** (typed, or − and +, 3 to 100, kept
  for next time), and a **Size**: for a polygon across the flats or across the corners, for a star across the tips.
  Empty, the tool draws by eye as before (the centre, then a corner or a tip). With a size, **each click places one**,
  centred where it's clicked (a polygon on a flat, a star with a point up), and a dashed one follows the pointer first.
- **A star is two clicks**: the centre, then a tip. Its **Inner corners** are set in the panel, as a share of the way out
  to the tips (half, to start with); before, a third click placed them. Typed, `R` or `D` makes the star at once.
- The sizes and the inner corners are kept from one visit to the next (`polySize`, `starSize`, `starInner`). The typed
  codes still work, and a centre typed with a size set places one there.

### 0.166.1 — the tool panels remember their settings from one visit to the next
Offset, Array, Rotate and Copy open as they were last used, but only until Design was closed: the settings were saved
with the rest, and starting Design reads back only the settings it names (`uiCfgLoad`), which didn't name these. It does
now (`lastOffset`, `arrLast`, `rotLast`, `cpyLast`); one that isn't right is left out, and the panel opens as at first.

### 0.166.0 — Copy has a panel
The third of the tool panels (Clint, 2026-10-26). Copy wanted the shapes selected first, then a click on them and a click
where it goes, or a typed "@dx,dy".
- **A panel like Array's** (`copy-panel.js`): the shapes (selected first, or clicked), **Across** and **Up** typed, or
  measured on the drawing: **From** a point (snapping), **To** where it goes, and Across and Up fill in (the tool's two
  clicks, shown: a green dot and line); and **Copies**, how many, each the distance on from the one before. Shown dashed
  before OK; what's missing is said with OK off. The copies are left selected, so Copy again copies them on, as before.
- **A History step that can be changed** (Copy had none it could change): a copy is a row of them, so it's Array's step
  marked `copy`, named Copy (or Copy ×3), with Across and Up to change.
- Opens as last used (`UICFG.cpyLast`); the first time, one copy to the right, their width and 10 mm on. Typing
  "@dx,dy" with the panel open copies.

### 0.165.0 — Rotate has a panel
The second of the tool panels (Clint, 2026-10-26: "this is a very visual process and most users, including me, do not
work well with the non visual way"). Rotate wanted the shapes selected first, a click for the centre, then a typed angle.
- **A panel like Array's** (`rotate-panel.js`): the shapes (selected first, or clicked), turned about **Their centre**
  (the middle of their box) or **A point** (clicked, snapping, or typed as X and Y, shown by a green cross), by an
  **Angle** typed or one of the quick ones (90° and 45° either way, 180°). The turned shapes show dashed before OK, and
  what's missing is said with OK off.
- **A History step that can be changed**: the same as turning by the handles (`xform`, `kind: 'rot'`), so its angle can
  be changed on the History bar. Typed, the old way, Rotate made a step the History bar could only go back to.
  About a point, the step keeps that point (`pt`): a place on the shapes' box, as the handles' step keeps, can't say
  where a point off a flat box is (a straight line has no height), and the line came back in the wrong place.
- Opens as last used (`UICFG.rotLast`); the first time, a quarter turn anticlockwise about their centre. Typing an angle
  or a point with the panel open fills it in.

### 0.164.0 — Array has a panel
Clint, 2026-10-26: "I went to use the array tool earlier and I didn't understand how to set or choose what I needed to
do." Array took only typed codes ("5@12,0" for a row; click a centre, then "6<60"), with the shapes selected first. The
first of the tool panels he asked for ("I want to start making tool dialogs for most of the tools").
- **A panel like Offset's** (`array-panel.js`): the shapes (selected first, or clicked while it's open, a second click
  taking one off), **In a row** (How many, Across and Up, centre to centre, in the drawing's units, fractions too) or
  **Around a centre** (the centre clicked, snapping to a circle's centre, or typed as X and Y; How many; spread evenly
  round a full circle, or a set angle between them). How many counts the shapes picked.
- **The copies are shown dashed before OK**, and OK makes exactly those (`arrayMake`, as the History bar does): one
  Undo, one History step, the same step the typed codes made. The shapes and their copies are left selected.
- **What's wrong is said in the panel** and OK stays off: no shapes, fewer than 2, no distance, no centre.
- It opens as last used (`UICFG.arrLast`); the first time, a row of 3 to the right, the shapes' width and 10 mm apart.
- The typed codes still work with the panel open, filling it in.

### 0.163.1 — a drawing keeps its units
Clint, 2026-10-26, opening his filament stand in the app run from the repository: "it is displaying the dimensions in
metric. I think the drawing should know what units to use and Design should honor that. this would be confusing if
needing to work on a design from different devices". The units were the computer's setting (`UICFG.stockUnits`).
- **`DOC.stock.units`**, read first by `stockUnits()` (persist-units.js); this computer's setting is for new drawings.
  Job setup's units set both. Saved with the drawing, and in its History like the rest of the material.
- **Given to a drawing when it begins** (never in the middle of its History, where it would read as a change): a new one
  takes new drawings' units; one opened without them is guessed (`stockUnitsGuess`): inches if its material is a whole
  number of sixteenths of an inch and not of millimetres (his stand: 1219.2 mm, 48 in), else this computer's; the drawing
  left open at startup keeps what it was shown in. Carbide Create projects say theirs, and VCarve projects take the units
  asked for on opening (they used to change the computer's setting instead).
- drawing-units.test.mjs, 3 tests; broken on purpose 4 ways, each caught (one only after the test was made stricter).
  Tests that switched units through the setting now switch the drawing's. His file, opened here with the setting in
  mm: inches, the material 48 × 48, a hole spacing 9.000″.

### 0.163.0 — Make toolpaths: proposed from the drawing, added on OK
Clint, 2026-10-26: "I am always looking for ways to go faster but I also know I need to go well. Can we create a routine
that looks at a drawing and generate tool paths and give a short summary of what was generated." His rules, asked: holes
and slots cut through; round holes a library bit fits, drilled; the bit used last; parts cut out with the tabs used last.
- **The wand in the Toolpaths panel** (`autoOpen`, auto-toolpaths.js) proposes; a summary shows each toolpath (what, the
  bit, how deep, the time) with a tick box, and what was left out and why; **Add** puts the ticked ones in the cutting
  order as one step. Nothing is added before.
- **What's what:** closed shapes on the sheet shown, by how many others they're inside (a part 0, a hole 1, a part in the
  hole 2...). A round hole within 0.01 mm of a library bit (not a V-bit; a drill first) is drilled, one toolpath for each
  bit, pecked a bit's width at a time when deeper than three bits. The rest of the holes are an inside profile, through,
  and the parts an outside profile, through, with `cutTabsStart`'s tabs. The bit: the most recent cutting bit in the
  library's Recently used (`autoCutters`), its settings as the editor takes them (`libToolSettingsOnto`, moved out of
  `cutUseTool` word for word).
- **Left out, and said:** text, open shapes and groups, shapes a toolpath already cuts, holes narrower than the bit (its
  inside offset is empty), copies stacked on another shape (the same box within 0.05 mm, the same length round within 5%),
  outlines that cross or double back on themselves, and outlines drawn round another closer than the bit is wide (an
  offset copy: the bit can't cut both). Quietly: construction lines, hidden layers, other sheets. Nothing without the
  material's thickness, or a library.
- **Each worked out before it's offered** (`tpGenerate`): its time (`tpTimeSec`), its own warning, too deep for its bit
  (`tpTooDeep`), and feeds or stepdown the library didn't have, and what was used.
- **On his drawings** (their toolpaths taken off, a library like his): the arm inserts came out as he made them by hand,
  90 holes drilled, 18 slots inside, 9 parts out, with Make editable's leftovers set aside and named (90 drill marks
  doubling back, 90 stacked copies, 27 offset outlines). The filament stand: its 12 open shapes named (and its Job setup
  says 1.2 mm thick, left from the arm inserts).
- auto-toolpaths.test.mjs, 7 tests; broken on purpose 9 ways, each caught. In the real page: the summary, pictured in the
  docs (design-make-toolpaths).

### 0.162.0 — Extend works on joined shapes
Clint, 2026-10-26: "if vectors are joined the end of one cannot be extended". Extend knew lone lines and arcs only, and
Join makes one polyline or outline. Now the open end of a polyline or outline (the end nearer the click) runs out to the
next shape (`extendOutlineEnd`, trim-extend.js): a straight end segment along its line, a curved one round the same
circle (its bulge widened to match). It can run into another part of its own outline. A closed one has no end. The
pointer's preview and the History bar's step use it as they do for lines. trim.test.mjs, 5 more tests; broken on
purpose 3 ways, each caught.

### 0.161.3 — Fit fits what's drawn
Clint, 2026-10-26: "the fit routine, if there are no vectors drawn, it should fit the material boundaries, if there are
vectors, it should fit the drawn vectors". Fit (the button, now just **Fit**, Home, opening or importing a drawing) fits
the box round every shape that can be seen on the sheet shown (hidden layers left out; `fitDrawnBox`, tool-panel.js), or
the material with nothing drawn. Changing the material's size or its zero still fits the material (`fitStock`): that's
what changed. No closer in than the wheel zooms (60 px a mm), so one small hole isn't blown up. fit.test.mjs, 5 tests;
broken on purpose 3 ways, each caught.

### 0.161.2 — dimensions stay on their edges when an outline's corners are rounded
Clint, 2026-10-26, on his filament stand: "I changed the vector to add feet and after I did the dimensions were all
off. I had to delete them and redo them. ... At best, we should recalculate them OR at worst, remove them and notify the
user". His drawing's history showed it: the Trims and Joins were fine, and it was **Fillet corners 0.25 in** on the
joined outline (22 points to 40) that sent five distances to the wrong edges (163.8, 265.1, 487.8, 680.4 mm) or none.
- **Why:** an outline's edge is remembered by its number and how far along (`hintOf`); Fillet corners keeps the shape (its
  id) and adds points, so every number after the first rounded corner meant another edge. Nothing noticed: the shape was
  still there and the same kind.
- **Now** a hint also keeps its outline's number of points (`n`); when that has changed, the edge is found again where it
  was (`dimHintsStale`, dimension-follow.js: on its line, overlapping it, on the same shape first). Points moved without
  being added or taken away (the Node tool) still move the edge, and the dimension with it, as before. Hints from before
  are counted the first time they're worked out.
- **Can't be found, or can't be measured** (a distance whose edges aren't parallel any more, a shape turned): removed,
  and said, instead of left showing "lost its reference". On opening his file: 3 such left over, removed; the 16 others
  as they were.
- Checked on his drawing: the fillet done again with this, from just before it: all 16 dimensions the same after as
  before. dim-follow.test.mjs, 5 more tests; broken on purpose 4 ways, each caught.

### 0.161.1 — a message dismissed with its X leaves the recent messages too
Clint, 2026-10-26: "if the X is clicked on a notification that notification needs to be cleared from the list". The X
took it off the screen only; the lightbulb's list kept it. Now it's gone from both, and the count goes down (the
lightbulb itself when none are left). A message that fades by itself stays listed, to look back at. messages.test.mjs,
3 tests; broken on purpose, all three caught.

### 0.161.0 — Shift+D shows or hides the dimensions
Clint, 2026-10-26: "when a drawing gets a lot of on screen dimensions, it can be a little difficult to 'see' what you
are doing". The setting was there (Settings → Show dimensions layer); now it's a key.
- **Shift+D** (whatever the tool, when nothing's being drawn or typed; `dimsShow`, dimensions.js) swaps it, and
  Settings' box follows. Shift+D used to do what D does; with shapes selected it no longer dimensions them.
- **Hidden, a note in the top left corner** says how many and that Shift+D shows them, so they aren't thought lost.
  None can be picked; one being dragged is put back. **The Dimension tool shows them**, to see what it makes.
- **View → Show or hide dimensions** in the desktop app's menu (Shift+D shown, the page's key).
- keys.test.mjs, 4 tests; app-menu.test.mjs's View test. Broken on purpose 5 ways, each caught. In the real page:
  Shift+D pressed, both dimensions hidden and the note shown.

### 0.160.1 — the prompt bar above the History bar, and away when no tool is chosen; moving a dimension isn't a step
Clint, 2026-10-26: "The bar that explains the selected tool that is at the bottom of the drawing area, we need to move
that up above the history bar, currently it covers the history bar when its visible. that same bar also needs to hide
once no tool is selected. ... we do [not] need to track when dimension elements are moved as that doesn't affect the
drawing."
- **The prompt bar sits just above the History bar** (`promptPlace`, prompt.js: from the History bar's height, after it's
  drawn and when the window changes size), and the hint above both. It was at the same place as the History bar's steps.
- **No tool chosen, no prompt bar** (`promptTidy`, at the start of every redraw): with the Select tool, nothing being
  drawn or typed and no dimension selected, it's put away. A prompt shown with nothing chosen used to stay up.
- **Dragging a dimension's value isn't a step on the History bar** (`dimDragTo`): where a value is shown isn't a change
  to the drawing. It's still kept with it, and Esc during the drag still puts it back.
- prompt-bar.test.mjs, 4 tests; dim-drag.test.mjs changed to say no step. Broken on purpose 3 ways (no tidy-up in the
  redraw, a tidy-up that does nothing, the step put back), each caught. In the real page: the Line tool's prompt above 12
  History steps, and none with the Select tool.

### 0.160.0 — construction lines stay attached to the points they were drawn from, and mirrored copies stay mirrored
Clint, 2026-10-25: "construction lines are not holding their place. I draw a line from the center point of a circle or
the midpoint of the line and make it a construction line, if I move the circle or shorten the line, the construction
line doesn't move with the change". A snapped point was only ever its coordinates.
- **Each snap point is now a feature of its shape** (`snapFeatures`, `snapFeatureAt` in snapping.js: an end, a centre or
  a midpoint, and which one). The snap points are the same as before: checked old against new on lines, circles, text,
  rectangles, open and closed polylines, arcs (and a zero sweep) and curved outlines, 52 points, all the same.
- **A line remembers what each end was snapped to** (`e.a1`, `e.a2`, line-attach.js). After every change, and after each
  step the History bar does again, a construction line's end follows its feature when the feature has moved and the end
  is still where it was. Moved by itself (dragged, or the line moved alone), an end lets go; its shape deleted, it stays
  where it is. A line that isn't construction doesn't follow, and forgets the point once it's off it, so making it
  construction later doesn't make it jump. Fillet corners making a rectangle an outline: a line from its centre stays
  on the middle of the outline's box; one from a corner that was rounded off lets go.
- line-attach.test.mjs, 7 tests (with a circle mirrored about the construction line in a later History step, done
  again about the line where it then is). Broken on purpose 6 ways, each one caught.

**Mirrored copies stay mirrored.** Clint, the same day: "I draw a set of circles and I use the dimension tool to set
them a certain distance from a line, if I mirror those circles, if I move the originals or change the dimension value,
the mirrored vectors should move as well". Mirror made plain copies.
- **Keep the copies mirrored** (the Mirror panel; ticked unless unticked, `UICFG.mirrorKeep`): each copy is linked to its
  original and the line (`DOC.keeps`, `op: 'mirror'`, mirror-keep.js). After every change, and after each step the
  History bar does again, the copy is made again as the original mirrored about the line where they are now (its id,
  layer and sheet kept). A copy changed by itself lets go (`sig`, a fingerprint of the copy as last made), and says
  so; moved together with its original and the line, it stays linked. An original or line gone: the copy stays, said.
  Mirror's History step makes the links again (`keep` in its recipe). Drawn and stopped like Keep lined up's.
- mirror-keep.test.mjs, 10 tests, Clint's case first (circles placed by a dimension, mirrored, the dimension typed).
  Broken on purpose 5 ways (never linked, never followed, never let go, the History step dropping the links, not after
  each History step), each one caught. history-tools.test.mjs's setup now clears the links too (it left one for the
  next test). In the real app: the tick box, and a copy's link drawn with its marker.

### 0.159.0 — a shorter way round the holes, and a lower lift inside a part (cutting)
Clint, 2026-10-23, on his arm inserts (90 holes and 18 slots in 1.2 mm material): "how the tool path chose the order in
which the holes and the chamfers are completed in. IMO its very inefficient". Chamfers and profiles went in the
order the shapes were picked (Make editable's order, back and forth across each part), and drilling nearest hole next.
- **A short way round** (`Cam.routeOrder`, cam.js): nearest next from X0 Y0, then any two legs that cross untangled
  (2-opt), which only shortens it. Drilling, chamfers and profiles (`tpOrderLoops`). In a profile, a shape inside
  another is cut first, so a part isn't freed before its holes (it wasn't checked before: the order picked decided).
- **Lift inside a part** (Job setup; `DOC.stock.hop`, toolpath-hops.js): between cuts that stay inside one part all the
  way (a shape an Outside profile cuts out, and not across its edge), the bit lifts that far above the material
  instead of 6 mm. Drilling, chamfers, and inside and on-the-line profiles. Empty (the default): 6 mm, as before. 1 mm
  at least, for the drill's start 1 mm above the material. Changing it, or a part's shape, puts those toolpaths out of
  date (tpStockSig), so they're worked out again.
- **On his file** (Design's real sources, the job sheet's estimate at 5000 mm/min for every axis): the rapids went
  from 9.13 m to 5.34 m (chamfers 5.08 to 1.92, drilling 2.15 to 1.89, slots 1.08 to 0.87, outsides 0.83 to 0.65).
  With the lift at 2 mm, the Z rapids went from 2.29 m to 1.58 m. The estimate went from 36.0 to 34.4 min. Z is
  slower than that and every hop starts and stops, so the real saving is larger. 26 min of it is the Outsides profile
  (0.34 mm a pass with a 2 mm bit).
- toolpath-order.test.mjs, 8 tests. Broken on purpose 8 ways (no untangling, the order picked, nothing inside first in
  the engine or in Design, no edge check, no lower lift, not out of date), and each one caught.

### 0.158.0 — Concentric, and Same width, Same height, Same size
The rest of stage 1 of constraints (Clint, 2026-10-23, "go ahead and do those"). Four buttons beside Align's that
work the same way: on the other shapes, against the last one picked, once, or kept with Keep lined up on.
- **Concentric** puts the shapes' centres on the last one's: a circle's or an arc's own centre (an arc's isn't the
  middle of its box), or the middle of any other shape.
- **Same width, Same height, Same size**, about each shape's own centre. A rectangle takes any shape's width and height
  (a circle's diameter, an outline's box). A circle or an arc takes another's radius. A line takes another line's
  length, from its start. Outlines and text aren't resized, as they'd be stretched out of shape, and Design says so.
- **Kept:** three holes the same size as the first follow when its diameter is typed. Width and height are their own
  directions, as across and up and down are, so a slot can be kept as wide as a board and with its left edge in line
  with the board's. Sizes are put right before places, each time round.
- keep-lined-up.test.mjs, 6 more tests (18). Broken on purpose 6 ways (not about its centre, an arc's box for its
  centre, no loop check for sizes, sizes never kept, a circle given a rectangle's size), and each one caught.

### 0.157.0 — Keep lined up: shapes that stay where they should when something changes
Clint, 2026-10-23, on sketch constraints: "useful when needing to make sure things stay where they should when something
changes". This is the first part, shape to shape. Within one outline (parallel, perpendicular, tangent) comes later.
- **Keep lined up** (the chain button in Align and nest; Tools → Align and nest): with it on, the Align buttons also
  keep shapes lined up. A hole centred on a board stays centred when the board changes, by a dimension, a parameter,
  a step changed on the History bar, a drag or (centred in it) the material's size. The shape moves, but never turns or
  changes size, and only in the directions it was lined up in.
- **Where it's kept:** `DOC.keeps`, `{id, op, a, b}`: `a` follows `b` (a shape, or `'stock'`), as the Align button `op`
  lined them up (keep-lined-up.js). It's put back in line after every change (`persist`), and after every step the History
  bar does again (`keepsAfterStep` in `histReplay`), so a later step works on the shape where it's kept. In a History
  step, saved with the drawing, and undone.
- **Not allowed:** a shape following itself through others (refused, and said). A second link in the same direction
  replaces the first. A selection centred in the material as a block isn't kept: group it first.
- **A shape a tool remade** in the same place (Fillet corners keeps its id anyway; Weld with a shape inside it) keeps its
  links: they move onto the shape whose box is where its box was. Deleted, or remade another size (Trim), the link goes,
  and Design says so.
- **Seen and undone:** while either shape is selected, a dashed line to what it follows, that shape outlined, and a chain-link
  marker; click the marker for **Stop keeping lined up**. A shape moved on its own, out of line, goes back, and Design says why.
- **The History bar:** its saved history now keeps the links too (`'keeps'`, last in `HIST_KEYS`). A history saved before
  this has one fewer part and opens as having none (`histTake`).
- keep-lined-up.test.mjs, 12 tests. Broken on purpose 5 ways (not put back after a change, not after a History step, no
  moving onto a remade shape, no loop check, an older history refused), and each one caught. In the real app, the marker
  clicked opened the menu, and Stop keeping lined up removed the link.

### 0.156.1 — no note on the History bar when you’ve gone back
Clint, 2026-10-23: the label shown while the marker is behind the newest step isn’t needed. “Back 2 steps. A change goes
in here; the 2 after it are redone on top” is gone: the marker shows where you are, and the faded steps after it are
the ones redone. (history.test.mjs updated.)

### 0.156.0 — the file that’s open, and whether it’s saved
Clint, 2026-10-23: “I have no way to know what file I have open and if its been changed.”
- **The header shows the drawing’s file** beside Design’s name, and **Saved** or **● Changed, not saved** (in amber);
  a new drawing is **Untitled drawing**, **● Not saved to a file** once there’s something in it. Pointing at the name
  shows where the file is (the desktop app keeps its path) and, while changed, that Ctrl+S saves it.
- **The window’s title** is the file’s name, with a • in front while it has changed (“• bookstand.json — 454 Design
  v0.156.0”), so it shows on the taskbar too.
- From what Design already tracked for asking before closing (unsaved.js): fileStateShow, on every change and save.
- file-state.test.mjs, 3 tests; broken on purpose 3 ways, all caught. In the real app: opened, it read bookstand.json,
  Saved; moved a shape, ● Changed, not saved, and the window’s title had the •.

### 0.155.0 — dimensions survive Fillet, Trim, Join and Explode
Clint, 2026-10-23: “X dimensions lost its reference”, and “adding a fillet shouldn’t negate a dimension”. His
bookstand had five: three from a Trim on a rectangle (it became an outline, with a new id), two from a Join of lines.
Fillet corners did the same to a rectangle’s width or height (a side dimension measures rectangles only).
- **Each dimension remembers what it measures as places in the drawing** (dimension-follow.js: the two sides a width
  spans, a line, a circle, the two things a distance is between), kept before every change (pushUndo) and whenever it’s
  worked out. After a change (persist), one whose shape is gone, or no longer the kind it measures, moves onto what’s
  there now: the same straight edge (on the same line, overlapping it) or the same circle.
- **A rectangle’s width or height** becomes the distance between its two sides, on the outline they’re part of now
  (a pair with a === b), drawn where it was, out to where the corners were. Typing a new value stretches the outline:
  everything past the middle moves, so rounded corners keep their shape.
- **A line’s length,** once Join has made it part of an outline, becomes that edge’s length (a new kind, seg; typed, a
  polyline’s corner moves along it). Outlines’ hints now name the edge for paths too, as for polylines.
- **A dimension whose shape is really gone is removed,** with a note; Undo brings it back. Opening a drawing removes
  those it was saved with (the bookstand’s five), saying they’re left over.
- **A toolpath that cut a shape that’s gone drops it and says so** (its tabs and start points on it too): pick the new
  shape, or that part isn’t cut. (Legs Outside still listed the trimmed rectangle.)
- dim-follow.test.mjs, 7 tests (the real Fillet corners and Join; Clint’s drawing opened: 29 dimensions, 24 left, none
  lost); broken on purpose 6 ways, all caught. In the real app: a 160 x 90 rectangle, dimensioned, filleted at 12 mm,
  still read 160.00 and 90.00, along its sides, with no warning.

### 0.154.0 — a thickness or depth no machine could cut is asked about
Clint’s bookstand, twice (2026-10-22 and 23): 11.9 typed with Job setup in inches made the material 302.26 mm thick.
The through cuts went 117 passes deep (1.8 million moves), Design slowed to a crawl (68 ms a frame, 378 ms a step
while dragging, measured on his drawing in the real app), and Save G-code would have written a 302 mm cut.
- **Job setup asks** when a thickness over 100 mm (THICK_ASK_MM) is typed: what was typed, in which units, and what it
  comes to (“302.26 mm (11.9 in)”), and how to fix it if the other units were meant. **Change it** keeps the
  thickness it had; **Use** takes it.
- **Save G-code and Preview in 454 Control ask** when a toolpath goes deeper than its bit’s cutting length (the tool
  library’s flute length; not V-bits or chamfers) or deeper than 100 mm (`tpTooDeep`). Nothing is saved until it’s
  confirmed.
- **Opening a drawing** saved with such a thickness says so.
- Fixed: a dialog’s Cancel button always said Cancel, whatever it was given (the vector check’s “Leave it”).
- thick-check.test.mjs, 6 tests; broken on purpose 5 ways, all caught.

### 0.153.0 — dimensions show their value, and the parameters are listed as you type
Clint, 2026-10-23: “when using a parameter, there is no need to show it on screen, if at all I would show it on mouse
over”, and “when typing in a dimension box, can we show the parameter list? its easy to forget names”.
- **A dimension shows just its value** on the drawing (160.00, not 160.00 = width). Pointing at the value shows
  the parameter it follows. The ⚠ for one that isn’t what its parameters say still shows without pointing.
- **Typing in the value box lists the parameters** under it (above it, low on the screen), with what each comes to,
  and the material’s thickness; narrowed to the name being typed (not a unit after a number, as in 18mm). Click one,
  or Tab for the top one, or ↓ ↑ then Enter. Enter alone still sets the value. Shown wherever letters are typed as
  part of a value (a dimension, a size mid-drawing), not where a letter picks a tool.
- Tested (param-pick.test.mjs, 4 tests; dim-params.test.mjs updated); broken on purpose 5 ways, all caught. In the
  real app: the pointed-at dimension read 160.00 = width, the other 40.00, and typing w listed width and wall.

### 0.152.0 — ramps at the cutting feed **(machine)**
Clint, 2026-10-23, after measuring where his jobs spend their time (cutting, 75–98%): ramp in faster by default.
- **A ramp goes as fast as the cutting feed allows, with the bit coming down no faster than the plunge rate.** It
  went at the plunge rate all the way. GRBL’s F is the speed along the move, so each ramp move gets the fastest feed
  (up to the cutting feed) whose downward part is the plunge rate or less; a long, gentle ramp runs at the feed, a
  short, steep one slower. Only the speeds change: the path is the same (`rampFeeds` in `cam.js`, for profiles
  and pockets). Typical saving 1–3% of a toolpath’s time.
- **Ramp in: Ramp, slowly** keeps the plunge rate, as before (`tp.rampSlow`).
- **Down the side of a 3D tab,** the cutter came down at the full cutting feed (over 1,000 mm/min on a steep tab
  side with a 1,500 mm/min feed). Every sloping move down is now held to the plunge rate, whatever the setting.
- `ramp-feed.test.mjs`, 12 tests: profiles, pockets (offset and raster), steep and gentle ramps, both kinds of
  tab, the path unchanged, and the setting saved. Broken on purpose 4 ways, all caught.

### 0.151.0 — the History bar: an icon, a marker to drag, and right-click to delete
Clint asked for four changes, as in Fusion's timeline:
- **An icon instead of the word History** (a clock with a turning arrow), still showing and hiding the steps, named
  "History" for screen readers.
- **Right-click a step**: Go to just after it, Change…, and **Delete this step**. Deleting takes the step out and does
  the steps after it again without it (`histDelete`); one that needed it turns red. One Undo puts it back. A step that
  opened or started a drawing can't be deleted.
- **A marker** just after the step the drawing is at: drag it along the bar and let go to go there (it shows where
  it'll land as it's dragged, nothing moves until it's let go), or use the arrow keys, Home and End.
- **Remove all steps after the marker**, in the menu when there are any (`histDropAfter`). Undo puts them back.
- Found on the way: the History bar's styles used a colour Design doesn't have (`--accent`; it's `--amber`), so the
  step you're on was outlined in white rather than amber. Both it and the marker are amber now.
- Tested (`history-bar.test.mjs`, 6 tests); broken on purpose 5 ways, 4 caught (the fifth, the arrow keys past the
  start, is stopped again by `histGoTo` itself). Checked in the real app, with the menu open and the marker shown.

### 0.150.0 — Array on the History bar, and counts and angles that follow parameters
- **Array is a step that can be changed**: a row's how many and how far apart, or how many around a centre, the angle
  between and the centre. The tool and the History bar make the copies the same way (`arrayMake`), so done again
  with nothing changed it gives exactly what the tool gave (proven, row and around a centre).
- **Counts, angles and percentages can follow parameters**, as lengths do. Parameters are lengths, kept in mm, so for
  these each parameter is taken as the number it was typed as (`paramTryNumber`): `count = 5` typed while working in
  inches makes 5 copies, not 127; `angle = 30` turns 30°. A count must come to a whole number from 2 to 500;
  anything else is refused with the reason.
- Tested (`history-array.test.mjs`, 5 tests: change a row's count and spacing; done again unchanged; count and pitch
  as parameters, the row growing and shrinking, and Undo; count and angle typed in inches; the step's box refusing a
  count of count / 3); broken on purpose 4 ways (no recipe, a count taken as a length, any count allowed, one copy
  too many), all caught.

### 0.149.0 — steps on the History bar can follow parameters
Clint asked how close Design is to being parametric. Parameters already drove dimensions and toolpath depths, and a
step on the History bar could be changed with the steps after it done again; but a step's numbers were plain values,
so anything made from a shape (an offset, its fillets, a weld) stayed put when a parameter changed the shape. Now:
- **A step's length can be a parameter or arithmetic with one** (`wall`, `bit / 2`, `material - 3`), typed in the
  panel a double-click on the step opens. The step remembers it (`step.exprs`, as toolpaths do), the box shows it
  with its value ("wall = 6.00 mm"), and a plain number unlinks it. Saved with the drawing.
- **Changing the parameter** (the fx list) **or the material's thickness** (Job setup) gives every step using it the
  new value, and the steps after it are done again (`histParamsApply`), with the Working panel for a long history.
  Then dimensions and toolpaths follow, as before. One Undo takes back the parameter and every step it redid.
- A value it can't use (a missing name, not more than 0) is said, and the step keeps its last value. Renaming a
  parameter renames it in the steps; deleting one a step uses is refused, naming the steps.
- Tested (`history-params.test.mjs`, 7 tests: a rectangle linked to `width` and an offset round it to `wall`, with
  fillets on the offset; change either and the rectangle, the offset and its fillets follow; Undo, the step's box,
  saving and opening, renaming and deleting, the material, and a value of 0); broken on purpose 7 ways, all caught.
  In the real app: typed into the steps' boxes, then width changed to 160 in the fx list: the rectangle went to
  160 mm and the filleted offset to 172 mm.

### 0.148.1 — a new material thickness: the Working panel, and every toolpath follows it with Z zero at the bottom
Clint: "when the material thickness is changed in the job setup, we need to show the activity modal ... the UI is
acting like its hung." A new thickness puts toolpaths that follow it out of date, and they were all worked out again
in one go, inside the check for toolpaths now cutting past the material, with nothing on screen. Now the change runs
with the Working panel up, one toolpath a step ("3 of 6: Outsides").
Looking at which toolpaths follow the thickness found a cutting bug: with Z zero at the bottom of the material, the
top of the material is the thickness, so every toolpath starts from it, but only through cuts were put out of date.
The others kept their old moves, and Save G-code would have written them at the old heights (after going from 12 to
15 mm, a 3 mm pocket would have cut 3 mm below a top that was no longer there, and missed the new top by 3 mm). With
Z zero at the bottom, every toolpath now follows the thickness (`tpStockSig`).
- Tested (`depth-check.test.mjs`: Z zero at the bottom, 12 then 15 mm, the 3 mm pocket goes from Z 9 to Z 12, with
  the Working panel up meanwhile); broken on purpose 2 ways (the old staleness rule, no Working panel), both caught.
  The tests that change the thickness now wait for the panel to finish.

### 0.148.0 — dimensions can be dragged out of the way
Clint: "draggable dimensions. meaning I can move the dimension around to make the drawing easier to look at."
A dimension was drawn on the edges it measures, its value just above, wherever that fell. Now, with the Select tool:
- **Drag a distance's value** and its line moves out to the side, square to what it measures, with thin extension
  lines back to the edges; the value slides along it (past an end, the line runs on to it).
- **Drag a diameter's or radius's value** anywhere, with a thin leader back to the circle.
- **Where it sits is kept relative to what it measures** (`d.place`, in mm), so it follows when shapes are moved or
  resized, comes along in copy and paste, and is saved with the drawing. A click without moving still just selects
  it (the pointer must move 3 px); each drag is one undo step; Esc during a drag puts it back.
- Tested (`dim-drag.test.mjs`, 6 tests; broken on purpose 3 ways: the position ignored, no small-wobble check, and
  picking at the old line, all caught).

### 0.147.0 — the middle of a side shows as "Midpoint"
Clint: "can we tell when the cursor is at the mid point of a line?" Design snapped to the middle of a lone line only,
and marked it with the same small square as an end, so it couldn't be told apart. Now:
- **Every side has a midpoint to snap to**: lines, each side of a rectangle, each segment of a polyline or outline
  (on a curved one, the middle of the curve, as drawn) and arcs.
- **A midpoint shows as a triangle with the word Midpoint** beside it; ends, corners and centres keep the square.
- Tested (`midpoints.test.mjs`, 4 tests; broken on purpose 2 ways, the curve's side flipped and midpoints on lone
  lines only, both caught).

### 0.146.0 — handles as in VCarve: they show when you select, and a second click turns
Clint: "when a vector is selected and the bounds box is showing, the corners need a second option, not only do they
need to scale the vector but there needs to be a rotation option. VCarve has this and its very helpful." Design had
rotate handles, but they were two steps in: a double-click for the handles, then a click for rotate. Now it works as
VCarve does:
- **Selecting shows the scale handles straight away** (one click, Shift-click or a box), not after a double-click.
- **Click a selected shape again** (without moving it) for the rotate handles: curved arrows at the corners, and a
  centre to turn about that can be dragged. Click it again for the scale handles. Shift while turning goes in 15°
  steps, as before. A new selection always starts with the scale handles.
- **A double-click on text** opens it for editing straight away (it took two double-clicks). Esc still puts the
  handles away first; clicking the shape again brings them back.
- Tested (`handles.test.mjs`, 5 tests; broken on purpose 4 ways, all caught, the old double-click behaviour among
  them), and in a browser: click, click again (rotate), again (scale), a drag moves without switching, another
  shape starts at scale, empty space clears them.

### 0.145.0 — a change made back in the history keeps the steps after it
Clint: "I clicked a previous step in the history timeline and then made a change, and the history items that were
after that change were removed. That shouldn't happen." The History bar was Undo's list, and a change after undoing
drops what was undone. Now it works as Fusion's timeline does:
- **The change goes in there**, and the steps after it stay on the bar, faded. Going forward to them (a click on a
  later step, or Redo) does them again on top of it, with the same replay as changing a step (history-replay.js):
  a step with a recipe is done again on its shapes by their ids; any other puts back what it did. One that can't
  be done turns red and is skipped, with a note saying so; hovering over it says why.
- Until then their drawings are out of date (`HIST_STALE_FROM`): they're named for what they did, kept so in the
  file and the browser's storage, and brought up to date before a step is changed. Undoing a change to a step puts
  the line back as it was, still waiting.
- New, Open and Recover still start the history afresh. The bar's note, while back: "Back 2 steps. A change goes in
  here; the 2 after it are redone on top."
- **Proven:** 6 tests (the steps kept and done again, Redo and Undo, a step that turns red, saved and opened, a new
  drawing, changing a step meanwhile); each part broken on purpose and failed. In the app: three steps, back to the
  first by a click on the bar, Duplicate, then a click on the last: all four steps, and all the shapes.

### 0.144.1 — a moved curved outline is drawn where it is
Clint: "I copied vectors that have been joined because I need 2 of these, but I cannot move the pasted version other
than the construction line and holes." The outline had moved; the screen kept drawing it where it was. An outline
with curves in it (as Join makes from lines and arcs) keeps the points it's drawn with, and moving it (a drag, the
arrow keys, Paste, Duplicate, Center in material, nesting) cleared the points used for clicking on it but not those.
- **Moving a curved outline now redraws it where it is.** Its toolpaths always followed where it really was, so a
  toolpath could be made on an outline drawn somewhere else: check any drawing where a curved outline was moved.
- Since 2026-09 (before the Design refactor); not new in the recent betas.
- **Proven:** a test drags a pasted joined outline with its holes and construction line, and nudges it; it failed
  before the fix. In the app, the same drag left the outline drawn behind without the fix, and moved it with it.

### 0.144.0 — a Tools menu
Clint: "instead of adding more things to the Edit menu, I think we should make a Tools menu: better organization, and it
won't clutter the Edit menu." The desktop app's menu bar in 454 Design is now File, Edit, View, **Tools**, Window, Help.
- **Tools follows the toolbar's own groups**, as submenus: Draw, Change shapes, Move and copy, Combine, Text, and Align
  and nest; then Dimension, Measure and Parameters; then the guides and Machine area. Every tool on the toolbar is in
  it, except Group and Ungroup, which stay in Edit (where most drawing programs keep them).
- **Each item does exactly what its toolbar button does** (a drawing tool is picked; any other button is pressed, so a
  greyed-out one stays greyed out), and shows the tool's key where it has one.
- **Nothing** while a dialog, the help or the Working panel has the screen.
- **Proven:** Design's tests hold the menu to the toolbar: every tool is in it, every item is a real button, and each
  key shown is the one the button's own tip names. Each check was broken on purpose and failed. In the app, Line, Trim,
  Weld and Measure were picked from the menu bar and did their work.

### 0.143.0 — the Edit menu edits the drawing
Clint: "before we go to a full version 1.0, we need to fill out the Edit menu." The desktop app's Edit menu held only
the browser's own Undo, Redo, Cut, Copy, Paste and Select all, which act on text boxes: Edit → Undo didn't take back
a drawing step, and Select all selected the page's text, not the shapes.
- **In 454 Design, Edit now holds the drawing's own:** Undo, Redo, Cut, Copy, Paste, Paste in place, Duplicate,
  Delete, Select all, Group and Ungroup, each doing exactly what its key does (the key is shown beside it). Delete
  removes a selected dimension when no shapes are selected, as the Delete key does.
- **Typing in a box,** Cut, Copy, Paste, Delete and Select all act on the typed text, as before; Paste in place,
  Duplicate, Group and Ungroup leave the drawing alone. Undo and Redo stay the drawing's, as Ctrl+Z and Ctrl+Y are.
- **Nothing** while a dialog, the Inlay wizard, the help or the Working panel has the screen.
- 454 Control and the docs keep the browser's own Edit menu, for their text boxes.
- **Proven:** 6 tests on Design's real sources and one on the menu; each check was broken on purpose and failed.

### 0.142.1 — the History bar as icons
Clint: "instead of text for the history items, we should use icons, and make the text the hover state. Using icons
takes up less room than text."
- **Each step is its tool's icon**, the same as its button in the tools (Fillet corners, Offset, Weld, Mirror, a
  rectangle, a circle, text), with a few added where there's no button: a move, a resize, a deletion, a toolpath,
  layers, a picture, a change made by hand (a pencil). Named steps take theirs from their name ("Opened…": Open),
  and the rest from what they changed (a circle added: the circle).
- **The name shows at once over the bar on hover or keyboard focus,** with when it was made, why it was skipped if
  it's red, and what a click and a double-click do. Screen readers read the name (aria-label).
- The bar is as wide as its steps (it used to span the drawing), so it covers less of it; Start is an icon too.
  A red step is red (no longer crossed out); a step that opened or started a drawing is ringed.

### 0.142.0 — a new drawing, a new history
Clint: "if the document is reset, the history should be cleared as well."
- **New, Open, Recover, opening a Carbide Create project, and Don't save on closing start a new history.** The steps
  of the drawing that was open go (with any changes to steps that could be taken back). It's safe without them: in
  its file, or put aside for File > Recover last drawing. An opened drawing has the history saved with it, steps it
  had undone included. (Before, its steps stayed, and Undo went back past New or Open into the drawing before.)
- **Except when the drawing before couldn't be put aside** (the browser's storage full): then its steps stay, and
  Undo is the way back to it, as the warning says. Importing a VCarve project, or replacing the drawing with a DXF or
  SVG, doesn't put the drawing aside, so there its steps stay too.
- Undo no longer undoes Recover: Recover again swaps the drawings back, as before.

### 0.141.0 — Trim and Extend follow a changed step
- **Trim** is done again on the same shape, at the same place on it (where it was clicked, as a place on the shape's
  box, so the same side of a rectangle made wider), between whatever crosses it now: move the line it was trimmed
  against, and it's trimmed to where the line is. Nothing crossing there any more: red ("Nothing crosses it there
  now, so there's no piece to trim."), and the shape is left whole.
- **Extend** is done again on the same end of the same shape, to whatever it reaches now; red if nothing.
- Trim and Extend can be given the shape to work on (the History bar does), instead of picking the one under the
  click.
- **Proven:** trimmed to a cutting line that moved, red when it moved clear, the same side of a rectangle made
  wider, extended to a boundary that moved, red when it's no longer in the way. Each check was broken on purpose and
  failed, but one: the click's place kept still instead of on the shape's box trims the same piece in these tests too,
  since Trim takes the piece nearest the click.

### 0.140.0 — Undo takes back a change to a step; Join, Explode and points moved follow too
- **Undo takes back a change made to a step on the History bar,** the whole history as it was before it, exactly;
  Redo straight after puts it back. Undo takes back whichever came last, a step or a change to one. (A change
  used to be undone only by changing it back.) The last 30 changes can be taken back, while Design is open.
- **A point dragged with the Node tool** is a step "Move point 3", done again as the same point of the outline moved
  as far (not to the same place), so it follows the shape if an earlier step moved it. How far can be changed. If
  the outline has a different number of points by then, it's red: it never moves a point it has to guess at.
- **Join and Explode** are done again on the same shapes, and the shapes they made keep their ids: a move of one of
  an exploded rectangle's lines still moves that line after the rectangle is made bigger. Join on lines that no
  longer meet leaves them as pieces, as Join would used on them now.
- **Dragging shapes with the Select tool** was already a Move with a distance; now tested with the pointer itself.
- **Fixed, found in the app:** a rectangle made wider lost the move made after its Fillet corners (red: "A shape it
  works on is gone"). Fillet corners works out its result before its step is recorded, and the rectangle had no id
  yet then (ids were given when the next step was recorded), so the filleted shape came out with a new one. Every
  shape now has its id from the change that made it (persist), so a tool that works ahead keeps it.
- **Proven:** a change taken back gives exactly the history before it, and put back exactly the one after it, also
  after pieces are let go of; a step made after a change is taken back first; a new step after taking a change back
  stops Redo putting it back. A point dragged (with real pointer events) after a move that's then changed; on an
  outline with a different number of points (red); Join done again on longer lines, into two outlines that keep
  their ids; Explode's lines keep theirs. Each check was broken on purpose and failed (but one: Join gives its
  shapes their ids in the drawing's order as it finishes, against code that might ask for one in between, which
  none does yet, so no test can tell).

### 0.139.0 — more tools follow a changed step: one-corner fillets, Mirror, Weld, Subtract, Intersect, the handles
More of the History bar's steps are done again by their tool, on their shapes as they are, instead of from what they
first changed (which turns red as soon as the shape is different).
- **Fillet (one corner),** with its radius to change: the same corner, by its place round the outline, and for a
  dog-bone or T-bone the same side as clicked. If the outline has a different number of corners by then (an
  earlier fillet that's now red, say), it's red too: it never rounds a corner it has to guess at.
- **Mirror** (about the same line) and **Weld, Subtract, Intersect** (the same shapes): nothing to change in them,
  but they follow the steps before them. A weld of a rectangle made wider is welded again; a mirror copy of a circle
  made bigger is bigger.
- **Dragging the selection's handles:** Scale, Stretch (how much, across and up, as percentages) and Rotate (the
  angle), about the same point of the selection's box (a corner, the middle, or where the pivot was put), so it
  follows a change in size. Named for what they did: "Scale 120%", "Rotate 90°".
- **The shapes a step makes keep their ids when it's done again,** for every tool: each step keeps the ids it gave
  out, and gives the same ones in the same order. A move, a toolpath or a weld after a mirror or a weld still finds
  the shape it worked on. (Ids a tool gives before its step is recorded, as Weld does, are counted as its own.)
- **Proven:** done again with nothing changed, a session with all of these gives exactly what it gave, from every
  step; a rectangle made bigger (its fillet is the same corner), a fillet's radius changed, a T-bone changed (same
  edge as clicked), a circle made bigger (its mirror copy follows, same id), a welded rectangle made wider (welded
  again, same id; the move, the drag-rotate and the toolpath after it follow), a fillet whose outline has other
  corners (red), a weld with nothing left to weld and a mirror line with no length (red, and why), the drags'
  scale and angle changed, and a weld done again after saving and opening. Each check was broken on purpose and
  failed.

### 0.138.0 — change a step on the History bar, and the steps after it are done again
The second step towards Fusion's timeline (Clint's aim): go back, change a step, and everything after it follows; a
step that can't follow turns red and is skipped, as Fusion does.
- **Double-click a step** for its numbers: a rectangle's position and size, a circle's centre and diameter, a line's
  ends, text and its height, fillet corners' radius, an offset's distance, how far a move went, a size or angle
  typed into the selection box. **Change** does every step after it again, on the drawing as it now is.
- **Recipes:** fillet corners, offset, move (dragging, the arrow keys) and the selection box's X, Y, width, height
  and angle keep how they were done (the shapes by id, and the numbers), and are done again by the tool itself, on
  those shapes as they are now. An offset's new shapes keep their ids, so a later step that moved one still finds
  it. Every other step is done again from what it changed, shape by shape: what it added is added, what it removed
  is removed, and a shape it changed is given its new form only if it's still exactly as the step found it.
- **Red steps:** a step whose shapes are gone, or that changed a shape now different, is skipped and shown red,
  crossed out, with the reason on hover ("A shape it works on is gone."). It comes back if a later change makes it
  possible. It never guesses: a point dragged by hand isn't dragged on a rectangle that has since changed size.
- **What's kept for this:** each step keeps what it first did (the drawing before and after, as shared pieces), its
  recipe, and whether it's red, in the drawing's file and the browser's storage. Every shape now has its id from
  the moment it's drawn, and a new shape is put on its layer and sheet when the step is recorded (as the Layers
  panel did later), so steps can be compared. Steps keep a toolpath's settings, not what's worked out from them
  (worked out again when needed), and paths without their cached outlines: steps are smaller for it.
- Steps before a drawing was opened, or a new one started, are that drawing's: changing one leaves the drawing
  that's open as it is.
- **Speed:** timed in the app on a 7.7 MB drawing (2,000 shapes), changing the first of 21 steps took 0.2 s. More than
  40 steps to do again are done 25 at a time with the Working panel up ("Steps 26 to 50 of 300").
- **Proven:** done again with nothing changed, every step of a session with every kind of step (drawn shapes,
  fillet corners, an offset, moves, a resize, a rotation, a toolpath, a deleted line, the material) gives exactly
  the drawing it gave first, from every starting step. Then: a rectangle made wider (its fillets, its resize and its
  toolpath follow); an offset made bigger (the move of what it made follows); an offset too big (it and the move
  after it turn red, and come back when it's put right); a hand change after its shape changed (red, and the
  drawing left as the step before made it); a shape made again on its first sheet while another is shown; saved and
  opened with red steps, and changed again; the panel. Each check was broken on purpose and failed.

### 0.137.0 — the History bar: every change, named, kept with the drawing
Clint asked for a timeline like Fusion's (and SolidCraft's), to back up in a design rather than only undo; Fusion's
full timeline, where an earlier step can be edited and the steps after it are done again, is the aim, worked
towards in steps. This is the first: the steps, seen, named and kept.
- **The History bar,** along the bottom of the drawing: a button per step, oldest first, named for what it did
  (Rectangle, Fillet corners 6 mm, Offset 3 mm, Join, Toolpath Pocket 1, Material). Click one to see the drawing as
  it was just after it, and a later one to come forward again; Start is before the first. The steps after the one
  you're on stay, faded. Undo and redo move along the same line. A change made while back drops the faded steps,
  as undo always has, and the bar says so first ("Back 2 steps: a change here drops the 2 after it"). History folds
  the bar away; it's remembered.
- **Names:** the main tools name their steps (fillet, fillet corners, offset, mirror, weld, subtract, intersect,
  join, align, flip, move, resize, rotate, nest, paste, duplicate, trace, text on curve, the Inlay wizard, Make
  editable, templates, fixes, opening and starting drawings). Anything else is named from what changed:
  "Circle" (one added), "Deleted line", "Changed rectangle", "Added 4 shapes", "Edited Pocket 1", "Guide lines".
- **Kept with the drawing:** Save puts the history in the drawing's file, and Open brings it back, after a step
  ("Opened shelf.454.json") that goes back to the drawing open before. The browser's storage keeps it too, so it's
  there after closing Design (only if it's that drawing's). A file keeps its own steps only, not the drawings open
  before it. A file with a history 454 can't read opens without it. Older versions of Design open these files and
  ignore the history.
- **Small:** a step keeps the drawing in pieces (one per shape, toolpath, dimension and the rest), each kept once
  and shared, so a step that changes one shape adds one piece. Timed in the app on a 7.7 MB drawing (2,000 shapes):
  recording a step 50 ms (undo's copy was 43 ms); 20 steps 7.9 MB in all, where undo held 20 copies (about 150 MB);
  going back 20 steps 0.17 s. The last 500 steps are kept (undo kept 200).
- **Proven:** a step's drawing joins back word for word into what undo kept (400 random drawings, with every kind
  of shape and awkward text); undo, redo and jumps give exactly each step's drawing; a saved and opened file, and
  the browser's storage, give them back exactly. Each check was broken on purpose and failed.

### 0.136.0 — nothing worked out while you type; undo without the wait; a Working panel wherever there's one
Clint asked where else the Working panel was needed. Timed in the app on a VCarve tutorial's inlay (5 toolpaths):
Make editable 10.5 s, redo 9.4 s, opening a saved drawing 10.6 s, changing a layer or sheet 10.3 s.
- **The toolpath editor works nothing out while settings change,** as VCarve's doesn't (Clint's preference). It
  used to work the whole toolpath out at every keystroke, so typing in a box lagged on a big job. **Create** and
  **Update** work it out, once, with the Working panel. Meanwhile the drawing shows the toolpath as it was last
  worked out (editing one), or just its shapes (a new one). A V-carve's depth, and warnings that need the toolpath
  worked out, show on its card after; the hint says only what's known without it (passes, tabs, a clean-up's
  depth, going past the material from the depth set).
- **Create and Update check the shapes first,** as VCarve does on saving a toolpath (Clint's point): nothing
  selected says "Select the shapes to cut first" and keeps the editor open; none usable ("They're open (a line, an
  arc or an open outline): a pocket needs closed shapes. Close them with Join or the Fix button…") makes nothing;
  some unusable says how many were left out and why. (Before, nothing selected did nothing, silently, and only open
  shapes made a toolpath whose card said "nothing to cut".)
- **Undo and redo use toolpaths already worked out** (`undo.js`). Undo keeps toolpaths without their moves, so it
  worked every one out again, 9 to 10 seconds a step on that inlay. Now each toolpath worked out is kept (the last
  200), keyed by everything its moves follow from: its shapes and the material (its signature, which also covers a
  clean-up's larger pocket and a V-carve's clearing pocket) and every setting except its name, group, and whether
  it's shown, ticked or folded. A toolpath that matches exactly gets those moves back at once; anything that
  differs, a setting added later included, is worked out again. Opening a drawing, and the changes that rebuild
  every toolpath (layers, sheets, units, a Weld that moves a toolpath onto the welded shape), use the same, and
  work out what's left with the Working panel, one toolpath at a time.
- **The Working panel** also for Make editable (VCarve) and applying a template.
- **Tested** (5 tests in `undo-reuse.test.mjs`: each against the same toolpath worked out from scratch: undoing a
  change of depth, a moved shape, a thickness never worked out before (worked out, with the panel), changes that
  don't touch the moves, the 200 kept; broken on purpose 5 ways, 4 caught and the fifth after the depth test changed
  only the depth. 4 tests in `cut-shapes-check.test.mjs`, broken 4 ways, all caught. And two older tests wait for the
  panel now.)
- **Timed again in the app** on that inlay: redo 9.4 s to 0.1 s, and rebuilding every toolpath (a layer or sheet
  change, or the same drawing opened again) 10.5 s to nothing. Two fixes found doing it: Make editable records a
  toolpath's sheet and its clearing pocket's V-carve after working it out, and those (which don't change its moves)
  stopped it matching; and a toolpath waiting to be worked out was worked out by the cards on their own, without
  the panel. Both are tested (2 more tests; broken 3 ways, all caught).

### 0.135.0 — the Inlay wizard
- **Both halves of an inlay at once.** Choosing **Inlay** for a new toolpath opens the Inlay wizard with the shapes
  selected. The bits come first: the carving bit (a V-bit or a tapered ball nose) and the clearing end mill, each
  from the tool library with its feeds and speeds for the material chosen. Then the depths, with a line saying how
  it fits (how deep the plug seats, the glue gap underneath, how much stands proud) and what stops it, if anything.
- **Create** makes two groups, **Inlay pocket** and **Inlay plug**, each a clearing pocket and a V-carve, linked so
  the V-carve flattens the floor the end mill can't reach. The plug's mirrored copy and its boundary go on a sheet
  of their own, **Inlay plug** (its own material and G-code file), unless that's unticked, when they go beside the
  design as before. The clearing pockets stand off by where the bit's side meets the floor, a ball tip included.
  All of it is one step to undo, and the wizard remembers the bits, depths and sheet for next time.
- The toolpath editor's own Inlay (one half at a time, its end mill chosen afterwards) is replaced by the wizard.
- **The + key** makes a new toolpath for the shapes selected, as the + at the top of the Toolpaths panel does (with
  the Select tool, not while typing in a box). The panel's hints said "press +", and Clint pressed the key, which did
  nothing; they now say which + they mean. (A test in `keys.test.mjs`.) The Inlay wizard also keeps the keyboard
  while it's open, so typing a depth can't switch tools behind it.
- **"Working…", so the app doesn't look frozen** (`busy.js`). Working out toolpaths can take seconds, and while it
  runs the page can't draw. Now a panel comes up first, saying what's being done, with a spinner that turns by a
  CSS transform animation, which the browser runs apart from the page, so it keeps turning while the work runs.
  Work done in steps says which step and shows a bar, with a pause between steps for the panel to update: the
  Inlay wizard ("3 of 5: Inlay pocket: V-carve"), Recalculate all and recalculating a group (one step per
  toolpath). The toolpath editor's Create and Update show it too. Clicks and keys wait while it's up. Asked for by
  Clint, after the wizard's Create seemed to freeze.
- Asked for by Clint: choose the bit, then the toolpaths are made; the plug on a sheet of its own.
- **Tested** (5 tests in `inlay-wizard.test.mjs`: opening from the editor, the bits from the library, every depth
  problem, both halves with their depths, sheets, groups, links, feeds and stand-offs, a tapered ball nose, the plug
  beside the design, remembering, one undo; broken on purpose 13 ways, all caught), and looked at in the app.

### 0.134.0 — V-carving and inlays with a tapered ball nose; flat and ball tips no longer cut past the walls (cutting)
- **A tapered ball nose** (VCarve's type 5) is now carved as what it is: a cone that ends in a small ball, not a
  sharp V. Choose one from the library and the V-carve takes its angle and its ball's radius; the editor's Tip box
  reads **Tip radius**. Before, its ball was ignored and it was carved as a sharp V-bit of that angle, which on a
  bit this narrow is far too deep: with the TBN1-32 (10.8°, 0.79 mm tip radius) from VCarve's own library, a line
  2 mm wide was carved 10.6 mm deep, not 2.9 mm. A V-carve made before with a tapered ball nose from the library
  takes its ball from the library when it's next recalculated (opening the drawing does it). **Check its depth, and
  its clearing pocket, before cutting:** a clearing pocket made for it was set for the sharp bit.
- **The angle:** VCarve's libraries store the whole included angle. Its own TBN1-16, "3.6°" in its name, is stored
  as 7.2°: the name gives the angle on one side. (Read from VCarve Pro 12.5's tools.vtdb on Clint's computer, and
  from his libraries.) The tip radius is a radius, as VCarve's field says.
- **How deep for how wide** (`vbitShape` in `cam.js`): where the bit's side touches the walls, half the width out
  from its axis. On the ball, R - sqrt(R^2 - r^2); past where the cone meets it smoothly, at R cos(half), the cone.
  The V-carve uses it for every depth, for where a max depth's flat floor begins, and for the flattening passes.
  A flat-tipped or sharp V-bit is worked out exactly as before: 120 random V-carves, old against new, identical.
- **Inlays and clearing pockets** stand off the walls by where the ball's side meets them at the floor. A ball
  touches a floor only at its centre, so all of that (a flat tip's own width is still taken off, as before).
- **Preview in wood** cuts with the ball, and shows it on the bit in 3D.
- **Kept through the editor:** a toolpath's ball tip, and the tip size typed exactly: the Tip box shows two
  decimal places, and reading it back on Update rounded a library's 0.79375 mm to 0.79. Now it's read only if
  changed (a V-bit's flat tip too).
- **Fixed: drilling and V-carve cards had a Shapes line** since beta.44, from the floor line added then.
- **Fixed (cutting): a flat or ball tip cut past the walls where the V-carve's path climbs.** At a corner of an
  outline made of short straight pieces (a curve from a font, a DXF or a trace), and up into a sharp corner, the path
  went straight from a deep point to the outline. A sharp V-bit's side is straight, so that's exact for it. A flat
  tip's or a ball's isn't: part way up the bit was too low and its side cut past the outline, up to 0.7 mm past a
  letter with a tapered ball nose, less with a flat-tipped engraving bit. Those climbs are now cut in steps of
  0.05 mm, each as deep as the bit's shape allows. Sharp V-bits are untouched: 88 random V-carves with one,
  identical old against new. (32 flat-tipped ones changed, as they should.)
- **Fixed: Preview in wood showed V-carves shallower than they're cut.** For a pointed or round bit on a sloping
  move, it took each spot's cut from where the move passes nearest that spot. Running down a slope the bit cuts
  a spot beside its path deepest further on, where it's lower. With a 10.8° tapered ball nose a carve 4.00 mm deep
  showed 3.48; corners of letters showed millimetres too shallow. Now the lowest point is worked out (`woodLowest`):
  the move's ends, its nearest point, where a cone's slope and the move's balance, where the distance crosses the
  bit's widest, a flat tip's edge or where a cone meets its ball, and on a ball, narrowed in on. Checked against a
  4,000-step search on 3,000 random moves and spots for five kinds of bit: never shallower, and deeper only by what
  the search's steps miss. A 60° V-carve job takes 0.19 s to simulate, from 0.10. (The comparisons with VCarve's
  G-code made with the old simulator, for the tutorial inlay, were of both sides through the same simulator;
  they're no more than a guide.)
- **Against VCarve's own G-code,** for a test project Clint made in VCarve Pro 12.5 with the TBN1-32 (the word TEST,
  carved with no flat depth, and a star with a 1/8 in flat depth cleared by a 1/8 in end mill), both cut in the
  simulation: the star 99.99% the same within 0.05 mm and Design never deeper; the text 99.49% the same, the same
  area cut (1180.5 mm² against 1180.6), Design never deeper by more than 0.11 mm, and neither cutting past the
  outline. Deepest 19.70 mm against VCarve's 19.85.
- **Not yet:** VCarve projects whose toolpaths use a tapered ball nose aren't converted with it: the toolpath's
  tool record for one hasn't been read from a real file yet (that project has one now).
- **Tested** (12 tests in `vcarve-tapered.test.mjs`: the bit's shape, a slot's depth, a capped carve cut in the
  simulation, the preview's bit against the engine's, no cut past an outline of short pieces with a ball or a flat
  tip, the simulator's lowest point against a fine search and on a slope, the library, the editor, an inlay both
  ways, a V-carve made before taking its ball, the card lines; broken on purpose 19 ways, 17 caught and the other
  2 after adding a test for each).

### 0.133.0 — the tool library: choose the material by clicking it
- **The Material dropdown is gone.** A tool's **Feeds and speeds** list is the way to choose: click a material's
  row and it's highlighted (with a bar down its edge), and new toolpaths take that material's feeds and speeds, as
  the dropdown's choice did. Enter or Space on a row does the same; it doesn't also choose the tool.
- **Every material in the library is listed,** so one the tool has no feeds and speeds for says "no feeds and
  speeds yet": choose it and Edit to add them. Feeds recorded for a material the library doesn't know are shown as
  Any, and can't be chosen.
- **Editing a tool,** the materials are a row of buttons above its feeds and speeds. Switching keeps what was typed
  for the material being left.
- Asked for by Clint.
- **Tested** (3 tests in `tool-material.test.mjs`; broken on purpose 7 ways, all caught), and looked at in the app.

### 0.132.0 — toolpath groups
- **Groups** keep toolpaths that belong together under one name (an inlay's pocket half, every cut on one part).
  Click a toolpath card and **Ctrl+click** others, right-click, **Group these 3 toolpaths**, and type its name. A
  card's right-click menu also makes a group of one, adds it to a group on its sheet, or takes it out of its group.
- **The header line** folds the group to one line, ticks all its toolpaths in or out of the G-code (a dash when only
  some are in), shows or hides them all, and says how many it holds; double-click the name to rename. Folded, it
  shows ⚠ when any of its toolpaths has a warning, and names which.
- **Right-click the header:** recalculate the group, **Save G-code for this group…** (one file of just its ticked
  toolpaths, named "<job> - <group>.nc", after the same depth and tool checks as Save G-code), move it earlier or
  later, **Ungroup** (the toolpaths stay, in order), or delete it with its toolpaths (after asking).
- **The cutting order:** a group's toolpaths always stay together, where its first one is. A toolpath in a group
  moves within it; one outside a group steps past a whole group at once; a group moves, or is dragged by its
  header, as a block. A card dragged onto a card in a group joins that group; onto one outside any group, it
  leaves its own. Save G-code, Preview in wood and the job sheet use that same order.
- **One sheet each:** a group's toolpaths are cut from one piece of material, so a group holds one sheet's.
- Groups are saved with the drawing and undone like any other change (showing, hiding and ticking aren't edits,
  so undo leaves those as they are, as before). Templates don't carry groups yet.
- Asked for by Clint: folding, acting on several at once, and keeping order and files together.
- **Tested** (9 tests in `toolpath-groups.test.mjs`; broken on purpose 19 ways: 13 caught at once, 3 more after
  making the tests stronger, and 3 that are backed up by each other, all three together caught), and looked at in
  the app.

### 0.131.0 — Fillet corners: every corner of the selected shapes at once
- **Fillet corners**, beside Fillet in the toolbar (and **All corners…** at the bottom of the drawing while Fillet
  is active): select shapes, or click them while it's open, and a panel rounds all their corners at once. It has
  the radius and kind of corner (Round, Dog-bone, T-bone; the Fillet tool's own, so the two always agree), and
  **which** corners: all, only those **pointing out** of the shape, or only those **pointing in**.
- **The drawing shows what OK will do:** the new corners in green, and a **red ring** on each corner that can't be
  done: the radius is too big for the edges beside it (two fillets on a short edge would meet), or a dog-bone or
  T-bone beside a curved edge. Those stay sharp, and the panel and the message after OK say how many and why.
  The rings stay on the drawing after OK, so they can be found and rounded with the Fillet tool, until the next
  change or Esc. (Red is the Fillet tool's own colour for a corner it can't do; amber was tried first, and
  disappeared into the selection colour in the amber accent.)
- **Dog-bones and T-bones** go only where a bit can't reach into a corner, so they don't offer "all": **pointing
  out** for a pocket or an inside cut, **pointing in** for a part cut out round its outside.
- **What counts as a corner:** a turn of more than 10°. A curve drawn as many short straight pieces (a traced
  picture, an imported outline) isn't ringed at every point. Corners where an arc meets a line are corners;
  smooth joins aren't. Open shapes are rounded with All, and left out (and said so) with pointing out or in.
- One undo puts everything back. Each shape keeps its layer, sheet and IDs. Only the selected shapes change.
- Asked for by Clint, who suggested the panel and marking the corners that won't fillet.
- **Tested** (9 tests in `fillet-all.test.mjs`: rectangles, an L both ways round, a strip too narrow for its radius,
  a D, a circle as 96 pieces, a slot, dog-bones and T-bones, an open shape, the panel, undo, and the rings going
  with the next change; broken on purpose 12 ways, 11 caught and the last after adding a check), and looked at in
  the app.

### 0.130.0 — a pocket with a wide stepover no longer leaves a strip down the middle of a channel (cutting)
- **What was wrong:** a pocket is cleared in rings, each a stepover further in than the last, and each ring clears
  a cutter's radius either side of itself. With a stepover of more than half the cutter (over 50%), the rings
  from the two sides of a channel could fail to meet: the channel's middle was more than a radius past one ring,
  but not far enough in for the next ring to exist there. A strip was left standing down the middle, a fraction of
  a millimetre wide and the full depth of the pocket. A 6 mm cutter at 60% in a channel 12.6 mm wide left one
  0.6 mm wide. Found by cutting a VCarve tutorial's inlay in the simulation beside VCarve's own G-code: six such
  strips, 19 mm² in all.
- **454's own default, 40%, can't do this,** nor can any stepover of 50% or less: the next ring in is never more
  than a radius on. It took a stepover typed above 50%, or a VCarve project's (60% there).
- **Now the middle is cut** (`pocket()` in `cam.js`, MIDDLES). After the rings are worked out, wherever a ring has
  no next ring within half a radius to do the job, a stretch of ring 0.9 of a radius further in is added. It's
  cut first at each pass, ramped into like any other, nearest stretch next. Raster clearing and clean-ups after a
  larger bit don't need it and don't get it.
- **Pockets at 50% or less are, move for move, what they were:** proven old against new on 240 random jobs.
- **Tested** (5 tests in `pocket-middles.test.mjs`): cut in Preview in wood's simulation at 60% and 95%, for
  channels of eight widths, a wedge (every width from 8 to 26 mm) and a pocket with two islands, each must come
  out the same, cell for cell, as the same pocket at 40%: nothing left standing, nothing extra cut, no rapid move
  into wood; and in passes with a ramp, nothing goes below a pass's depth before that pass. Broken on purpose 8
  ways: all caught.
- **Against VCarve's G-code for that inlay:** the strips are gone, and the wood cut is 99.7% the same within
  0.1 mm.

### 0.129.0 — the V-bit flattens the floor its clearing cutter can't reach (cutting)
- **What was wrong:** a V-carve with a max depth, and both halves of an inlay, are cut by an end mill that clears
  the flat floor and a V-bit that cuts the walls. The end mill is round: it can't get into the floor's corners, or
  into any part of the floor narrower than itself. 454's V-bit only ran its point round the floor's edge, so that
  floor was left standing, up to full height, and an inlay sat on it instead of seating. 0.127.0 said so in a
  note. VCarve's V-bit goes back and flattens it.
- **Now 454's does too** (`vcarve({clear})` in `cam.js`). After the walls, the tip goes straight down to the
  floor's depth at each place the clearing cutter missed, and runs lines there that follow the walls, 0.127 mm
  (0.005 in) apart, or as far apart as a VCarve project's V-bit says (`tp.vcStep`). Nearest place next, so one
  is finished before it moves on. Clint chose VCarve's way of going to depth: in one go, not in passes.
- **What's left:** a pointed tip leaves ridges between its lines: 0.11 mm high with a 60° bit, 0.24 mm with a
  30° one, at 0.127 mm apart. Up to a fifth more on the line into a square corner, where the lines turn. Down the
  middle of a narrow part, where the lines from the two sides meet, an extra line is added so the ridge there is
  no higher.
- **Nothing but floor is cut.** Every one of these moves, lines and the links between them, keeps the tip at
  least as far from every wall as the floor's edge is, so the cone never touches a wall. The walls' own passes
  are not changed by a single move.
- **Who gets it:** a V-carve whose clearing pocket was added with it; an inlay made from this version on (its two
  toolpaths have been linked since 0.127.0); and inlay toolpaths made editable from a VCarve project. A V-carve
  with no clearing pocket is carved exactly as before. Inlays made earlier aren't linked: make them again.
- **It follows the clearing pocket:** choose another cutter for the pocket and the V-carve is worked out again
  (it's part of what makes a V-carve out of date). The V-carve's card says **Floor: also flattens what "…" can't
  reach**. The floor step is kept through the editor, which has no box for it.
- **The note from 0.127.0 is gone**, with the pocket's `floorCheck` behind it: there is nothing left high to
  report.
- **Against VCarve's own G-code** for a tutorial inlay (a panel of 24 shapes, 3/16 in clearing cutter, 30° bit),
  both cut in Preview in wood's simulation: 99.7% of the panel is the same within 0.1 mm (94.8% before), and
  Design is never deeper than the floor. Before, about 2,900 mm² of floor was left high; now none is, apart
  from 19 mm² in six thin strips that the clearing pocket leaves and VCarve's doesn't (see below).
- **Found, and fixed in 0.130.0:** a pocket with a stepover over half its cutter's diameter can leave a strip a
  fraction of a millimetre wide standing down the middle of a channel.
- **Tested** (14 tests in `vcarve-floor.test.mjs`, and more in `vcarve-pair.test.mjs` and
  `vcarve-convert.test.mjs`; broken on purpose 21 ways: 16 caught, 2 more after adding a test for each, and 3 that
  make no difference, because a V-carve that's out of date is worked out again when the list is shown): cut in the simulation after the clearing pocket, for a square, a narrow neck, a
  shape with a star-shaped island, and an inlay plug: no floor stands higher than a ridge, nothing is cut deeper
  than the floor or nearer a wall than the cone's slope, nothing outside the shape is touched, and no rapid move
  enters wood.

### 0.128.0 — V-carves and pockets with islands calculate much faster; the toolpaths are the same
- **What was slow:** a real inlay project (a panel with 24 shapes, from a VCarve tutorial) froze the app for
  about half a minute when its toolpaths were calculated: 14 s for the V-carve and 13 s for its clearing pockets.
- **Why:** the engine keeps asking one question: is any outline nearer to this spot than so far? It asks every
  outline, millions of times. For an outline that was further off than that, it had the answer after measuring
  to its segments, and then went on to work out exactly how much further, walking outwards cell by cell through
  that outline's lookup grid. Nothing that asks the question with a limit uses that number.
- **Now it stops as soon as it knows nothing is within the limit** (`pathIndex`'s `dist`, in `geom.js`: two
  early ways out). The tutorial's V-carve takes 0.2 s and its pockets 3 s.
- **Not a move is different.** Proven old against new: the tutorial's own 15 engine calls, 240 random jobs
  (pockets with islands, raster, clean-ups and allowances; V-carves with and without a max depth, a start depth
  and a flat tip; profiles with tabs; offsets), and 100 more on shapes of several hundred points each. Every
  result was the same, character for character. All of Design's tests pass.
- **A correction to what was said before:** the times first measured for that project (87 s and 61 s) were taken
  inside the test harness, which runs the engine about seven times slower than the app does. The app's real
  times were the 13 s and 14 s above.

### 0.127.0 — inlay plugs keep their start depth through the editor (cutting); clearing pockets say when they leave floor
- **Fixed (cutting): updating an inlay plug's V-carve lost its start depth.** A plug's walls begin at the start
  depth (2.5 mm, say), which is what makes it wedge into the pocket. The toolpath editor has no box for it, and
  on Update it handed the toolpath back without it: change the feed, press Update, and the walls began at the
  surface instead. With a 60° bit and a 2.5 mm start depth the plug came out 1.4 mm smaller all round, and loose.
  The same happened to a V-carve with a start depth from a VCarve project. Update now keeps it: not a move
  changes. **If you've edited an inlay plug's V-carve, open it and check, or make the inlay again.** Found while
  testing the note below.
- **Fixed: choosing a clearing pocket's cutter unlinked it from its V-carve.** A V-carve with a max depth gets a
  clearing pocket that follows it. Opening that pocket to choose its end mill, as the message says to, dropped
  the link: changing the V-carve's max depth afterwards left the old pocket as it was and added a second one.
  The link is kept now, and the one pocket follows, keeping its cutter.
- **An inlay's two toolpaths are linked the same way** (new inlays; ones made before aren't), so changing an
  inlay's V-carve keeps its clearing pocket in step. For a plug the pocket stands off the walls by what the V-bit
  cuts from the start depth down, (plug depth − start depth) × tan(half angle), as it did when made.

**The note:**
- **What was wrong:** a V-carve with a max depth, and both halves of an inlay, are cut by two toolpaths: an end
  mill clears the flat floor, and the V-bit cuts the sloping walls, running its point round the floor's edge. The
  end mill is round, so it can't get into the floor's corners, or into any part of the floor narrower than
  itself. The V-bit goes no further in than the floor's edge, so that floor is simply left: it slopes up from the
  edge at the V-bit's angle. Nothing said so. With a 6 mm cutter and a 60° bit, a square corner is left about
  1.5 mm high; a part too narrow for the cutter is left at full height. An inlay doesn't seat on that. (VCarve's
  V-bit goes back and flattens those places. 454's doesn't yet.)
- **Now the clearing pocket says so:** "this cutter can't get into some corners or narrow parts, and the floor
  there is left up to 1.47 mm high. The V-bit doesn't flatten it: use a smaller cutter here, or pare it flat by
  hand before fitting an inlay." It's on the toolpath's card (with its ⚠), in the editor's hint as you change
  the cutter, on the job sheet, and in the list when toolpaths are recalculated. It doesn't stop G-code being saved.
- **How it's measured:** the engine's pocket (`floorCheck`, in `cam.js`) already has a map of how far every spot
  is from the walls. The floor is everything at least the allowance in; the cutter clears everything within its
  radius of where its centre can go. What's neither is left, and the furthest of it in from the floor's edge,
  divided by the tangent of half the V-bit's angle, is how high it stands (never more than the pocket's depth).
  It's read a little low, never high: by under a tenth of a millimetre in from the edge. Under 0.1 mm high, or
  0.25 mm² in all, isn't mentioned.
- **Nothing about the cutting changed:** no toolpath moves differently. Only a V-carve's clearing pocket is
  measured; other pockets aren't, and take no longer.
- **Shown for** a V-carve's clearing pocket and a new inlay's, and for inlay toolpaths from a VCarve project.
- **Tested** (5 tests in `vcarve-pair.test.mjs` for the editor fixes, each failing before its fix; broken on
  purpose 6 ways, all caught. 8 tests in `floor-left.test.mjs`): what the engine says is held against Preview in wood's
  simulation of the pocket and the V-carve cut one after the other, for a square (four corners), a shape with a
  neck too narrow for the cutter, and a circle (nothing left, nothing said). Broken on purpose 10 ways: 9 caught;
  the tenth (measuring every pocket, not only clearing ones) changes nothing but the time taken.

### 0.126.0 — VCarve toolpaths made editable: real depths, and the project's own cutter and feeds (cutting)
- **Fixed: in a project in inches, toolpaths came across with their depths taken as millimetres.** A project
  keeps its toolpaths' lengths in its own units, and says which. The drawing was converted to millimetres;
  the toolpaths' numbers weren't. A 0.26 in through-cut became a cut 0.26 mm deep. Depth, allowance, pass
  depth, ramp length and a V-carve's flat depth are converted now (tabs already were).
- **Fixed: a pocket from newer VCarve came across 3 mm deep, whatever its depth.** Newer VCarve keeps a
  pocket's settings under another name, so its depth wasn't found, and 3 mm was used in its place without a
  word: pockets of 0.25 in and 0.125 in both came across at 3 mm, and a 0.01 in skim would have been cut
  twelve times too deep. Those settings are read now, with the pocket's ramp.
- **A depth is never made up.** If a toolpath's depth can't be read from the project, the toolpath isn't
  converted, and 454 says which, and to make it again here.
- **The cutter and feeds are the project's own.** Each toolpath in a project records its tool: diameter, pass
  depth, stepover, feed and plunge, in the tool's own units. They're read now, and used first: the diameter
  (it was guessed from the tool's name, and 1/8 in used when the name didn't say: a 3/16 in cutter named
  `UC2875 - Upcut - 3/16"x 3/4"` came across as 1/8 in), the feed and plunge (they came from the tool library,
  or 800 and 300 mm/min without one), and a pocket's stepover (it was 40%). If the diameter can't be told at
  all, 454 uses 1/8 in and says to check the cutter.
- **Checked against VCarve's own G-code** for a tutorial project's skim pocket: depth 0.254 mm, a 3/16 in
  cutter, 2032 and 1016 mm/min, passes up and down 2.858 mm apart, a 12.7 mm ramp, over the same size of
  area. 454's toolpath has each of those.
- **On five of Clint's projects,** old conversion against new: the two in inches get their real depths (6.35
  and 3.175 mm for 3 and 3; 6.604 mm for 0.26); in the three in mm, depths, passes and shapes are as they
  were, feeds are the project's, and a 1/4 in V-bit is 6.35 mm where it was 3.175.
- **A toolpath comes across once, under its own name.** A project's toolpath starts with its name, and its
  settings hold the name it had when it was last calculated, which a rename since leaves behind. Each
  differing name was taken for a toolpath: the tutorial's five came across as nine, one of them under
  another's old name.
- **A V-carve inlay comes across as one**: a V-carve cut with a second tool clearing its floor is two toolpaths
  in VCarve, and now two here, paired: the V-carve, starting below the surface if it does, with its floor at
  the start depth and the flat depth together; and a clearing pocket to that floor, standing off the outline
  by as far as the V-bit's cone reaches there. The pocket goes down in passes no deeper than its tool's own.
  (VCarve's own G-code for a carve starting 0.23 in down with a 0.1 in flat depth goes to 0.33 in; and the
  clearing's area in that G-code is 454's within 0.01 mm.)
- **The V-bit's angle is read from the project.** The tutorial's bit is named `30 Deg V-Groove`: no degree
  sign, so its angle came out as 60, which carves to the wrong depth. The project keeps the bit's radius and
  the height of its cone, and the angle is worked out from those. If it can't be told at all, 454 uses 60 and
  says to check the bit.
- **Toolpaths find their shapes in groups and text.** A toolpath names what it cuts by ID, and that can be a
  group's or a block of text's. Every shape, block of text and group in a project starts with a header
  carrying its ID (`crvObjects`); a group's children follow it. So a toolpath that names a group gets
  everything in it, and one that names a block of text gets its letters. (The tutorial has four groups: the
  outlines counted into each reach exactly as far as the box the group records.)
- **Making toolpaths editable no longer hangs on a big project.** With no shapes found by ID it compared
  every shape with every saved preview, several times over: on the tutorial (1,096 shapes, 899 previews) it
  never finished. Past a size that search isn't tried, and those toolpaths come across to have their shapes
  picked.
- **Cut in the simulator against VCarve's own G-code** (the tutorial's base, both tools): the wood is the same
  within 0.1 mm over 94.8% of it, and nowhere does 454 cut deeper by more than 0.17 mm. The rest is floor
  454 leaves higher: see the first of these.
- **Known, and not fixed here** (both are the toolpath engine, and so the same for an inlay made in 454):
  - A V-carve doesn't flatten floor its clearing tool can't fit into. VCarve's V-bit goes back and forth over
    those places (29 m of moves on the tutorial's base, to 454's 6 m); 454 leaves them. On that pattern it's
    about a tenth of the floor, in the narrow parts: an inlay cut that way wouldn't seat there.
  - That pattern takes the engine 87 s for its clearing pocket and 61 s for its V-carve, with the app waiting.
- The tutorial's two plug toolpaths name a shape that's no longer in its drawing (VCarve has only their saved
  result), so they come across without shapes, and say so.
- Found by Clint, checking the tutorial project's toolpaths.
- **Tested** (23 tests in a new `vcarve-convert.test.mjs`, with a project of Clint's as a fixture,
  `vcarve-pockets.crv`; broken on purpose 51 ways: 48 caught, and 3 more after adding checks), and on five of
  Clint's projects, old conversion against new: the same toolpaths, names and shapes.

### 0.125.0 — VCarve projects: lone lines and arcs come across, and open shapes stay open
- **Fixed: a shape that was a single line or a single arc didn't come across from a VCarve project.** The reader
  took a shape to be two spans or more, so a lone line or arc was skipped without a word: a project holding one
  line opened empty. Shapes of one span are read now, as a line or an arc.
- **Fixed: open shapes were closed, and lost their last point.** Each span in a project says where it ends as
  well as where it starts. Only the starts were read, so an open shape came across without its last point,
  closed by a straight line. Now a shape whose last span ends where its first starts is closed, as before, and
  any other is open, with its end as its last point.
- **A block of text's own baseline or curve isn't taken for a shape.** Each block of text carries one after its
  last line (very likely why shapes of one span were skipped). It's part of the text and is left out.
- The toolpath previews are read as they were.
- **Checked on real projects:** Clint's test project now gives all 75 shapes of the DXF VCarve exports from it,
  the arc as an open arc, each open or closed as the DXF has it. The tutorial project still gives its 1,096,
  with none of its text's baselines or curves beside them. Of eight more of Clint's projects, one that was a
  single line now opens with it, two gain lone lines they were missing (7 and 1), and five are unchanged.
- Found while testing the text fix: VCarve's DXF had one shape more than Design read.
- **Tested** (4 more tests in `crv-text.test.mjs`, on Clint's test project and on a project of his that is one
  line, `test/fixtures/vcarve-line.crv`; broken on purpose 11 ways, all caught).

### 0.124.0 — VCarve projects: text where VCarve has it, and the material's real size
- **Fixed: text in a VCarve project opened in a pile.** VCarve keeps text as text: each letter's outline is
  stored centred on zero, with numbers beside it that say where it goes. 454 read the outlines and not the
  numbers, so every letter of every block landed on one spot. It now reads them (`crv-text.js`) and puts each
  letter where VCarve does: straight text in lines, set left or centred, fitted to a box or not; and text on a
  curve, centred on it or starting where it starts; with the block's size, mirroring and place.
- **Only what's been checked is placed.** Text set to the right, or on a curve with settings not seen yet (off
  the curve, to one side of it, not filling it) is left out, and 454 says which and why: convert it to curves in VCarve to bring it in. Text
  it can't read at all is left as it was found, and it says the letters may be piled up.
- **Fixed: a project zeroed at the centre of its material opened at half its size, with no thickness.** The
  project holds the material's two corners, not its size, and the high corner was taken as the size: right
  only with zero at the low corner. A 12 × 9 × 1.25 in job opened as 6 × 4.5. The size is now the space between
  the corners, and XY zero opens where the project has it: a corner or the centre. A zero anywhere else is
  moved to the front-left corner, with the shapes kept where they sit on the material, and 454 says so.
- **How it was worked out:** from a tutorial project of Clint's with twelve blocks of text, and the DXF VCarve
  exports from it. With the fix, all 1,096 shapes Design makes from the project sit on their own shape in
  that DXF: the 1,002 letter outlines of straight text and the 86 other shapes exactly, the 8 letters on a
  curve within 0.003 in. Seven of Clint's own projects open as they did.
- **Checked on a second project,** made by Clint for the purpose, with its DXF: text fitted to a box (set left,
  and centred) and text set left on a curve that was turned round and sized to fit. The first version left all
  three out, as not seen before. The box-fitted text then proved to follow the same rule exactly, and the text
  on the curve to start where the curve starts (within 0.002 in). All 74 shapes sit on their own DXF shape.
- Not seen yet, so not handled: text set right; a curve that isn't one arc (it follows the same rule, but
  hasn't been checked against VCarve); a material with Z zero at the bottom (read by the same rule).
- The tutorial project is someone else's work, so it isn't in the repository: the tests use its numbers, and
  text data built the way VCarve writes it. Clint's own project is kept as a permanent test
  (`apps/design/test/fixtures/vcarve-text.crv`), with VCarve's DXF export of the whole drawing (`.dxf`): a
  test opens the project, checks its material and that all three blocks of text are placed, and holds every
  shape Design makes to that DXF, each to its own shape. (Design then read one shape fewer than VCarve
  exports, the arc the text sits on: fixed in 0.125.0.)
- Found by Clint.
- **Tested** (20 tests in a new `crv-text.test.mjs`; broken on purpose 53 ways: 52 caught, and 1 that changes
  nothing, as the reader finds an outline within a few bytes of where it's told), and opened in the app.

### 0.123.0 — recent files, in the desktop app
- The desktop app's **File → Open recent** opens a recent project as Open does (`openRecent`, `menuDo('recent', path)`),
  and projects dropped on the window go on its list. See the desktop app's 0.6.2-beta.40. In a browser there's
  no such list: a web page can't keep hold of where a file is.

### 0.122.0 — Preview in wood: watch the job cut
- **Play, Pause and a slider under Preview in wood.** It still opens on the finished piece. **Play** starts from
  uncut wood and cuts the toolpaths in order, in the 3D view, with the bit shown at its real size and shape (a
  flat end, a ball, or a V at its angle), lifting and plunging as it will. Drag the slider to any moment of the
  job, back or forward.
- **Watch from any side while it plays.** Turning, moving and zooming the block work as before, and there's a
  **view cube** in the corner, as in 454 Control: click a face (Top, Front, Right…), an edge or a corner to look
  from there. **Reset view** puts it back as it opened. The cube takes the place of the Angled, Top and Front
  buttons. The view never goes below the board, so Bottom gives the lowest side view.
- **What it's for:** seeing the order things are cut in and where the bit travels between cuts, which the
  finished picture can't show: a part cut free before its pockets, a move through the wood, a profile started
  in the wrong place.
- **The clock is the job sheet's time** (feeds as set, rapid moves at 5000 mm/min, no speeding up and slowing
  down), so a real job runs somewhat longer. **Speed** starts at whatever plays the whole job in about 45
  seconds or less, from real time to 1000×.
- **Where 3D can't be shown** it plays from above, with a ring for the cutter: blue while it's in the wood,
  white while it's above it.
- **It's the same simulation as the finished preview,** cut a step at a time: `woodSim` was split into a job and
  its steps (`woodJob`, `woodJobTo`, `woodStamp`), and the finished preview is those steps run to the end. The
  split was proven against the old code on 400 made-up jobs (23.7 million cells of wood and every pixel of the
  picture, the same bit for bit; a deliberate change to either was noticed).
- **The 3D block is moved a patch at a time** as the wood is cut (`woodMeshUpdate`, `woodMeshNormals`), not built
  again each frame, and only that patch is sent to the graphics card. `woodMesh` itself was proven unchanged
  (180 blocks, the same bit for bit).
- Going back can't un-cut wood, so four copies of the wood are kept as play passes each fifth of the job, and
  going back starts from the nearest.
- **Measured in the app:** on a 600 × 400 mm board (2.5 million cells) a frame in 3D took 5 ms on average and
  30 ms at worst, and going back 73 ms. Played to the end, the block had every point where the finished
  preview's has it.
- Not yet: saying which toolpath is cutting, and pausing where a rapid cuts wood.
- Asked for by Clint.
- **Tested** (13 tests in a new `wood-play.test.mjs`, and 6 more in `wood-3d.test.mjs`: played to the end in
  uneven frames, or dragged back and forth first, the wood is the finished preview's exactly; the block moved a
  patch at a time is always what a fresh one would be, lighting included; the cube's clicks. Broken on purpose
  42 ways: 36 caught, 2 more after adding tests, 3 that change nothing but speed or are the same code written
  differently, and 1 that showed a line that could never run, which was taken out), and looked at in the app.

### 0.121.0 — the left panel folds away
- **The left panel folds away, for more drawing room,** as the Toolpaths panel does on the right. **«** at the
  bottom of the Tools and Layers tabs folds it down to just the tabs; **»**, or either tab, opens it again. It
  stays as you left it next time.
- The tab last shown (Tools or Layers) is remembered between visits too, as was meant: it was saved but never
  read back.
- Asked for by Clint.
- **Tested** (6 tests in a new `side-fold.test.mjs`; broken on purpose 8 ways, all caught).

### 0.120.2 — a toolpath shown again shows its tabs
- **Fixed: a toolpath hidden with its eye and shown again had no tabs on the drawing** until it was edited and
  updated (Recalculate didn't bring them back either). The tabs were still there and still in the G-code: they
  were drawn only on the toolpath picked (the one just made, edited or clicked), and pressing an eye lets go of
  the pick. Now every toolpath on the drawing shows its tabs. With one picked, only that one shows, as before.
  A toolpath with no path drawn (its shapes deleted) shows no tabs, and nor does a shape that's gone.
- Found by Clint, testing.
- **Tested** (4 tests in a new `tp-tabs-shown.test.mjs`, which run Design's real drawing code and count the tab
  marks; broken on purpose 3 ways, the old code included, all caught).

### 0.120.1 — Trim works where shapes cross
- **Rectangles can be trimmed.** Before, clicking a rectangle with Trim did nothing and said nothing crossed it.
  What's left is an open outline, as with any closed shape.
- **Fixed: trimming a closed shape could remove the wrong piece.** When the piece clicked ran past the point where
  the outline starts (a polygon's first corner, say), Trim kept that piece and removed the rest.
- **A group's shapes count as crossings**, for Trim and Extend: an imported DXF or SVG, or a traced picture, now
  stops a trim where it crosses. Clicking a group itself with Trim says to ungroup it first.
- A closed shape that another only touches once is left alone (there's no piece to cut out).
- Found by Clint, testing.
- **Tested** (12 tests in a new `trim.test.mjs`; broken on purpose 6 ways, all caught).

### 0.120.0 — the File group: Open and Import apart, usual icons, and View & History moved in
- **Open and Import are two buttons.** **Open** (Ctrl+O) is for a drawing, or a VCarve or Carbide Create project:
  it takes the place of the drawing that's open, which Recover keeps if it wasn't saved. **Import** (Ctrl+I) brings
  DXF or SVG vectors into the drawing that's open, or a picture to trace. Each window offers only its own kind of
  file, and each remembers its own folder. Before, one Open button did all of it. Dropping a file on the window
  still works for every kind.
- **Usual icons:** a page with a plus for New, an open folder for Open, a floppy disk for Save, a floppy disk and a
  pencil for Save As. Import has the arrow into a tray that Save had.
- **View & History's four buttons are in File now:** Undo, Redo, Fit stock and Measure, and that group is gone. File
  is New, Open, Import, Recover, Save, Save As, Export DXF, Export SVG, Undo, Redo, Fit stock, Measure. A panel
  order saved before still works.
- The desktop app's File menu has **Import…** (Ctrl+I) under Open, and its Open and Import windows offer
  their own files.
- Requested by Clint while testing.
- **Tested** (5 more tests in `keys.test.mjs`, 2 in the desktop app's `design-files.test.mjs`, the menu's updated;
  broken on purpose 16 ways, all caught), and looked at in the app.

### 0.119.1 — New starts with one sheet
- **Fixed: New kept the old drawing's sheets.** Found by Clint: six sheets added, New, and the six were still
  there. Two faults. New only acts on a drawing that has something in it, and sheets didn't count, so a
  drawing with only sheets added looked empty and New did nothing at all. And when it did act, it cleared
  the shapes, layers and toolpaths but not the sheets. Now sheets added (more than one) and parameters count
  as something in the drawing, and New starts with one sheet.
- **New also clears the drawing's parameters and its name.** They belonged to the old drawing: its parameters
  would have been offered in the new one, and its name went on the new drawing's G-code files and job sheet.
  The material stays, as it always has.
- The same goes for closing without saving (Don't save): the next session starts with one sheet.
- An empty drawing that lists just one sheet is still empty, so New doesn't put it aside over a real drawing
  waiting in Recover.
- **Tested** (6 more tests in `unsaved.test.mjs`; broken on purpose 7 ways: 6 caught, and the other removes a
  line that `sheetsInit` already does), and tried in the app: six sheets, File → New, one sheet.

### 0.119.0 — see every pass in the toolpath editor
- **A Passes row in the toolpath editor,** under Per pass, for profiles and pockets. It shows how many passes
  the cut takes and the depth each one reaches ("1.50 · 3.00 · 4.50 · 6.00 · 6.35 mm"), and follows Cut
  depth, Through and Per pass as they change, so a change shows at once. With more than eight passes it shows
  the first three and the last two.
- **Type a number of passes** and the depth is divided into that many even passes: Per pass changes to match.
  The step is rounded up at the box's precision, never down, so the passes asked for are the passes cut.
- **A thin last pass is pointed out.** When the last pass would take less than half of Per pass (6.35 mm at
  1.5 leaves 0.35 for the fifth), the row says so and offers **Make them even: 5 of 1.27**. It keeps the
  number of passes, so no pass ever goes deeper than you set.
- **(machine) Fixed: the cutting engine could cut the final depth twice.** It worked out the number of passes
  by dividing the depth by the pass depth and rounding up, and for some everyday sizes the division comes
  out a hair over a whole number: 19.05 / 6.35 (3/4 in deep at 1/4 in a pass) is 3.0000000000000004, which
  rounded up to four. The fourth pass went round at the same depth as the third, taking nothing off: wasted
  time, and the cards said "4 passes". 3/8 in and 3/4 in deep at 1/16, 1/8 or 1/4 in a pass were all
  affected. A hair over no longer counts (`passCount` in `cam.js`). Nothing cut too deep or too shallow
  because of this.
  - Proven old against new on 2,610 profiles and pockets (plunged and ramped, with tabs, leads and finishing
    passes, rings and raster): 2,585 identical move for move, and 25 where the only change is that repeated
    last pass gone, with the same final depth. Depths a little over a whole number of passes (3.03 mm at
    1 mm) still get their small last pass. The comparison was itself checked by breaking the fix 6 ways.
- The cards, the hint and the "toolpath created" message count passes the same way, and say "1 pass".
- 454 Design answers the desktop app's new File and Help menus (`menuDo` in `shortcuts.js`): each item does
  what its button or keys do, and nothing while a dialog or the help has the screen. Save G-code from the menu
  says so when there's no toolpath to save.
- **Tested** (`apps/design/test/passes.test.mjs`, 14 tests, including that the depths listed are the depths
  the engine's moves go to; broken on purpose 30 ways, all caught), and tried in the app with real typing.

### 0.118.0 — a row of icons at the top of the Toolpaths panel
- **Preview in wood, Preview in 454 Control, Job sheet, Save template and Apply template are now icons in a
  row under the panel's name,** instead of five wide buttons under the list of toolpaths. They looked out of
  place there and took a lot of room. Rest the pointer on an icon and it says its name and what it does; the
  ⓘ at the end of the row explains the row and opens the guide. **Save G-code…** stays the wide button under
  the list: it's the one you came for.
- The three that look at the job (the previews and the job sheet) can't be pressed until a toolpath on the
  sheet being shown is ticked for the G-code, as before. Save template needs a toolpath; Apply template is
  always there.
- Nothing they do has changed. The row hides while the toolpath editor has the panel.
- **Tested** (`apps/design/test/toolpath-actions.test.mjs`, 7 tests; broken on purpose 20 ways, all caught),
  and tried in the app with real clicks.

### 0.117.0 — an ⓘ beside each section
- **27 section headings in 454 Design have a small ⓘ.** Rest the pointer on it, or tab to it, and a tip of a
  sentence or two says what the section is for. Click it and the help window opens at that section of the
  guides. They're on the six tool groups and Layers on the left, the Toolpaths panel and the sheet bar on the
  right, the toolpath editor's title and five headings, and the windows: Job setup (and its Machine part),
  Settings, the tool library, Parameters, Nest parts, Add text, Preview in wood, Trace image, Offset, Mirror
  and Import.
- **Icons are on sections, not on every setting,** so the screen doesn't fill with them. Single settings in the
  toolpath editor keep their click-for-help box.
- **Clicking an icon doesn't act on the heading it sits in:** a tool group doesn't fold or start to drag.
- The list is in one place (`HELP_ICONS` in `apps/design/src/js/help-where.js`: heading, place in the guides,
  tip), and the docs' build checks every place exists, as it does for F1. The code is shared with 454 Control
  (`helpIconsApply` in `apps/shared/help.js`), whose own icons move to it next.
- Headings whose words change (New toolpath / Edit toolpath, Tool library / Choose a tool, Add text / Edit
  text, the Import window's) are set through `helpHeading`, which puts the icon back.
- The tool groups' names stay on one line beside the icon (slightly tighter letter spacing).
- **Tested** (6 more tests in `help.test.mjs`; broken on purpose 26 ways: 25 caught, and the other is a call
  Design doesn't need because its tool panel puts the icons in), and tried in the app with a real pointer
  and keyboard.

### 0.116.1 — the eye on a toolpath card hides it
- **Fixed: the eye on a toolpath's card changed its icon and nothing on the drawing.** A toolpath that has just
  been made or edited is the one picked (its card is tinted), a picked toolpath was drawn even when hidden,
  and while one is picked the others aren't drawn at all. So hiding the one you had just made did nothing you
  could see, and neither did hiding or showing any other. Pressing an eye now lets go of the pick, so the
  drawing shows exactly what the eyes say. Clicking a hidden toolpath's card still shows it on its own.
  The right-click menu's Hide and Show do the same. Found by Clint, using it.
- The rule for which toolpaths are drawn is in one place (`tpDrawn`) instead of written twice in the drawing
  code. Tested (4 new tests in `toolpath-names.test.mjs`; broken on purpose 12 ways, all caught) and checked
  in the app by clicking the eye and counting the toolpath's pixels before and after.

### 0.116.0 — help inside the app
- **F1, or the ? in the header, opens the guides in a window over 454 Design,** instead of sending you to a
  separate window. It shows the docs' own pages, so there is one set of words, with a search box and a list of
  pages beside them.
- **It opens at what you're doing:** the kind of cut in the toolpath editor (a pocket opens at Pocket), Job
  setup, the tool library, nesting, settings; otherwise the toolpath basics or the quick start.
- **Search** finds sections, not just pages. A word in a heading counts for most, every word typed must be
  there, "probing" finds "probe", and Design's own guides come before Control's. Enter opens the first result.
- **Keys stay with the help while it's open:** typing in the search box, or pressing Delete over the guide,
  doesn't reach the drawing. Esc closes it.
- **The docs page is shown trimmed** inside the window (no header, menu or footer), in the app's light or dark
  theme. Links inside a guide work. **Open the docs** shows the same page in the docs' own window.
- **A copy with no guides beside it** (design.html opened on its own) says so and links to the website.
- **The search index is made when the docs are built** (`docs-site/scripts/help-index.mjs`: 182 sections of
  12 pages), and that build now fails if either app opens its help at a heading that no longer exists, naming
  it. The places are listed in each app's `help-where.js`.
- Shared with 454 Control (`apps/shared/help.js`, `help.css`: both builds include them).
- **Tested** (`apps/design/test/help.test.mjs`, 17 tests; broken on purpose 47 ways: 46 caught, the other
  makes no difference), and tried in the app with real key presses in both Design and Control.

### 0.115.1 — small pictures in the toolpath editor's help
- **Every kind of cut has a small picture beside its help,** shown when the editor opens and whenever the Cut
  row is chosen: outside, inside and on-the-line profiles and the pocket from above, showing which side of
  the drawn line the bit runs; drilling from above; chamfer, V-carve and inlay from the side.
- **Four settings have one too:** Stepover (two passes of the bit from above,
  and the distance between them), Ramp in (the bit sloping into the material, from the side, with the ramp
  length and one pass marked), Lead in/out (the cut round a part, with the arc coming on from the waste side),
  and Tabs (the cut stepping up over two tabs, with length and thickness marked). The others stay words only.
- The pictures are drawn in the page's own colours, so they follow the light and dark themes, and each says
  what it shows for a screen reader.
- Tested in `toolpath-editor-dock.test.mjs` (10 tests now; broken on purpose 8 more ways, all caught), and each
  picture was looked at enlarged in the app.

### 0.115.0 — name your toolpaths; fold their cards to the title; the editor takes over the panel and explains itself
- **The toolpath editor takes over the Toolpaths panel** while it's open, as VCarve's does, instead of floating
  over the corner of the drawing. It's wider (440 px, less on a narrow window), the drawing and its live
  preview stay in view, and the list of toolpaths comes back when you press Create, Update or Cancel. If the
  panel was folded away, the editor still opens, and the panel folds away again afterwards.
- **Its settings sit under headings:** Tool, Depth, Passes, Entry and exit, Tabs. A heading with nothing under
  it for the kind of cut isn't shown (a V-carve shows Tool and Depth only). Feed and Direction moved up beside
  the tool they belong to. Every control is the one it was; only the order and the grouping changed.
- **Help for every setting.** Click or tab into a setting and a box above the buttons says what it does, in a
  sentence or three, and its row is outlined. It starts on the kind of cut chosen ("Profile, outside: cuts
  round the outside of the line, so the part comes out at the size you drew") and follows it when that's
  changed. Written for all 26 rows and all 8 kinds of cut (`toolpath-help.js`).
- **The help, the summary and the buttons stay put** at the bottom while the settings scroll, so the warning
  that a cut goes past the material is always in view, and Create is never off the screen.
- **A unit sits beside its box** (mm, mm/min, % of the cutter) instead of at the far edge of the row.
- **Fixed: tab rows showed on a pocket** if tabs had been ticked while it was still a profile. Pockets have no
  tabs.
- **Fixed: on a narrow window the size bar over the drawing covered the top of the Toolpaths panel.**
- **Tested** (`apps/design/test/toolpath-editor-dock.test.mjs`, 8 tests; broken on purpose 31 ways, all
  caught), and looked at in the app for every kind of cut at two window sizes: nothing overflows.
- **A toolpath can be given a name.** The editor has a **Name** box, and on a card you can double-click the
  name (or right-click → Rename…), type, and press Enter; Escape leaves it alone. The name is on the card and
  the job sheet and in the G-code's `;Toolpath:` comment, which 454 Control shows. Left empty, a toolpath is
  named after its kind of cut, as before. Renaming changes nothing about the cut and can be undone.
- **Fixed: a toolpath kept its first name when its cut was changed.** An "Outside profile" edited into an
  inside cut still said "Outside profile". A name that is only the kind of cut now follows the kind; a name
  you gave stays.
- **Cards fold to their titles.** The arrow at the left of a card folds it to one line (order handle, tick
  box, number, name, eye); the new button in the panel's header folds or opens them all. What's folded is
  kept with the drawing. Editing a folded toolpath leaves it folded.
- **A folded card can't hide a warning.** It shows ⚠ beside the name when the toolpath goes past the material,
  has a parameter that can't be worked out, has no tool, is out of date or is in the wrong order, and hovering
  says which.
- **The title is left to the name.** The kind of cut ("pocket", "outside") used to share the title line and
  squeezed the name to a few letters. It now leads the line under the title, before the tool and feed; "no
  tool chosen" and "the drawing changed" show there too.
- **(machine) A name can't put a line into the G-code.** A name is written as a comment, where a line break
  would begin a new line of G-code. Names are kept to one line and 60 characters when typed or read from a
  Carbide Create project, and the G-code writer (`cam.js`) now strips line breaks from every name, tool name
  and note it writes, whatever is in the drawing.
- **Fixed: the toolpath editor scrolled sideways** once it was tall enough to scroll down: its Finishing row
  was a little too wide. That row now wraps.
- **Tested** (`apps/design/test/toolpath-names.test.mjs`, 14 tests), and tried in the app with a real
  double-click and typing: Delete and Backspace in the name box edit the name and don't delete shapes.

### 0.114.0 — open Carbide Create projects (.c2d); pockets with islands and big V-carves calculate much faster
- **Pockets with islands, and V-carves over many shapes, are calculated 5 to 20 times faster, and cut exactly
  as before.** Found by opening real Carbide Create projects: a pocket with eight letters in it took 17 seconds
  (now 1), a V-carve of 50 stars took 22 seconds (now a third of a second), and one of 333 shapes didn't finish
  in three minutes (now 23 seconds). During that time Design doesn't respond. Three causes, in `cam.js` and
  `geom.js`:
  - Measuring from a point to an outline it's outside of walked a grid of cells, ring after ring, to reach
    across the outline: thousands of measurements for a ten-point star. A short outline, or one the point is
    outside, is now measured segment by segment.
  - A pocket snapped every point of every ring to the nearest wall by measuring to every island, however far.
    It now looks only as far as the ring's own distance first.
  - A V-carve asked "what's the nearest outline?" of every outline, to learn only whether any was nearer than
    a given distance. It now stops at the first that is, trying the point's own outline first.
- **Proven identical.** The engine before and after was run side by side on 59 pockets and V-carves: every
  toolpath the real projects make (the two largest carvings in four parts each, since the old engine would take
  hours on the whole), and made-up ones covering islands of every kind, raster clearing, clean-up after a
  larger bit, a finishing allowance, conventional cutting, a depth limit, a flat tip and an inlay's start
  depth. Every result was the same, move for move. Where the old way's answer could depend on the order it
  looked in (two different points equally near), the old way is still used. The comparison was itself checked
  by breaking the new code on purpose (7 ways caught: up to 46 of the 59 results then differ; an eighth, the
  pocket's fall-back to the full look, is never needed by any of the 59, so removing it changes nothing there).
- New tests (10, `nearest-point.test.mjs`): the nearest point on outlines of 4 to 2000 segments, from inside,
  outside and far away, against a plain measure-everything reference, with and without a cap.
- **Open a `.c2d` file** and its shapes come across on their layers (hidden and locked ones too), with the
  material's size and thickness, in the units the project shows. Each shape keeps Carbide Create's ID, for
  its toolpaths.
- **Toolpaths come in as 454 toolpaths** (`c2d-toolpaths.js`): editable, recalculated from their shapes, checked
  like any other. Contours (outside and inside), pockets and V-carves, with depth, passes, stepover, feeds,
  speeds, ramp or plunge, and tabs' size and number. Their shapes are found by Carbide Create's own IDs, or by
  layer where the toolpath picks by layer, never by position. One switched off, or in a group that's switched
  off, comes in left out of the G-code.
- **Nothing about a cut is guessed.** A toolpath that can't be converted for certain is left out and named, with
  why: a contour from current Carbide Create (it stores the side as `path_type`, and two files Clint meant as
  outside cuts hold different values, so its meaning isn't known), a kind not converted yet (drilling,
  texture), shapes not found, no bit size, no depth. What's known comes from real projects: in older files
  `ofset_dir` 1 is outside ("Outside", "cutout", "SignCutOut"), -1 inside ("eyes", "nose"), 2 a pocket, 3 a
  V-carve, and a V bit's `angle` is half its included angle (#301, 90 degrees, is 45).
- **What differs from Carbide Create is said, by name,** in a window after opening: tabs spread evenly instead
  of where they were; a V-carve's flat areas cut by the V bit instead of a second bit; a clean-up pocket brought
  in whole; a start depth; a bit given by its tip. And always: bits are sizes, not library tools, so check each
  toolpath and air-cut.
- **The drawing shows first; toolpaths are calculated after, one at a time.** A V-carve over hundreds of
  shapes still takes half a minute, during which Design doesn't respond (see the speed-up below). Opening
  another drawing meanwhile drops the ones not yet calculated.
- **Both kinds of file.** Current Carbide Create (7, build 8xx) saves an SQLite database whose items are JSON
  text packed with zlib. Older versions (seen: builds 464, 648, 756) save one JSON text with the 3D model's
  bytes after it. The shapes are described the same way in both. Design reads the database and unpacks the text
  itself (`c2d-import.js`), read-only, with no library added, so it works offline and in a browser. Carbide
  Create's own G-code inside the file is encrypted and isn't read.
- **A shape is known by its outline, not its label.** Four curves round one centre are a circle and four
  square corners are a rectangle, whatever the file calls them (older files don't say). Anything else is an
  outline, its curves followed within 0.02 mm. A shape with several outlines is one group.
- **Text** comes in as its letters' outlines, through the text's own transform, as one group.
- **XY zero** at a corner or the centre is taken from the project, with the shapes measured from it, and the
  message says so. Anywhere else it's left at the lower-left corner, and the message says where the project had
  it. **Z zero** other than the top is said, not guessed.
- **What it can't read is said:** a kind of point it doesn't know, shapes with nothing to draw, lists it
  doesn't know, items it couldn't read. Stray points (shapes with no size: one real project has 491) are left
  out and counted. A file it can't open says so and suggests exporting SVG or DXF.
- **Opening one doesn't touch the last drawing's file.** The drawing before is kept for Recover, Save asks
  where to save, and it offers the project's own name.
- The Toolpaths panel's "No toolpaths yet" note says how to make one (it only mentioned VCarve projects).
- Toolpaths tested (10 tests): each kind, shapes by ID and by layer, depths and through cuts, feeds, tabs,
  switched off, start depths, everything left out, opening and the window, another drawing opened meanwhile.
  Checked by breaking it on purpose (45 ways). Three real projects' toolpaths converted in the desktop app.
- Reading tested (11 tests): unpacking against Node's zlib (every packing level, 70 KB of noise); the database reader
  against Node's SQLite (three page sizes, 700 rows, a 300 KB value); the two files Clint saved for this
  (`test/fixtures`); projects made in the test for lines, curves, open paths, several outlines, layers, turned
  and rounded rectangles, unlabelled circles, text, zero in six places, and the older kind of file; what can't
  be read; opening. Checked by breaking it on purpose (63 ways). Opened in the desktop app: the two fixtures,
  and three larger real projects (570 shapes; an older file with text; a sign with 24 shapes and 491 stray
  points), which aren't in the repository because they're other people's designs.
- Not yet confirmed: which way round text ends up. The one real file with text reads right to left here, and
  Clint is checking it against Carbide Create.

### 0.113.0 — add sheets to a project
- **A project can have several sheets**, one for each piece of material. Design could show the sheets of a
  multi-sheet VCarve project, but there was no way to add one. The **Sheet** bar at the top of the Toolpaths
  panel is now always there, with **+** (add), a pencil (rename) and a bin (delete). The first sheet added
  makes what's drawn so far Sheet 1. New shapes go on the sheet being shown; cut and paste in place moves
  shapes between sheets, with their dimensions. Every sheet uses the material in Job setup.
- **Sheets are their own thing now, not layers.** A sheet used to be a layer, so a sheet couldn't have layers
  of its own, and toolpath templates (matched by layer name) had nothing to match. Each shape now records its
  sheet, and every sheet has every layer. Drawings saved the old way are converted when opened.
- **Only the shown sheet's toolpaths are drawn.** The drawing showed every sheet's toolpath previews at once,
  on top of each other. (The G-code was always the chosen sheet's only.)
- **What's on another sheet is left alone**: Trim, Extend and Fillet don't cut against it; it can't be picked
  or snapped to; Nest doesn't treat it as an obstacle or nest it; Check doesn't report it; DXF and SVG export
  the shown sheet; a template applies to the shown sheet; moving a toolpath up or down moves it among its own
  sheet's; and a profile on one sheet no longer warns about a pocket on another.
- **Deleting a sheet** asks first if anything is on it, and removes its shapes, dimensions and toolpaths; Undo
  brings them back. The last sheet can't be deleted. Sheets wait while the toolpath editor is open.
- Adding a sheet doesn't mark toolpaths "the drawing changed": which sheet a shape is on doesn't change how
  it's cut.
- Tested (17 tests): adding, showing, renaming, deleting and undoing; toolpaths, Check and Save G-code per
  sheet; paste; trim, extend, fillet and picking; templates; exports and nesting; toolpath order; old drawings; VCarve
  projects. Each checked by breaking it on purpose (38 ways; one, a second safeguard for the same thing, can't
  be told apart). Tried in the desktop app.

### 0.112.1 — "Job setup", not "Settings"
- **Messages about the material's thickness, and Z zero, said to change them "in Settings".** They're in Job
  setup; Settings holds appearance (with a link to Job setup, which is how it went unnoticed). A dozen messages
  now say Job setup: toolpath cards, the editor's hints, the Parameters list, and the windows before Save G-code.
- **Fixed: "Open Settings" did nothing.** Saving G-code for a through cut with no thickness set shows "Set the
  material thickness first"; its button called a function that page couldn't reach, so nothing opened. It's now
  **Open Job setup**, and opens it.
- Tested (1 new test: the window, its button's name, and Job setup opening); checked by breaking it on purpose
  (2 ways).

### 0.112.0 — cutting past the material is always said; parameters in toolpaths
- **Every toolpath that goes past the bottom of the material says so**, from the deepest point it really cuts,
  whatever kind it is (pocket, profile, V-carve, drilling, chamfer, clean-up) and however its depth was set:
  ⚠ in the editor's hint and on its card, with how far into the spoilboard. **Save G-code** and **Preview in 454
  Control** stop and list them, with Cancel or Save anyway. A change that puts a toolpath through (a thinner
  material, a parameter) names it at once. A through cut's own overcut isn't flagged. With no material thickness
  set, Save G-code says depths can't be checked. Before this, only V-carves warned: a 15 mm pocket in 12 mm
  material said nothing.
- **Depth, tab length and tab thickness can be parameters** (`material / 2`, `tab_thk`), remembered by the
  toolpath and recalculated when the parameter or the material changes. A depth from a parameter needs the
  material's thickness, so it can always be checked. A toolpath whose parameters can't be worked out says so,
  and Save G-code refuses it, with no way past, until it's put right. A parameter a toolpath uses can't be
  deleted; renaming changes it in the toolpath too.
- **Every length box takes arithmetic and parameters**, worked out once: `600 - 2 * thickness` in the
  selection box, an offset, and so on. Measurements mean what they did (`12 1/2`, `3/4`).
- Fixed on the way: the check's answer was kept from when a toolpath was made, and a pocket with Z zero on top
  isn't recalculated when the thickness changes, so a thinner material wasn't noticed. It's now worked out
  fresh each time it's read.
- Tested (20 tests): the depth check for every kind, through cuts, Z zero on the spoilboard, Save and Preview,
  no thickness, a thinner material; parameters in depth and tabs, following the list and Settings, refusing
  mistakes and a missing thickness, Save refusing, rename and delete, one-off arithmetic. Each checked by
  breaking it on purpose (26 ways). Tried in the desktop app.

### 0.111.0 — parameters
- **Parameters**, as in Fusion: named sizes saved with the drawing (the **fx** button beside Dimension). A
  value is a number or arithmetic using other parameters (`dado = thickness + 0.2`,
  `gap = (height - 3 * thickness) / 2`). Type a name, or arithmetic with one, into a dimension, and it
  remembers it (shown as **18.50 = dado**): change the parameter and every dimension using it, and the shapes,
  follow, as one Undo. `material` is the material's thickness from Settings, and dimensions using it follow a
  change of thickness.
- Each parameter keeps the units it was typed in, and numbers can say theirs (`18mm`, `3/4in`), so switching
  between mm and inches changes no sizes. What could be typed before still means the same (`12 1/2`, `3/4`,
  `E` for edge to edge). Mistakes are said plainly and refused: an unknown name, an open bracket, dividing by
  zero, a parameter that depends on itself. Renaming changes every use; one in use can't be deleted.
- Dimensions that affect each other are applied until they all hold; any that can't, or that were moved by
  hand, are marked &#9888;.
- Tested (26 tests): the arithmetic and units; a cabinet layout following thickness and width changes; the
  list (add, change, rename, delete, refusing mistakes and loops, Undo); the material's thickness. Each
  checked by breaking it on purpose (32 ways). Tried in the desktop app.

### 0.110.0 — choose where a profile starts
- **Set start** in the toolpath editor, for profiles: click a shape's outline and its cut starts there, at the
  nearest point on the cutter's path, instead of at a corner. Put the mark where each pass begins somewhere
  harmless. One per shape (clicking again moves it); **Automatic** goes back. Shown on the drawing as a ring with
  a dot. Leads sweep in to it; ramps and tabs work from it.
- Otherwise the cut is the same: the same length of cutting at every depth, never closer than the cutter's
  radius. On a shape with several outlines (text), the start goes on the outline nearest the click.
- Templates don't keep start points (they belong to the shapes).
- **Fixed:** the toolpath editor showed **Clean up after** for every kind of toolpath (since 0.105.0), and **Ramp
  in** for drilling: those rows' hidden setting was overridden by their layout. Every row in the editor now hides
  properly (checked in the desktop app for all seven kinds).
- Tested (8 tests): where the cut starts, on a rectangle and a circle; the same cut otherwise; one per shape,
  moving, Automatic, Cancel; profiles only; never into a tab; with a lead-in. Each checked by breaking it on
  purpose (12 ways).

### 0.109.0 — toolpath templates
- **Save template…** and **Apply template…**, at the bottom of the Toolpaths panel. A template is a job's
  toolpaths without their shapes: bits, depths, passes, feeds, tabs, ramps, finishing, clean-ups and order,
  in a small file. Applied to another drawing, each toolpath cuts the shapes on the layer with the same name
  as when it was saved ("Carve", "Cut out"), so a job you make often is set up in one step.
- Applying lists what each toolpath found first, and makes nothing until you say so. A toolpath whose layer is
  missing or empty isn't made, and nor is a pocket clean-up whose pocket isn't. New toolpaths go after any
  already there, tabs spaced evenly; Undo takes them back.
- Tested (6 tests): applied back to the drawing it came from, it makes exactly the same toolpaths, move for
  move; in another drawing it takes only the shapes on the named layers; the skipping, the question, Cancel
  and Undo, and the buttons in a drawing with no toolpaths yet. Each checked by breaking it on purpose (10 ways).

### 0.108.0 — one G-code file per bit
- **Save G-code can save one file per bit.** For a job with more than one bit, it asks: **One file** (as
  before: Control stops at each bit change) or **One file per bit**, which saves a file for each stretch cut
  with one bit, into a folder you pick, named in cutting order ("Sign - 2 of 3 - T2 60° V-bit.nc"). For
  machines or senders that can't change bits mid-file, or to run the bits on different days.
- A bit used again later gets another file, so nothing is cut out of order. Each file starts with a note of
  which file it is, of how many, and to run them in order. It asks before replacing files in the folder. In a
  browser that can't pick a folder, each file is downloaded.
- Tested (7 tests): the files together cut exactly what the one file cuts, move for move, read back by 454
  Control's parser; one bit per file; names Windows accepts; the question, the folder, and replacing. Each
  checked by breaking it on purpose (7 ways).

### 0.107.0 — tabs as long as you ask, and remembered
- **A tab's Length is now the wood it leaves**, along the middle of the cut, whatever the bit. It used to be
  measured along the bit's path, so the bit's round ends cut into both ends of every tab: a 4 mm tab with a
  1/4" bit left two slivers and nothing in the middle. The bit now stays up over the length and its own width.
  3D tabs are a triangle of wood as long as the length, at full thickness in the middle. Existing toolpaths get
  longer, stronger tabs when they're next saved as G-code.
- **New toolpaths start with the tabs you used last** (number, length, thickness and shape), remembered between
  sessions, so they're set once rather than on every profile. Editing a toolpath still shows its own.
- **Tabs start 1.5 mm thick** the first time, instead of 0.5 mm: 0.5 mm of wood can let a part break free
  while the cutter is still going round it.
- Tested: the wood left, measured in Preview in wood's simulation, with 1/4" and 1/8" bits, 4 and 10 mm tabs,
  flat and 3D (6 tests); the starting tabs (5 tests). Each checked by breaking it on purpose (11 ways).

### 0.106.1 — tabs show in Preview in wood
- **Thin wood shows in amber** in Preview in wood (3D and flat): tabs, and anything nearly cut through. Tabs are a
  fraction of a millimetre to a few millimetres of wood at the bottom of a deep cut, and in wood colour they
  couldn't be seen from most angles. Thin means under 2 mm, or the thickest tab on the ticked toolpaths and a
  little more; there's none when the material's thickness isn't set. The window says what amber means.
- Tested (5 tests, reading the drawn picture's colours and the 3D block's) on flat and 3D tabs from the editor;
  each part checked by breaking it on purpose (4 ways). It showed that tabs come out much smaller than their
  Length setting with a bit wider than the tab: the Length is taken along the bit's centre, so the bit's own
  width cuts into both ends. That's for a separate change.

### 0.106.0 — Preview in wood, in 3D
- **Preview in wood is a 3D view now**: the material as a block of wood with every cut in it, its edges, and the
  spoilboard showing through through-cuts. Drag to turn it and look from any side, right-drag (or Shift+drag)
  to move it, scroll to zoom; Angled, Top and Front put it back square.
- Built from the same simulation as before (`wood-3d.js`). A big job is thinned to about half a million points
  for smooth turning, each taking the deepest cell in its patch, so thinning never hides a cut. three.js is
  loaded the first time the preview opens (the desktop app has its own copy, so it works offline); without it,
  or on a computer that can't show 3D, the flat picture from above is shown, and it says why.
- Tested (5 tests): the block matches the simulation point for point, the edges reach the board's bottom, a
  single deep cell among a million survives thinning, and the fallback works. Each checked by breaking it on
  purpose (4 ways). Tried in the desktop app on a sign, from four angles.

### 0.105.0 — clean up after a larger bit
- **Pockets can clean up after a larger bit.** Make the pocket with a large bit as usual, then a second pocket on
  the same shapes with a small bit, and under **Clean up after** choose the first. The small bit then cuts only
  where the large one couldn't reach: the corners it left round, and parts too narrow for it. That's typically
  a quarter of the cutting of a full pocket with the small bit, or less. As VCarve's larger clearance tool does.
- The clean-up goes as deep as the large bit's pocket, goes after it in the cutting order, and is rebuilt when
  that pocket changes. If that pocket is unticked, deleted or on other shapes, the clean-up says so; deleted,
  it clears the whole pocket, so nothing is left uncut.
- In the CAM engine (cam.js pocket's `rest` option): the large bit is taken to clear everything within its
  radius of where its centre could go; the small bit's usual rings are kept only where it would touch what's
  left, a point either side. geom.js now exports its distance transform (edt2), which this uses.
- Tested (9 tests) with Preview in wood's simulation, cell by cell, on a rectangle, an octagon, a slot too narrow for the
  large bit, a pocket with an island and a triangle: the large bit plus the clean-up clear everything a full
  pocket with the small bit would (to within 0.02 mm of the walls), cut nothing it wouldn't, with no rapid
  moves into wood, in 20 to 29% of the cutting. Each part checked by breaking it on purpose (14 ways).

### 0.104.0 — Preview in wood
- **Preview in wood**, in the Toolpaths panel: the material as it will look after the ticked toolpaths, shaded,
  lit from the top left. Pockets, V-carving, tabs and through-cuts (the spoilboard showing) look as they'll
  come off the machine.
- It's worked out from the toolpaths' own moves, in cutting order, each cut by the bit's real shape: flat end
  mill, ball-nose, or V-bit at its angle and tip, on a grid about 0.1 mm fine for a small job. It says the
  deepest cut, and warns in red if a rapid move (G0) would cut wood. A rapid down into wood already cleared,
  as between a pocket's passes, isn't counted.
- Tested (8 tests): each bit's shape against hand-worked numbers, a ramp, rapids, the picture, and a real
  pocket from the editor; each part checked by breaking it on purpose (12 ways). In the desktop app, on a
  sign with a pocket, V-carved numbers and a tabbed outline. While checking the picture, V-carving on a star
  and on "454" was measured cell by cell: nothing is cut outside the shapes.

### 0.103.0 — text on a curve
- **Text on curve**, in Edit Vectors: select a text and a line, arc, circle or outline, and the letters are laid
  along it, each turned to follow it. It sits on top, reading left to right, centred (on a circle, across the
  top). The text stays text: its words, font and height can still be changed.
- In the Text panel, for text on a curve: where it sits along the curve (start, centred, end), a gap, letters
  standing on the curve or hanging under it, **Reverse** (for a circle's bottom, still reading left to right),
  and **Straighten**. It says when the text is longer than the curve.
- The text keeps its own copy of the curve, so moving, turning, scaling or mirroring it takes the curve along;
  changing the letter height doesn't change the curve. It saves, cuts and exports like any other text.
- Tested with a real font (Roboto, as the app ships it; 8 tests), each part checked by breaking it on purpose
  (14 ways); tried in the desktop app on a round badge and an arch.

### 0.102.0 — exact position, size and rotation
- **The Selection box**: while shapes are selected, a box at the top of the drawing shows their position and
  size and takes exact values, like VCarve's Move, Set Size and Rotate. A 3×3 grid picks the reference point
  (a corner, a side's middle, or the centre); **X** and **Y** move the selection so that point lands there;
  **W** and **H** resize it about that point, in proportion with the padlock closed; **Rotate** turns it by a
  typed angle about that point. The reference point and the padlock are remembered.
- **A rectangle turned a quarter turn stays a rectangle** (by the box or the Rotate tool), so its dimensions
  and typed sizes keep working. Other angles still make it an outline, as before.
- **Stretching a circle one way makes a true ellipse** (arcs within 0.0005 mm, from the Ellipse tool), where it
  used to make 120 short straight lines.
- Tested (7 tests), each part checked by breaking it on purpose (12 ways); tried in the desktop app, dark and
  light.

### 0.101.0 — Ellipse, Polygon and Star
- **Three new drawing tools**, in Create Vectors after Circle, each started with a click on the centre:
  - **Ellipse**: then a corner of its box, or type its width and height (`120,60`). It's made of arcs within
    0.0005 mm of a true ellipse, so it offsets, cuts and exports like any other outline; a round one is simply
    a circle.
  - **Polygon**: then a corner, or type `R` (to the corners), `D` (across the corners) or `F` (across the flats,
    the size a spanner fits). A typed one stands on a flat.
  - **Star**: then the tip of a point (or `R`, one point straight up), then the inner corners, clicked or typed.
  - For Polygon and Star, type `S` and a number any time for the number of sides or points (3 to 100). It's
    remembered.
- Tested (8 tests), each checked by breaking it on purpose (11 ways); drawn in the desktop app.

### 0.100.0 — Weld, Subtract and Intersect
- **Weld, Subtract and Intersect**, in Edit Vectors (after Ungroup), the shape tools VCarve users reach for
  most. **Weld** joins closed shapes that overlap or touch into one outline; **Subtract** cuts the other
  selected shapes out of the biggest one (the first picked, if two are as big); **Intersect** keeps only the
  area they all share. Groups and text count as one piece with their holes, so a letter keeps its middle.
- **The results are exact.** Straight edges stay straight and arcs stay true arcs, rather than becoming many
  short lines; a whole circle comes back as a circle, and a square-on rectangle as a rectangle, so dimensions,
  drilling and offsets treat them as drawn.
- A toolpath that cut a welded shape now cuts the result (for Subtract, the shape that was kept), and
  dimensions on the shapes that went are removed, as Delete does. Ctrl+Z undoes it all.
- Tested (16 tests): shapes with known answers (areas worked out by hand), and 270 random pairs, including
  shapes sharing edges and corners, checked at over 50,000 points against the rule for each operation. Each
  of 11 parts of it was broken on purpose to check a test fails. Three shapes of 5,000 points each weld in
  about a third of a second. Tried in the desktop app with the buttons.

### 0.99.3 — Save goes back to the file; Save as
- **In the desktop app, Save (Ctrl+S) goes straight back to the file a drawing came from, and keeps doing so
  after Design is closed and opened again.** Files are now opened and saved by their path, by the app
  (apps/desktop/src/design-files.js), rather than through the browser's file access: that couldn't keep hold
  of a file between sessions, and could need Windows' permission to write back to a file it opened. It works
  for a drawing opened with Load or Ctrl+O, or dropped on the window. If the file has been moved or deleted,
  Save asks where instead. The app only writes to a .json file you picked in its Open or Save window, or to an
  existing 454 drawing, and writes a temporary file first and swaps it in, so a power cut part-way can't
  leave half a drawing.
- **Save as, as a button** in the File group (beside Save), as well as Ctrl+Shift+S. It starts at the
  drawing's own file.
- In a browser, Save still goes back to the file while the page stays open (Chrome, Edge), as before.
- Tested: the app's file rules on real files (8 tests), Design's side (5 tests), each checked by breaking what
  it covers; and in the desktop app, with real key presses, across restarts: Ctrl+O then Ctrl+S saved to the
  file with no question, again after restarting, and after Save as, to the copy and not the original.

### 0.99.2 — G-code that names its tools
- **Design's G-code lists which bit each tool number is**, at the top, as VCarve does (`;Tools used in this
  file:` then `;1 = 3.17 mm cutter`, and so on, from the tool library's names). 454 Control reads it, so the
  start dialog and each tool-change prompt name the bit ("Insert T2: 6.35 mm cutter"), as they already did
  for VCarve files. Before, Control knew each toolpath's name and tool but not what each tool number was.
  Written as semicolon comments, so a tool name with brackets in it can't break the line. Tested: read back
  by Control's own parser (the test fails without the list).

### 0.99.1 — ramps without the back-and-forth; opened toolpaths show
- **(machine) Fixed: a ramped profile went forward, back and forward again at the start of every pass.** After
  each pass it re-cut its ramped stretch at full depth, then drove back along it to the start before ramping
  into the next pass. Only the last pass needs that re-cut (the next pass's ramp cuts deeper through the
  stretch anyway), so now the passes run straight into each other: each lap ends at the start and the
  cutter carries on, ramping down as it goes, and only after the last pass does it go round past the start
  to cut the ramped stretch at full depth (so a through-cut still leaves no sloping web). On an 80 x 50 mm
  outline in three passes: no reversals instead of four, 102 mm less travel. Tested: the cutter never
  doubles back, every pass is a full lap at its depth, and the last pass cuts the whole outline at full
  depth; the old engine fails the first.
- **Fixed: opening a drawing didn't show its toolpaths** until the Toolpaths panel's refresh button was
  pressed. Opening now builds them and shows them, and the layers, straight away. Tested, and checked in
  the desktop app through Design's own file reading.

### 0.99.0 — the usual keyboard shortcuts
- **Ctrl+S saves** (new). The first time it asks where; after that it saves straight to the same file, for as
  long as Design stays open (a page can't keep hold of a file between sessions). **Ctrl+Shift+S** is Save as:
  it always asks. The Save button does the same as Ctrl+S. Before, Save always asked, and Ctrl+S did nothing
  (or, in a browser, saved the web page).
- **Ctrl+O opens**, through the browser's own Open window where there is one (Chrome, Edge, the desktop app),
  so a drawing opened that way saves back to its own file with Ctrl+S. If Design isn't allowed to write to
  it after all, Save asks where instead. Other browsers open files as before.
- **Ctrl+N** new drawing, **Ctrl+A** select all (not what's on hidden or locked layers), **Ctrl+D** duplicate
  (with its dimensions, 10 mm right and down, leaving what Ctrl+C copied alone), **F1** the docs.
- **Fixed: Ctrl+Shift+Z undid** instead of redoing, as it does in most programs. Now it redoes, like Ctrl+Y.
- In a text box, Ctrl+A and Ctrl+D are left to the box; Ctrl+S saves from anywhere. While a dialog is open,
  it keeps the keyboard. Tooltips name the shortcuts.
- Tested on Design's real code (11 tests, each checked by breaking what it covers), and in the desktop app
  with real key presses: each shortcut did its one thing once.

### 0.98.0 — Ramp in, for profiles and pockets
- **Ramp in: Ramp or Plunge, and how far (new).** Profiles and pockets always ramped into each pass, over 4
  times the cutter's diameter (at least 4 mm), but nothing showed it or let you change it; only a converted
  VCarve toolpath could set another length, and there was no way to plunge. The toolpath editor now has a
  **Ramp in** row: **Ramp** (the default, cutting exactly as before) with its length (empty for the
  automatic length, which follows the cutter; or type your own), or **Plunge**, straight down at the plunge
  rate. A profile that plunges uses its lead-in, if it has one; one that ramps uses only the lead-out, as
  before.
- The toolpath's card and the job sheet show it (**Entry**: "ramps in over 25.40 mm" or "straight plunge"),
  and the hint under the settings says what each pass will do.
- **(machine)** Unchanged for existing toolpaths: one saved before this ramps as it always did (checked
  move for move).
- Tested through Design's own editor with the CAM engine (9 tests: the default, a typed length, Plunge,
  inside, outside and on-the-line profiles, offset and raster pockets, never deeper than the depth), each
  checked by breaking what it covers.

### 0.97.0 — copy and paste, dimensions included
- **Ctrl+C, Ctrl+X and Ctrl+V copy, cut and paste shapes.** Ctrl+V puts the copy centred on the pointer
  (snapping as drawing does), or 10 mm right and down from the original if the pointer isn't over the
  drawing; **Ctrl+Shift+V** pastes it exactly where it was copied from. The pasted shapes come in selected.
  In the desktop app, Edit → Copy, Cut and Paste do the same. In a text box, the keys copy and paste text as
  always.
- **Dimensions come with the shapes.** Every dimension that measures only copied shapes (a rectangle's width,
  the distance between two parts copied together) is pasted measuring the copies, on the same edges, so a
  copy can be changed through its own dimensions without touching the original. A dimension to a shape that
  wasn't copied stays with the original. Toolpaths don't come: they belong to the original shapes.
- A copy goes on its own layer, or on the current one if its own is hidden or locked (where it couldn't be
  seen or edited). What's copied is kept, so it can be pasted after reopening Design or in another Design
  window.
- Delete now shares its code with Cut (the same behaviour: the shapes go, and the dimensions on them).
- Tested on Design's real code (11 tests, each checked by breaking what it covers), and in the desktop app
  with real key presses and the Edit menu: each paste adds one copy, never two.

### 0.96.2 — the light theme, readable
- **Fixed: on the light theme, what you typed into the value box couldn't be seen.** The box beside the
  pointer (a dimension's value, a line's length) had a dark background written in, while its text follows
  the theme, so on the light theme it was near-black text in a near-black box. The box, the prompt bar and
  the hint above it now take the theme's own panel colour.
- **Fixed: on the light theme, shapes were near-white on a near-white canvas.** The display colours
  (Settings) were made for the dark theme. On the light one, a colour still at its default is now drawn in
  a light-theme partner: shapes near-black, dimensions a deeper blue, construction lines and toolpath
  previews a little darker. A colour you picked yourself is used as it is, on either theme, and the Settings
  swatches show the colours as they're drawn.
- The dark theme looks as it did (checked against the docs' screenshots). Tested (4 tests, checked by
  breaking the rule they cover), and seen in both themes.

### 0.96.1 — Settings fits its text
- **The Settings panel no longer stretches to fit its longest sentence.** The note under "Snap lines to 45°
  and 90°" made it about half as wide again; it now wraps, as the panel's other notes do.

### 0.96.0 — save the drawing before closing?
- **Design knows whether the drawing is saved to a file.** Any change makes it unsaved; saving it, or
  opening a saved drawing, makes it saved. That's remembered, so a drawing that comes back next time
  unsaved is still unsaved. An empty drawing has nothing to save. Exports (DXF, SVG, G-code) don't count.
- **Closing with an unsaved drawing asks first.** In the desktop app: Save…, Don't save or Cancel. In a
  browser, the browser's own "Leave site?" warning, the only kind a page may show.
- **Save uses a real Save As window** where the browser has one (Chrome, Edge, the desktop app), suggesting
  the name the drawing was last saved or opened as, so a cancelled save is never taken for a saved one.
  Other browsers download the file, as before.
- **File → Recover last drawing (new).** A drawing put aside unsaved (Don't save on closing, New, or opening
  another drawing) is kept, the most recent one: Recover brings it back. If the drawing open then is unsaved
  too, the two swap places, so neither is lost. Ctrl+Z undoes it. If the browser's storage is too full to
  keep it, Don't save keeps the drawing as it is instead, so it's never lost.
- New and opening a drawing work as before (and can still be undone), besides putting an unsaved drawing
  aside.
- Tested on Design's real code (12 tests, each checked by breaking what it covers), and in the desktop app.

- In the desktop app, a notice in the header when there's a new version of 454 Workshop (see the desktop
  app's 0.6.2-beta.13). Nothing changes on the website.

### 0.95.0 — 3D tabs
- **3D (tapered) tabs, as an option**: the toolpath editor's new **Shape** choice, beside tab length and
  thickness, is **Flat** (the default, as before) or **3D (tapered)**. A 3D tab is a triangle: the cutter
  ramps from the cut's floor at one end of the tab up to its full thickness at the middle and back down,
  easier to cut through when freeing the part and leaving a smaller mark. Only the passes below a tab's top
  go over it. The path follows the tab exactly: stations at each tab's ends, its middle, and where each pass
  meets its slopes (without the middle station, a straight move under the peak would cut 0.14 mm into it).
  Shown on the toolpath's card ("4 3D tabs") and in the editor's hint.
- **Fixed: a pass that starts without a ramp (a finishing pass) plunged straight to depth at its start, even
  if a tab was there**, nicking it before rising over it. It now goes down only to the tab's top.
- Tests: a 3D tab's peak exactly at its middle, never cut into along any move (within a micron), no
  vertical steps, passes above the floor rising only where the tab comes through them, and a finishing pass
  starting at a tab, flat or 3D. Checked by breaking the engine four ways: each was caught.
- The CAM reference describes both tab shapes, and no longer says tabs are "full height along their length".

### 0.94.1 — tabs as thick as they say, and toolpaths tested
- **Fixed: tabs on a through cut were thinner than set.** Their height was measured from the bottom of the
  cut, which for a through cut is the overcut below the material, so a 0.5 mm tab with the usual 0.2 mm
  overcut left only 0.3 mm of material, 40% less than the editor said. A tab's thickness is now the
  material it leaves, measured from the bottom of the material, whenever a cut goes below it. Found by the
  new toolpath tests. The CAM reference now says what tab thickness means.
- **Toolpaths are tested**, made through Design's own toolpath editor with the CAM engine loaded, and
  checked against geometry worked out independently: profiles (the cutter's centre never closer than its
  radius, outside or inside, and at most 0.011 mm farther: the engine pads offsets by its 0.01 mm
  simplifying tolerance, on purpose), passes, through cuts with Z zero on top or on the spoilboard, tabs,
  a pocket with an island (never touching a wall or the island, and every point of the floor cleared),
  drilling, chamfers, a V-carve's depth and centre line, and the job's G-code read back by 454 Control's
  own parser. Checked by breaking the code eight ways (the tab bug among them): each was caught.
- The test harness starts Design's page as the browser does (its own startup code), so its controls
  listen as they do there, and its select lists and checkboxes behave as a browser's.

### Tests for its file formats (no change in behaviour)
- **Design's code now has tests**, run on its **real source files** in Node (`apps/design/test/harness.mjs`
  loads them in the page's order, with Design's own markup as the page; linkedom supplies the DOM and SVG
  parser, as a development-only dependency). No rewriting into modules first: the tests exercise exactly
  the code Design runs.
- **16 tests of its file formats**: reading DXF (lines, circles, arcs, polyline bulges, blocks placed
  scaled and rotated, splines, ellipses, layers off or locked, units, what isn't imported), writing DXF
  and reading it back (a clockwise arc returns as the same arc drawn anticlockwise, as DXF stores arcs; a
  rectangle as its outline), reading SVG (units, the Y flip, arc direction, Bézier accuracy, transforms,
  Inkscape layers, hidden and unsupported elements), Design's own SVG returning exactly where it was, and
  adding a file to a drawing. Checked by breaking the code seven ways: each break was caught.
- GitHub runs them on every push.

### Source split into files (no change in behaviour)
- **Design is now worked on as 67 source files** in `apps/design/src` (its styles, the CAM loader, and its
  code by subject: the model, fonts, text, dimensions, snapping, the tool manager, toolpaths and their
  editor, each import and export format, the tool library, drawing, the geometry operations, and the
  page's wiring), assembled into the same single `design.html` by `node apps/design/build.mjs`.
- **Proven unchanged:** the build reassembles the original byte for byte (678,709 bytes, identical
  SHA-256); `design.html` now differs only by a note at its top. The end-to-end tests, importing, angle
  snapping and the SVG round trip all pass on it.
- The split names each cut by what it's at (a function, a banner, a heading), and keeps every comment
  with its code, whole block comments included. GitHub checks `design.html` matches its sources on every
  push, and before every Windows build. See `apps/design/README.md`.

### 0.94.0 — lines snap to 45° and 90°
- **Lines and polylines snap to 0°, 45°, 90°, 135° and so on** from their start as you draw them, vectors
  and construction lines alike (they're drawn with the same tools). Within 10 screen pixels of one of those
  angles, the end snaps onto it, at a whole grid step along it; holding Shift locks to the nearest angle
  wherever the pointer is. A dashed line along the angle, and the angle beside the pointer, show when it's
  snapped. A shape's point (an end, middle, corner or centre) still wins over the angle, and a guide along
  the way gives the exact crossing. On unless turned off: Settings → Drawing.
- Tested case by case in the real page (each angle, free angles, Shift, an endpoint winning, a polyline,
  a guide crossing, switched off), and with a line drawn by pointer events: clicked 2.3 mm off level, it
  came out exactly level, and X made it a construction line.

### 0.93.0 — adding DXF and SVG files to a drawing
- **Importing a DXF no longer replaces the drawing.** It did: shapes, toolpaths, dimensions and guides
  were all discarded (only Undo brought them back). The import panel now offers **Add to this drawing**
  (the default when something's drawn), which keeps everything, or **Replace the drawing**.
- **Where the new shapes go:** beside what's drawn (10 mm to its right, bottoms aligned), at X0 Y0, or where
  the file has them. They come in selected, ready to drag into place.
- **Layers merge by name**: a file's layer joins the drawing's layer of the same name; new names become new
  layers (keeping whether they were hidden). DXF's default layer "0" goes on the active layer.
- **SVG import, new**: sizes from the file's own units (mm, cm, in, pt, pc; px at 96 per inch) and viewBox,
  group transforms, every path command, rectangles, circles, ellipses, lines, polylines and polygons.
  Circular arcs stay arcs, circles stay circles and axis-aligned rectangles stay rectangles; Bezier curves
  and elliptical arcs follow the true curve within 0.02 mm. Inkscape layers become layers (hidden ones
  hidden); hidden elements are skipped; text, images and <use> copies are counted and reported, not
  silently dropped. Design's own SVG export now records where its page sat, so an SVG saved by Design comes
  back exactly where it was.
- **Several files at once**, picked or dropped together: one panel, placed side by side.
- Tested on SVGs with known answers (units, the Y flip, arcs, a Bezier within 0.007 mm, transforms,
  Inkscape layers), an exact round trip through Design's own export, and the whole flow through the file
  picker: adding beside a drawing with a toolpath, an SVG after it, a DXF and an SVG together, a layer
  reused by name, replacing, and an empty drawing.

### 0.92.1
- **The Shapeoko 5 / 5.1 Pro**, in all three sizes, in Job setup's cutting areas.

### 0.92.0 — Preview in 454 Control
- **A "Preview in 454 Control" button** in the Toolpaths panel loads exactly the G-code Save G-code writes
  (the same checks first) into 454 Control, for its 3D preview and playback, time estimate and checks,
  with no file to save or open. In the desktop app, Control's window comes forward; on the website, an open
  Control tab gets the job (a site can't bring another tab forward, so Design says where it is) and a new
  tab opens only when there isn't one. Tested in both, with Control open (no reload, no second Control) and
  closed (one Control opens, with the job).

### 0.91.0 — dimensions: both sides, and edges that stay put
- **A distance on each side of a shape now sizes it.** When a shape is already held by a distance on its
  opposite side, a new distance moves just the clicked edge, stretching it, instead of moving the whole
  shape and breaking the first. Placing a rectangle 10 mm inside another on both sides: set one side (it
  moves into place), then the other (it stretches to fit); changing either later keeps the other.
  Rectangles and straight-edged outlines; a shape that would turn inside out is refused, with the reason.
- **Dimensions remember which edges they measure, not points on the drawing.** They stored the click
  point, which stays put when the shape moves, so after a move a dimension could quietly measure a
  different edge (setting one side, then the other, changed the first). Now a rectangle's side, or an
  outline's segment, and how far along it; dimensions follow their edges through moves and stretches.
  Dimensions in drawings saved before keep measuring the edges they measure now.
- **A rectangle's width or height can be dimensioned**: click one of its sides twice. It keeps any side a
  distance holds; if both are held, it says so. (The docs said this worked before; for rectangles it
  didn't.)
- **The D key with two shapes selected** now uses the edges clicked when they were selected: before, it
  picked the edges nearest the other shape's centre (arbitrary, for one rectangle inside another, and it
  could even refuse them as not parallel), saved no edges, and never saved a second distance between the
  same two shapes. It now saves each distance unless it measures the same edges as an existing one.
- When a value can't be applied, the message says why, and no empty step is left to undo.
- Tested in the real Design page on the case reported (both routes, each step), dragging a dimensioned
  shape, and a dimension saved the old way.

### 0.90.1 — Job setup, and the accent colour
- **Job setup was drawing unstyled**: its labels and fields ran together and the XY zero picker overlapped
  the text above it. Its styles were written for the Settings panel it used to live in, and didn't follow
  when it became a panel of its own. It now shares them, and the picker has room for its corner buttons.
  Found while making the docs' screenshots.
- **Three highlights never showed**, because they asked for an accent colour variable Design doesn't
  have (`--accent`; Design's is `--amber`, set by the theme's accent): the chosen XY zero corner in Job
  setup, the selected Tools or Layers tab, and the active layer's border. Checked both apps: no other
  colour variable is used without being defined.

### 0.90.0 — the job sheet
- **Job sheet…**, under Save G-code in the Toolpaths panel: everything about the job on one printable page
  (or a PDF), to keep at the machine.
  - **The top:** the logo, the job name (click to rename), the date and version, and key facts: material
    size and thickness, toolpaths, tools and tool changes, estimated time.
  - **The job, to scale:** the material, the shapes, each toolpath's cuts in its own colour with a numbered
    marker where it starts, drilled holes as rings, and where X0 Y0 is.
  - **Setup checklist:** the material, how far the cutting reaches (so clamps stay clear), where to zero X
    and Y, where Z zero goes and the deepest cut, the first tool, and the air cut.
  - **Tools:** T number, name, diameter, type, flutes, spindle speed, and which toolpaths use each.
  - **Toolpaths in cutting order:** tool, feed, plunge and spindle, the same description as the cards, and
    an estimated time each.
  - **Anything that needs attention** (notes on toolpaths, order warnings, no thickness set, toolpaths left
    out), and a Notes area to type in before printing.
- **It matches the G-code:** the same tool numbers (checked against a saved file: T1, T2, T3, T2 in both),
  the same toolpaths (those left out of the G-code are left out), and out-of-date toolpaths recalculated
  first, as Save G-code does. In a multi-sheet project, it covers the chosen sheet.
- Prints as clean pages: only the sheet prints, sections never split from their headings, and every page
  prints (the app's full-window layout had clipped printing to the first page).
- The toolpath cards and the job sheet share one description of each toolpath, and the G-code export and
  the job sheet share one tool numbering, so they can't disagree.

### 0.89.0 — CAM released, as a beta
- **CAM loads by default**, on the website as in the desktop app; `?cam=off` still turns it off in that
  browser. It was only loaded when asked for with `?cam`, or when Design was opened from a computer.
- **Beta, said where it matters:** a note at the top of the Toolpaths panel (with a link to what to
  check), and a first line in every saved G-code file saying the job was made with beta toolpaths and
  to preview it in 454 Control and run it in the air before cutting material.
- The CAM reference is published, with a beta note at its top, and linked from the docs home page.

### 0.88.6 — recalculate without editing
- **A Recalculate button (&#8635;) on every toolpath card**, always there, highlighted when the toolpath
  is out of date. Before, the only way was a Regenerate button that appeared only when Design judged
  the toolpath out of date, or opening the editor and saving. It rebuilds from the shapes and the
  material as they are now, keeping the toolpath's own settings, and says so when done (or shows the
  toolpath's note, if it has one).
- **Right-click a toolpath card** for a menu: Recalculate, Edit, show or hide on the drawing, include
  in or leave out of the G-code, run earlier or later, and Delete. Arrow keys move through it; Escape
  or a click elsewhere closes it.
- **Recalculate all** in the Toolpaths panel's header (on the chosen sheet in multi-sheet projects),
  for after a change that affects every toolpath, such as the material thickness.

### 0.88.5 — repeated points
- **Fillets beside a repeated point can be removed, and such corners filleted.** An outline can hold
  the same point twice in a row, a zero-length edge between them; a corner beside one had no direction
  to fillet or restore, so removing a fillet there did nothing and filleting said "didn't fit". The
  Fillet tool now merges repeated points first; the outline looks and cuts the same. Found in a real
  project, where the two left corners' fillets wouldn't come off.
- **The polyline tool no longer repeats a point** when a corner is double-clicked or the same point is
  typed twice, a way these outlines were being made.
- **Filleting keeps a shape on its layer** (and sheet). The filleted shape kept its ID but not its
  layer, so a shape on another layer moved to the active one.

### 0.88.4 — corners from VCarve and DXF
- **Removing fillets now works on imported shapes' corners too**, not only ones Design made:
  - fillets **stored in pieces** (VCarve sometimes splits a corner's arc in two) are removed as one;
  - fillets where a **curved edge** meets a straight one, or two curved edges meet: the curved edge is
    extended along its own circle to the corner. Only true fillets qualify (touching both edges
    smoothly, at a real corner), so smooth curves such as an S-bend aren't mistaken for fillets;
  - fillets between **separate lines and an arc** (as many CAD programs export DXF) are found when
    the ends meet within 0.005 mm, since exported coordinates are rounded.
- **Fixed: filleting a corner where two arcs meet put the fillet outside the shape**, overshooting the
  corner. The solver accepted a touch point on a curve's extension beyond the corner; it now must be
  on the edge's own side. Straight-edged corners were unaffected.
- Checked on real projects: the rear-arm project's removable fillets went from 108 to 126 of its 180
  arcs; the rest are slot ends and smooth curves, correctly left alone. Every fillet round trip
  (fillet a corner, remove it) restores the original exactly, including inner corners and corners
  between arcs.
- Still to do: VCarve's Bézier curves import as many short straight pieces, so a corner next to one
  can't take a fillet.

### 0.88.3 — remove a fillet
- With the Fillet tool, **click a rounded corner to make it sharp again**. Hovering one shows the corner
  that will come back, dashed in amber, with a restore mark at the cursor (a green check still means
  "will fillet", a red X "can't"). Works for round fillets, dog-bones and T-bones on outlines and
  rectangles, and for fillets between two separate lines (both lines are extended back to their
  corner and the arc is removed). Undo puts the fillet back.
- The straight edges on each side are extended until they meet, which restores the original corner
  exactly: checked for every corner type, including the corner where an outline starts. Rounded ends
  between parallel sides, like a slot's, aren't corners and are left alone. When a sharp corner is
  nearer the cursor than a fillet, a click still fillets it.
- Designed on 22 September alongside the fillet hover preview, but only the preview was built then.

### 0.88.2 — the fillet radius
- **A Radius box** in the prompt bar while the Fillet tool is active, beside Round / Dog-bone / T-bone,
  showing the current radius in the drawing's units. Type a new one there (units like "4mm" work) and
  it takes effect as you type; Enter hands the keys back to the drawing. It doesn't take focus, so
  clicking corners works as before. Before, the radius could only be set by typing blind: the box
  appeared only once you started.
- **The first digit typed now counts.** Typing a radius without clicking the box put the first
  keystroke into the field without it taking effect, so typing "6" and clicking a corner filleted it
  at the old radius.
- The prompt bar sizes itself to its contents, so its buttons can't be pushed past its edge.

### 0.88.1 — three display fixes (found taking the README's screenshots)
- **The Sheet selector showed on every project**, empty on single-sheet ones: its layout was an inline
  style, which overrides "hidden". It now shows only for multi-sheet projects.
- **The Sheet selector could go stale** after opening another project; it's refreshed on every
  update of the Toolpaths panel.
- **A selected toolpath wasn't drawn**: with a toolpath selected (as the newest is after Create), the
  canvas showed only its tabs. It now draws the selected toolpath, highlighted, with its tabs, as
  intended.

### 0.88.0 — multi-sheet VCarve projects (CAM preview)
- VCarve lays every sheet out in the same space, so a multi-sheet project loaded with all its sheets'
  parts piled on top of each other. Each vector's record ends with its sheet's ID, and the sheets
  (name and ID) are listed after the vectors; found by reading the multi-sheet Letters.crv, where the
  IDs split the 31 outlines 21 / 10 and every overlapping pair is one from each sheet.
- **Each sheet is now its own layer**, named as in VCarve, with one shown at a time, and a **Sheet**
  selector at the top of the Toolpaths panel (only in multi-sheet projects): choosing a sheet shows it,
  lists its toolpaths, and makes it the layer new shapes go on.
- **Every toolpath belongs to one sheet.** Converted toolpaths whose shapes are on several sheets are
  split, one per sheet. A new toolpath whose shapes are on different sheets is refused, since each
  sheet is cut from its own material.
- **Save G-code saves the chosen sheet only**, named for it ("… - Sheet 1.nc"), so a file can never put
  two sheets' parts on one piece of material. A sheet with no toolpaths says so.
- Single-sheet projects are unaffected.

### 0.87.2 — converted VCarve profiles on the wrong side (CAM preview)
- **(machine)** A VCarve profile could convert as inside when VCarve cuts it outside, or the reverse.
  VCarve stores the side twice: `ProfileType` (0 outside, 1 inside, 2 on the line) and a label such as
  "Profile Inside". The label is set when the toolpath is made and isn't updated when it's switched
  later, so it can say the opposite; conversion trusted the label. VCarve's own calculated paths
  follow `ProfileType` (checked by comparing their areas with their shapes': 18 of 18 inside for the
  rear-arm project's "Profile 2", whose label says Outside), so `ProfileType` now decides, with the
  label only a fallback. Reported on a new project; the battery-strap and rear-arm projects had the
  same mismatch. The wing button, where both agree, converts exactly as before.
- **Re-convert** any VCarve project converted before this, and check each profile's side.

### 0.87.1 — smoother tracing
- **Fit curves** (Trace image panel, on by default): true arcs and straight lines are fitted to the
  traced outlines, longest first, each within the smoothing tolerance, and stored as curved
  outlines. On test artwork (a circle, a ring with a hole, a rounded rectangle, a triangle), about
  2,000 traced points became 25 pieces, 16 of them arcs, where plain tracing needs 109 points. Every
  traced point stays within the tolerance of the fitted curve at every smoothing level, corners stay
  sharp, holes stay holes, and accuracy against the exact shapes is unchanged. The hint compares the
  two counts; untick it for straight segments as before.

### 0.87.0 — VCarve conversion by VCarve's own record (CAM preview)
- Each toolpath in a VCarve project lists the IDs of the vectors it uses, and each vector in the
  drawing carries its ID. Found by reading the project format: the IDs follow each vector, and each
  toolpath's record lists them after its name. Conversion now reads that record, so it no longer
  depends on the saved previews lining up. On the battery-strap project, whose parts were moved after
  VCarve last calculated, every toolpath previously found no shapes; now all seven find the right
  ones (6 plate holes, 27 holes and slots, 2 cut-outs, 3 chamfered edges, the lettering, 5 part
  outlines). On the wing button, the two methods agree exactly: the same shapes and the same moves.
- Projects without the record fall back to preview matching as before, which now runs only if
  needed. It compares every shape with every preview, which took minutes on the strap project and
  was previously done for every project; conversion there now takes under two seconds.

### 0.86.1 — CAM reference
- A **CAM reference** (docs/cam-reference.html), linked from the foot of the Toolpaths panel: every
  toolpath type and setting by its on-screen name, finishing, direction, leads, tabs and ramps, the
  tool library and per-material feeds, cutting order, Check and saving, converting VCarve projects,
  and how the toolpaths are checked. Linked only from the CAM build while CAM is in preview.

### 0.86.0 — DXF blocks
- Blocks placed in a DXF (INSERT) are imported instead of skipped: each placement's position,
  rotation and scale applied, mirroring (negative scale) reversing arcs and curved segments as it
  should, nested blocks expanded (to eight levels), array placements expanded, and circles under
  unequal X and Y scaling brought in as the ellipse outlines they become. Shapes on layer 0 inside a
  block take their placement's layer; others keep their own.
- Checked against ezdxf's own expansion of a test file with every kind of placement: all 33 shapes
  match within 0.007 mm both ways. The first version missed nested blocks (the definitions were
  looked for inside the block instead of at the file's top level); caught by the same check.

### 0.85.3 — SVG export
- **Export SVG** (File group), for laser software, vinyl cutters and Inkscape: millimetres at true
  size; circles, arcs and curved outline segments as real SVG arcs; layers as Inkscape layers
  (hidden ones hidden); construction lines on a dashed "Construction" layer; groups flattened, text
  as outlines.
- SVG's Y axis points down, so arcs change direction when flipped. The first version had every arc
  bending the wrong way; an independent library (svgpathtools) reading the file caught it. Now every
  shape type matches within the check's own sampling precision.

### 0.85.2 — clearing for capped V-carves
- A V-carve with a max depth that leaves flat areas now brings a **clearing pocket** with it, like
  inlays: stopping exactly where the V-bit's floor ends, running first, created with no tool chosen,
  and following the V-carve when its max depth is changed.

### 0.85.1 — recently used tools
- The tool library opens with a **Recently used** folder: the last six tools chosen for toolpaths,
  newest first.

### 0.85.0 — edit the tool library
- Tools can be edited, like VCarve's tool database: **Edit** on a tool turns its details into a
  form: name, type, units (switching converts the sizes), diameter, angle and flat tip for V-bits,
  flutes, notes, and its tool number on the chosen machine.
- **Feeds and speeds per material**: choose a material in the bar and edit that tool's feed, plunge
  (mm/min or in/min), spindle speed, pass depth and stepover for it. A material with none yet gets
  **Add feeds**, started from another material's so you're adjusting rather than starting from
  nothing, with a note saying where they came from and in which units.
- **+ Tool**, **Duplicate**, **Delete**, and **+ Material**; **Start an empty library** for anyone
  without a VCarve database to import.
- Checks on save: a diameter above zero, an angle for V-bits, positive feeds and pass depths.
- Saved in this browser and shared with 454 Control. Toolpaths already made keep their own feeds
  and speeds until the tool is chosen for them again; new ones use the edited values.

### 0.84.1 — new toolpaths take their place in the cutting order
- A new toolpath slots into the usual sequence instead of going last: holes, chamfers, pockets,
  V-carves, inside profiles, on-the-line, outside profiles. It lands after the last toolpath of the
  same or an earlier kind, so an order arranged by hand is kept; editing never moves a toolpath,
  and converted VCarve projects keep VCarve's order. An inlay's clearing pass goes before its
  V-carve, as VCarve does.

### 0.80.2 — toolpaths can use groups and text
- Every toolpath type now works on groups and text. Before, a traced logo (a group) or text gave
  a toolpath nothing to cut, whatever the type; a pocket on a traced logo now keeps its holes as
  islands. (The V-carve toolpath itself is part of the CAM preview; see below.)

### 0.79.1 — a DXF import bug
- Curved segments of modern polylines (LWPOLYLINE bulges) were matched up in a second pass over the
  whole file, including polylines inside block definitions such as arrowheads. Many CAD exports
  have those, so a drawing's polylines could get another polyline's curves: curves lost, or arcs
  appearing where the drawing has straight edges. Each polyline's curves are now read from its own
  data. Found by importing a CAD-style file with blocks while testing DXF export.

### 0.79.0 — DXF export, and DXF layers on import
- **Export DXF** (File group): an R12 DXF in millimetres, which VCarve, Fusion, LibreCAD and laser
  software read. Circles and arcs stay true circles and arcs (clockwise ones written as DXF's
  anticlockwise arcs); curved outline segments keep their curves as polyline bulges. Layers become
  DXF layers, hidden ones off and locked ones locked. Construction lines go on a "Construction"
  layer; groups are flattened and text converted to outlines; dimensions, guides and toolpaths
  stay out.
- Opening a DXF now brings its layers in as Design layers, keeping which were off or locked. A
  "Construction" layer's shapes come back as construction lines.
- Checked by round trip (every point of every shape type back within 0.0001 mm, layers and their
  states intact) and with ezdxf, an independent DXF library, whose auditor found no errors.

### 0.78.0 — the machine's cutting area as a guide
- Guides gains **Machine area**, toggling a dashed outline of the machine's cutting area, drawn like
  a guide but not selectable or movable, and labelled with its size. It turns orange when shapes
  fall outside it and red when the material doesn't fit.
- Job setup gains a Machine section: the cutting area (from 454 Control's saved work area when both
  apps run from the same place, a preset, or a custom size) and where the material sits on the bed:
  any corner, optionally a distance in from it, or the centre. The machine size is remembered per
  browser; the material's position is saved with the drawing.

### 0.77.1
- The left panel has vertical tabs down its edge: Tools (the tool groups, as before) and Layers,
  which now gets the panel's full height instead of sitting below the tool groups. The chosen tab
  is remembered, and the arrow keys move between tabs.

### 0.77.0 — layers
- Every shape belongs to a layer, listed in a new Layers section of the left panel. Each row has
  show/hide, lock, the name (double-click to rename), a shape count, move-selection-here, and
  delete. Clicking a row makes it the active layer, where new shapes go; + Layer adds one.
- Hidden layers aren't drawn, picked or snapped to; locked layers are drawn but can't be picked or
  changed. As in VCarve, hiding doesn't change what toolpaths cut.
- A traced image goes on its own "Reference: name" layer at the bottom, so it can be hidden or
  deleted like anything else (the old corner button is gone). Its outlines go on the active layer.
- Deleting a layer with anything on it asks first; all layer changes are undoable. A saved file
  keeps only the pictures still in use, and undo snapshots hold no image data, so they stay small.
- Older drawings open with everything on "Layer 1"; a 0.76 reference image becomes a layer.
- Changing XY zero in Job setup now moves reference images with the shapes, so a picture stays
  under its traced outlines.

### 0.76.0 — trace an image
- Drop a PNG, JPG or other image on the drawing (or open it) and trace it into closed outlines.
  The Trace image panel previews live: threshold (with Auto), invert, smoothing, ignore specks,
  and the real width. The outlines are added as one group, centred on the material, with holes
  kept as holes, so a pocket treats the inside of an "O" as an island.
- The image can stay faintly behind the drawing for tracing by hand; a button removes it.
- Written from scratch rather than using Potrace, which is GPL. Outlines are found where the image
  crosses the threshold, interpolated between pixels, so edges are smooth rather than stepped.
  On test artwork the traced sizes were within 0.01 mm of exact (60.00, 40.00 and a 35.00 hole
  came out 59.99, 40.01 and 34.99). Auto sets the threshold halfway between the dark and light
  parts of the image, which is where an anti-aliased edge truly lies.
- Works in the public Design too; it doesn't need the CAM engine.

### 0.75.3
- The grid, origin axes and material outline follow the theme. They were fixed dark colours, so
  the grid drew in near-black on the light theme.

### 0.75.2
- Toolpaths panel buttons are icons, each with a tooltip and a spoken label: Check and New in the
  header; move earlier and later, Regenerate, Edit and Delete on each card (Delete turns red on
  hover). Save G-code keeps its words, since it's the main action and says how many it saves.
- The toolpath count sits on its own line under the header.

### 0.75.1
- A toolpath whose tool was picked from the library counts as having a chosen tool, however old.
  0.74.1 treated every toolpath made before it as unchosen, so a pocket with the 1/4" end mill
  picked in 0.74.0 showed that tool yet disabled Update. Only toolpaths with no library tool (the
  old silent 1/8" default) still need one chosen.
- Disabled buttons now look disabled. Before, they looked the same as enabled ones, so a disabled
  Update or Create seemed to do nothing when clicked.

### 0.75.0 — Job setup, and depth is never guessed
- **Job setup**, a window of its own (header button, and it opens by itself for a new drawing):
  units, material width and height, thickness, Z zero, and XY zero. These left Settings, which now
  links to it, so there's one place for them.
- **XY zero at any corner or the centre**, picked on a small diagram of the material. Before,
  only front-left or centre. Changing it keeps the parts where they are on the material (VCarve's
  behaviour): the drawing, guides and hand-placed tabs move with the material, toolpaths are
  rebuilt, and undo restores the zero and the parts together. The G-code header names the choice.
- **(machine)** A new toolpath no longer ticks "through" just because the material has a thickness,
  and has no depth until one is typed or "through" is ticked; Create stays disabled until then.
  Found when a pocket's depth silently came from the material thickness.

### 0.74.1 — every toolpath's tool is chosen for it
- **(machine)** No carrying a tool over from the previous toolpath (0.74.0 did): each toolpath
  starts with no tool, and Create stays disabled until one is picked from the library or its
  diameter typed.
- **(machine)** Save G-code refuses while any included toolpath has no chosen tool, and names them.
  Toolpaths made by earlier versions can't show their tool was chosen (the old silent 1/8"
  default looked the same as a choice), so they count as unchosen until opened and given a tool.
  Their cards say "no tool chosen". Toolpaths converted from VCarve keep the project's tool.
- The toolpath editor opens older toolpaths cleanly even when they lack newer settings.

### 0.74.0 — a toolpath never gets a tool by default
- **(machine)** A new toolpath silently started with a 1/8" (3.175 mm) cutter unless one was
  chosen. Found on a real job: after drilling with a 1/4" bit, a new pocket for 9 mm holes was
  built for 1/8", and with the 1/4" bit in the spindle the holes came out oversize (the G-code
  was exactly right for 9 mm with 1/8").
- A new toolpath now starts with the tool the previous one used (kept with the drawing, so it
  survives deleting every toolpath). With no previous tool, there is no tool: the button reads
  "Choose a tool", the diameter box is empty, and Create stays disabled until a tool is picked
  from the library or its diameter typed.

### 0.73.2
- A copy opened from your own computer (from disk or a local server) loads the CAM engine
  automatically. 0.73.1 only loaded it after opening `design.html?cam`, which hid the + New
  toolpath button for anyone who didn't know that. The public website still loads it only when
  asked, and `?cam=off` turns it off.
- If the engine is expected but `geom.js` and `cam.js` aren't beside `design.html`, the Toolpaths
  panel says so instead of the button silently missing.

### 0.73.1
- F is always Fillet (it meant Fit in the Select tool); Fit is now Home.
- The CAM engine is only looked for when asked (`design.html?cam`), so the public site doesn't
  request files that aren't there.
- Save's tooltip no longer says "goes in your repo".

### 0.73.0 — one file for public and preview
- The public Design is now the same file as the CAM preview; without the engine files, CAM stays
  hidden. Fixes can no longer be left out of one or the other.

### 0.70.0 — importer fixes
- VCarve's smooth (Bézier) curves now import. Before, any outline containing one was silently
  dropped: the wing button's outline, and 29 parts of the battery-strap file including all
  twelve straps.
- Material thickness and Z zero are read from VCarve projects.

### 0.60.0
- One way to mirror: the Mirror panel (button or Shift+M). Flip only turns the selection over
  in place; the typed H/V shortcut is gone.

### Earlier (0.51–0.59), in brief
- Delete dimensions; corner ✕ on every dialog; Mirror and Offset panels; trim and extend
  previews; icon-only header; themes; in-app dialogs; docs link.

---

## CAM preview (not yet public)

### Three profile fixes, found from Letters.crv (with desktop 0.2.2)
- **(machine) Outside profiles bridged deep V-notches.** Offsetting an outline kept or dropped each
  corner on its own, and a V-notch has corners only at its mouth and its point: dropping the point
  (too narrow for the cutter) took both sides with it, and the path cut straight across the mouth.
  The N in Letters.crv was profiled as a box, leaving its notches uncut. The same corner-only check
  could also keep a straight stretch that passed through the part between two acceptable corners (a
  test comb of V slots: 0.001 mm from the part, a cut 1.6 mm into it). Offsets are now judged along
  their whole length in short pieces; where a notch narrows below the cutter, the two sides are
  joined where they cross, which is where the cutter turns round.
- **(machine) Moving between depth passes cut a chord into the part.** After each pass the ramped
  stretch is recut at full depth, ending past the start, and the next pass went straight back to the
  start: a chord at depth, into the part on a curved outline. Measured in real projects: 1.1 mm into
  some letters in Letters.crv, 0.17 mm on the wing button, 0.05 mm on the rear arm. The recut is now
  retraced back along the kerf instead. Present since ramps were added.
- **(machine) Ramps cut into tabs.** A ramp descended through a tab on the ramp stretch (0.45 mm into
  a tab in a test). Ramps now stay at tab height over tabs, like the rest of the path.
- **Checked** with a new test that measures every point along every cutting move (not only move ends,
  which is how these were missed): in all three real projects, every point of every converted profile
  is now between the cutter's radius and 0.02 mm beyond it; tabs stay full height; V-carve, pocket,
  lead and inlay checks unchanged.
- **Regenerate** any profile toolpaths made before this, and re-save their G-code.

### Inlays, a first version (with Design 0.84.0)
- **Inlay (V-bit pocket or plug)** in the toolpath editor creates each half as ordinary toolpaths:
  - **Pocket** (in the base): a V-carve to a flat depth D, and a pocket clearing its floor.
  - **Plug** (in the inlay piece): a mirrored copy of the shapes and a boundary drawn on an "Inlay
    plug" layer beside the design, a V-carve starting S below the surface down to M, and a pocket
    clearing the flats around it.
  - Clearing pockets start with no tool chosen, so G-code can't be saved until an end mill is
    picked. Each clearing stops exactly where the V-bit's cone meets the floor.
- Defaults are the usual starting point: D = 5 mm, S = 2.5 mm, M = 5 mm. The plug seats S deep,
  leaving D − S for glue under it, and stands M − S proud to plane off; the hint says all three.
- V-carving gained a **start depth** (the walls meet the outline that far below the surface).
- **Proved by simulation**: both halves cut as surfaces (the V-bit's cone and the end mill's flat
  bottom stamped along every move), the plug flipped and pushed in until it touches. With a star
  and a ring-with-hole, from Design's own toolpaths: seats 2.449 mm deep (exact 2.5, within the
  0.1 mm grid), walls touching over 12,700 points, glue gap under the face as expected.
- The inlay piece must be **trimmed to its boundary** before gluing, or the uncarved stock around
  it stops the plug seating; the hint says so.
- Work in progress: expect refinement once real inlays are cut.

### Lead-in and lead-out (with Design 0.83.0)
- Inside and outside profiles can **lead** onto and off the line, by an arc (a quarter circle
  tangent to the path) or a line at 45°, from the waste side, so no pass starts or stops on the
  finished wall. With leads on, the path starts mid-way along the longest straight edge, where
  the direction of travel is clear, rather than at a corner.
- Passes that ramp in don't need a lead-in, so roughing passes get the lead-out only; a finishing
  pass, which drops straight in, gets both. Size defaults to the cutter's diameter.
- **Safe in tight spaces**: every point of a lead keeps the cutter its full radius from the part.
  In a hole too small for the full lead it shrinks; where even a small one won't fit (a 6.4 mm hole
  with a 6 mm cutter), it's dropped rather than touching the wall.

### Tabs were wedges (fixed with Design 0.82.0)
- **(machine)** Since tabs were first built, each tab's height was attached to the END of the move
  crossing into it, so the cutter climbed gradually across the tab from full depth: a wedge, full
  thickness at one end and cut right through at the other. Tabbed parts had weaker tabs than set,
  and could break free before the job ended. The cutter now steps straight up at a tab's leading
  edge, crosses at tab height, and steps straight down at the trailing edge. Checked with and
  without ramps, with finishing passes, and in both directions: full tab height across its whole
  length, full depth right up to its edges. Found while testing finishing passes with tabs.
- **Regenerate any tabbed toolpaths** made before this, and re-save their G-code.

### Finishing passes and cutting direction (with Design 0.82.0)
- Profiles (inside and outside) and pockets can **leave** material on the walls during roughing,
  and optionally **finish it** with one pass at full depth, where the cutter is barely loaded and
  the wall comes out cleaner and truer. Without the finishing pass, the allowance is left for
  another toolpath, as VCarve does. Tabs are respected on the finishing pass.
- **Climb or conventional**, chosen in the editor for profiles, pockets and chamfers (climb stays
  the default).
- Checked: roughing passes 3.30 mm from the outline with a 0.3 mm allowance and a 6 mm cutter, the
  finishing pass 3.00 mm; pockets finish with every wall and island at the full cutter radius and
  nothing uncut, for offset rings and raster alike.

### Raster pocket clearing (with Design 0.81.0)
- Pockets can clear by **raster**: parallel back-and-forth lines at a chosen angle, clipped to the
  same exact boundary as the wall pass (so islands and narrow necks behave the same), then a
  climb-milled pass round the walls. Lines link with a short feed move where it stays inside the
  pocket; otherwise the cutter lifts, moves, and ramps back in along the line, never plunging.
  Chosen in the pocket options (Clearing: Offset rings / Raster, with the angle). Converted VCarve
  pockets bring their raster setting across.
- **(machine)** Found while testing it: the check deciding whether a linking move stays inside the
  pocket sampled only 10 points and allowed a sixth of the stepover (0.4 mm here), so a link could
  skim an island by up to 0.1 mm. It now samples every 0.2 mm to the distance map's accuracy.
  This applied to offset-ring pockets too, though their short links hadn't shown it.
- Tested at 0°, 30°, 45° and 90°, with and without islands, on squares, circles and an L: every
  point along every move keeps the full cutter radius from every wall and island, and no
  reachable material is left.

### V-carving (with Design 0.80.2)
- A V-carve toolpath: the V-bit's tip follows each shape's centre-line, deeper where it's wide and
  rising to the surface at sharp points, so the cone's sides just touch the outline. Found as
  F-Engrave does: walking each outline, the largest circle fitting inside the shape at each step
  gives the tip's position and depth. Holes in letters work; corners come out sharp.
- Flat-tipped engraving bits are allowed for; features narrower than the tip stay at the surface.
  An optional max depth gives a flat floor, with a note that the middle needs a clearing pocket.
  Depth passes are supported.
- Warnings: not a V-bit; carving wider than the bit; deeper than the material.
- Tested on shapes with exact answers (a 10 mm bar 8.662 deep against 8.660; a ring with a hole
  5.200 against 5.196; a flat tip exact to 0.004 mm), with no gouging beyond the search's own
  0.01 mm tolerance and nothing left uncovered.
- VCarve's V-carve toolpaths convert: bit angle, tip width and flat depth, reading them from the
  tool's name when it isn't in the library (fixed on the way: a name like "30° SC Engraving 0.005"
  Tip" first read as 60° with a 25 mm tip). Shapes are matched by which one contains the preview.

Profiles, pockets with islands, drilling with peck, chamfers (including VCarve's "vectors at
top"), tabs placed by hand, ramps, material and cut-through, vector checking, uncut-shape check,
reorderable and toggleable toolpaths, and VCarve toolpaths made editable. Verified against VCarve's
own output on the wing button to within 0.02 mm.

Notable fixes found by comparing with VCarve: the ramped stretch of each pass wasn't recut at full
depth, leaving a web on through-cuts; drill feeds were inherited from the profile feed box;
"through" with no thickness set cut only the overcut.
