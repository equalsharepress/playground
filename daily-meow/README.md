# The Daily Meow · Christmas launch · v0.12

A mobile-first collection of original daily word and logic puzzles, with Marigold and Winston as editors. No backend, package install, or external runtime dependencies.

## The games

- **Purrmutations:** two clued words are scrambled using the same permutation. Swap paired columns to solve both. All column pairs are unique, so the optimal swap count is the number of columns minus the number of cycles.
- **Dink:** transform a four-letter starting word into a target, changing exactly one letter to form another valid word. The word graph's breadth-first distances determine par. Vocabulary and frequency data are adapted from Kyle's [Poople+](https://github.com/kylenovak29/poopleplus); the unfiltered Poople+ vocabulary and ordinary four-letter words from its frequency table and reviewed additions are accepted (3,143 words). The separate editorial avoid list never restricts a player's shots. Par is the minimum number of shots on the full graph. New endpoints must have no flagged word on ANY shortest path; automatic examples prefer familiar unflagged intermediate words.
- **The Usual Suspects:** detective notebook with a three-state scratchpad (possible, ruled out, confirmed). Match each suspect to a different object, room and chronological time. All cases have three suspects (the two cats and either Barb or Gary), with Breakfast, Lunch and Dinner as times. Tap a choice to cycle its marks and submit complete deductions; there are no per-clue hints or forced guesses. Constraint enumeration verifies one solution per case. Confirmed choices use softly shaded pills. An incorrect check causes a short, subtle shake of all confirmed puzzle-word pills together (not the legend) (disabled for reduced-motion preferences); the solved scratchpad and legend use dark teal pills with cream text.
- **Cat's Cradle:** guide Marigold and Winston to their own beds, using every open square without crossing or sharing trails. Draw or tap adjacent floor tiles; tap a previously drawn trail tile to shorten or select it. Hand-illustrated WebP cats, cushioned beds and obstacles match the poster palette. Obstacles are impassable. Directional pawprints mark the routes on a uniform cream floor. All tiles are unshaded, including obstacles and pawprint paths. Collectible terrapin figurines join the obstacles. Exhaustive path enumeration verifies one solution per board. All boards are 6×6. Cosmetic changes to titles, captions or obstacle artwork preserve saved trails; only changes in board geometry invalidate them.
- Every legal swap or shot counts, including a move back to a previously visited word. Dink’s Reverse shot backtracks along the active route and counts as one shot; no free undo, hints or restart. A perfect game requires par (legacy assisted games retain their original score). Completion advances to the next unsolved daily puzzle, if any.
- 66 consecutive dated editions, December 25, 2026 – February 28, 2027 (264 puzzles). Every edition has a three-suspect mystery and a 6×6 Cradle board. Dink ladders range from Par 4 to Par 7 and DINK returns occasionally as the starting word. Puzzle pairs, captions, mystery themes and clues are editorially selected; the offline generator constructs and verifies the underlying logic. Dates use the player’s local calendar. Christmas is the first public edition; pilot-era local progress remains under the old storage key and does not enter launch statistics.
- The normal archive shows released editions only. The diagnostic URL activates an isolated test workspace with all scheduled editions, test statistics and a reset-current-test-edition control. See below.
- Settings (gear beside Archive and Stats) offer Standard, Large and Extra Large text for The Usual Suspects, and Light, Night and Match device appearance for all games. Light is the default; preferences are saved separately from progress. Larger text reflows the scratchpad on small screens without horizontal scrolling. Night preserves the illustrations and a muted light Cradle floor for piece/pawprint legibility. The wrong-deduction animation continues to respect reduced-motion settings.
- Local storage is namespaced to Daily Meow and contains no account or network synchronization.

## Christmas welcome

The launch card appears on December 25, 2026, according to the player’s local calendar, and only until dismissed in that browser. It uses a dedicated dismissal key, separate from both normal and test progress and preferences. Its original Christmas illustration loads only when the card is displayed. On December 26 the front page is uninterrupted; no later deployment is needed. The diagnostic Archive includes **Preview Christmas welcome** on every date, with no effect on the public dismissal key or the selected test edition.

## Dink vocabulary and editorial policy

The player can use every word in the playable dictionary, regardless of editorial flags. The source vocabulary is the original Poople+ list plus 39 ordinary four-letter words in its corpus-frequency table that were absent from the list, plus PROD (added after player feedback). The 41 editorial flags preserve the previous filter (except the ordinary word HAND) and include additional potentially objectionable terms already present in the list. The flag list affects publication and automatic solution examples only, not legal shots or par.

For proposed endpoints `s,t`, compute shortest-path distances from both endpoints on the full graph. Reject the pair whenever a flagged word `w` satisfies `d(s,w) + d(w,t) = d(s,t)`. This catches any flagged endpoint as well as every flagged intermediate on any shortest ladder. `editorialEligible` implements the test and the offline validator and calendar curator enforce it. `editorialRoute` separately finds a clean full-graph-optimal example; omit the example if no clean optimal route exists. A player's own rally can still contain any legal word they entered.

The released December 25–27 puzzles are unchanged, including their pars. December 27 is the single expressly grandfathered pair: it has an alternative shortest ladder through a flagged word, but its automatic example is clean and its par remains 5. Nine future pairs were adjusted to satisfy the stronger policy; the published calendar and saved progress are otherwise unchanged. The versioned puzzle key automatically discards incompatible diagnostic previews only.

### Word list attribution

Copyright 2000–2011 Kevin Atkinson.
Permission to use, copy, modify, distribute and sell these word lists, the
associated scripts, the output created from the scripts, and its documentation
for any purpose is hereby granted without fee, provided that the above
copyright notice appears in all copies and that both that copyright notice
and this permission notice appear in supporting documentation.
Kevin Atkinson makes no representations about suitability for any purpose.
It is provided "as is" without express or implied warranty.
Original list and license information: https://wordlist.aspell.net/ .
The frequency signal is a historical corpus count, not a modern general-English frequency estimate.

## Developer diagnostic mode

- Normal: https://equalsharepress.github.io/playground/daily-meow/
- Diagnostic: https://equalsharepress.github.io/playground/daily-meow/?mode=diagnostic

The exact URL parameter activates the diagnostic sandbox automatically. A banner marks test play and includes an Exit link that removes the parameter while preserving any other query parameters. Test progress and display settings use their own local-storage keys; old preview progress can be imported without touching real progress. The normal storage keys and schema are retained. Diagnostic statistics include only sandbox progress, and resetting a test edition cannot reset a real edition.

Treat `window.MEOW_MODE.diagnostic` as the single gate for any future developer-only features. This is not authentication: the static puzzle bank and diagnostic URL are discoverable in source. Test experimental changes behind this flag or in an unpublished branch before changing shared public behavior.

## Files

`index.html` is the front page and game shell; `style.css` defines the editorial palette, mobile layout and art crops; `app.js` handles game UI and persistence; `mode.js` controls URL gating and isolated game/preference storage; `preferences.js` handles appearance and reading settings; `engine.js` contains graph and permutation logic; `puzzles.js` contains the date-indexed inventory; `lexicon.js` is the adapted vocabulary; `assets/identity.webp` is the approved poster concept board, compressed for web delivery and displayed as a CSS sprite, preserving the original artwork.

`logic.js` contains independent mystery and spatial validators, solution enumeration, and trail editing; `logic-puzzles.js` is the curated, date-indexed logic inventory. `assets/logic-posters.webp` contains the companion screen-print-inspired artwork; individual transparent `assets/pieces-*.webp` sprites provide the illustrated game tokens. `tools/upgrade-cradle.js` and `tools/generate-logic.js` are legacy prototype tools, not live generators. `editorial/word-calendar.psv` and `editorial/logic-calendar.psv` are pipe-separated editorial inventories for the 56 new winter editions. `tools/curate-calendar.js` builds the explicit calendar using reproducible seeded constraint and path generation; retain the original ten holiday entries when regenerating. Never regenerate published editions. The targeted pre-launch conversion is documented in the Git history and can be reproduced using `tools/standardize-calendar.js` against the original v0.6 logic inventory and updated editorial table.

Run `node tools/validate.js` to verify date sequence, unique column pairs, permutation par, Dink endpoints and shortest paths, unique solutions to each mystery and floor plan, and legal trail edits. Run `node tools/test-welcome.js` to verify the one-day gate, dismissal and diagnostic replay isolation. Run `node tools/test-diagnostics.js` to verify URL gating, edition visibility, storage isolation and exit behavior. Run `node tools/test-preferences.js` to verify preference persistence, device-theme updates and independence from game progress. Run `node tools/test-dink-editorial.js` to test word acceptance, all-shortest-path editorial checks, clean examples and the published-edition exception. Run `node tools/analyze-dink.js` to count editorially eligible unordered endpoint pairs by par and popularity threshold.

This remains an experimental gift project, deliberately outside the book exploration registry. Remaining work includes physical-phone playtesting, difficulty calibration, and editorial review and future calendar extensions.
