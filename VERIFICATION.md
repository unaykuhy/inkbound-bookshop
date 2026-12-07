makefun anchor 6fbc4375f49b04d811dcc3775a46ef11436b6bac round 34603387

# Session 1b verification

This continuation began at commit 21fbad2cfc7559d2cdbe7f8d5d652bd2c5810be8
with a clean working tree. The repository is public and uses main. The game,
anchor, and vendored dossier library have required no changes in this session.

## Browser gameplay milestone

Tested the game served by `node serve.ts` in real headless Chromium through
Playwright 1.65.2 / Chromium 159.0.8154.6 at 1280 × 720. The test clicks the rendered interface and reads state
for assertions; it never injects progress or replaces the game rules.

- Title → play succeeds with Silver Bookmark and Empty Ink Bottle.
- All 20 named hotspots were clicked, each changed the dialogue, appeared in
  visited state, and displayed its reaction in both the dialogue and live region.
- GOOD was reached by completing the main chain with zero collected spells,
  Balthazar still in the portrait, and Morgana's memory still unrestored.
- Continuing from GOOD allowed all three side goals to be completed and TRUE
  to be reached: Balthazar freed, three unique spells, Morgana remembering.
- BAD was reached by explicitly confirming the midnight choice with the book
  locked. Cancelling that confirmation kept the game playable.
- Restart cleared flags, spells, and inventory progress.
- H, J, M, and Escape keyboard controls responded.
- Twenty-four wrong-action checks displayed readable hints and allowed further
  progress: premature writing/clock/brewing, missing side-quest supplies, wrong
  inks/riddle/clock/cauldron order/name, and insufficient cat-release conditions.
- Brew reset preserved ingredients, completed True Ink survived repeat brew/reset,
  and revisiting spell locations did not duplicate the three spells.
- Browser console errors: 0. Uncaught page errors: 0. Failed requests: 0.
  Remote requests: 0. Runtime requests during the final idle check: 0.
  Two initial document loads fetched 26 local static resources in total;
  these necessary module/style/document loads are counted separately.

The primary playtest passed 45 named assertions/checks. Evidence and unedited
reaction/ending captures are outside the repository under
`/tmp/inkbound-verification/`; the primary record is `playtest.json`.

All 11 JavaScript modules pass `node --check`. The game occupies 91,235 file
bytes across 13 files and one subdirectory; index.html is 765 bytes. The vendored
library compares byte-for-byte equal to the kit copy.

The 20 hotspot checks cover: Locked Grimoire, Ink Cauldron, Talking Cat Portrait,
Whispering Shelf, Midnight Clock, Moon Window, Morgana at the Counter, Floating
Candles, Crystal Orb, Locked Counter Drawer, Enchanted Teapot, Jar of Fireflies,
Star Chart, Key Rack, Levitating Books Stack, Music Box, Cat's Milk Saucer,
Notice Board, Forbidden Staircase Door, and Ink Bottles Shelf.

An independent Chromium run passed 40 additional named checks in five fresh
games. Each missing brew ingredient (moonlight, oak-gall, silver quill) produced
its specific hint, preserved puzzle progress, and recovered through a correct
brew to GOOD. Side quests completed before the main puzzle, including the
combined tea/lantern gift, led directly to TRUE. Cat-release order/name errors
remained retryable; waiting after opening the book reached GOOD.

That run used Chromium's offline mode and fulfilled 65 static file requests
directly from repository bytes. Gameplay requests, remote requests, failed
requests, console errors, and page errors were all 0. Its eight observed
wrong-action reactions and five ending outcomes are recorded in the external
`edge-cases.json`. Together the two browser tests passed 85 named checks.

## Screenshot milestone

Captured all four images directly with Playwright's browser screenshot API,
JPEG quality 90, device scale 1, at 1280 × 720. Each URL is the corresponding
`shots.json` query with seed 1. Capture waits for `window.__shotReady` and fonts;
no image is edited, composited, imported, or postprocessed.

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| 1-hero.jpg | 218625 | ba66630138a382435400605b0376c2e18d5e987783be5cb9f5b45a5c5fcc7cc3 |
| 2-cauldron.jpg | 158609 | b88f5f3d79972fe39f3db53e1df479e9e0609c16d7c628fad82e192837d4d5e0 |
| 3-writing.jpg | 158900 | fa08f536c075d0966dfb4f4bb073478f55551ffa3079f4830d9754d2b13c4002 |
| 4-ending.jpg | 206491 | 8712340720e26bbb606395e466739a7b4a5c85a65a446b2275a169893865b086 |

All four images were retaken in a second direct browser capture. The retakes
have the same respective bytes and hashes, confirming deterministic staging
without editing the images. An independent review confirmed JPEG dimensions,
hashes, sizes, and scene content.

