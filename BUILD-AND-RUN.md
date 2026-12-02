# Build and run

Double-click `Build-GumballZ.cmd`. It invokes `Build-GumballZ.ps1`, stages a copy of this source under the Windows temporary directory, installs the required build tools, obfuscates the staged JavaScript, and packages a portable Windows x64 `.exe` into `../dist/`. It does not overwrite this source tree. Internet access is needed the first time to download npm packages and Electron.

The builder targets Electron 43.4.0, matching the Electron runtime version read from the supplied app executable. The script keeps the obfuscator conservative around property names, globals, and control flow; obfuscation is not a security boundary and can still expose defects that need runtime checking.

The Windows build disables executable signing/resource editing so it does not need the Windows symbolic-link privilege that caused the earlier build failure. The EXE will be unsigned and may use the generic file icon; the running app still loads its packaged window icon.

## Runtime prerequisites and limits

- The app accepts signed `GumballZ-` keys only. GumballZ AI Studio verifies keys with its embedded public key; the issuer signs them with `license-issuer/private-key.pem`, which the build script does not copy into the app. Keep the private key private.
- Muse generation requires Muse.ai access and a logged-in browser session. The source includes routines to locate/open Chrome and automate Muse prompts and media generation.
- TikTok actions require an authorized TikTok session and a working Chrome installation. Login and CAPTCHA steps may require manual interaction.
- The extension is incomplete in the supplied package: `extension/popup.js` is missing, so the extension ZIP route cannot provide a working popup.
- Build success only means the files were packaged. It does not prove Muse/TikTok service calls or browser automation work. Those flows have not been run against external accounts.

The raw package metadata omitted its build scripts and dependency list. The build script supplies Electron and builder dependencies in a temporary copy; it does not reconstruct missing original source or include the license issuer in the app. GumballZ AI Studio licenses are independent from the vendor's Muse AI Studio licenses.
