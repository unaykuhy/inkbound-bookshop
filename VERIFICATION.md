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

Screenshot capture and deterministic dossier build results will be recorded
after their separate milestones. No submission or bundle check has been run.
