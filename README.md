# Recovered readable source

This tree contains the files extracted from the supplied Electron ASAR. Its JavaScript files were passed through Webcrack 2.16.0 to decode obfuscator string tables, simplify recognized control flow, and format the output. `desktop/activation.inline.js` is the script body extracted from `desktop/activation.html` and processed the same way; the original HTML remains in place.

## Reading the tree

- `desktop/main.js`: Electron lifecycle, activation gate, IPC handlers, media file operations, and local server startup
- `desktop/preload.cjs`: narrow renderer bridge to Electron IPC
- `desktop/renderer.js`, `index.html`, `styles.css`: application UI and interactions
- `src/server.js`: local HTTP and OpenAI-compatible API endpoints
- `src/engine.js`, `src/cdp.js`: Muse.ai automation and Chrome DevTools Protocol client
- `src/store.js`: settings, accounts, tasks, cookies, and persistence
- `src/license.js`: machine identity and signed license handling
- `src/tiktok.js`: TikTok account, queue, scheduling, and upload workflow
- `extension/`: extension manifest and popup markup from the package

See [`RECOVERED-LOGIC.md`](RECOVERED-LOGIC.md) for the static architecture summary.

To create a Windows portable executable with the staged JavaScript obfuscated, double-click [`Build-GumballZ.cmd`](Build-GumballZ.cmd). Requirements and limitations are in [`BUILD-AND-RUN.md`](BUILD-AND-RUN.md). The script leaves this readable source tree unchanged and writes the executable into the parent `dist/` folder.

## Recovery limits

These are deobfuscated derivatives of shipped JavaScript, not original authoring files. No source maps or source-language files were present in the supplied package. Webcrack left many generated local identifiers in place; comments, original variable names, types, module boundaries, and build configuration cannot be recovered from this package alone. Some transforms simplify control flow, so behavioral equivalence is unverified. The extension manifest/HTML reference `popup.js`, but that file was not included in the ASAR. The `/admin/extension.zip` route only packages files already present in the extension directory; it does not contain an embedded copy to recover. The packaged `package.json` declares no dependencies or build scripts. This tree therefore needs additional reconstruction and review before it can build or be treated as a complete recreation.

GumballZ AI Studio accepts signed `GumballZ-` activation keys only. The matching Ed25519 private key and issuer tools are in the sibling [`license-issuer`](../license-issuer/README.md) folder; the private key is intentionally outside this build tree.

REA parsed 11 JavaScript files in this tree with no parse failures and recovered 139 static findings. Its application and semantic graph coverage remains partial/unknown; static analysis does not establish runtime equivalence.

No application code was launched during recovery. JavaScript syntax was checked without executing the application.