All four hashes differ; all dimensions and sizes meet the 1280-pixel and
262144-byte limits. The cover shows Emrys, Morgana, the glowing grimoire, cat
portrait, five labeled landmarks, the required first dialogue line, Quest Log,
and two inventory objects. The other frames show the cauldron recipe in
progress, the named Silver Bookmark with the grimoire open, and the TRUE ending
with Balthazar outside his portrait, Morgana remembering, and the night street.
The cauldron's quill is partly behind the choice panel; the bottle and brewing
bowl are clear. No game rendering or staging code was changed for capture.

Screenshot browser errors, remote requests, and failed requests: all 0. Capture
metadata and script are outside the repository in `screenshots.json` and
`capture.mjs` under `/tmp/inkbound-verification/`.

## Deterministic build milestone

Both builds completed with exit 0 and printed the dossier-written message.
Build artifacts remain outside the repository, as required.

First command, from `/tmp/inkbound-verification`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node /tmp/inkbound-bookshop/main.ts
```

Second command, from `/`, also verifies independence from the working directory:

```sh
MAKEFUN_OUTPUT_DIR=/tmp/inkbound-verification/out-second node /tmp/inkbound-bookshop/main.ts
diff -r /tmp/inkbound-verification/out /tmp/inkbound-verification/out-second
```

The recursive diff returned exit 0 with no output: byte-identical builds.
Neither build refused, and neither command invoked makefun check or submit.
Both output trees contain 21 entries and 1,918,452 regular-file bytes.
The dossier is 1,084,592 bytes, schema `makefun/dossier/v1`, cover index 0.
Its text is 92,127 UTF-8 bytes and includes every source file without truncation.
All four embedded image byte arrays and SHA-256 values match the screenshots.
Dossier SHA-256:
`1af0caefb4b93e9cce07cc9c585f8f22db5babb64f5947f19c1f0ca8c4a47ce0`.

The delivered game remains 91,235 bytes, 13 files and one directory (14 entries,
cap 993), with index.html at 765 bytes. The source has 1,408 lines across the
HTML, CSS, and 11 browser modules. No symlinks occur in the output. All 11 JS
syntax checks passed again; `git diff --check` passed. Comparing against the
starting commit confirms no changes to game/, main.ts, serve.ts, shots.json,
vendor/, or .makefun/. The vendored dossier library still matches the kit.

## Scope and remaining work

This session adds only four real browser screenshots and this authored record.
No gameplay fixes were needed by the exercised chains. The observed small
composition limitation is the partly covered cauldron quill, described above.
Browser evidence covers desktop Chromium, not other browsers or a human
assessment of synthesized sound. Tested wrong actions recover; this is not a
claim of exhaustive coverage of every possible action permutation.

No makefun submission, bundle generation, or bundle check has been run. The next
session is limited to kit check and bundle dry-run with the complete recorded
session chain, then submission only on explicit user order. Session 1b stops
after committing, pushing main, and reporting local/remote HEAD equality.

Milestones already published before this final build record:
`5bab2ad` (browser verification) and `c0e94fc` (four screenshots).
The final commit's full SHA and remote match are reported in the session's final
response; this file cannot include its own commit hash without changing it.

makefun anchor 6fbc4375f49b04d811dcc3775a46ef11436b6bac round 34603387

## Session 2: cauldron composition and kit review

Started at 8ea0a0d9b81d1d595d1fd57edc47b7dabaf52b52 with a clean worktree.
The GitHub repository is public and its default branch is main. This session
is limited to the small quill adjustment, bundle inspection, and kit validation.

The quill in the cauldron detail was moved 104 pixels left and 48 pixels up,
clearing the recipe panel while keeping it visible over the bowl. Only
`screenshots/2-cauldron.jpg` was recaptured from the game's own Canvas drawing
in Playwright with Chromium 159.0.8154.6 at 1280 × 720, device scale 1,
JPEG quality 90. The new image is 160,232 bytes with SHA-256
`fbb07d61c32f590a62119e3178e22dac5d79c531429140e15a158231ec140509`.
The other three screenshot files were not changed. The browser reported zero
console errors, failed requests, or remote requests during this capture.

After the source change, two `main.ts` builds both completed successfully. Their
output directories compared byte for byte with `diff -r`, returning exit 0 and
no differences. `git diff --check` also returned exit 0.

makefun anchor 6fbc4375f49b04d811dcc3775a46ef11436b6bac round 34603387

## Session 3: figure, clock and first-page corrections

Started at 658bdbfdf71ef2ce60db24d684ee0daee284d9d2 on main with a clean tree.
The freshness round is unchanged. This session is limited to a fully visible
Emrys in the wide scene, clock hands matching the header, a faint first-page
name, the affected browser screenshots, and fresh verification. No submission,
bundle generation, or kit check is authorized in this session.

### Scoped corrections

`game/src/paint.js` now paints Emrys beside the near right corner of the
counter. His silhouette spans approximately y357–546, clear of the HUD at
y553: dark hair, a left-facing profile, shoulders, hood, folded apprentice
robes, two sleeves and hands, belt, and both boots. The figure faces Morgana
from behind in three-quarter view. An independent visual review of the new
hero and TRUE ending confirmed the full figure, required props and panels
uncovered, and Balthazar still visible beside him.

`game/src/world.js` exports the shop's existing held time through `shopTime`.
`game/src/render.js` uses its label; both wide and enlarged clock painters use
its hour and minute. Browser instrumentation recorded the actual wide-dial
hand endpoints: the hero resolves to minute 47 and hour 11.783333333333319;
writing and ending resolve to minute 59 and hour 11.983333333333325. Those
agree with the visible 11:47 and 11:59 header labels. The independent hero
review also confirmed the dial visually agrees with 11:47.

The open grimoire's left, first page now carries faint italic ink reading
“Emrys Thornwhisper,” aligned with its ruled lines. The bookmark retains its
existing name. Browser paint instrumentation observed separate italic page
and upright bookmark text, and the independent writing-shot review confirmed
both are visible. The first-page inscription also appears in the TRUE ending.

No puzzle transitions, dialogue, ending conditions, hotspot coordinates,
stylesheets, staging, anchor data, or build entrypoints changed. The vendored
dossier module remains byte-identical to the kit copy. Each touched source
and this record received separate edit passes; no art was imported.

### Fresh browser evidence

Ran `/tmp/inkbound-verification/playtest.mjs` and `edge-cases.mjs` against the
corrected game in real Chromium: 45 plus 40 named checks passed, 85 total.
All 20 hotspots were clicked with distinct visible reactions. The main chain
alone reached GOOD; continuing through the side goals reached TRUE; the
deliberate midnight choice reached BAD. All 32 exercised wrong-action
reactions remained retryable, including missing ingredients, wrong ink,
riddle, clock, brewing order, and names. No exercised path soft-locked.

The ordinary playthrough recorded 0 console/page errors, 0 remote requests,
0 failed requests, and 0 requests during gameplay after static loading.
Its 26 local static loads cover two fresh document loads. The separate
offline run reached five ending outcomes across five fresh games with
Chromium's network disabled: 65 static resources were fulfilled directly
from repository bytes, with 0 gameplay requests, remote requests, failed
requests, or console/page errors. Missing moonlight, ink and quill each
recovered to GOOD; side goals before the main chain reached TRUE; waiting
after opening preserved GOOD. Scripts, JSON logs and supporting images remain
outside the repository under `/tmp/inkbound-verification/`.

`/tmp/inkbound-session3-capture.mjs` captured hero, writing and ending directly
from the game's seeded staging in Chromium 159.0.8154.6, at device scale 1,
1280 × 720, JPEG quality 90. It waited for shot readiness and fonts. Two
successive direct captures produced identical respective bytes and hashes,
also matching the reviewed previews; images were never edited. Capture
errors, remote requests and failed requests were all 0. The Session 2
cauldron image remains byte-identical. File headers verify all four images
are 1280 × 720; every file is below 262144 bytes and all four hashes differ.

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| 1-hero.jpg | 218432 | be7cc7ee150c0ccd5d12fe556801cbe60358a289597c913f946b2e53060a15fe |
| 2-cauldron.jpg | 160232 | fbb07d61c32f590a62119e3178e22dac5d79c531429140e15a158231ec140509 |
| 3-writing.jpg | 159857 | df75f5856c8adac3e9739b5dfda144d4bc4c1531c222b5a18b7e16d0606891ab |
| 4-ending.jpg | 206478 | a1c03ae52912872f1f1766ec92cd6455431126eb8e9c670d76965021e95a21b0 |

### Build and delivery verification

All 11 browser modules passed `node --check`, including all three touched
modules. Both `main.ts` runs exited 0, one starting from `/` and one from the
repository, writing only `/tmp/inkbound-session3-build-a` and `-build-b`.
`diff -r` returned 0 with no differences: byte-identical outputs.
The dossier is 1090247 bytes with SHA-256
`e97d52a55c8e412fd7fdfde45f33c7b36c3531bbdb8743823243d85ffc1bb921`.

The game contains 93689 regular-file bytes, 13 files and one directory
(14 entries), no symlinks, and a 765-byte index.html. Those are within the
48 MiB, 993-entry and 1 MiB caps. `git diff --check` passed. GitHub visibility
is PUBLIC and the default branch is main.

Known gaps within the three requested fixes: none observed. No makefun
submit, bundle, or check command was run in this session. The next step is a
fresh bundle and kit check, then submission only on the user's explicit
order. The final response records the pushed local and remote HEAD values.
