# Logic map recovered from the package

This map summarizes static observations in the extracted and deobfuscated files. It is not a runtime trace.

## Desktop shell

`desktop/main.js` creates an activation window and main window, checks/saves a license, starts/stops `MuseServer`, and serves IPC operations for machine/license information, external links, choosing video files and download folders, opening the media folder, and exporting media. `desktop/preload.cjs` exposes those operations to the renderer under `gumballzDesktop` and `emHungDesktop`.

## UI and media workflow

`desktop/index.html` and `desktop/renderer.js` implement a multi-view studio with prompt generation, batch generation, media selection/download, task status and retry controls, settings, and TikTok queue/account controls. The renderer communicates through the exposed desktop bridge and the local server.

## Local API and persistence

`src/server.js` owns the local HTTP server. Its route strings include OpenAI-compatible chat, responses, image, video, and model endpoints, plus `/admin/*` endpoints for settings, accounts, generation, tasks, media, logs, extension packaging, Chrome sessions, and TikTok account/queue/scheduler actions. `src/store.js` holds settings, Muse account/session data, tasks, media and TikTok state.

## Muse.ai automation

`src/engine.js` contains the Muse engine, model aliases, browser discovery, page-state probes, prompt/attachment handling, response polling, media extraction, and generation flows. `src/cdp.js` implements a Chrome DevTools Protocol WebSocket client, target discovery, incognito contexts, and target/context cleanup. `src/cli.js` supplies command-line control paths.

## TikTok and licensing

`src/tiktok.js` implements TikTok account/browser handling, queueing, captions, scheduling, product matching and posting flows. `src/license.js` derives a machine identity, verifies signed activation keys using an embedded public key, and reads/writes/clears the local license record.

## Missing or uncertain pieces

- The extension manifest and `popup.html` refer to `popup.js`, but the shipped ASAR contains no such file. The `/admin/extension.zip` handler only reads and packages files found in the extension directory; it has no embedded popup implementation. The original file's exact code therefore cannot be recovered from this package.
- The package metadata has no development dependencies, build scripts, lockfile, or original compiler settings.
- No source maps or original TypeScript/source-language files were present in the ASAR inventory.
- Generated local variable names and some module structure remain unrecovered. Webcrack's transformations are static approximations; runtime equivalence was not tested.
- REA's semantic analysis was partial and left substantial unknowns. The package can show implementation details but cannot establish every dynamic path or external-service behavior.

## Static analysis coverage

REA parsed 11 JavaScript files in `clean-source` without parse failures and reported 139 findings. Its application graph remained partial and the semantic graph had 17,056 unresolved observations. These counts describe the analyzer's coverage; they are not evidence of missing application features by themselves and do not prove that the recovered code behaves identically at runtime.

REA also found two BrowserWindow construction sites, two preload entrypoints, two context-bridge APIs, 24 exposed bridge members, and 22 IPC operations. Nine renderer transmissions had matching main-process handlers in the recovered tree. These are static relationships, not proof that every handler is reachable or functions successfully at runtime.

## Additional original-build pass (2026-11-19)

The Electron archive beside the supplied Windows runtime was extracted without modification to `muse-ai-studio-source/recovered-original-build/`. Its SHA-256 is `f14c57c377d70aeca46deb9b23370a6f57be2d371e1a6a35ee9f37d949f67408` (REA Evidence `ev_f6beffd8afb3cbbc432f5175baefc8162e4e975ca9cec05982c3c9038b94c3d4`). This is a byte-faithful extraction of the archive contents, not decompiled original TypeScript or a reconstruction of Electron/Chromium internals.

REA analyzed the archive as a JavaScript application (Evidence `ev_0abb7f69868ee64460c37fa3680bc69f7f576657a8ceeaca92ee1ed759513250`): 16 relevant files, 10 JavaScript files parsed, no parse failures, and 77 findings. The application graph and semantic graph were partial; 43,283 semantic observations remained unresolved. Its summary reports two context-bridge APIs and 24 exposed members, but zero statically matched main-process IPC handlers. That is an analysis limitation/unknown, not proof that the runtime has no handlers.

The shipped activation page's inline script (not included in REA's JavaScript analysis) reads a machine ID through `window.phuongDesktop || window.embongDesktop`, copies the machine ID, pastes a key from the clipboard, opens the Zalo admin and support group, then calls `activateLicense` and displays the result. The shipped links point to Zalo admin `0343000473` and group `zalo.me/g/1vs7twdnjwrczpuoflvi`. These are observations from static page contents; no UI actions or license checks were executed during this pass.

This original archive is older than the customized GumballZ sources. Keep `recovered-original-build/` as the comparison baseline; do not copy it over `clean-source/`, which contains later product and licensing changes.
