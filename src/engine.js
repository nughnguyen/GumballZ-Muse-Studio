"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const os = require("os");
const {
  spawn
} = require("child_process");
const {
  CDPClient,
  getTargets,
  getBrowserWsUrl,
  closeTarget
} = require("./cdp");
const MUSE_URL = "https://muse.ai";
const MUSE_NEW_THREAD = "https://muse.ai/thread/new";
const MODEL_ALIASES = {
  "muse-spark": {
    type: "chat",
    mode: "chat"
  },
  "muse-chat": {
    type: "chat",
    mode: "chat"
  },
  "muse-code": {
    type: "chat",
    mode: "code"
  },
  "gpt-4o": {
    type: "chat",
    mode: "chat"
  },
  "gpt-4o-mini": {
    type: "chat",
    mode: "chat"
  },
  "gpt-4.1": {
    type: "chat",
    mode: "chat"
  },
  "claude-3-5-sonnet-20241022": {
    type: "chat",
    mode: "chat"
  },
  "claude-sonnet-4-20250514": {
    type: "chat",
    mode: "chat"
  },
  "claude-sonnet-4": {
    type: "chat",
    mode: "chat"
  },
  "muse-image": {
    type: "image",
    mode: "create"
  },
  "gpt-image-1": {
    type: "image",
    mode: "create"
  },
  "dall-e-3": {
    type: "image",
    mode: "create"
  },
  "flux-pro": {
    type: "image",
    mode: "create"
  },
  "muse-video": {
    type: "video",
    mode: "create"
  },
  sora: {
    type: "video",
    mode: "create"
  },
  "veo-3": {
    type: "video",
    mode: "create"
  }
};
function resolveModel(_0x23eca4) {
  const _0x15b9f1 = String(_0x23eca4 || "muse-spark").toLowerCase().trim();
  if (MODEL_ALIASES[_0x15b9f1]) {
    return MODEL_ALIASES[_0x15b9f1];
  }
  if (_0x15b9f1.includes("image") || _0x15b9f1.includes("dall") || _0x15b9f1.includes("flux") || _0x15b9f1.includes("draw")) {
    return {
      type: "image",
      mode: "create"
    };
  }
  if (_0x15b9f1.includes("video") || _0x15b9f1.includes("sora") || _0x15b9f1.includes("veo")) {
    return {
      type: "video",
      mode: "create"
    };
  }
  return {
    type: "chat",
    mode: "chat"
  };
}
function findChromeBinary(_0x38a95e = "") {
  if (_0x38a95e && fs.existsSync(_0x38a95e)) {
    return _0x38a95e;
  }
  const _0x427b97 = [process.env.CHROME_BIN, "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe", path.join(process.env.LOCALAPPDATA || "", "Google\\Chrome\\Application\\chrome.exe"), "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe", "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary", "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge", "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser", "/Applications/Chromium.app/Contents/MacOS/Chromium", "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser"].filter(Boolean);
  for (const _0xd4922 of _0x427b97) {
    try {
      if (fs.existsSync(_0xd4922)) {
        return _0xd4922;
      }
    } catch (_0x3c3ca6) {}
  }
  return "";
}
const JS_HYDRATION_STATE = "\n(() => {\n  if (document.readyState !== 'complete') return 'loading';\n  const bodyTxt = document.body ? (document.body.innerText || '') : '';\n  if (\n    !document.querySelector('textarea') &&\n    (document.querySelector('[data-testid=\"native-auth-access-pane\"]') ||\n      bodyTxt.includes('Authentication required') ||\n      /log in to muse|sign in to muse|create an account|continue with google|use another account|đăngs*nhập|tạos*tàis*khoản|tiếps*tụcs*vớis*google/i.test(bodyTxt))\n  ) {\n    return 'logged-out';\n  }\n  const ta = document.querySelector('textarea');\n  if (!ta) return 'no-ta';\n  const h = document.querySelector('[data-hatch-shell-hydration-state]');\n  if (h && h.getAttribute('data-hatch-shell-hydration-state') !== 'hydrated') return 'hydrating';\n  if (bodyTxt.indexOf('Connecting...') !== -1 || bodyTxt.indexOf('Đang kết nối...') !== -1) return 'connecting';\n  if (ta.disabled) return 'input-disabled';\n  return 'ready';\n})()\n";
const JS_SCROLL_BOTTOM = "\n(() => {\n  const els = Array.from(document.querySelectorAll('*')).filter(e => {\n    const s = getComputedStyle(e);\n    return (s.overflowY === 'auto' || s.overflowY === 'scroll') && e.scrollHeight > e.clientHeight + 100;\n  });\n  els.sort((a, b) => b.scrollHeight - a.scrollHeight);\n  if (els[0]) els[0].scrollTop = els[0].scrollHeight;\n  const s = document.scrollingElement || document.body;\n  if (s) s.scrollTop = s.scrollHeight;\n  const ta = document.querySelector('textarea');\n  if (ta) ta.scrollIntoView({ block: 'end' });\n  return 1;\n})()\n";
const JS_GET_ATTACHMENTS = "\n(() => {\n  const list = [];\n  const seen = new Set();\n  function addEl(el, tid) {\n    if (!el || seen.has(el)) return;\n    seen.add(el);\n    if (el.closest('form, [class*=\"chat-user-bubble\"], [class*=\"group/msg\"]')) return;\n    const v = el.querySelector('video') || (el.tagName === 'VIDEO' ? el : null);\n    if (v && v.preload === 'none') {\n      try { v.preload = 'metadata'; } catch (_) {}\n    }\n    const img = el.querySelector('img') || (el.tagName === 'IMG' ? el : null);\n    const isVid = (tid || '').includes('video') || Boolean(v);\n    const primary = isVid ? (v || img) : (img || v);\n    const src = primary ? (primary.currentSrc || primary.src || '') : '';\n    const vDur = (v && Number.isFinite(v.duration) && v.duration > 0) ? Math.round(v.duration * 10) / 10 : 0;\n    if (src && !seen.has(src)) {\n      seen.add(src);\n      list.push({\n        tid: tid || el.getAttribute('data-testid') || (isVid ? 'video' : 'image'),\n        hasVideo: Boolean(v),\n        hasImg: Boolean(img),\n        src,\n        vSrc: v ? (v.currentSrc || v.src || '') : '',\n        iSrc: img ? (img.currentSrc || img.src || '') : '',\n        w: primary ? (primary.videoWidth || primary.naturalWidth || 0) : 0,\n        h: primary ? (primary.videoHeight || primary.naturalHeight || 0) : 0,\n        dur: vDur,\n      });\n    }\n  }\n  document.querySelectorAll('[data-testid^=\"hatch-chat-attachment-presentation-\"]').forEach(a => {\n    addEl(a, a.getAttribute('data-testid'));\n  });\n  document.querySelectorAll('div[class*=\"hatch-agent-bubble-bg\"] img, div[class*=\"hatch-agent-bubble-bg\"] video').forEach(m => {\n    const s = m.currentSrc || m.src || '';\n    if (s && !s.includes('avatar') && !s.includes('emoji')) {\n      addEl(m.parentElement || m, 'agent-media');\n    }\n  });\n  return list;\n})()\n";
function buildProbeVideoDurationJs(_0x3dbf53) {
  return `
(async () => {
  const src = ${JSON.stringify(_0x3dbf53)};
  if (!src) return 0;
  const domVids = Array.from(document.querySelectorAll('video'));
  const existing = domVids.find(v => (v.currentSrc || v.src || '') === src);
  if (existing && Number.isFinite(existing.duration) && existing.duration > 0) {
    return Math.round(existing.duration * 10) / 10;
  }
  return await new Promise((resolve) => {
    const v = document.createElement('video');
    v.preload = 'metadata';
    v.muted = true;
    let done = false;
    const finish = (val) => {
      if (done) return;
      done = true;
      try { v.removeAttribute('src'); v.load(); } catch (_) {}
      resolve(val);
    };
    const timer = setTimeout(() => finish(0), 4000);
    v.onloadedmetadata = () => {
      clearTimeout(timer);
      const d = Number.isFinite(v.duration) && v.duration > 0 ? Math.round(v.duration * 10) / 10 : 0;
      finish(d);
    };
    v.onerror = () => {
      clearTimeout(timer);
      finish(0);
    };
    v.src = src;
  });
})()
`;
}
const JS_POLL_AGENT_STATUS = "\n(() => {\n  const scope = document.querySelector('main, [class*=\"chat-scroll\"], [class*=\"hatch-chat-scroll\"]') || document.body;\n  if (!scope) {\n    return { cnt: 0, total: 0, txt: '', stop: false, tail: '', statusStep: '', productTitle: '' };\n  }\n  const bs = Array.from(scope.querySelectorAll('div[class*=\"hatch-chat-groupable-bubble\"]'))\n    .filter(b => /hatch-agent-bubble-bg/.test(b.className || ''));\n  const nonEmpty = bs.filter(b => (b.innerText || '').trim().length > 0);\n  const lastTxt = nonEmpty.length ? (nonEmpty[nonEmpty.length - 1].innerText || '').trim() : '';\n  let productTitle = '';\n  for (const b of nonEmpty) {\n    const t = b.innerText || '';\n    const m = t.match(/\\[\\[?\\s*PRODUCT_TITLE\\s*:\\s*([^\\]\\n]+?)\\s*\\]?\\]/i);\n    if (m && m[1]) {\n      productTitle = m[1].trim();\n    }\n  }\n  const statusEl = document.querySelector('[data-testid=\"hatch-status-panel-sliding-surface\"]');\n  const statusHasSpinner = Boolean(\n    statusEl &&\n      statusEl.querySelector(\n        '.animate-spin, svg.animate-spin, [role=\"progressbar\"], [data-testid*=\"loading\" i], [data-testid*=\"spinner\" i]'\n      )\n  );\n  const hasStop = Boolean(\n    document.querySelector('[data-testid=\"hatch-composer-stop-button\"]') ||\n    document.querySelector('button[aria-label*=\"Stop\" i]') ||\n    document.querySelector('button[aria-label*=\"停止\"]') ||\n    document.querySelector('button[aria-label*=\"Dừng\" i]') ||\n    document.querySelector('button[aria-label*=\"Ngừng\" i]') ||\n    statusHasSpinner\n  );\n  const statusLines = statusEl\n    ? (statusEl.innerText || '')\n        .split('\\n')\n        .map(s => s.trim())\n        .filter(Boolean)\n    : [];\n  let statusStep = '';\n  if (statusLines.length > 1) {\n    const filtered = statusLines.filter(l => l !== 'Muse' && l !== '🎬' && l !== 'Today');\n    statusStep = filtered.slice(0, 2).join(' · ');\n  }\n  const tail = document.body ? (document.body.innerText || '').slice(-700) : '';\n  return {\n    cnt: nonEmpty.length,\n    total: bs.length,\n    txt: lastTxt,\n    stop: hasStop,\n    statusStep,\n    tail,\n    productTitle,\n  };\n})()\n";
const JS_CLEAR_ATTACHMENTS = "\n(() => {\n  const btns = Array.from(document.querySelectorAll('button[aria-label]')).filter(b => {\n    const al = b.getAttribute('aria-label') || '';\n    return /remove\\s*attachment|移除附件|删除附件|移除|删除|xóa\\s*(?:file|tệp|ảnh|đính\\s*kèm)?|gỡ\\s*(?:file|tệp|ảnh|đính\\s*kèm)?|hủy/i.test(al);\n  });\n  btns.forEach(b => b.click());\n  Array.from(document.querySelectorAll('input[type=\"file\"]')).forEach(inp => { inp.value = ''; });\n  return btns.length;\n})()\n";
function buildInjectAttachmentsJs(_0x36605d) {
  return `
(() => {
  try {
    const rawItems = ${JSON.stringify(_0x36605d)};
    const inputs = Array.from(document.querySelectorAll('input[type="file"]'));
    if (!inputs.length) return { ok: false, err: 'no-file-input' };
    const ov = document.querySelector('[data-testid="hatch-composer-placeholder-overlay"]');
    const composer = ov ? ov.closest('form') : null;
    let input = null;
    if (composer) {
      input = inputs.find(x => composer.contains(x)) || null;
    }
    if (!input) {
      input = inputs.find(x => !x.closest('[class*="chat-user-bubble"], [class*="group/msg"]')) || inputs[0];
    }
    if (!input.getAttribute('accept')) input.setAttribute('accept', 'image/*');
    input.multiple = true;

    const dt = new DataTransfer();
    rawItems.forEach((item, idx) => {
      const byteChars = atob(item.b64);
      const bytes = new Uint8Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) bytes[i] = byteChars.charCodeAt(i);
      const mime = item.mime || 'image/png';
      const blob = new Blob([bytes], { type: mime });
      let ext = (mime.split('/')[1] || 'png').toLowerCase();
      if (ext === 'jpeg') ext = 'jpg';
      const fileName = item.name || ('reference_' + (idx + 1) + '.' + ext);
      const file = new File([blob], fileName, { type: mime });
      dt.items.add(file);
    });

    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    input.dispatchEvent(new Event('input', { bubbles: true }));
    return { ok: true, count: rawItems.length };
  } catch (e) {
    return { ok: false, err: String(e) };
  }
})()
`;
}
function buildPrepareMediaChunksJs(_0x5aec23, _0x44993f) {
  return `
(async () => {
  try {
    const u = ${JSON.stringify(_0x5aec23)};
    const key = ${JSON.stringify(_0x44993f)};
    if (!u) return { ok: false, err: 'no-media-src' };
    window.__emHungMediaStore = window.__emHungMediaStore || {};
    if (u.startsWith('data:')) {
      const idx = u.indexOf(',');
      const meta = u.slice(0, idx);
      const b64 = u.slice(idx + 1);
      const mime = (meta.split(';')[0] || 'data:image/png').replace('data:', '');
      window.__emHungMediaStore[key] = b64;
      return { ok: true, mime, size: Math.floor(b64.length * 0.75), b64Len: b64.length, url: u };
    }
    const r = await fetch(u);
    if (!r.ok) return { ok: false, err: 'media-http-' + r.status };
    const b = await r.blob();
    const ab = await b.arrayBuffer();
    const bytes = new Uint8Array(ab);
    let s = '';
    for (let i = 0; i < bytes.length; i += 65536) {
      s += String.fromCharCode.apply(null, bytes.subarray(i, i + 65536));
    }
    const b64 = btoa(s);
    window.__emHungMediaStore[key] = b64;
    return { ok: true, mime: b.type || '', size: b.size, b64Len: b64.length, url: u };
  } catch (e) {
    return { ok: false, err: String(e) };
  }
})()
`;
}
class MuseEngine {
  constructor(_0x51f392, _0x17c06f = {}) {
    this.store = _0x51f392;
    this.cdpHost = _0x17c06f.cdpHost || process.env.CDP_HOST || "127.0.0.1";
    this.cdpPort = Number(_0x17c06f.cdpPort || process.env.CDP_PORT || 9225);
    this.chromeBin = _0x17c06f.chromeBin || process.env.CHROME_BIN || "";
    this.chromeUserData = path.join(this.store.dataDir, "chrome-visible-profile");
    this.chromeProfilesRoot = path.join(this.store.dataDir, "chrome-profiles");
    this.downloadDir = path.join(this.store.dataDir, "downloads");
    fs.mkdirSync(this.downloadDir, {
      recursive: true
    });
    fs.mkdirSync(this.chromeProfilesRoot, {
      recursive: true
    });
    this.chromeProc = null;
    this._chromeLaunchPromise = null;
    this._chromeLaunchPromises = new Map();
    this.knownCdpPorts = new Set([this.cdpPort]);
    this.pendingLoginPorts = new Set();
    this._openTabChain = Promise.resolve();
    this._accountSendChains = new Map();
    this.activeCount = 0;
    this.busyTabIds = new Set();
    this.usedGridSlots = new Map();
    this._autoCloseChromeTimer = null;
    this.lastBrowserSyncAt = 0;
    this.keepaliveRunning = false;
    this.keepaliveTimer = null;
    this.logs = [];
  }
  _getProfileDirForPort(_0x5c2c98 = null) {
    const _0x2d954a = Number(_0x5c2c98 || this.cdpPort);
    if (_0x2d954a === this.cdpPort) {
      return this.chromeUserData;
    }
    return path.join(this.chromeProfilesRoot, `profile_${_0x2d954a}`);
  }
  _getPortForAccount(_0x1ff29b = null) {
    if (_0x1ff29b && Number(_0x1ff29b.cdp_port) > 0) {
      return Number(_0x1ff29b.cdp_port);
    }
    return this.cdpPort;
  }
  _getAllKnownPorts() {
    const _0xedb163 = new Set([this.cdpPort]);
    for (const _0x4f0033 of this.store.accounts || []) {
      if (_0x4f0033 && Number(_0x4f0033.cdp_port) > 0) {
        _0xedb163.add(Number(_0x4f0033.cdp_port));
      }
    }
    for (const _0x55f109 of this.knownCdpPorts) {
      if (Number(_0x55f109) > 0) {
        _0xedb163.add(Number(_0x55f109));
      }
    }
    for (const _0x33619d of this.pendingLoginPorts) {
      if (Number(_0x33619d) > 0) {
        _0xedb163.add(Number(_0x33619d));
      }
    }
    return Array.from(_0xedb163).sort((_0x64e71a, _0x260abb) => _0x64e71a - _0x260abb);
  }
  _withOpenTabLock(_0x4948c3) {
    const _0xa6e4be = this._openTabChain.then(() => _0x4948c3());
    this._openTabChain = _0xa6e4be.catch(() => {});
    return _0xa6e4be;
  }
  _withAccountSendLock(_0x1d1a9d, _0xe31eaa) {
    const _0x1b5e3b = String(_0x1d1a9d || "default");
    const _0x3bc3cb = this._accountSendChains.get(_0x1b5e3b) || Promise.resolve();
    const _0x40c372 = _0x3bc3cb.then(() => _0xe31eaa());
    this._accountSendChains.set(_0x1b5e3b, _0x40c372.catch(() => {}));
    return _0x40c372;
  }
  log(_0x33b317, _0x1a83b7 = "info") {
    const _0x421aad = {
      time: new Date().toISOString(),
      level: _0x1a83b7,
      message: String(_0x33b317)
    };
    this.logs.push(_0x421aad);
    if (this.logs.length > 300) {
      this.logs.shift();
    }
    console.log(`[MuseEngine][${_0x1a83b7.toUpperCase()}] ${_0x33b317}`);
  }
  getLogs(_0x3e56ca = 100) {
    return this.logs.slice(-_0x3e56ca).reverse();
  }
  async isChromeAlive(_0x1517cb = null) {
    if (_0x1517cb !== null && _0x1517cb !== undefined) {
      try {
        await getTargets(this.cdpHost, Number(_0x1517cb));
        return true;
      } catch (_0x4e18d4) {
        return false;
      }
    }
    try {
      await getTargets(this.cdpHost, this.cdpPort);
      return true;
    } catch (_0x55d355) {
      for (const _0x297b00 of this._getAllKnownPorts()) {
        if (_0x297b00 === this.cdpPort) {
          continue;
        }
        try {
          await getTargets(this.cdpHost, _0x297b00);
          return true;
        } catch (_0x361119) {}
      }
      return false;
    }
  }
  async ensureChrome(_0x5e56e8 = true, _0x12830b = null, _0x56736c = null) {
    if (this._autoCloseChromeTimer) {
      clearTimeout(this._autoCloseChromeTimer);
      this._autoCloseChromeTimer = null;
    }
    const _0x48b8ce = Number(_0x12830b || this.cdpPort);
    this.knownCdpPorts.add(_0x48b8ce);
    const _0xaac7 = this._chromeLaunchPromises.get(_0x48b8ce);
    if (_0xaac7) {
      return _0xaac7;
    }
    const _0x204e96 = this._ensureChromeInternal(_0x5e56e8, _0x48b8ce, _0x56736c).finally(() => {
      this._chromeLaunchPromises.delete(_0x48b8ce);
      if (_0x48b8ce === this.cdpPort) {
        this._chromeLaunchPromise = null;
      }
    });
    this._chromeLaunchPromises.set(_0x48b8ce, _0x204e96);
    if (_0x48b8ce === this.cdpPort) {
      this._chromeLaunchPromise = _0x204e96;
    }
    return _0x204e96;
  }
  async _ensureChromeInternal(_0x5ebffc = false, _0x17649c = this.cdpPort, _0x3e5a25 = null) {
    const _0x5430b6 = Number(_0x17649c || this.cdpPort);
    const _0x2d2513 = this._getProfileDirForPort(_0x5430b6);
    if (await this.isChromeAlive(_0x5430b6)) {
      return true;
    }
    const _0x166ef8 = findChromeBinary(this.chromeBin);
    if (!_0x166ef8) {
      throw new Error("Không tìm thấy Google Chrome hoặc Microsoft Edge trên máy. Vui lòng cài đặt Chrome.");
    }
    fs.mkdirSync(_0x2d2513, {
      recursive: true
    });
    for (const _0x1b9036 of ["SingletonLock", "SingletonSocket", "SingletonCookie"]) {
      const _0x5e39a3 = path.join(_0x2d2513, _0x1b9036);
      try {
        if (fs.existsSync(_0x5e39a3)) {
          fs.unlinkSync(_0x5e39a3);
        }
      } catch (_0x5ba71b) {}
    }
    const _0x3bf57f = Boolean(_0x5ebffc) || Boolean(this.store.settings && this.store.settings.showChromeWindow !== false);
    const _0x581071 = _0x3e5a25 !== null ? Number(_0x3e5a25) : Math.max(0, _0x5430b6 - this.cdpPort);
    const _0x390121 = this._getCompactGridBounds(_0x581071, _0x3bf57f);
    const _0x729306 = [`--remote-debugging-port=${_0x5430b6}`, "--remote-allow-origins=*", `--user-data-dir=${_0x2d2513}`, "--no-first-run", "--no-default-browser-check", "--simulate-outdated-no-au=Tue, 31 Dec 2099 23:59:59 GMT", "--disable-component-update", "--disable-background-networking", "--disable-default-apps", "--no-service-autorun", "--autoplay-policy=no-user-gesture-required", "--disable-blink-features=AutomationControlled", "--disable-dev-shm-usage", "--disable-background-timer-throttling", "--disable-backgrounding-occluded-windows", "--disable-renderer-backgrounding", "--disable-features=CalculateNativeWinOcclusion,IntensiveWakeUpThrottling,OutdatedBuildDetector,ChromeWhatsNewUI,Translate", `--window-size=${_0x390121.width},${_0x390121.height}`, `--window-position=${_0x390121.left},${_0x390121.top}`];
    _0x729306.push(MUSE_URL);
    this.log(`Đang mở trình duyệt Chrome (${_0x3bf57f ? "Chế độ Gọn Nhỏ" : "Chế độ Ẩn Chạy Ngầm"}) tại cổng ${_0x5430b6}...`);
    const _0x2c7447 = spawn(_0x166ef8, _0x729306, {
      detached: true,
      stdio: "ignore",
      windowsHide: false
    });
    _0x2c7447.unref();
    if (_0x5430b6 === this.cdpPort) {
      this.chromeProc = _0x2c7447;
    }
    for (let _0x5aca32 = 0; _0x5aca32 < 35; _0x5aca32 += 1) {
      await new Promise(_0x2a8984 => setTimeout(_0x2a8984, 500));
      if (await this.isChromeAlive(_0x5430b6)) {
        if (!_0x3bf57f) {
          this.hideChromeWindows({
            saveSetting: false
          }).catch(() => {});
        }
        this.log(`Đã mở và kết nối Chrome CDP (cổng ${_0x5430b6}) thành công!`);
        return true;
      }
    }
    throw new Error(`Không thể kết nối Chrome CDP trên cổng ${_0x5430b6}`);
  }
  _getCompactGridBounds(_0x308fbc = 0, _0x2dfbf1 = true) {
    if (!_0x2dfbf1) {
      return {
        left: -3200,
        top: 0,
        width: 440,
        height: 350,
        windowState: "normal"
      };
    }
    const _0x4ed057 = _0x308fbc % 5;
    const _0x2bbc36 = Math.floor(_0x308fbc / 5) % 4;
    const _0x341cd9 = Math.floor(_0x308fbc / 20) * 24;
    return {
      left: 12 + _0x4ed057 * 480 + _0x341cd9,
      top: 15 + _0x2bbc36 * 380 + _0x341cd9,
      width: 480,
      height: 380,
      windowState: "normal"
    };
  }
  async _setChromeWin32Visibility(_0x218e0b = true, _0x87d695 = null) {
    if (process.platform !== "win32") {
      return;
    }
    const _0x4ced7e = _0x87d695 ? `--remote-debugging-port=${Number(_0x87d695)}` : "--remote-debugging-port=92";
    const _0x42c31c = _0x218e0b ? "$true" : "$false";
    const _0x415b6e = `
\$code = @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
public class Win32Show {
  public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);
  [DllImport("user32.dll")] public static extern bool ShowWindowAsync(IntPtr hWnd, int nCmdShow);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern IntPtr GetWindow(IntPtr hWnd, uint uCmd);
  [DllImport("user32.dll")] public static extern int GetWindowLong(IntPtr hWnd, int nIndex);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr hWnd, out RECT lpRect);
  [DllImport("user32.dll", CharSet = CharSet.Auto)] public static extern int GetClassName(IntPtr hWnd, StringBuilder lpClassName, int nMaxCount);
  [DllImport("user32.dll")] public static extern int GetWindowTextLength(IntPtr hWnd);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left, Top, Right, Bottom; }

  public static void ToggleForPids(int[] pids, bool visible) {
    if (pids == null || pids.Length == 0) return;
    var pidSet = new HashSet<uint>();
    foreach (int p in pids) { if (p > 0) pidSet.Add((uint)p); }
    EnumWindows((hWnd, lParam) => {
      uint pid = 0;
      GetWindowThreadProcessId(hWnd, out pid);
      if (!pidSet.Contains(pid)) return true;
      var cls = new StringBuilder(64);
      GetClassName(hWnd, cls, 64);
      if (cls.ToString() != "Chrome_WidgetWin_1") return true;
      if (GetWindow(hWnd, 4) != IntPtr.Zero) return true;
      RECT r;
      GetWindowRect(hWnd, out r);
      if ((r.Right - r.Left) < 80 || (r.Bottom - r.Top) < 80) return true;
      int style = GetWindowLong(hWnd, -16);
      bool isTopBrowser = ((style & 0x00C00000) == 0x00C00000) || GetWindowTextLength(hWnd) > 0;
      if (!isTopBrowser) return true;
      if (visible) {
        ShowWindowAsync(hWnd, 9);
        ShowWindowAsync(hWnd, 5);
        SetForegroundWindow(hWnd);
      } else {
        ShowWindowAsync(hWnd, 0);
      }
      return true;
    }, IntPtr.Zero);
  }
}
'@
Add-Type -TypeDefinition \$code -ErrorAction SilentlyContinue
\$portStr = "${_0x4ced7e}"
\$pids = @(Get-CimInstance Win32_Process -Filter "Name = 'chrome.exe' OR Name = 'msedge.exe' OR Name = 'brave.exe'" -ErrorAction SilentlyContinue | Where-Object { \$_.CommandLine -like "*\$portStr*" } | ForEach-Object { [int]\$_.ProcessId })
[Win32Show]::ToggleForPids([int[]]\$pids, ${_0x42c31c})
`;
    return new Promise(_0x43924e => {
      const _0x4290d4 = spawn("powershell.exe", ["-NoProfile", "-NonInteractive", "-WindowStyle", "Hidden", "-Command", _0x415b6e], {
        stdio: "ignore",
        windowsHide: true
      });
      _0x4290d4.on("close", () => _0x43924e());
      _0x4290d4.on("error", () => _0x43924e());
      setTimeout(() => _0x43924e(), 3000);
    });
  }
  async bringChromeToFront({
    saveSetting = true,
    targetPort = null
  } = {}) {
    if (saveSetting) {
      this.store.saveSettings({
        showChromeWindow: true
      });
    }
    try {
      await this._setChromeWin32Visibility(true, targetPort);
      const _0x208250 = targetPort ? [Number(targetPort)] : this._getAllKnownPorts();
      let _0x3a5925 = targetPort ? Math.max(0, Number(targetPort) - this.cdpPort) : 0;
      for (const _0x44d604 of _0x208250) {
        let _0x11fc2b = [];
        try {
          _0x11fc2b = await getTargets(this.cdpHost, _0x44d604);
        } catch (_0x594377) {
          continue;
        }
        const _0x30080a = _0x11fc2b.filter(_0x115d0f => _0x115d0f.type === "page" && _0x115d0f.webSocketDebuggerUrl);
        const _0xcfa64 = _0x30080a.filter(_0x13baa2 => (_0x13baa2.url || "").includes("muse.ai"));
        const _0x474df9 = _0xcfa64.length > 0 ? _0xcfa64 : _0x30080a;
        const _0x4b91de = new Set();
        for (let _0x1089d5 = 0; _0x1089d5 < _0x474df9.length; _0x1089d5 += 1) {
          const _0x4455a2 = _0x474df9[_0x1089d5];
          const _0x3d5528 = new CDPClient(_0x4455a2.webSocketDebuggerUrl);
          await _0x3d5528.connect(4000).catch(() => {});
          try {
            const _0x180ddb = await _0x3d5528.send("Browser.getWindowForTarget", {
              targetId: _0x4455a2.id
            }).catch(() => null);
            if (_0x180ddb && _0x180ddb.windowId && !_0x4b91de.has(_0x180ddb.windowId)) {
              _0x4b91de.add(_0x180ddb.windowId);
              const _0x1d81ab = this._getCompactGridBounds(_0x3a5925, true);
              _0x3a5925 += 1;
              await _0x3d5528.send("Browser.setWindowBounds", {
                windowId: _0x180ddb.windowId,
                bounds: {
                  windowState: "normal"
                }
              }).catch(() => {});
              await _0x3d5528.send("Browser.setWindowBounds", {
                windowId: _0x180ddb.windowId,
                bounds: _0x1d81ab
              }).catch(() => {});
            }
            await _0x3d5528.send("Emulation.setFocusEmulationEnabled", {
              enabled: true
            }).catch(() => {});
            await _0x3d5528.send("Page.bringToFront").catch(() => {});
          } finally {
            await _0x3d5528.close();
          }
        }
      }
    } catch (_0x51f339) {}
  }
  async hideChromeWindows({
    saveSetting = true
  } = {}) {
    if (saveSetting) {
      this.store.saveSettings({
        showChromeWindow: false
      });
    }
    try {
      const _0x1bca8e = this._getAllKnownPorts();
      let _0x40b0a7 = 0;
      for (const _0xd72238 of _0x1bca8e) {
        let _0x3f20b0 = [];
        try {
          _0x3f20b0 = await getTargets(this.cdpHost, _0xd72238);
        } catch (_0x180d97) {
          continue;
        }
        const _0x69b88e = _0x3f20b0.filter(_0x5bdd44 => _0x5bdd44.type === "page" && _0x5bdd44.webSocketDebuggerUrl);
        const _0x300ce9 = new Set();
        for (let _0x1b13de = 0; _0x1b13de < _0x69b88e.length; _0x1b13de += 1) {
          const _0x3f6e11 = _0x69b88e[_0x1b13de];
          const _0x221628 = new CDPClient(_0x3f6e11.webSocketDebuggerUrl);
          await _0x221628.connect(3500).catch(() => {});
          try {
            await _0x221628.send("Emulation.setFocusEmulationEnabled", {
              enabled: true
            }).catch(() => {});
            await _0x221628.send("Page.setWebLifecycleState", {
              state: "active"
            }).catch(() => {});
            const _0x567427 = await _0x221628.send("Browser.getWindowForTarget", {
              targetId: _0x3f6e11.id
            }).catch(() => null);
            if (_0x567427 && _0x567427.windowId && !_0x300ce9.has(_0x567427.windowId)) {
              _0x300ce9.add(_0x567427.windowId);
              await _0x221628.send("Browser.setWindowBounds", {
                windowId: _0x567427.windowId,
                bounds: {
                  windowState: "normal"
                }
              }).catch(() => {});
              await _0x221628.send("Browser.setWindowBounds", {
                windowId: _0x567427.windowId,
                bounds: this._getCompactGridBounds(_0x40b0a7, false)
              }).catch(() => {});
              _0x40b0a7 += 1;
            }
          } finally {
            await _0x221628.close();
          }
        }
      }
      await this._setChromeWin32Visibility(false);
      this.log("Đã ẩn toàn bộ cửa sổ Chrome khỏi màn hình (vẫn chạy ngầm 100% tốc độ).");
    } catch (_0x30d76c) {}
  }
  _scheduleAutoCloseChrome(_0x418ada = 1200) {
    if (this._autoCloseChromeTimer) {
      clearTimeout(this._autoCloseChromeTimer);
    }
    this._autoCloseChromeTimer = setTimeout(() => {
      this._autoCloseChromeTimer = null;
      if (this.activeCount === 0 && this.busyTabIds.size === 0) {
        this.closeAllChromeBrowsers().catch(() => {});
      }
    }, _0x418ada);
  }
  async closeAllChromeBrowsers({
    targetPort = null
  } = {}) {
    if (!targetPort && (this.activeCount > 0 || this.busyTabIds.size > 0)) {
      return {
        ok: true,
        closed: false,
        busy: true
      };
    }
    const _0x432cbf = targetPort ? [Number(targetPort)] : this._getAllKnownPorts();
    let _0x24635b = false;
    for (const _0x100687 of _0x432cbf) {
      if (this.pendingLoginPorts.has(_0x100687)) {
        continue;
      }
      const _0x4cf496 = Array.from(this.busyTabIds).filter(_0x33bb58 => String(_0x33bb58).startsWith(`${_0x100687}:`)).length;
      if (_0x4cf496 > 0) {
        continue;
      }
      const _0x658b5a = await this.isChromeAlive(_0x100687);
      if (!_0x658b5a) {
        continue;
      }
      _0x24635b = true;
      try {
        const _0x3721ef = await getBrowserWsUrl(this.cdpHost, _0x100687).catch(() => null);
        if (_0x3721ef) {
          const _0x17abb7 = new CDPClient(_0x3721ef);
          await _0x17abb7.connect(2500).catch(() => {});
          try {
            await _0x17abb7.send("Browser.close").catch(() => {});
          } finally {
            await _0x17abb7.close();
          }
        }
      } catch (_0x162294) {}
      try {
        const _0x1a2faf = await getTargets(this.cdpHost, _0x100687).catch(() => []);
        const _0x2b0309 = _0x1a2faf.filter(_0x38a97f => _0x38a97f.type === "page");
        for (const _0xec018a of _0x2b0309) {
          await closeTarget(this.cdpHost, _0x100687, _0xec018a.id).catch(() => {});
        }
      } catch (_0x2bc438) {}
      await new Promise(_0x18474e => setTimeout(_0x18474e, 450));
      if (process.platform === "win32" && (await this.isChromeAlive(_0x100687))) {
        await new Promise(_0xd40732 => {
          const _0x2b0ebc = `Get-CimInstance Win32_Process -Filter "Name = 'chrome.exe'" -ErrorAction SilentlyContinue | Where-Object { \$_.CommandLine -like '*--remote-debugging-port=${_0x100687}*' } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force -ErrorAction SilentlyContinue }`;
          const _0x1004a1 = spawn("powershell.exe", ["-NoProfile", "-NonInteractive", "-WindowStyle", "Hidden", "-Command", _0x2b0ebc], {
            stdio: "ignore",
            windowsHide: true
          });
          _0x1004a1.on("close", () => _0xd40732());
          _0x1004a1.on("error", () => _0xd40732());
          setTimeout(() => _0xd40732(), 2000);
        });
      }
    }
    if (_0x24635b) {
      this.usedGridSlots.clear();
      this.log("Đã tự động đóng Chrome sau khi hoàn tất tiến trình tạo Video.");
    }
    return {
      ok: true,
      closed: _0x24635b
    };
  }
  async _syncSinglePortSession(_0x32911b, {
    force = false
  } = {}) {
    try {
      const _0x5ca68f = await getTargets(this.cdpHost, _0x32911b);
      const _0x118e7d = _0x5ca68f.find(_0x4e2cdd => {
        const _0x24f47c = String(_0x4e2cdd.url || "");
        return _0x4e2cdd.type === "page" && _0x4e2cdd.webSocketDebuggerUrl && _0x24f47c.startsWith("https://muse.ai") && !_0x24f47c.includes("/oidc/") && !_0x24f47c.includes("/access") && !_0x24f47c.includes("aymh") && !this.busyTabIds.has(_0x4e2cdd.id) && !this.busyTabIds.has(`${_0x32911b}:${_0x4e2cdd.id}`);
      });
      if (!_0x118e7d) {
        return null;
      }
      const _0x3d45f8 = new CDPClient(_0x118e7d.webSocketDebuggerUrl);
      await _0x3d45f8.connect();
      try {
        await _0x3d45f8.send("Network.enable");
        const _0x541fb9 = await _0x3d45f8.send("Network.getCookies", {
          urls: ["https://muse.ai", "https://www.muse.ai"]
        });
        const _0x217d82 = (_0x541fb9.cookies || []).filter(_0x27cf60 => String(_0x27cf60.domain || "").includes("muse.ai"));
        const _0x52ab75 = _0x217d82.find(_0x2d22bd => _0x2d22bd.name === "hatch_sess" && _0x2d22bd.value);
        if (!_0x52ab75) {
          return null;
        }
        const _0x504308 = this.store.accounts.find(_0x2a877c => (_0x2a877c.cookies || []).some(_0x406dc7 => _0x406dc7.name === "hatch_sess" && _0x406dc7.value === _0x52ab75.value));
        if (_0x504308 && _0x504308.status === "live" && !force) {
          this.store.updateAccountCookies(_0x504308.id, _0x217d82);
          return {
            ok: true,
            account: _0x504308
          };
        }
        await _0x3d45f8.send("Runtime.enable");
        const _0x486aef = await _0x3d45f8.evaluate("\n          (async () => {\n            try {\n              const href = String(location.href || '');\n              if (\n                href.includes('auth.muse.ai') ||\n                href.includes('aymh') ||\n                href.includes('/oidc/') ||\n                href.includes('/access') ||\n                document.querySelector('[data-testid=\"native-auth-access-pane\"]')\n              ) {\n                return { ok: false, loginPage: true };\n              }\n              const r1 = await fetch('https://muse.ai/api/session', { credentials: 'include' });\n              if (!r1.ok) return { ok: false, status: r1.status };\n              const d1 = await r1.json();\n              const email = d1?.email || d1?.user?.email || d1?.user?.username || '';\n              return {\n                ok: Boolean(d1 && d1.status === 'assigned'),\n                vm_state: d1?.vm_state || 'RUNNING',\n                email\n              };\n            } catch (e) {\n              return { ok: false, error: String(e) };\n            }\n          })()\n          ", true, 8000);
        if (!_0x486aef || !_0x486aef.ok) {
          return null;
        }
        const _0x4b83e1 = await _0x3d45f8.send("Network.getCookies", {
          urls: ["https://muse.ai", "https://www.muse.ai"]
        });
        const _0x31b087 = (_0x4b83e1.cookies || []).filter(_0x25f9bc => String(_0x25f9bc.domain || "").includes("muse.ai"));
        const _0x46bec5 = (_0x31b087.length ? _0x31b087 : _0x217d82).map(_0x9843d8 => ({
          name: _0x9843d8.name,
          value: _0x9843d8.value,
          domain: _0x9843d8.domain || (String(_0x9843d8.name).startsWith("hatch_native_auth_") || _0x9843d8.name === "theme" ? "muse.ai" : ".muse.ai"),
          path: _0x9843d8.path || "/",
          secure: _0x9843d8.secure !== undefined ? Boolean(_0x9843d8.secure) : true,
          httpOnly: Boolean(_0x9843d8.httpOnly),
          sameSite: _0x9843d8.sameSite || "Lax",
          expires: Number(_0x9843d8.expires || 0)
        }));
        if (_0x504308) {
          this.store.updateAccountCookies(_0x504308.id, _0x46bec5, _0x486aef.email || "", _0x486aef.vm_state || "RUNNING");
          this.store.markLive(_0x504308.id, {
            vm_state: _0x486aef.vm_state || "RUNNING"
          });
          return {
            ok: true,
            account: _0x504308
          };
        }
        const {
          account: _0xaed0cd,
          isNew: _0x27c80e
        } = this.store.addAccount("", _0x46bec5, _0x486aef.email || "", {
          cdpPort: _0x32911b,
          forceNew: true
        });
        this.store.markLive(_0xaed0cd.id, {
          vm_state: _0x486aef.vm_state || "RUNNING"
        });
        this.log(`[🟢 LIVE] Đã tự động đồng bộ phiên đăng nhập trên Chrome (cổng ${_0x32911b}) vào [${_0xaed0cd.name}] (${_0x46bec5.length} cookies)`);
        return {
          ok: true,
          isNew: _0x27c80e,
          account: _0xaed0cd
        };
      } finally {
        await _0x3d45f8.close();
      }
    } catch (_0x48bf20) {
      return null;
    }
  }
  async syncActiveBrowserSession({
    force = false
  } = {}) {
    if (!force && Date.now() - this.lastBrowserSyncAt < 8000) {
      return null;
    }
    if (this.activeCount > 0 || this.keepaliveRunning) {
      return null;
    }
    this.lastBrowserSyncAt = Date.now();
    let _0x59894a = null;
    for (const _0x4b2316 of this._getAllKnownPorts()) {
      if (!force && this.pendingLoginPorts.has(_0x4b2316)) {
        continue;
      }
      const _0x11c8c0 = await this._syncSinglePortSession(_0x4b2316, {
        force: force
      });
      if (_0x11c8c0 && _0x11c8c0.ok) {
        _0x59894a = _0x11c8c0;
      }
    }
    return _0x59894a;
  }
  async loginWithBrowser({
    accountName = "",
    accountId = "",
    forceNewProfile = false,
    slotOffset = 0,
    timeoutSec = 240
  } = {}) {
    const _0x6eedb0 = accountId ? this.store.getAccount(accountId) : null;
    if (!_0x6eedb0 && !this.pendingLoginPorts.has(this.cdpPort)) {
      await this._syncSinglePortSession(this.cdpPort, {
        force: true
      }).catch(() => null);
    }
    let _0xecec1a = this.cdpPort;
    const _0x2a4071 = !_0x6eedb0;
    if (_0x6eedb0) {
      _0xecec1a = this._getPortForAccount(_0x6eedb0);
    } else {
      const _0x379a95 = this.store.accounts.some(_0x486bb => Number(_0x486bb.cdp_port || this.cdpPort) === this.cdpPort);
      if (!forceNewProfile && this.store.accounts.length === 0 && !_0x379a95 && !this.pendingLoginPorts.has(this.cdpPort)) {
        _0xecec1a = this.cdpPort;
      } else {
        _0xecec1a = this.store.allocateNextCdpPort(this.cdpPort, this.pendingLoginPorts);
      }
    }
    this.pendingLoginPorts.add(_0xecec1a);
    this.knownCdpPorts.add(_0xecec1a);
    const _0x33dda5 = Math.max(0, _0xecec1a - this.cdpPort + Number(slotOffset || 0));
    let _0x1ef561 = null;
    try {
      await this.ensureChrome(true, _0xecec1a, _0x33dda5);
      await this.bringChromeToFront({
        saveSetting: true,
        targetPort: _0xecec1a
      });
      const _0xaa22ee = await getTargets(this.cdpHost, _0xecec1a);
      let _0x380bdb = _0xaa22ee.find(_0x30bb6c => _0x30bb6c.type === "page" && _0x30bb6c.webSocketDebuggerUrl && ((_0x30bb6c.url || "").includes("muse.ai") || (_0x30bb6c.url || "").includes("meta.com") || (_0x30bb6c.url || "").includes("facebook.com") || (_0x30bb6c.url || "").includes("instagram.com") || (_0x30bb6c.url || "").includes("accounts.google.com"))) || _0xaa22ee.find(_0x56e109 => _0x56e109.type === "page" && _0x56e109.webSocketDebuggerUrl);
      if (!_0x380bdb || !_0x380bdb.webSocketDebuggerUrl) {
        throw new Error(`Không tìm thấy tab Muse.ai trong cửa sổ Chrome (cổng ${_0xecec1a}).`);
      }
      _0x1ef561 = new CDPClient(_0x380bdb.webSocketDebuggerUrl);
      await _0x1ef561.connect();
      await _0x1ef561.send("Page.enable");
      await _0x1ef561.send("Network.enable");
      await _0x1ef561.send("Runtime.enable");
      await _0x1ef561.send("Page.bringToFront");
      try {
        const _0x3f8467 = await _0x1ef561.send("Browser.getWindowForTarget", {
          targetId: _0x380bdb.id
        });
        if (_0x3f8467 && _0x3f8467.windowId) {
          await _0x1ef561.send("Browser.setWindowBounds", {
            windowId: _0x3f8467.windowId,
            bounds: {
              windowState: "normal"
            }
          }).catch(() => {});
          await _0x1ef561.send("Browser.setWindowBounds", {
            windowId: _0x3f8467.windowId,
            bounds: this._getCompactGridBounds(_0x33dda5, true)
          }).catch(() => {});
        }
      } catch (_0x3b6480) {}
      const _0x552fd3 = await _0x1ef561.send("Network.getCookies", {
        urls: ["https://muse.ai", "https://www.muse.ai"]
      }).catch(() => ({
        cookies: []
      }));
      const _0x88b20b = (_0x552fd3.cookies || []).filter(_0x1a4ffe => String(_0x1a4ffe.domain || "").includes("muse.ai"));
      const _0x1b3dee = (_0x88b20b.find(_0x129c41 => _0x129c41.name === "hatch_sess" && _0x129c41.value) || {}).value || "";
      if (_0x6eedb0) {
        if (!_0x1b3dee && Array.isArray(_0x6eedb0.cookies) && _0x6eedb0.cookies.length > 0) {
          await this._applyAccountCookiesToCdp(_0x1ef561, _0x6eedb0.cookies);
          await _0x1ef561.navigate(MUSE_URL, 2500);
        }
      } else if (_0x2a4071 && _0x1b3dee) {
        const _0x115478 = this.store.accounts.find(_0x4e0129 => (_0x4e0129.cookies || []).some(_0x2b3315 => _0x2b3315.name === "hatch_sess" && _0x2b3315.value === _0x1b3dee));
        if (_0x115478 || forceNewProfile) {
          for (const _0x5375f6 of _0x88b20b) {
            await _0x1ef561.send("Network.deleteCookies", {
              name: _0x5375f6.name,
              domain: _0x5375f6.domain,
              path: _0x5375f6.path || "/"
            }).catch(() => {});
          }
          await _0x1ef561.navigate(MUSE_URL, 2500);
        }
      }
      let _0x24c0dc = String((await _0x1ef561.evaluate("location.href")) || "");
      const _0x142c1a = String((await _0x1ef561.evaluate("document.body ? document.body.innerText : ''")) || "");
      const _0x59cec9 = _0x24c0dc.includes("muse.ai") || _0x24c0dc.includes("meta.com") || _0x24c0dc.includes("facebook.com") || _0x24c0dc.includes("instagram.com") || _0x24c0dc.includes("google.com");
      if (!_0x59cec9 || _0x142c1a.includes("Authentication required")) {
        await _0x1ef561.navigate(MUSE_URL, 2500);
        _0x24c0dc = String((await _0x1ef561.evaluate("location.href")) || "");
      }
      const _0x436136 = Date.now() + timeoutSec * 1000;
      let _0x2bb33f = [];
      let _0x18b836 = "RUNNING";
      let _0x1e0167 = "";
      while (Date.now() < _0x436136) {
        let _0x561f41 = _0x1ef561;
        try {
          const _0x3af165 = await getTargets(this.cdpHost, _0xecec1a);
          const _0x3909a8 = _0x3af165.find(_0x2d42ca => {
            const _0x1ba12c = String(_0x2d42ca.url || "");
            return _0x2d42ca.type === "page" && _0x2d42ca.webSocketDebuggerUrl && _0x1ba12c.startsWith("https://muse.ai") && !_0x1ba12c.includes("/oidc/") && !_0x1ba12c.includes("/access") && !_0x1ba12c.includes("aymh");
          });
          if (_0x3909a8 && _0x3909a8.id !== _0x380bdb.id) {
            await _0x1ef561.close().catch(() => {});
            _0x380bdb = _0x3909a8;
            _0x1ef561 = new CDPClient(_0x380bdb.webSocketDebuggerUrl);
            await _0x1ef561.connect();
            await _0x1ef561.send("Page.enable");
            await _0x1ef561.send("Network.enable");
            await _0x1ef561.send("Runtime.enable");
            _0x561f41 = _0x1ef561;
          }
        } catch (_0x384738) {}
        const _0x308aa3 = await _0x561f41.send("Network.getCookies", {
          urls: ["https://muse.ai", "https://www.muse.ai"]
        });
        _0x2bb33f = (_0x308aa3.cookies || []).filter(_0x92d931 => String(_0x92d931.domain || "").includes("muse.ai"));
        const _0x3cb4c4 = _0x2bb33f.find(_0x402888 => _0x402888.name === "hatch_sess" && _0x402888.value);
        const _0x2042ad = Boolean(_0x3cb4c4 && _0x3cb4c4.value);
        if (_0x2042ad) {
          const _0x41c8a6 = String((await _0x561f41.evaluate("location.href")) || "");
          if (_0x41c8a6.startsWith("https://muse.ai") && !_0x41c8a6.includes("/oidc/") && !_0x41c8a6.includes("/access") && !_0x41c8a6.includes("aymh")) {
            const _0x551c71 = await _0x561f41.evaluate("\n              (async () => {\n                try {\n                  if (\n                    location.href.includes('aymh') ||\n                    location.href.includes('/oidc/') ||\n                    location.href.includes('/access') ||\n                    document.querySelector('[data-testid=\"native-auth-access-pane\"]')\n                  ) {\n                    return { ok: false, loginPage: true };\n                  }\n                  const r1 = await fetch('https://muse.ai/api/session', { credentials: 'include' });\n                  if (!r1.ok) return { ok: false, status: r1.status };\n                  const d1 = await r1.json();\n                  const email = d1?.email || d1?.user?.email || d1?.user?.username || '';\n                  return { ok: d1?.status === 'assigned', data: d1, email };\n                } catch (e) { return { ok: false, error: String(e) }; }\n              })()\n              ", true, 8000);
            if (_0x551c71 && _0x551c71.ok) {
              _0x18b836 = _0x551c71.data?.vm_state || "RUNNING";
              _0x1e0167 = _0x551c71.email || "";
              this.log(`Đã xác nhận phiên đăng nhập Muse.ai LIVE trên cổng ${_0xecec1a}! Đang lưu Cookie...`);
              await new Promise(_0x33ad6f => setTimeout(_0x33ad6f, 800));
              const _0x5c0bf0 = await _0x561f41.send("Network.getCookies", {
                urls: ["https://muse.ai", "https://www.muse.ai"]
              });
              const _0x2cc7f9 = (_0x5c0bf0.cookies || []).filter(_0xd3172c => String(_0xd3172c.domain || "").includes("muse.ai"));
              if (_0x2cc7f9.length > 0) {
                _0x2bb33f = _0x2cc7f9;
              }
              break;
            }
          }
        }
        await new Promise(_0x2dc446 => setTimeout(_0x2dc446, 2000));
      }
      if (!_0x2bb33f.some(_0x4e69ef => _0x4e69ef.name === "hatch_sess" && _0x4e69ef.value)) {
        throw new Error(`Hết thời gian chờ đăng nhập Muse.ai trên cổng ${_0xecec1a} (chưa phát hiện cookie hatch_sess).`);
      }
      const _0x2e2c1b = _0x2bb33f.map(_0x26312c => ({
        name: _0x26312c.name,
        value: _0x26312c.value,
        domain: _0x26312c.domain || (String(_0x26312c.name).startsWith("hatch_native_auth_") || _0x26312c.name === "theme" ? "muse.ai" : ".muse.ai"),
        path: _0x26312c.path || "/",
        secure: _0x26312c.secure !== undefined ? Boolean(_0x26312c.secure) : true,
        httpOnly: Boolean(_0x26312c.httpOnly),
        sameSite: _0x26312c.sameSite || "Lax",
        expires: Number(_0x26312c.expires || 0)
      }));
      const _0x519539 = accountName || (_0x6eedb0 ? _0x6eedb0.name : "");
      const {
        account: _0x4bc3cf,
        isNew: _0x6069b8
      } = this.store.addAccount(_0x519539, _0x2e2c1b, _0x1e0167, {
        accountId: _0x6eedb0 ? _0x6eedb0.id : "",
        cdpPort: _0xecec1a,
        forceNew: _0x2a4071
      });
      this.store.markLive(_0x4bc3cf.id, {
        vm_state: _0x18b836
      });
      this.log(`${_0x6069b8 ? "Đã thêm ních mới" : "Đã cập nhật ních"} [🟢 LIVE]: ${_0x4bc3cf.name} (Cổng :${_0x4bc3cf.cdp_port || _0xecec1a}, ${_0x2e2c1b.length} cookies)`);
      return {
        ok: true,
        isNew: _0x6069b8,
        cdp_port: _0x4bc3cf.cdp_port || _0xecec1a,
        account: this.store.listAccounts().find(_0x3d6c54 => _0x3d6c54.id === _0x4bc3cf.id) || _0x4bc3cf,
        cookie_count: _0x2e2c1b.length
      };
    } finally {
      this.pendingLoginPorts.delete(_0xecec1a);
      if (_0x1ef561) {
        await _0x1ef561.close().catch(() => {});
      }
    }
  }
  async _applyAccountCookiesToCdp(_0x525c36, _0x5a358c = []) {
    try {
      const _0x33acc4 = await _0x525c36.send("Network.getCookies", {
        urls: ["https://muse.ai", "https://www.muse.ai"]
      });
      for (const _0x138153 of _0x33acc4.cookies || []) {
        const _0x978610 = String(_0x138153.name || "");
        if (_0x978610.startsWith("hatch_native_auth_") || _0x978610.startsWith("__Host-hatch_")) {
          continue;
        }
        if (String(_0x138153.domain || "").includes("muse.ai")) {
          await _0x525c36.send("Network.deleteCookies", {
            name: _0x138153.name,
            domain: _0x138153.domain,
            path: _0x138153.path || "/"
          }).catch(() => {});
        }
      }
    } catch (_0x50a102) {}
    const _0x3d9acd = Date.now() / 1000;
    for (const _0x5ba252 of _0x5a358c || []) {
      if (!_0x5ba252 || !_0x5ba252.name || _0x5ba252.value === undefined || _0x5ba252.value === "") {
        continue;
      }
      const _0x3ce294 = String(_0x5ba252.name);
      const _0x1176c2 = _0x3ce294.startsWith("hatch_native_auth_") || _0x3ce294.startsWith("__Host-") || _0x3ce294 === "theme" || _0x5ba252.domain === "muse.ai";
      const _0x5f08d4 = Number(_0x5ba252.expires || _0x5ba252.expirationDate || 0);
      const _0x587a3b = _0x5f08d4 > _0x3d9acd + 600 ? _0x5f08d4 : _0x3d9acd + 604800;
      const _0xeb0d68 = {
        name: _0x3ce294,
        value: String(_0x5ba252.value),
        url: "https://muse.ai/",
        path: _0x5ba252.path || "/",
        secure: _0x5ba252.secure !== undefined ? Boolean(_0x5ba252.secure) : true,
        httpOnly: _0x5ba252.httpOnly !== undefined ? Boolean(_0x5ba252.httpOnly) : ["hatch_sess", "hatch_vml", "hatch_native_auth_device"].includes(_0x3ce294),
        expires: _0x587a3b
      };
      if (!_0x1176c2) {
        _0xeb0d68.domain = ".muse.ai";
      }
      if (_0x5ba252.sameSite && ["Strict", "Lax", "None"].includes(String(_0x5ba252.sameSite))) {
        _0xeb0d68.sameSite = String(_0x5ba252.sameSite);
      }
      await _0x525c36.send("Network.setCookie", _0xeb0d68).catch(() => {});
    }
  }
  async _openSessionPage(_0x417b0e, _0x43f509 = MUSE_NEW_THREAD, {
    reuseMainTab = true
  } = {}) {
    const _0x3b80ba = this._getPortForAccount(_0x417b0e);
    const _0x360f31 = this.store.settings.showChromeWindow !== false;
    await this.ensureChrome(_0x360f31, _0x3b80ba);
    const {
      pageTarget: _0x1a8de3,
      createdNewTab: _0x5a9936,
      streamSlot: _0x45bee6
    } = await this._withOpenTabLock(async () => {
      const _0x32e492 = new Set(this.usedGridSlots.values());
      let _0x3abdfa = 0;
      while (_0x32e492.has(_0x3abdfa)) {
        _0x3abdfa += 1;
      }
      if (this.busyTabIds.size > 0) {
        await new Promise(_0x43d059 => setTimeout(_0x43d059, 1400));
      }
      const _0x11c0c6 = await getTargets(this.cdpHost, _0x3b80ba);
      const _0x11dfaa = _0x11c0c6.filter(_0x1983f5 => _0x1983f5.type === "page" && _0x1983f5.webSocketDebuggerUrl);
      const _0xb0b91d = _0x11dfaa.filter(_0x47c9c5 => !this.busyTabIds.has(_0x47c9c5.id) && !this.busyTabIds.has(`${_0x3b80ba}:${_0x47c9c5.id}`));
      let _0x4e2613 = null;
      let _0x414cbf = false;
      if (reuseMainTab && _0xb0b91d.length > 0) {
        _0x4e2613 = _0xb0b91d.find(_0x236f5e => (_0x236f5e.url || "").includes("muse.ai")) || _0xb0b91d[0];
      } else {
        const _0x55eed5 = this._getCompactGridBounds(_0x3abdfa, _0x360f31);
        const _0x29abd9 = await getBrowserWsUrl(this.cdpHost, _0x3b80ba);
        const _0x1adf5d = new CDPClient(_0x29abd9);
        await _0x1adf5d.connect();
        try {
          const _0x5af12d = await _0x1adf5d.send("Target.createTarget", {
            url: "about:blank",
            newWindow: true,
            left: _0x55eed5.left,
            top: _0x55eed5.top,
            width: _0x55eed5.width,
            height: _0x55eed5.height
          });
          const _0x544c98 = _0x5af12d.targetId;
          _0x414cbf = true;
          await new Promise(_0x5059fb => setTimeout(_0x5059fb, 350));
          const _0x5e6c18 = await getTargets(this.cdpHost, _0x3b80ba);
          _0x4e2613 = _0x5e6c18.find(_0x5a9d24 => _0x5a9d24.id === _0x544c98) || {
            id: _0x544c98,
            webSocketDebuggerUrl: `ws://${this.cdpHost}:${_0x3b80ba}/devtools/page/${_0x544c98}`
          };
        } finally {
          await _0x1adf5d.close();
        }
      }
      const _0x435df8 = `${_0x3b80ba}:${_0x4e2613.id}`;
      this.busyTabIds.add(_0x435df8);
      this.usedGridSlots.set(_0x435df8, _0x3abdfa);
      return {
        pageTarget: _0x4e2613,
        createdNewTab: _0x414cbf,
        streamSlot: _0x3abdfa
      };
    });
    const _0x47432f = new CDPClient(_0x1a8de3.webSocketDebuggerUrl);
    await _0x47432f.connect();
    await _0x47432f.send("Network.enable");
    await _0x47432f.send("Page.enable");
    await _0x47432f.send("Runtime.enable");
    await _0x47432f.send("Emulation.setFocusEmulationEnabled", {
      enabled: true
    }).catch(() => {});
    await _0x47432f.send("Page.setWebLifecycleState", {
      state: "active"
    }).catch(() => {});
    const _0x90d86 = "\n      (() => {\n        try {\n          Object.defineProperty(document, 'hidden', { get: () => false, configurable: true });\n          Object.defineProperty(document, 'visibilityState', { get: () => 'visible', configurable: true });\n          document.hasFocus = () => true;\n        } catch (_) {}\n      })()\n    ";
    await _0x47432f.send("Page.addScriptToEvaluateOnNewDocument", {
      source: _0x90d86
    }).catch(() => {});
    await _0x47432f.evaluate(_0x90d86).catch(() => {});
    try {
      await _0x47432f.send("Browser.setDownloadBehavior", {
        behavior: "allow",
        downloadPath: this.downloadDir
      });
    } catch (_0x367976) {}
    try {
      const _0x28772d = await _0x47432f.send("Browser.getWindowForTarget", {
        targetId: _0x1a8de3.id
      });
      if (_0x28772d && _0x28772d.windowId) {
        await _0x47432f.send("Browser.setWindowBounds", {
          windowId: _0x28772d.windowId,
          bounds: {
            windowState: "normal"
          }
        }).catch(() => {});
        await _0x47432f.send("Browser.setWindowBounds", {
          windowId: _0x28772d.windowId,
          bounds: this._getCompactGridBounds(_0x45bee6, _0x360f31)
        }).catch(() => {});
      }
    } catch (_0x5da0ac) {}
    if (_0x360f31) {
      await _0x47432f.send("Page.bringToFront").catch(() => {});
    } else {
      this._setChromeWin32Visibility(false, _0x3b80ba).catch(() => {});
    }
    const _0xec81a5 = await _0x47432f.send("Network.getCookies", {
      urls: ["https://muse.ai", "https://www.muse.ai"]
    }).catch(() => ({
      cookies: []
    }));
    const _0x3be94b = (_0xec81a5.cookies || []).filter(_0x2843d2 => String(_0x2843d2.domain || "").includes("muse.ai"));
    const _0x3372bc = (_0x3be94b.find(_0x2f0307 => _0x2f0307.name === "hatch_sess" && _0x2f0307.value) || {}).value || "";
    const _0x3f72ac = ((_0x417b0e.cookies || []).find(_0x540c8c => _0x540c8c.name === "hatch_sess" && _0x540c8c.value) || {}).value || "";
    let _0x30d95e = false;
    if (!_0x3372bc) {
      _0x30d95e = true;
    } else if (_0x3372bc === _0x3f72ac) {
      this.store.updateAccountCookies(_0x417b0e.id, _0x3be94b);
    } else {
      const _0x3dd0b7 = this.store.accounts.find(_0x175af7 => _0x175af7.id !== _0x417b0e.id && _0x175af7.status === "live" && ((_0x175af7.cookies || []).find(_0x425715 => _0x425715.name === "hatch_sess")?.value || "") === _0x3372bc);
      if (_0x3dd0b7 && _0x417b0e.status !== "die") {
        _0x30d95e = true;
      } else {
        const _0x4034aa = String((await _0x47432f.evaluate("location.href")) || "");
        if (!_0x4034aa.includes("muse.ai") || _0x4034aa.includes("auth.muse.ai")) {
          await _0x47432f.send("Page.navigate", {
            url: MUSE_URL
          });
          await new Promise(_0x120bd5 => setTimeout(_0x120bd5, 1800));
        }
        const _0x13ae43 = await _0x47432f.evaluate("\n          (async () => {\n            try {\n              if (\n                location.href.includes('auth.muse.ai') ||\n                location.href.includes('aymh') ||\n                location.href.includes('/oidc/') ||\n                location.href.includes('/access') ||\n                document.querySelector('[data-testid=\"native-auth-access-pane\"]')\n              ) {\n                return { live: false, status: 401 };\n              }\n              const r = await fetch('https://muse.ai/api/session', { credentials: 'include' });\n              if (!r.ok) return { live: false, status: r.status };\n              const d = await r.json();\n              return { live: Boolean(d && d.status === 'assigned'), vm_state: d?.vm_state || 'RUNNING' };\n            } catch (e) {\n              return { live: false, status: 0 };\n            }\n          })()\n          ", true, 6000);
        if (_0x13ae43 && _0x13ae43.live) {
          this.store.updateAccountCookies(_0x417b0e.id, _0x3be94b, "", _0x13ae43.vm_state || "RUNNING");
          this.log(`[${_0x417b0e.name}] Đã giữ nguyên & đồng bộ phiên đăng nhập đang LIVE trực tiếp trên Chrome (:${_0x3b80ba}).`);
        } else {
          _0x30d95e = true;
        }
      }
    }
    if (_0x30d95e) {
      await this._applyAccountCookiesToCdp(_0x47432f, _0x417b0e.cookies || []);
      await _0x47432f.send("Page.navigate", {
        url: _0x43f509
      });
      await new Promise(_0x5a6043 => setTimeout(_0x5a6043, 900));
    } else {
      const _0x15cf73 = String((await _0x47432f.evaluate("location.href")) || "");
      if (_0x5a9936 || !_0x15cf73.includes("muse.ai/thread") && !_0x15cf73.startsWith("https://muse.ai/")) {
        await _0x47432f.send("Page.navigate", {
          url: _0x43f509
        });
        await new Promise(_0x58bfd8 => setTimeout(_0x58bfd8, 900));
      }
    }
    return {
      cdp: _0x47432f,
      targetId: _0x1a8de3.id,
      cdpPort: _0x3b80ba,
      createdNewTab: _0x5a9936,
      streamSlot: _0x45bee6
    };
  }
  async _closeSessionPage(_0x4427d9) {
    if (!_0x4427d9) {
      return;
    }
    const _0x430ae7 = Number(_0x4427d9.cdpPort || this.cdpPort);
    const _0x214e51 = `${_0x430ae7}:${_0x4427d9.targetId}`;
    if (_0x4427d9.targetId) {
      this.busyTabIds.delete(_0x4427d9.targetId);
      this.busyTabIds.delete(_0x214e51);
      this.usedGridSlots.delete(_0x214e51);
    }
    try {
      if (_0x4427d9.cdp) {
        await _0x4427d9.cdp.close();
      }
    } catch (_0x283137) {}
    if (_0x4427d9.targetId) {
      try {
        const _0x2a4724 = await getTargets(this.cdpHost, _0x430ae7);
        const _0x1b77cd = _0x2a4724.filter(_0x1cab31 => _0x1cab31.type === "page");
        if (_0x1b77cd.length > 1) {
          await closeTarget(this.cdpHost, _0x430ae7, _0x4427d9.targetId);
        }
      } catch (_0xae471b) {}
    }
    const _0x3bcbd2 = Array.from(this.busyTabIds).filter(_0xa22888 => String(_0xa22888).startsWith(`${_0x430ae7}:`)).length;
    if (_0x3bcbd2 === 0 && !this.pendingLoginPorts.has(_0x430ae7)) {
      setTimeout(() => {
        const _0x5a2e46 = Array.from(this.busyTabIds).filter(_0x378408 => String(_0x378408).startsWith(`${_0x430ae7}:`)).length;
        if (_0x5a2e46 === 0 && !this.pendingLoginPorts.has(_0x430ae7)) {
          this.closeAllChromeBrowsers({
            targetPort: _0x430ae7
          }).catch(() => {});
        }
      }, 1200);
    }
    if (this.activeCount === 0 && this.busyTabIds.size === 0) {
      this._scheduleAutoCloseChrome(1200);
    }
  }
  async _waitWsReady(_0x16092f, _0x4c4be3 = 35000) {
    const _0x2ef9bf = Date.now() + _0x4c4be3;
    let _0x157111 = "loading";
    let _0x48a6f0 = false;
    let _0x1913a2 = false;
    let _0x3f2f04 = 0;
    const _0x5af462 = Date.now();
    while (Date.now() < _0x2ef9bf) {
      try {
        _0x157111 = await _0x16092f.evaluate(JS_HYDRATION_STATE);
        if (_0x157111 === "ready") {
          if (!_0x1913a2) {
            _0x1913a2 = true;
            _0x48a6f0 = true;
            await _0x16092f.evaluate("\n                (async () => {\n                  try {\n                    const r1 = await fetch('https://muse.ai/api/session', { credentials: 'include' });\n                    if (!r1.ok) return;\n                    const d1 = await r1.json();\n                    if (d1 && d1.status === 'assigned' && d1.vm_id && d1.vm_state !== 'RUNNING') {\n                      await fetch('https://muse.ai/api/hatch/vm/wake', {\n                        method: 'POST',\n                        headers: { 'Content-Type': 'application/json' },\n                        credentials: 'include',\n                        body: JSON.stringify({ vm_id: d1.vm_id, retry_count: 0, connect_attempt_id: crypto.randomUUID() })\n                      });\n                    }\n                  } catch (e) {}\n                })()\n                ", true, 5000).catch(() => {});
          }
          _0x3f2f04 += 1;
          if (_0x3f2f04 >= 3) {
            return {
              ok: true,
              state: "ready"
            };
          }
        } else {
          _0x3f2f04 = 0;
        }
        if (_0x157111 === "logged-out") {
          const _0x52d98d = await _0x16092f.evaluate("\n            (async () => {\n              try {\n                const r = await fetch('https://muse.ai/api/session', { credentials: 'include' });\n                if (r.status === 401 || r.status === 403) return { assigned: false, status: r.status };\n                if (r.ok) {\n                  const d = await r.json();\n                  return { assigned: Boolean(d && d.status === 'assigned'), status: r.status };\n                }\n                return { assigned: false, status: r.status };\n              } catch (e) {\n                return { assigned: false, status: 0 };\n              }\n            })()\n            ", true, 5000);
          if (!_0x52d98d || !_0x52d98d.assigned) {
            return {
              ok: false,
              state: "logged-out",
              reason: "Ních DIE: Cookie đã hết hạn hoặc bị đăng xuất khỏi Muse.ai (Sign in page)"
            };
          }
        }
        if (!_0x48a6f0 && Date.now() - _0x5af462 > 2000) {
          _0x48a6f0 = true;
          _0x16092f.evaluate("\n              (async () => {\n                try {\n                  const r1 = await fetch('https://muse.ai/api/session', { credentials: 'include' });\n                  if (!r1.ok) return;\n                  const d1 = await r1.json();\n                  if (d1 && d1.status === 'assigned' && d1.vm_id) {\n                    await fetch('https://muse.ai/api/hatch/vm/wake', {\n                      method: 'POST',\n                      headers: { 'Content-Type': 'application/json' },\n                      credentials: 'include',\n                      body: JSON.stringify({ vm_id: d1.vm_id, retry_count: 0, connect_attempt_id: crypto.randomUUID() })\n                    });\n                  }\n                } catch (e) {}\n              })()\n              ", false).catch(() => {});
        }
      } catch (_0x320100) {}
      await new Promise(_0x4b8e2b => setTimeout(_0x4b8e2b, 320));
    }
    return {
      ok: false,
      state: _0x157111,
      reason: _0x157111 === "connecting" ? "Máy chủ Muse.ai đang kẹt trạng thái Connecting..." : `Trang Muse.ai không hiện ô nhập lệnh (${_0x157111})`
    };
  }
  async _syncRefreshedCookies(_0x122e8a, _0x4fb048, _0x38a2b4 = "RUNNING") {
    try {
      const _0x4952a9 = await _0x122e8a.send("Network.getCookies", {
        urls: ["https://muse.ai", "https://www.muse.ai"]
      });
      const _0x4ee3bc = (_0x4952a9.cookies || []).filter(_0x2271df => String(_0x2271df.domain || "").includes("muse.ai"));
      if (_0x4ee3bc.length > 0 && _0x4ee3bc.some(_0x3ce7dd => _0x3ce7dd.name === "hatch_sess" && _0x3ce7dd.value)) {
        this.store.updateAccountCookies(_0x4fb048.id, _0x4ee3bc, "", _0x38a2b4);
      }
    } catch (_0x58a082) {}
  }
  async renewAccount(_0x5086b3) {
    const _0x2d116a = (_0x5086b3.cookies || []).some(_0x29dc74 => _0x29dc74.name === "hatch_sess" && _0x29dc74.value);
    if (!_0x2d116a) {
      const _0x379a6d = "Ních DIE: Thiếu cookie cốt lõi hatch_sess";
      this.store.markDie(_0x5086b3.id, _0x379a6d);
      this.log(`[🔴 DIE] Ních [${_0x5086b3.name}]: ${_0x379a6d}`, "warn");
      return {
        ok: false,
        live: false,
        status: "die",
        error: _0x379a6d
      };
    }
    let _0x1b1438 = null;
    try {
      _0x1b1438 = await this._openSessionPage(_0x5086b3, MUSE_NEW_THREAD, {
        reuseMainTab: true
      });
      const {
        cdp: _0x3b07b1
      } = _0x1b1438;
      await new Promise(_0x386055 => setTimeout(_0x386055, 2000));
      const _0x5244ac = await _0x3b07b1.evaluate("\n        (async () => {\n          const out = {\n            session_status: 0,\n            session_ok: false,\n            assigned: false,\n            vm_id: '',\n            vm_state: '',\n            wake_ok: false,\n            raw_session: null\n          };\n          try {\n            const r1 = await fetch('https://muse.ai/api/session', { credentials: 'include' });\n            out.session_status = r1.status;\n            if (r1.status === 401 || r1.status === 403) {\n              return out;\n            }\n            if (r1.ok) {\n              const d1 = await r1.json();\n              out.raw_session = d1;\n              out.assigned = Boolean(d1 && d1.status === 'assigned');\n              out.vm_id = d1?.vm_id || '';\n              out.vm_state = d1?.vm_state || '';\n              out.session_ok = out.assigned;\n            }\n          } catch (e) {\n            out.session_error = String(e);\n          }\n\n          if (out.assigned && out.vm_id && out.vm_state !== 'DISABLED') {\n            try {\n              const r2 = await fetch('https://muse.ai/api/hatch/vm/wake', {\n                method: 'POST',\n                headers: { 'Content-Type': 'application/json' },\n                credentials: 'include',\n                body: JSON.stringify({\n                  vm_id: out.vm_id,\n                  retry_count: 0,\n                  connect_attempt_id: crypto.randomUUID()\n                })\n              });\n              out.wake_status = r2.status;\n              if (r2.ok) {\n                const verify = await fetch('https://muse.ai/api/session', { credentials: 'include' });\n                if (verify.ok) {\n                  const vd = await verify.json();\n                  out.vm_state = vd?.vm_state || out.vm_state || 'RUNNING';\n                  out.wake_ok = out.vm_state === 'RUNNING';\n                }\n              }\n            } catch (e) {\n              out.wake_error = String(e);\n            }\n          }\n          return out;\n        })()\n        ", true);
      if (_0x5244ac?.session_status === 401) {
        const _0x17236f = "Ních DIE: Phiên đăng nhập hết hạn (/api/session HTTP 401)";
        this.store.markDie(_0x5086b3.id, _0x17236f);
        this.log(`[🔴 DIE] Ních [${_0x5086b3.name}]: ${_0x17236f}`, "warn");
        return {
          ok: false,
          live: false,
          status: "die",
          error: _0x17236f,
          detail: _0x5244ac
        };
      }
      const _0x484e82 = await this._waitWsReady(_0x3b07b1, 15000);
      if (!_0x5244ac?.assigned || !_0x484e82.ok) {
        const _0x38203c = _0x484e82.state === "logged-out" ? _0x484e82.reason : !_0x5244ac?.assigned ? `Ních DIE: Phiên không hợp lệ (status=${_0x5244ac?.raw_session?.status || _0x5244ac?.session_status || "unassigned"})` : `Ních DIE / Lỗi kết nối: ${_0x484e82.reason}`;
        this.store.markDie(_0x5086b3.id, _0x38203c);
        this.log(`[🔴 DIE] Ních [${_0x5086b3.name}]: ${_0x38203c}`, "warn");
        return {
          ok: false,
          live: false,
          status: "die",
          error: _0x38203c,
          detail: _0x5244ac
        };
      }
      const _0x52eb79 = _0x5244ac.vm_state || "RUNNING";
      await this._syncRefreshedCookies(_0x3b07b1, _0x5086b3, _0x52eb79);
      this.store.markLive(_0x5086b3.id, {
        vm_state: _0x52eb79
      });
      const _0x2703b9 = this.store.getAccount(_0x5086b3.id);
      const _0x57ab75 = Date.now() / 1000;
      const _0x4dcb2f = Number(_0x2703b9?.cookie_expires || 0);
      const _0x35d5a9 = _0x4dcb2f > 0 ? Math.round((_0x4dcb2f - _0x57ab75) / 3600 * 10) / 10 : 48;
      this.log(`[🟢 LIVE] Ních [${_0x5086b3.name}] hoạt động tốt! VM: ${_0x52eb79}, hạn Cookie: ${_0x35d5a9}h`);
      return {
        ok: true,
        live: true,
        status: "live",
        vm_state: _0x52eb79,
        expires_in_hours: _0x35d5a9,
        cookie_count: _0x2703b9?.cookies?.length || 0
      };
    } catch (_0x2356b3) {
      const _0x2d395d = `Ních DIE / Lỗi kiểm tra: ${_0x2356b3.message}`;
      this.store.markDie(_0x5086b3.id, _0x2d395d);
      this.log(`[🔴 DIE] Ních [${_0x5086b3.name}]: ${_0x2d395d}`, "error");
      return {
        ok: false,
        live: false,
        status: "die",
        error: _0x2d395d
      };
    } finally {
      await this._closeSessionPage(_0x1b1438);
    }
  }
  async renewAllAccounts() {
    if (this.keepaliveRunning) {
      return {
        ok: false,
        message: "Đang chạy tiến trình kiểm tra & bảo hoạt"
      };
    }
    await this.syncActiveBrowserSession({
      force: true
    }).catch(() => null);
    this.keepaliveRunning = true;
    const _0x45d758 = [];
    try {
      const _0x5c6f5c = [...this.store.accounts].filter(_0x250a23 => _0x250a23.status !== "disabled").sort((_0x4bbe61, _0x1d04bd) => {
        const _0x11736b = _0x8031ca => _0x8031ca.status === "live" ? 2 : _0x8031ca.status === "active" ? 1 : 0;
        return _0x11736b(_0x4bbe61) - _0x11736b(_0x1d04bd);
      });
      for (const _0x3b8a2f of _0x5c6f5c) {
        const _0x1551b2 = await this.renewAccount(_0x3b8a2f);
        _0x45d758.push({
          id: _0x3b8a2f.id,
          name: _0x3b8a2f.name,
          ..._0x1551b2
        });
      }
      const _0x157552 = this.store.accounts.find(_0x40a497 => _0x40a497.status === "live");
      const _0x47812f = _0x5c6f5c[_0x5c6f5c.length - 1];
      if (_0x157552 && _0x47812f && _0x47812f.id !== _0x157552.id) {
        await this.renewAccount(_0x157552).catch(() => {});
      }
      const _0x23bf77 = _0x45d758.filter(_0x4bf7c1 => _0x4bf7c1.ok).length;
      const _0x256a06 = _0x45d758.length - _0x23bf77;
      return {
        ok: true,
        liveCount: _0x23bf77,
        dieCount: _0x256a06,
        results: _0x45d758
      };
    } finally {
      this.keepaliveRunning = false;
    }
  }
  async checkAccountQuota(_0x174426) {
    let _0x2c3228 = null;
    try {
      _0x2c3228 = await this._openSessionPage(_0x174426, MUSE_NEW_THREAD, {
        reuseMainTab: true
      });
      const {
        cdp: _0x2b7c06
      } = _0x2c3228;
      const _0x373959 = await this._waitWsReady(_0x2b7c06, 18000);
      if (!_0x373959.ok) {
        this.store.markDie(_0x174426.id, _0x373959.reason);
        return {
          ok: false,
          error: _0x373959.reason
        };
      }
      const _0xe072fc = await _0x2b7c06.evaluate("\n        (() => {\n          const b = Array.from(document.querySelectorAll('button[aria-label=\"Settings\"]')).find(x => x.offsetParent !== null);\n          if (!b) return null;\n          const r = b.getBoundingClientRect();\n          return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };\n        })()\n      ");
      if (_0xe072fc) {
        for (const _0x17d06f of ["mousePressed", "mouseReleased"]) {
          await _0x2b7c06.send("Input.dispatchMouseEvent", {
            type: _0x17d06f,
            x: _0xe072fc.x,
            y: _0xe072fc.y,
            button: "left",
            clickCount: 1
          });
        }
        await new Promise(_0x3175f4 => setTimeout(_0x3175f4, 1200));
        const _0x1f17ad = await _0x2b7c06.evaluate("\n          (() => {\n            const els = Array.from(document.querySelectorAll('div,span,li,[role=menuitem],button')).filter(e =>\n              e.offsetParent !== null &&\n              (e.textContent || '').trim() === 'Settings' &&\n              e.getAttribute('aria-label') !== 'Settings' &&\n              e.children.length <= 3\n            );\n            if (!els.length) return null;\n            const el = els[els.length - 1];\n            const r = el.getBoundingClientRect();\n            return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };\n          })()\n        ");
        if (_0x1f17ad) {
          for (const _0x4792a9 of ["mousePressed", "mouseReleased"]) {
            await _0x2b7c06.send("Input.dispatchMouseEvent", {
              type: _0x4792a9,
              x: _0x1f17ad.x,
              y: _0x1f17ad.y,
              button: "left",
              clickCount: 1
            });
          }
          await new Promise(_0x1aeceb => setTimeout(_0x1aeceb, 2200));
        }
      }
      const _0x45b085 = (await _0x2b7c06.evaluate("\n          (() => {\n            const d = document.querySelector('[role=dialog],[aria-modal=true]');\n            return d ? (d.innerText || '') : (document.body ? document.body.innerText : '');\n          })()\n        ")) || "";
      for (const _0x49fd44 of ["keyDown", "keyUp"]) {
        await _0x2b7c06.send("Input.dispatchKeyEvent", {
          type: _0x49fd44,
          key: "Escape",
          code: "Escape",
          windowsVirtualKeyCode: 27,
          nativeVirtualKeyCode: 27
        }).catch(() => {});
      }
      const _0x20e3f4 = _0x45b085.match(/(\d+)\s*%\s*used/i);
      const _0x5b84d1 = _0x45b085.match(/^(.+?\s*plan)$/im);
      const _0x5ae4df = {
        used_percent: _0x20e3f4 ? `${_0x20e3f4[1]}%` : "0%",
        plan: _0x5b84d1 ? _0x5b84d1[1].trim() : "Free plan",
        checked_at: Math.floor(Date.now() / 1000)
      };
      this.store.updateAccountQuota(_0x174426.id, _0x5ae4df);
      this.store.markLive(_0x174426.id);
      return {
        ok: true,
        quota: _0x5ae4df
      };
    } catch (_0xf877c2) {
      return {
        ok: false,
        error: _0xf877c2.message
      };
    } finally {
      await this._closeSessionPage(_0x2c3228);
    }
  }
  startKeepaliveLoop() {
    if (this.keepaliveTimer) {
      clearInterval(this.keepaliveTimer);
    }
    const _0x43921d = Number(this.store.settings.keepaliveIntervalMinutes || 360);
    const _0x5b518a = Math.max(15, _0x43921d) * 60 * 1000;
    this.keepaliveTimer = setInterval(() => {
      if (this.store.settings.autoKeepalive !== false && this.store.accounts.length > 0) {
        this.renewAllAccounts().catch(_0x567ada => {
          this.log(`Lỗi auto-keepalive: ${_0x567ada.message}`, "warn");
        });
      }
    }, _0x5b518a);
  }
  async _sendPromptToMuse(_0x2c9076, _0x1d5ecc) {
    await _0x2c9076.evaluate("\n      (() => {\n        const ta = document.querySelector('textarea');\n        if (ta) {\n          ta.scrollIntoView({ block: 'center', inline: 'nearest' });\n          ta.focus();\n        }\n      })()\n    ");
    await new Promise(_0x35d6b8 => setTimeout(_0x35d6b8, 150));
    const _0x4e9f60 = await _0x2c9076.evaluate("\n      (() => {\n        const t = document.querySelector('textarea');\n        if (!t) return null;\n        const r = t.getBoundingClientRect();\n        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };\n      })()\n    ");
    if (!_0x4e9f60) {
      throw new Error("Không tìm thấy ô nhập lệnh (textarea) trên trang Muse.ai");
    }
    for (const _0x4e1a30 of ["mousePressed", "mouseReleased"]) {
      await _0x2c9076.send("Input.dispatchMouseEvent", {
        type: _0x4e1a30,
        x: _0x4e9f60.x,
        y: _0x4e9f60.y,
        button: "left",
        clickCount: 1
      });
    }
    await new Promise(_0x5af20e => setTimeout(_0x5af20e, 120));
    const _0x228afb = `
      (() => {
        const text = ${JSON.stringify(_0x1d5ecc)};
        const ta = document.querySelector('textarea');
        if (!ta) return 0;
        ta.focus();
        try {
          if (ta._valueTracker) {
            ta._valueTracker.setValue('');
          }
        } catch (_) {}
        const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set;
        if (setter) setter.call(ta, text);
        else ta.value = text;
        ta.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
        ta.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
        return (ta.value || '').length;
      })()
    `;
    let _0x4f48fe = await _0x2c9076.evaluate(_0x228afb);
    if (!_0x4f48fe) {
      await _0x2c9076.send("Input.insertText", {
        text: _0x1d5ecc
      });
      _0x4f48fe = await _0x2c9076.evaluate(_0x228afb);
    }
    await new Promise(_0x36551c => setTimeout(_0x36551c, 220));
    const _0x183322 = "\n      (() => {\n        const isSendBtn = (el) => {\n          if (!el) return false;\n          const al = (el.getAttribute('aria-label') || '').toLowerCase().trim();\n          const tid = (el.getAttribute('data-testid') || '').toLowerCase().trim();\n          const txt = (el.innerText || '').toLowerCase().trim();\n          const title = (el.getAttribute('title') || '').toLowerCase().trim();\n          const cls = String(el.className || '');\n\n          if (\n            /^(?:gửi|send|发送|submit|nhắn|chat|post)/i.test(al) ||\n            /gửi|send|发送|submit/i.test(tid) ||\n            /gửi|send|发送|submit/i.test(title) ||\n            /^(?:gửi|send|tạo|submit)$/i.test(txt) ||\n            cls.includes('bg-chat-user-bubble') ||\n            (el.getAttribute('type') === 'submit' && !al.includes('search') && !al.includes('tìm kiếm'))\n          ) {\n            return true;\n          }\n          return false;\n        };\n\n        const buttons = Array.from(document.querySelectorAll('button, [role=button], div[role=button], span[role=button]'))\n          .filter(x => x.offsetParent !== null);\n\n        // Ưu tiên tìm trong container chat composer quanh textarea\n        const ta = document.querySelector('textarea');\n        const form = ta ? ta.closest('form, div[class*=\"rounded-32\"], div[class*=\"backdrop-blur\"]') : null;\n        let b = null;\n        if (form) {\n          b = Array.from(form.querySelectorAll('button, [role=button]')).find(isSendBtn);\n        }\n        if (!b) {\n          b = buttons.find(isSendBtn);\n        }\n        if (!b) return 'no-button';\n        if (b.disabled || b.getAttribute('aria-disabled') === 'true') return 'disabled';\n\n        try {\n          const rect = b.getBoundingClientRect();\n          const clientX = Math.round(rect.left + rect.width / 2);\n          const clientY = Math.round(rect.top + rect.height / 2);\n          const evtInit = { bubbles: true, cancelable: true, clientX, clientY, view: window };\n          b.dispatchEvent(new PointerEvent('pointerdown', evtInit));\n          b.dispatchEvent(new MouseEvent('mousedown', evtInit));\n          b.dispatchEvent(new PointerEvent('pointerup', evtInit));\n          b.dispatchEvent(new MouseEvent('mouseup', evtInit));\n          b.click();\n        } catch (_) {\n          b.click();\n        }\n        return 'clicked';\n      })()\n    ";
    let _0x3c426b = "no-button";
    const _0x44efdb = Date.now() + 6500;
    while (Date.now() < _0x44efdb) {
      const _0x35ad48 = await _0x2c9076.evaluate(_0x183322);
      if (_0x35ad48 === "clicked") {
        _0x3c426b = "clicked";
        break;
      }
      await new Promise(_0x40d6bb => setTimeout(_0x40d6bb, 150));
    }
    if (_0x3c426b !== "clicked") {
      await _0x2c9076.evaluate("\n        (() => {\n          const ta = document.querySelector('textarea');\n          if (ta) {\n            ta.focus();\n            const e = new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true });\n            ta.dispatchEvent(e);\n          }\n        })()\n      ").catch(() => {});
      for (const _0x2a299c of ["keyDown", "char", "keyUp"]) {
        const _0x144b13 = {
          type: _0x2a299c,
          key: "Enter",
          code: "Enter",
          windowsVirtualKeyCode: 13,
          nativeVirtualKeyCode: 13
        };
        if (_0x2a299c === "char") {
          _0x144b13.text = "\r";
          _0x144b13.unmodifiedText = "\r";
        }
        await _0x2c9076.send("Input.dispatchKeyEvent", _0x144b13);
      }
      await new Promise(_0x38af3b => setTimeout(_0x38af3b, 600));
      _0x3c426b = "enter-sent";
    }
    const _0x1c5f75 = Date.now() + 3500;
    while (Date.now() < _0x1c5f75) {
      await new Promise(_0x311637 => setTimeout(_0x311637, 350));
      const _0x59b8fe = await _0x2c9076.evaluate("\n        (() => {\n          const ta = document.querySelector('textarea');\n          return ta ? (ta.value || '').trim().length : 0;\n        })()\n      ");
      if (!_0x59b8fe) {
        break;
      }
      await _0x2c9076.evaluate(_0x183322).catch(() => {});
    }
    await new Promise(_0x17f1c8 => setTimeout(_0x17f1c8, 350));
    return _0x3c426b;
  }
  async _tryClickRetrySendButton(_0x16c12d) {
    try {
      return await _0x16c12d.evaluate("\n        (() => {\n          const btns = Array.from(document.querySelectorAll('button, [role=\"button\"]')).filter(b => b.offsetParent !== null);\n          const retryBtn = btns.find(b => {\n            const txt = ((b.innerText || '') + ' ' + (b.getAttribute('aria-label') || '') + ' ' + (b.getAttribute('title') || '')).trim();\n            return /retry|resend|try\\s*again|重试|重新发送|thử\\s*lại|gửi\\s*lại/i.test(txt);\n          });\n          if (retryBtn) {\n            retryBtn.click();\n            return true;\n          }\n          return false;\n        })()\n      ");
    } catch (_0x4b451e) {
      return false;
    }
  }
  async _attachReferenceImages(_0x57394, _0x1c3cc5 = []) {
    const _0x118416 = (_0x1c3cc5 || []).filter(_0x24d6aa => _0x24d6aa && _0x24d6aa.b64);
    if (!_0x118416.length) {
      return;
    }
    await _0x57394.send("Emulation.setFocusEmulationEnabled", {
      enabled: true
    }).catch(() => {});
    await _0x57394.evaluate(JS_CLEAR_ATTACHMENTS);
    await new Promise(_0x3a03cf => setTimeout(_0x3a03cf, 300));
    const _0x10c276 = _0x118416.map((_0x182cc9, _0x43569b) => ({
      b64: _0x182cc9.b64,
      mime: _0x182cc9.mime || "image/png",
      name: _0x182cc9.name || `reference_${_0x43569b + 1}.png`
    }));
    let _0x195266 = await _0x57394.evaluate(buildInjectAttachmentsJs(_0x10c276));
    if (!_0x195266 || !_0x195266.ok) {
      throw new Error(`Không đính kèm được ảnh tham chiếu vào Muse.ai (${_0x195266?.err || "unknown"})`);
    }
    await new Promise(_0x457b52 => setTimeout(_0x457b52, 750));
    const _0x26d2bf = Date.now() + 22000;
    let _0x2155e0 = false;
    let _0x4ee4f1 = false;
    const _0x5b37cc = Date.now();
    while (Date.now() < _0x26d2bf) {
      const _0x29a788 = await _0x57394.evaluate("\n        (() => {\n          const btns = Array.from(document.querySelectorAll('button[aria-label]'));\n          const hasRemove = btns.some(b => /remove\\s*attachment|移除附件|删除附件|xóa\\s*(?:file|tệp|ảnh|đính\\s*kèm)?|gỡ\\s*(?:file|tệp|ảnh|đính\\s*kèm)?/i.test(b.getAttribute('aria-label') || ''));\n          const ov = document.querySelector('[data-testid=\"hatch-composer-placeholder-overlay\"]');\n          const composer = ov ? (ov.closest('form') || ov.parentElement?.parentElement?.parentElement) : document.querySelector('form');\n          const hasThumb = Boolean(composer && composer.querySelectorAll('img, video').length > 0);\n          const hasSpinner = Boolean(\n            composer &&\n            composer.querySelector('[role=\"progressbar\"], .animate-spin, svg.animate-spin')\n          );\n          if ((hasRemove || hasThumb) && !hasSpinner) return 'ready';\n          if (hasRemove || hasThumb) return 'uploading';\n          return '';\n        })()\n      ");
      if (_0x29a788 === "ready") {
        _0x2155e0 = true;
        break;
      }
      if (!_0x29a788 && !_0x4ee4f1 && Date.now() - _0x5b37cc > 5000) {
        _0x4ee4f1 = true;
        await _0x57394.evaluate(buildInjectAttachmentsJs(_0x10c276)).catch(() => {});
      }
      if (_0x29a788 === "uploading" && Date.now() - _0x5b37cc > 7500) {
        _0x2155e0 = true;
        break;
      }
      await new Promise(_0xc503e => setTimeout(_0xc503e, 350));
    }
    if (!_0x2155e0) {
      throw new Error("Tải ảnh tham chiếu lên Muse.ai chưa được xác nhận (timeout)");
    }
    await new Promise(_0x115865 => setTimeout(_0x115865, 2000));
  }
  _normalizeProductVideoTitle(_0x15959c = "", _0x4d3ac8 = "") {
    let _0x1ae849 = String(_0x15959c || "").replace(/^[\s"'«»“”‘’\[\]]+|[\s"'«»“”‘’\[\]]+$/g, "").replace(/^(?:Star\s*Shop|Yêu\s*thích\+?|\bMall\b|Shopee\s*Mall|TikTok\s*Shop|LazMall|Official\s*Store)\s*[-:·|]?\s*/i, "").trim();
    if (/^(?:none|null|n\/a|không|không\s*có|no\s*title|unknown|-+)$/i.test(_0x1ae849)) {
      _0x1ae849 = "";
    }
    const _0x2c7085 = String(_0x4d3ac8 || "").trim();
    const _0x27a251 = _0x1ae849 || _0x2c7085;
    if (!_0x27a251) {
      return "";
    }
    return _0x27a251.replace(/[\r\n\t]+/g, " ").replace(/[<>:"/\\|?*\x00-\x1f]/g, "-").replace(/\s+/g, " ").replace(/^[.\s]+|[.\s]+$/g, "").slice(0, 180).trim();
  }
  async _extractProductTitleFallback(_0x319303, _0x5092c2 = null) {
    try {
      const _0xe53c5e = (await _0x319303.evaluate(JS_POLL_AGENT_STATUS)) || {};
      if (_0xe53c5e.productTitle) {
        return String(_0xe53c5e.productTitle).trim();
      }
    } catch (_0x50eef6) {}
    const _0x3c5804 = String(this.store.settings.geminiApiKey || "").trim();
    const _0x436ede = String(this.store.settings.geminiModel || "gemini-2.5-flash").trim();
    if (_0x3c5804 && _0x5092c2 && _0x5092c2.b64) {
      try {
        const _0x1d7a6d = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(_0x436ede)}:generateContent?key=${encodeURIComponent(_0x3c5804)}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: "Đọc bức ảnh sản phẩm này và trả về DUY NHẤT dòng chữ Tên/Tiêu đề sản phẩm hiển thị trong ảnh (ví dụ: \"DKHOUSE Nồi Điện 1.8L Đa Năng, Nồi Cơm, Nồi Áp Suất Nấu Các Món, Tặng Vỉ Hấp\"). Bỏ qua nhãn phụ đầu dòng như \"Star Shop\", \"Mall\", \"Yêu thích\", giá tiền hay nút bấm. Nếu ảnh chỉ chụp vật thể không có chữ tên sản phẩm thì trả về đúng chữ NONE."
              }, {
                inlineData: {
                  mimeType: _0x5092c2.mime || "image/jpeg",
                  data: _0x5092c2.b64
                }
              }]
            }],
            generationConfig: {
              temperature: 0.1
            }
          }),
          signal: AbortSignal.timeout(10000)
        });
        if (_0x1d7a6d.ok) {
          const _0x1962e7 = await _0x1d7a6d.json().catch(() => ({}));
          const _0x3cbdb6 = (_0x1962e7.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
          const _0x208e52 = _0x3cbdb6.match(/\[\[?\s*PRODUCT_TITLE\s*:\s*([^\]\n]+?)\s*\]?\]/i);
          const _0x10b74f = (_0x208e52 ? _0x208e52[1] : _0x3cbdb6.split("\n")[0] || "").trim();
          if (_0x10b74f) {
            return _0x10b74f;
          }
        }
      } catch (_0x31364e) {}
    }
    try {
      const _0x420c00 = "Hãy nhìn vào bức ảnh sản phẩm đính kèm ở đầu cuộc trò chuyện và chỉ trả lời duy nhất 1 dòng theo đúng cú pháp: [[PRODUCT_TITLE: nguyên văn 100% tên tiêu đề sản phẩm trong ảnh]] (bỏ qua nhãn phụ đầu dòng như Star Shop/Mall; nếu trong ảnh không có chữ tên sản phẩm thì in [[PRODUCT_TITLE: NONE]]). Tuyệt đối không gọi bất kỳ tool tạo ảnh hay video nào.";
      await this._sendPromptToMuse(_0x319303, _0x420c00);
      const _0x164d08 = Date.now() + 14000;
      while (Date.now() < _0x164d08) {
        await new Promise(_0x483b0a => setTimeout(_0x483b0a, 650));
        const _0x49f494 = (await _0x319303.evaluate(JS_POLL_AGENT_STATUS)) || {};
        if (_0x49f494.productTitle) {
          return String(_0x49f494.productTitle).trim();
        }
      }
    } catch (_0x2bba14) {}
    return "";
  }
  async _saveMediaFromAttachment(_0x25e850, _0x5b6a8f, _0x278737 = "video", _0x400eba = "") {
    let _0xb91b7 = "unknown";
    const _0x362c8e = 2097152;
    for (let _0x303807 = 0; _0x303807 < 4; _0x303807 += 1) {
      const _0x136ce6 = `media_${Date.now()}_${_0x303807}`;
      try {
        const _0x18f237 = await _0x25e850.evaluate(buildPrepareMediaChunksJs(_0x5b6a8f, _0x136ce6), true, 120000);
        if (_0x18f237 && _0x18f237.ok && _0x18f237.b64Len > 0) {
          const _0x5c578c = [];
          for (let _0x593056 = 0; _0x593056 < _0x18f237.b64Len; _0x593056 += _0x362c8e) {
            const _0x18457b = await _0x25e850.evaluate(`window.__emHungMediaStore && window.__emHungMediaStore[${JSON.stringify(_0x136ce6)}] ? window.__emHungMediaStore[${JSON.stringify(_0x136ce6)}].slice(${_0x593056}, ${_0x593056 + _0x362c8e}) : ""`, false, 30000);
            _0x5c578c.push(_0x18457b || "");
          }
          await _0x25e850.evaluate(`if (window.__emHungMediaStore) delete window.__emHungMediaStore[${JSON.stringify(_0x136ce6)}];`).catch(() => {});
          const _0x6552af = _0x5c578c.join("");
          const _0x834708 = Buffer.from(_0x6552af, "base64");
          const _0x5cb429 = String(_0x18f237.mime || "").toLowerCase();
          let _0x4a75af = _0x278737 === "video" ? ".mp4" : ".png";
          if (_0x5cb429.includes("mp4")) {
            _0x4a75af = ".mp4";
          } else if (_0x5cb429.includes("webm")) {
            _0x4a75af = ".webm";
          } else if (_0x5cb429.includes("png")) {
            _0x4a75af = ".png";
          } else if (_0x5cb429.includes("jpeg") || _0x5cb429.includes("jpg")) {
            _0x4a75af = ".jpg";
          } else if (_0x5cb429.includes("webp")) {
            _0x4a75af = ".webp";
          }
          const _0x2bf1b7 = _0x278737 === "video" ? "vid" : "img";
          const _0x263a3e = String(_0x400eba || "").replace(/[\r\n\t]+/g, " ").replace(/[<>:"/\\|?*\x00-\x1f]/g, "-").replace(/\s+/g, " ").replace(/^[.\s]+|[.\s]+$/g, "").slice(0, 180).trim();
          const _0x56509d = _0x263a3e || `${_0x2bf1b7}_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;
          let _0x42d063 = `${_0x56509d}${_0x4a75af}`;
          let _0x2df40a = 1;
          while (fs.existsSync(path.join(this.store.mediaDir, _0x42d063))) {
            _0x2df40a += 1;
            _0x42d063 = `${_0x56509d}_${String(_0x2df40a).padStart(2, "0")}${_0x4a75af}`;
          }
          const _0x4fc243 = path.join(this.store.mediaDir, _0x42d063);
          fs.writeFileSync(_0x4fc243, _0x834708);
          try {
            const _0xb064bc = path.join(os.homedir(), "Downloads");
            if (fs.existsSync(_0xb064bc)) {
              const _0x2a276a = path.join(_0xb064bc, _0x42d063);
              fs.copyFileSync(_0x4fc243, _0x2a276a);
              this.log(`📥 Đã tự động tải ${_0x278737 === "video" ? "Video" : "Ảnh"} về Downloads: ${_0x42d063}`);
            }
          } catch (_0x3a4cb4) {
            this.log(`⚠️ Không thể copy file vào Downloads: ${_0x3a4cb4.message}`);
          }
          return {
            filename: _0x42d063,
            fullPath: _0x4fc243,
            url: `/v1/media/${encodeURIComponent(_0x42d063)}`,
            b64: _0x6552af,
            mime: _0x18f237.mime,
            size: _0x834708.length
          };
        }
        _0xb91b7 = _0x18f237?.err || "extract-failed";
      } catch (_0x505de5) {
        _0xb91b7 = _0x505de5.message || "extract-exception";
      }
      await new Promise(_0x1dd2e2 => setTimeout(_0x1dd2e2, 1500));
    }
    throw new Error(`Không tải được file ${_0x278737} từ Muse.ai: ${_0xb91b7}`);
  }
  async _probeVideoDuration(_0xa0a195, _0x43bf91) {
    if (!_0x43bf91) {
      return 0;
    }
    try {
      const _0x8e94e3 = await _0xa0a195.evaluate(buildProbeVideoDurationJs(_0x43bf91), true, 6000);
      if (Number.isFinite(_0x8e94e3) && _0x8e94e3 > 0) {
        return Number(_0x8e94e3);
      } else {
        return 0;
      }
    } catch (_0x2d6e4b) {
      return 0;
    }
  }
  async _generateMedia({
    expect = "video",
    prompt: _0x300150,
    model: _0x192830,
    aspectRatio = "9:16",
    duration = "20s",
    quality = "4K",
    referenceImages = [],
    accountId = "",
    rowId = "",
    onProgress = null
  }) {
    let _0x11fa4d = accountId ? this.store.getAccount(accountId) || this.store.pickAccount() : this.store.pickAccount();
    if (!_0x11fa4d) {
      const _0x2bf44a = await this.syncActiveBrowserSession({
        force: true
      }).catch(() => null);
      if (_0x2bf44a && _0x2bf44a.account) {
        _0x11fa4d = _0x2bf44a.account;
      }
    }
    if (!_0x11fa4d) {
      throw new Error("Chưa có ních Muse.ai nào đang LIVE. Vui lòng thêm hoặc kiểm tra ních ở mục [Ních Muse.ai].");
    }
    const _0x48dfd5 = expect === "video" ? Math.max(5, parseInt(String(duration || "20s").replace(/[^\d]/g, ""), 10) || 20) : 0;
    const _0x20153 = expect === "video" && _0x48dfd5 > 10;
    const _0x544edd = _0x20153 ? Math.max(2, Math.ceil(_0x48dfd5 / 10)) : 1;
    const _0x17f1e3 = _0x20153 ? Math.max(2, Math.ceil(_0x48dfd5 / 5)) : 1;
    const _0x277c07 = String(_0x300150 || "").trim();
    const _0x230e63 = [];
    if (aspectRatio) {
      _0x230e63.push(`aspect ratio ${aspectRatio}`);
    }
    if (expect === "video" && duration) {
      _0x230e63.push(`total duration ${_0x48dfd5}s`);
    }
    const _0x2106b3 = String(quality || "4K").toUpperCase();
    if (_0x2106b3 === "4K") {
      _0x230e63.push("resolution 4K Ultra HD 2160p, photorealistic, high detail");
    } else if (_0x2106b3 === "2K") {
      _0x230e63.push("resolution 2K QHD 1440p, sharp detail");
    } else if (_0x2106b3 === "1K") {
      _0x230e63.push("resolution 1K Full HD 1080p");
    }
    const _0x26ee46 = (Array.isArray(referenceImages) ? referenceImages : []).filter(_0x1fe08f => _0x1fe08f && _0x1fe08f.b64);
    const _0x2fa650 = _0x26ee46.some(_0x549928 => _0x549928.role === "character");
    const _0x1b433f = _0x26ee46.some(_0x36928f => _0x36928f.role === "product");
    const _0x182630 = _0x26ee46.find(_0xca16ba => _0xca16ba.role === "product") || _0x26ee46[0] || null;
    const _0x48596b = String(_0x182630?.name || "").trim();
    const _0x367147 = _0x48596b ? path.parse(_0x48596b).name.trim() : "";
    if (_0x2fa650) {
      _0x230e63.push("strictly preserve the exact face, facial features, hairstyle, outfit, and identity of the attached character reference image");
    }
    if (_0x1b433f) {
      _0x230e63.push("strictly preserve the exact appearance, logo, packaging, and details of the attached product reference image");
    }
    const _0x37c813 = _0x182630 ? "\n\n[YÊU CẦU BẮT BUỘC TRÍCH XUẤT TÊN SẢN PHẨM TRONG ẢNH ĐỂ ĐẶT TÊN FILE VIDEO / MANDATORY PRODUCT TITLE EXTRACTION]:\n- Hãy đọc kỹ bức ảnh sản phẩm đính kèm. Nếu trong ảnh có dòng chữ Tên/Tiêu đề sản phẩm (ví dụ ảnh chụp màn hình TikTok Shop / Shopee có dòng chữ tiêu đề như \"DKHOUSE Nồi Điện 1.8L Đa Năng, Nồi Cơm, Nồi Áp Suất Nấu Các Món, Tặng Vỉ Hấp\" — lưu ý bỏ qua các nhãn phụ đứng đầu như \"Star Shop\", \"Mall\", \"Yêu thích\", giá tiền hay nút mua hàng), bạn BẮT BUỘC phải in nguyên văn 100% tên sản phẩm đó ở dòng đầu tiên của câu trả lời theo đúng cú pháp:\n[[PRODUCT_TITLE: tên sản phẩm chính xác 100% như trong ảnh]]\n(Nếu ảnh chỉ chụp sản phẩm mà hoàn toàn không có chữ tiêu đề sản phẩm nào thì in [[PRODUCT_TITLE: NONE]])." : "";
    let _0x35a80e = _0x277c07;
    if (expect === "video") {
      if (_0x20153) {
        _0x35a80e = `Please create a complete ${_0x48dfd5}-second video (${_0x230e63.join(", ")}) for this scene: ${_0x277c07}

[YÊU CẦU BẮT BUỘC VỀ ĐỘ DÀI ${_0x48dfd5} GIÂY & LỆNH GHÉP VIDEO HOÀN CHỈNH / MANDATORY MULTI-CLIP & FFMPEG STITCHING]:
Vì mỗi đoạn video đơn lẻ chỉ dài tối đa 5s–10s, bạn BẮT BUỘC thực hiện đầy đủ 2 bước sau trong lượt này:
1. Chia kịch bản thành ${_0x544edd} phân cảnh nối tiếp nhau mượt mà (ví dụ ${_0x544edd} đoạn video 10s hoặc ${_0x17f1e3} đoạn 5s = tổng cộng ${_0x48dfd5} giây), giữ đồng nhất ${_0x2fa650 ? "khuôn mặt & trang phục nhân vật mẫu đính kèm, " : ""}bối cảnh${_0x1b433f ? " và giữ nguyên chính xác sản phẩm mẫu đính kèm" : ""}, rồi tạo ngay tất cả các đoạn video thành phần đó.
2. GHÉP VIDEO HOÀN CHỈNH (STITCH VIDEO): Ngay sau khi tạo xong các đoạn video thành phần, BẮT BUỘC dùng công cụ ffmpeg trong workspace để ghép nối (concatenate/stitch) tất cả các đoạn video theo đúng thứ tự thành 1 file video MP4 hoàn chỉnh duy nhất dài ${_0x48dfd5} giây (final_stitched_${_0x48dfd5}s.mp4) và đính kèm/xuất file video MP4 hoàn chỉnh đó ra khung chat!${_0x37c813}`;
      } else {
        _0x35a80e = `Please generate a video (${_0x230e63.join(", ") || "aspect ratio 9:16"}): ${_0x277c07}${_0x37c813}`;
      }
    } else {
      _0x35a80e = `Please generate an image (${_0x230e63.join(", ") || "high quality"}): ${_0x277c07}${_0x37c813}`;
    }
    const _0x56c617 = this.store.createTask(expect, _0x277c07, _0x192830, _0x11fa4d.id, {
      row_id: rowId || "",
      aspect_ratio: aspectRatio,
      duration: expect === "video" ? `${_0x48dfd5}s` : "",
      quality: _0x2106b3
    });
    const _0x3cb32f = (_0x5462b9, _0x54aedb) => {
      this.store.updateTaskProgress(_0x56c617.id, _0x5462b9, _0x54aedb);
      if (typeof onProgress === "function") {
        try {
          onProgress(_0x5462b9, _0x54aedb);
        } catch (_0x144186) {}
      }
    };
    this.activeCount += 1;
    let _0x3326d1 = null;
    try {
      _0x3cb32f(10, "Đang mở cửa sổ Chrome riêng & nạp Cookie ních...");
      this.log(`[${_0x11fa4d.name}] Mở Chrome bắt đầu tạo ${expect.toUpperCase()} (${aspectRatio}, ${expect === "video" ? `${_0x48dfd5}s${_0x20153 ? " [Ghép đa cảnh]" : ""}, ` : ""}${_0x2106b3}): "${_0x277c07.slice(0, 60)}..."`);
      _0x3326d1 = await this._openSessionPage(_0x11fa4d, MUSE_NEW_THREAD, {
        reuseMainTab: true
      });
      const {
        cdp: _0x1c0b4a,
        streamSlot: _0x33597c
      } = _0x3326d1;
      _0x3cb32f(20, `Đang kết nối máy chủ Muse VM (Cửa sổ #${(_0x33597c || 0) + 1})...`);
      const _0x538892 = await this._waitWsReady(_0x1c0b4a, 25000);
      if (!_0x538892.ok) {
        if (_0x538892.state === "logged-out") {
          this.store.markDie(_0x11fa4d.id, _0x538892.reason);
        } else {
          this.store.markFail(_0x11fa4d.id, _0x538892.reason);
        }
        throw new Error(_0x538892.reason);
      }
      const _0x98ee02 = new Set();
      let _0x19fd6c = 0;
      await this._withAccountSendLock(_0x11fa4d.id, async () => {
        const _0x4c9af6 = await _0x1c0b4a.evaluate("\n          (() => {\n            return document.querySelectorAll('div[class*=\"hatch-chat-groupable-bubble\"]').length > 0 ||\n                   document.querySelectorAll('[data-testid^=\"hatch-chat-attachment-presentation-\"]').length > 0;\n          })()\n        ");
        if (_0x4c9af6) {
          await _0x1c0b4a.send("Page.navigate", {
            url: MUSE_NEW_THREAD
          });
          await new Promise(_0x57ab2a => setTimeout(_0x57ab2a, 1500));
          await this._waitWsReady(_0x1c0b4a, 22000);
        }
        await _0x1c0b4a.evaluate(JS_SCROLL_BOTTOM);
        if (_0x26ee46.length > 0) {
          _0x3cb32f(28, `Đang tải ${_0x26ee46.length} ảnh tham chiếu (Nhân vật / Sản phẩm) lên Muse.ai...`);
          await this._attachReferenceImages(_0x1c0b4a, _0x26ee46);
        } else {
          await _0x1c0b4a.evaluate(JS_CLEAR_ATTACHMENTS);
        }
        const _0x3fca4d = (await _0x1c0b4a.evaluate(JS_GET_ATTACHMENTS)) || [];
        _0x98ee02.clear();
        for (const _0x7df737 of _0x3fca4d) {
          if (_0x7df737.src) {
            _0x98ee02.add(_0x7df737.src);
          }
          if (_0x7df737.vSrc) {
            _0x98ee02.add(_0x7df737.vSrc);
          }
          if (_0x7df737.iSrc) {
            _0x98ee02.add(_0x7df737.iSrc);
          }
        }
        const _0x3cc595 = (await _0x1c0b4a.evaluate(JS_POLL_AGENT_STATUS)) || {
          cnt: 0
        };
        _0x19fd6c = Number(_0x3cc595.cnt || 0);
        _0x3cb32f(35, _0x20153 ? `Đang gửi lệnh tạo & ghép Video ${_0x48dfd5}s trên Muse.ai...` : "Đang nhập Prompt và bấm nút Gửi trên Muse.ai...");
        await this._sendPromptToMuse(_0x1c0b4a, _0x35a80e);
        const _0x19ac3b = Date.now() + 4500;
        while (Date.now() < _0x19ac3b) {
          await new Promise(_0x1f1c98 => setTimeout(_0x1f1c98, 500));
          const _0x4d59c8 = String((await _0x1c0b4a.evaluate("location.href")) || "");
          const _0x187028 = (await _0x1c0b4a.evaluate(JS_POLL_AGENT_STATUS)) || {};
          if (!_0x4d59c8.endsWith("/thread/new") && _0x4d59c8.includes("/thread/") || _0x187028.stop || Number(_0x187028.cnt || 0) > _0x19fd6c) {
            break;
          }
        }
      });
      this.log(`[${_0x11fa4d.name}] [Luồng #${(_0x33597c || 0) + 1}] Đã gửi lệnh vào ô chat Muse.ai${_0x20153 ? ` (Yêu cầu tạo ${_0x544edd} phân cảnh & ghép video ${_0x48dfd5}s)` : ""}, đang chờ render...`);
      const _0x53329e = expect === "video" ? Number(this.store.settings.videoTimeout || 600) : Number(this.store.settings.genTimeout || 240);
      const _0x28f18c = Math.max(0, this.activeCount - 1) * 420;
      const _0x1c71cf = (_0x20153 ? Math.max(_0x53329e, _0x48dfd5 * 35, 900) : _0x53329e) + _0x28f18c;
      const _0x208f13 = Date.now() + _0x1c71cf * 1000;
      const _0x1a374c = Date.now();
      let _0x12e15e = Date.now();
      let _0x34adcb = 0;
      let _0x4dbba4 = "";
      let _0x13b8e4 = null;
      let _0x4a9a99 = "";
      let _0x4d982d = 0;
      let _0xaa31a4 = "";
      let _0x236798 = 0;
      let _0x340f3b = "";
      const _0x51f6ce = new Map();
      const _0x2715a1 = new Set();
      let _0x38edcb = 0;
      let _0x103e3a = 0;
      let _0x3cdabe = 0;
      let _0x4494f7 = 0;
      let _0x22ae0d = 0;
      let _0x28f341 = "";
      let _0x2d4539 = 0;
      let _0x2158f0 = 0;
      while (Date.now() < _0x208f13) {
        await new Promise(_0x4f1fe9 => setTimeout(_0x4f1fe9, 900));
        _0x2158f0 += 1;
        if (_0x2158f0 % 10 === 0) {
          await _0x1c0b4a.send("Emulation.setFocusEmulationEnabled", {
            enabled: true
          }).catch(() => {});
          await _0x1c0b4a.send("Page.setWebLifecycleState", {
            state: "active"
          }).catch(() => {});
        }
        await _0x1c0b4a.evaluate(JS_SCROLL_BOTTOM);
        const _0x534ccd = Math.round((Date.now() - _0x1a374c) / 1000);
        const _0x2c4395 = Math.round((Date.now() - _0x12e15e) / 1000);
        const _0x23c99e = Math.min(92, Math.round(36 + _0x534ccd * 0.45));
        const _0x3c0ce2 = (await _0x1c0b4a.evaluate(JS_POLL_AGENT_STATUS)) || {};
        if (_0x3c0ce2.productTitle && !_0x340f3b) {
          _0x340f3b = String(_0x3c0ce2.productTitle).trim();
        }
        const _0x2ed6b0 = String(_0x3c0ce2.tail || "");
        const _0x1e1d50 = Number(_0x3c0ce2.cnt || 0);
        const _0x521188 = String(_0x3c0ce2.txt || "").trim();
        const _0x312c3d = String(_0x3c0ce2.statusStep || "").trim();
        const _0xba1887 = Boolean(_0x3c0ce2.stop);
        if (/额度不足|积分不足|out of credits|达到上限|token limit|hết\\s*hạn\\s*mức|hết\\s*lượt|hết\\s*credit|đạt\\s*giới\\s*hạn/i.test(_0x2ed6b0)) {
          throw new Error("Ních Muse.ai đã hết hạn mức (Out of credits / Token limit)");
        }
        const _0x27a688 = !_0xba1887 && /Still sending|Delivery not confirmed|正在发送|未确认送达|vẫn\\s*đang\\s*gửi|chưa\\s*xác\\s*nhận|đang\\s*gửi/i.test(_0x2ed6b0);
        if (_0x27a688 && _0x2c4395 >= 18) {
          const _0x23df4d = await this._tryClickRetrySendButton(_0x1c0b4a);
          if (_0x23df4d) {
            this.log(`[${_0x11fa4d.name}] [Luồng #${(_0x33597c || 0) + 1}] 🔄 Tự động bấm nút Gửi lại (Retry) trên Muse.ai...`);
            _0x12e15e = Date.now();
            await new Promise(_0x409078 => setTimeout(_0x409078, 3200));
            continue;
          }
          if (_0x1e1d50 <= _0x19fd6c && _0x34adcb < 4) {
            _0x34adcb += 1;
            this.log(`[${_0x11fa4d.name}] [Luồng #${(_0x33597c || 0) + 1}] 🔄 Phát hiện lệnh chờ gửi ("Still sending"), đang tự động làm mới kết nối & gửi lại câu lệnh (Lần ${_0x34adcb}/4)...`);
            _0x3cb32f(Math.min(45, _0x23c99e), `Đang tự động làm mới kết nối & gửi lại lệnh (Lần ${_0x34adcb}/4)...`);
            await this._withAccountSendLock(_0x11fa4d.id, async () => {
              await _0x1c0b4a.send("Page.navigate", {
                url: MUSE_NEW_THREAD
              });
              await new Promise(_0x4b04dc => setTimeout(_0x4b04dc, 1800));
              await this._waitWsReady(_0x1c0b4a, 25000);
              if (_0x26ee46.length > 0) {
                await this._attachReferenceImages(_0x1c0b4a, _0x26ee46);
              }
              const _0x1be30b = (await _0x1c0b4a.evaluate(JS_GET_ATTACHMENTS)) || [];
              _0x98ee02.clear();
              for (const _0x36021b of _0x1be30b) {
                if (_0x36021b.src) {
                  _0x98ee02.add(_0x36021b.src);
                }
                if (_0x36021b.vSrc) {
                  _0x98ee02.add(_0x36021b.vSrc);
                }
                if (_0x36021b.iSrc) {
                  _0x98ee02.add(_0x36021b.iSrc);
                }
              }
              const _0x2e2655 = (await _0x1c0b4a.evaluate(JS_POLL_AGENT_STATUS)) || {
                cnt: 0
              };
              _0x19fd6c = Number(_0x2e2655.cnt || 0);
              await this._sendPromptToMuse(_0x1c0b4a, _0x35a80e);
              await new Promise(_0x16a5dc => setTimeout(_0x16a5dc, 2500));
            });
            _0x12e15e = Date.now();
            _0x22ae0d = 0;
            _0x2d4539 = 0;
            continue;
          } else if (_0x1e1d50 > _0x19fd6c && _0x4dbba4 && _0x34adcb < 4) {
            _0x34adcb += 1;
            this.log(`[${_0x11fa4d.name}] [Luồng #${(_0x33597c || 0) + 1}] 🔄 Tự động gửi lại lệnh ghép video (Lần ${_0x34adcb}/4)...`);
            await this._withAccountSendLock(_0x11fa4d.id, async () => {
              await _0x1c0b4a.send("Page.reload").catch(() => {});
              await new Promise(_0x14633a => setTimeout(_0x14633a, 2600));
              await this._waitWsReady(_0x1c0b4a, 20000).catch(() => {});
              await this._sendPromptToMuse(_0x1c0b4a, _0x4dbba4);
            });
            _0x12e15e = Date.now();
            continue;
          }
        }
        const _0xc194c5 = (await _0x1c0b4a.evaluate(JS_GET_ATTACHMENTS)) || [];
        const _0x52e286 = [];
        for (const _0x262648 of _0xc194c5) {
          const _0x2562e4 = String(_0x262648.tid || "").toLowerCase();
          const _0x11dbe5 = Boolean(_0x262648.hasVideo);
          const _0x426b55 = _0x262648.src || "";
          const _0x1ff0f1 = _0x262648.vSrc || "";
          let _0x22cd32 = false;
          if (expect === "video") {
            _0x22cd32 = _0x11dbe5 || Boolean(_0x1ff0f1) || _0x426b55.endsWith(".mp4") || _0x426b55.endsWith(".webm") || _0x426b55.endsWith(".mov");
          } else {
            _0x22cd32 = _0x2562e4.includes("image") || !_0x11dbe5 && !_0x426b55.endsWith(".mp4") && !_0x426b55.endsWith(".webm") && !_0x426b55.endsWith(".mov");
          }
          if (!_0x22cd32) {
            continue;
          }
          const _0x17c939 = expect === "video" ? _0x1ff0f1 || (_0x426b55.endsWith(".mp4") || _0x426b55.endsWith(".webm") || _0x426b55.endsWith(".mov") ? _0x426b55 : "") : _0x426b55;
          if (_0x17c939 && !_0x98ee02.has(_0x17c939)) {
            _0x52e286.push({
              ..._0x262648,
              checkSrc: _0x17c939
            });
          }
        }
        const _0x21feaa = `${_0x1e1d50}:${_0x521188.length}:${_0x312c3d}:${_0x52e286.length}:${_0xba1887 ? 1 : 0}`;
        if (_0x21feaa === _0x28f341) {
          _0x2d4539 += 1;
        } else {
          _0x28f341 = _0x21feaa;
          _0x2d4539 = 0;
        }
        const _0x178f41 = !_0xba1887 && _0x52e286.length === 0 && _0x1e1d50 <= _0x19fd6c && _0x2c4395 > 35;
        if (_0x178f41) {
          _0x22ae0d += 1;
        } else {
          _0x22ae0d = 0;
        }
        if (_0x22ae0d >= 5 || _0x2d4539 >= 68 && _0x2c4395 > 60) {
          _0x22ae0d = 0;
          _0x2d4539 = 0;
          const _0x3ee8bd = String((await _0x1c0b4a.evaluate("location.href")) || "");
          if (_0x3ee8bd.endsWith("/thread/new") && _0x1e1d50 <= _0x19fd6c && _0x34adcb < 4) {
            _0x34adcb += 1;
            this.log(`[${_0x11fa4d.name}] [Luồng #${(_0x33597c || 0) + 1}] 🔄 Luồng /thread/new chưa khởi tạo trên máy chủ, tự động gửi lại câu lệnh (Lần ${_0x34adcb}/4)...`);
            await this._withAccountSendLock(_0x11fa4d.id, async () => {
              await _0x1c0b4a.send("Page.navigate", {
                url: MUSE_NEW_THREAD
              });
              await new Promise(_0x12bcc7 => setTimeout(_0x12bcc7, 1800));
              await this._waitWsReady(_0x1c0b4a, 25000);
              if (_0x26ee46.length > 0) {
                await this._attachReferenceImages(_0x1c0b4a, _0x26ee46);
              }
              await this._sendPromptToMuse(_0x1c0b4a, _0x35a80e);
              await new Promise(_0x417d17 => setTimeout(_0x417d17, 2500));
            });
            _0x12e15e = Date.now();
            continue;
          }
          this.log(`[${_0x11fa4d.name}] [Luồng #${(_0x33597c || 0) + 1}] Làm mới đồng bộ luồng Muse.ai để nhận trạng thái/video mới nhất từ máy chủ...`);
          if (this.store.settings.showChromeWindow !== false) {
            await _0x1c0b4a.send("Page.bringToFront").catch(() => {});
          }
          await _0x1c0b4a.send("Page.reload").catch(() => {});
          await new Promise(_0x4b155c => setTimeout(_0x4b155c, 3200));
          await this._waitWsReady(_0x1c0b4a, 18000).catch(() => {});
          continue;
        }
        if (!_0x20153) {
          const _0x33293b = _0x52e286.length ? _0x52e286[_0x52e286.length - 1] : null;
          if (_0x33293b) {
            const _0x1f1663 = Number(_0x33293b.w || 0);
            const _0x28de32 = Number(_0x33293b.h || 0);
            if (_0x33293b.checkSrc === _0x4a9a99) {
              _0x4d982d += 1;
            } else {
              _0x4a9a99 = _0x33293b.checkSrc;
              _0x4d982d = 0;
            }
            if (!_0xba1887) {
              _0x4494f7 += 1;
            } else {
              _0x4494f7 = 0;
            }
            if (!_0xba1887 && _0x4494f7 >= 3 && (_0x1f1663 > 0 && _0x28de32 > 0 || _0x4d982d >= 3)) {
              _0x13b8e4 = _0x33293b;
              break;
            }
          } else {
            _0x4494f7 = 0;
          }
          const _0x12dd87 = _0x521188 ? ` · "${_0x521188.slice(0, 40)}..."` : _0x312c3d ? ` · ${_0x312c3d.slice(0, 45)}` : "";
          _0x3cb32f(_0x23c99e, `Muse.ai đang tạo ${expect === "video" ? "Video" : "Ảnh"} (${_0x534ccd}s)${_0x12dd87}`);
          if (_0x1e1d50 > _0x19fd6c && _0x521188 && !_0xba1887 && _0x52e286.length === 0) {
            const _0x372733 = /\.(?:webp|png|jpe?g|mp4|webm)|imagine_media|deliverable|generated\s+.*image|verified\s+generated|artifact|video/i.test(_0x521188);
            if (!_0x372733) {
              if (_0x521188 === _0xaa31a4) {
                _0x236798 += 1;
              } else {
                _0xaa31a4 = _0x521188;
                _0x236798 = 0;
              }
              if (_0x236798 >= 12 && _0x534ccd > 10) {
                throw new Error(`Muse.ai chỉ trả lời văn bản, không tạo ${expect}: "${_0x521188.slice(0, 120)}"`);
              }
            } else {
              _0x236798 = 0;
            }
          } else {
            _0x236798 = 0;
          }
          continue;
        }
        for (const _0x21051f of _0x52e286) {
          const _0x27519e = _0x21051f.checkSrc;
          let _0x2bd6f3 = Number(_0x21051f.dur || 0);
          if (!_0x2bd6f3 && (!_0x51f6ce.has(_0x27519e) || _0x51f6ce.get(_0x27519e) === 0)) {
            _0x2bd6f3 = await this._probeVideoDuration(_0x1c0b4a, _0x27519e);
          }
          if (_0x2bd6f3 > 0 || !_0x51f6ce.has(_0x27519e)) {
            _0x51f6ce.set(_0x27519e, _0x2bd6f3);
          }
        }
        const _0x312f94 = _0x52e286.length ? _0x52e286[_0x52e286.length - 1] : null;
        if (_0x312f94) {
          const _0x138fe7 = _0x312f94.checkSrc;
          const _0x5a4332 = _0x51f6ce.get(_0x138fe7) || Number(_0x312f94.dur || 0);
          if (_0x138fe7 === _0x4a9a99) {
            _0x4d982d += 1;
          } else {
            _0x4a9a99 = _0x138fe7;
            _0x4d982d = 0;
          }
          if (!_0xba1887) {
            _0x4494f7 += 1;
          } else {
            _0x4494f7 = 0;
          }
          if (!_0xba1887 && _0x4494f7 >= 4 && _0x5a4332 >= _0x48dfd5 * 0.72) {
            this.log(`[${_0x11fa4d.name}] [Luồng #${(_0x33597c || 0) + 1}] ✅ Đã nhận được Video ghép hoàn chỉnh dài ${_0x5a4332}s (Mục tiêu: ${_0x48dfd5}s)!`);
            _0x13b8e4 = _0x312f94;
            break;
          }
          const _0x4b39c2 = Math.min(11, _0x48dfd5 * 0.65);
          if (_0x103e3a > 0 && !_0x2715a1.has(_0x138fe7) && !_0xba1887 && _0x4494f7 >= 5 && (_0x5a4332 >= _0x4b39c2 || _0x103e3a >= 2 && _0x5a4332 === 0 && _0x4d982d >= 5)) {
            this.log(`[${_0x11fa4d.name}] [Luồng #${(_0x33597c || 0) + 1}] ✅ Muse.ai đã hoàn tất lệnh ghép video và xuất file mới (${_0x5a4332 ? _0x5a4332 + "s" : "MP4 hoàn chỉnh"})!`);
            _0x13b8e4 = _0x312f94;
            break;
          }
        } else {
          _0x4494f7 = 0;
        }
        const _0x3079fd = _0x52e286.length;
        const _0x2ea3e5 = _0x52e286.reduce((_0x15a120, _0x410894) => {
          const _0x3511f6 = _0x51f6ce.get(_0x410894.checkSrc) || Number(_0x410894.dur || 0);
          return _0x15a120 + (_0x3511f6 > 0 ? _0x3511f6 : 6);
        }, 0);
        if (_0xba1887) {
          _0x3cdabe = 0;
          const _0x1e45a5 = _0x521188 ? ` · "${_0x521188.slice(0, 35)}..."` : _0x312c3d ? ` · ${_0x312c3d.slice(0, 42)}` : "";
          _0x3cb32f(_0x23c99e, _0x3079fd > 0 ? `Muse đang tạo & ghép video ${_0x48dfd5}s (Đã có ${_0x3079fd} clip ~${Math.round(_0x2ea3e5)}s · ${_0x534ccd}s)` : `Muse đang tạo phân cảnh cho video ${_0x48dfd5}s (${_0x534ccd}s)${_0x1e45a5}`);
          continue;
        }
        if (_0x1e1d50 > _0x19fd6c || _0x3079fd > 0) {
          _0x3cdabe += 1;
        }
        if (_0x3cdabe >= 6) {
          _0x3cdabe = 0;
          const _0x327ddb = _0x182630 && !_0x340f3b ? " Đồng thời BẮT BUỘC in kèm dòng [[PRODUCT_TITLE: tên sản phẩm chính xác 100% hiển thị trong ảnh đính kèm]] (hoặc [[PRODUCT_TITLE: NONE]] nếu ảnh không có chữ tiêu đề) trong câu trả lời!" : "";
          if (_0x3079fd === 0 && _0x38edcb < 2) {
            _0x38edcb += 1;
            const _0x6a12d4 = `Hãy tiến hành tạo ngay tất cả các đoạn video cho các phân cảnh trên (tổng thời lượng ${_0x48dfd5} giây, tỉ lệ ${aspectRatio}), sau đó BẮT BUỘC dùng công cụ ffmpeg ghép nối (concatenate/stitch) toàn bộ các đoạn video lại thành 1 file video MP4 hoàn chỉnh duy nhất dài ${_0x48dfd5} giây (final_stitched_${_0x48dfd5}s.mp4) và gửi file video MP4 hoàn chỉnh lên khung chat!${_0x327ddb}`;
            _0x3cb32f(Math.min(86, _0x23c99e), `🎬 Đang ra lệnh cho Muse bắt đầu render các cảnh & ghép video ${_0x48dfd5}s...`);
            this.log(`[${_0x11fa4d.name}] [Luồng #${(_0x33597c || 0) + 1}] 🎬 Muse vừa viết kịch bản chữ. Đang gửi lệnh bắt buộc render & ghép video ${_0x48dfd5}s (Lần ${_0x38edcb})...`);
            _0x4dbba4 = _0x6a12d4;
            await this._withAccountSendLock(_0x11fa4d.id, async () => {
              await this._sendPromptToMuse(_0x1c0b4a, _0x6a12d4);
            });
            _0x12e15e = Date.now();
            _0x4494f7 = 0;
            await new Promise(_0x29fe21 => setTimeout(_0x29fe21, 2500));
            continue;
          }
          if (_0x3079fd > 0 && _0x103e3a < 3) {
            for (const _0x2072b6 of _0x52e286) {
              _0x2715a1.add(_0x2072b6.checkSrc);
            }
            _0x103e3a += 1;
            let _0x2fe029 = "";
            if (_0x2ea3e5 < _0x48dfd5 * 0.72 && _0x3079fd < _0x544edd && _0x103e3a === 1) {
              _0x2fe029 = `Hiện tại mới có ${_0x3079fd} đoạn video ngắn (~${Math.round(_0x2ea3e5)} giây), chưa đủ độ dài ${_0x48dfd5} giây đã chọn. Hãy tạo tiếp các phân cảnh nối tiếp theo đúng kịch bản cho đủ tổng thời lượng ${_0x48dfd5} giây, sau đó BẮT BUỘC dùng lệnh ffmpeg ghép nối (concatenate/stitch) tất cả các đoạn video vừa tạo theo đúng thứ tự thành 1 file video MP4 hoàn chỉnh duy nhất dài ${_0x48dfd5} giây (final_stitched_${_0x48dfd5}s.mp4) và đính kèm file video hoàn chỉnh đó lên khung chat!${_0x327ddb}`;
              _0x3cb32f(Math.min(88, _0x23c99e), `🎬 Đang ra lệnh cho Muse tạo thêm cảnh & ghép thành video ${_0x48dfd5}s hoàn chỉnh...`);
              this.log(`[${_0x11fa4d.name}] [Luồng #${(_0x33597c || 0) + 1}] 🎬 Mới có ${_0x3079fd} clip (~${Math.round(_0x2ea3e5)}s). Đang ra lệnh tạo tiếp & dùng FFmpeg ghép video ${_0x48dfd5}s hoàn chỉnh (Lần ${_0x103e3a})...`);
            } else {
              _0x2fe029 = `Bây giờ hãy ghép nối tất cả ${_0x3079fd} đoạn video vừa tạo ở trên theo đúng thứ tự thành 1 video MP4 hoàn chỉnh duy nhất dài ${_0x48dfd5} giây! (Please run ffmpeg right now in your workspace to concatenate/stitch all ${_0x3079fd} generated video clips above in sequential order into ONE single seamless final MP4 video file named final_stitched_${_0x48dfd5}s.mp4, and attach/present that final stitched MP4 video in the chat!)${_0x327ddb}`;
              _0x3cb32f(Math.min(90, _0x23c99e), `🎬 Đang ra lệnh cho Muse ghép nối ${_0x3079fd} đoạn clip thành 1 video ${_0x48dfd5}s hoàn chỉnh...`);
              this.log(`[${_0x11fa4d.name}] [Luồng #${(_0x33597c || 0) + 1}] 🎬 Đã có ${_0x3079fd} clip (~${Math.round(_0x2ea3e5)}s). Đang ra lệnh cho Muse ghép nối thành 1 video ${_0x48dfd5}s hoàn chỉnh (Lần ${_0x103e3a})...`);
            }
            _0x4dbba4 = _0x2fe029;
            await this._withAccountSendLock(_0x11fa4d.id, async () => {
              await this._sendPromptToMuse(_0x1c0b4a, _0x2fe029);
            });
            _0x12e15e = Date.now();
            _0x4494f7 = 0;
            await new Promise(_0x29a1e5 => setTimeout(_0x29a1e5, 2500));
            continue;
          } else if (_0x312f94 && _0x103e3a >= 3 && _0x4494f7 >= 8) {
            this.log(`[${_0x11fa4d.name}] [Luồng #${(_0x33597c || 0) + 1}] ⚠️ Đã hoàn tất ${_0x103e3a} lệnh ghép video trên Chrome, lấy file video mới nhất từ Muse.ai.`);
            _0x13b8e4 = _0x312f94;
            break;
          }
        }
      }
      if (!_0x13b8e4) {
        throw new Error(`Quá thời gian chờ (${_0x1c71cf}s) nhưng Muse.ai chưa trả về file ${expect} mới.`);
      }
      if (_0x182630 && !_0x340f3b) {
        _0x3cb32f(94, "Đang đọc tên sản phẩm từ ảnh để đặt tên file Video...");
        _0x340f3b = await this._extractProductTitleFallback(_0x1c0b4a, _0x182630);
      }
      const _0x900d6a = _0x182630 ? this._normalizeProductVideoTitle(_0x340f3b, _0x367147) : "";
      if (_0x900d6a) {
        this.log(`[${_0x11fa4d.name}] 🏷️ Đặt tên file ${expect.toUpperCase()} theo ảnh sản phẩm: "${_0x900d6a}"`);
      }
      _0x3cb32f(95, `Đang tải file ${expect === "video" ? "Video" : "Ảnh"} về máy...`);
      const _0x15c4ba = (expect === "video" ? _0x13b8e4.vSrc : null) || _0x13b8e4.src || "";
      const _0x5258fb = await this._saveMediaFromAttachment(_0x1c0b4a, _0x15c4ba, expect, _0x900d6a);
      await this._syncRefreshedCookies(_0x1c0b4a, _0x11fa4d, "RUNNING");
      this.store.markLive(_0x11fa4d.id, {
        vm_state: "RUNNING"
      });
      if (expect === "video") {
        const _0x3e6e8e = {
          video: {
            url: _0x5258fb.url,
            filename: _0x5258fb.filename,
            size: _0x5258fb.size
          },
          productTitle: _0x900d6a
        };
        this.store.finishTask(_0x56c617.id, _0x3e6e8e);
        this.log(`[${_0x11fa4d.name}] 🎉 Tạo VIDEO thành công: ${_0x5258fb.filename}`);
        return {
          taskId: _0x56c617.id,
          accountId: _0x11fa4d.id,
          accountName: _0x11fa4d.name,
          productTitle: _0x900d6a,
          video: _0x5258fb
        };
      } else {
        const _0x6a6478 = {
          images: [{
            url: _0x5258fb.url,
            filename: _0x5258fb.filename,
            size: _0x5258fb.size
          }],
          productTitle: _0x900d6a
        };
        this.store.finishTask(_0x56c617.id, _0x6a6478);
        this.log(`[${_0x11fa4d.name}] 🎉 Tạo ẢNH thành công: ${_0x5258fb.filename}`);
        return {
          taskId: _0x56c617.id,
          accountId: _0x11fa4d.id,
          accountName: _0x11fa4d.name,
          productTitle: _0x900d6a,
          images: [_0x5258fb]
        };
      }
    } catch (_0x4c154a) {
      this.log(`[${_0x11fa4d.name}] ❌ Lỗi tạo ${expect}: ${_0x4c154a.message}`, "error");
      this.store.markFail(_0x11fa4d.id, _0x4c154a.message);
      this.store.finishTask(_0x56c617.id, null, _0x4c154a.message);
      throw _0x4c154a;
    } finally {
      this.activeCount = Math.max(0, this.activeCount - 1);
      await this._closeSessionPage(_0x3326d1);
    }
  }
  async generateImage(_0x16e0f5) {
    return this._generateMedia({
      ..._0x16e0f5,
      expect: "image"
    });
  }
  async generateVideo(_0x3a6773) {
    const _0x168218 = _0x3a6773.referenceImage ? [_0x3a6773.referenceImage] : Array.isArray(_0x3a6773.referenceImages) ? _0x3a6773.referenceImages : [];
    return this._generateMedia({
      ..._0x3a6773,
      referenceImages: _0x168218,
      expect: "video"
    });
  }
  async chatCompletion({
    prompt: _0x3b1cfa,
    model = "muse-spark",
    referenceImages = [],
    onDelta = null
  }) {
    let _0x15aea4 = this.store.pickAccount();
    if (!_0x15aea4) {
      const _0x1f91fc = await this.syncActiveBrowserSession({
        force: true
      }).catch(() => null);
      if (_0x1f91fc && _0x1f91fc.account) {
        _0x15aea4 = _0x1f91fc.account;
      }
    }
    if (!_0x15aea4) {
      throw new Error("Chưa có ních Muse.ai nào đang LIVE. Vui lòng thêm hoặc kiểm tra ních ở mục [Ních Muse.ai].");
    }
    const _0x28cc5c = (Array.isArray(referenceImages) ? referenceImages : []).filter(_0x1feaf5 => _0x1feaf5 && _0x1feaf5.b64).slice(0, 6);
    const _0x4ecc90 = this.store.createTask("chat", _0x3b1cfa, model, _0x15aea4.id);
    this.activeCount += 1;
    let _0x593633 = null;
    try {
      _0x593633 = await this._openSessionPage(_0x15aea4, MUSE_NEW_THREAD, {
        reuseMainTab: _0x28cc5c.length === 0
      });
      const {
        cdp: _0x13c915
      } = _0x593633;
      const _0x41d77a = await this._waitWsReady(_0x13c915, 22000);
      if (!_0x41d77a.ok) {
        if (_0x41d77a.state === "logged-out") {
          this.store.markDie(_0x15aea4.id, _0x41d77a.reason);
        } else {
          this.store.markFail(_0x15aea4.id, _0x41d77a.reason);
        }
        throw new Error(_0x41d77a.reason);
      }
      let _0x36bbf7 = 0;
      let _0x29229a = "";
      await this._withAccountSendLock(_0x15aea4.id, async () => {
        if (_0x28cc5c.length > 0) {
          const _0xf29d43 = await _0x13c915.evaluate("\n            (() => {\n              return document.querySelectorAll('div[class*=\"hatch-chat-groupable-bubble\"]').length > 0 ||\n                     document.querySelectorAll('[data-testid^=\"hatch-chat-attachment-presentation-\"]').length > 0;\n            })()\n          ");
          if (_0xf29d43) {
            await _0x13c915.send("Page.navigate", {
              url: MUSE_NEW_THREAD
            });
            await new Promise(_0x414847 => setTimeout(_0x414847, 1500));
            await this._waitWsReady(_0x13c915, 22000);
          }
          await _0x13c915.evaluate(JS_SCROLL_BOTTOM);
          await this._attachReferenceImages(_0x13c915, _0x28cc5c);
        } else {
          await _0x13c915.evaluate(JS_CLEAR_ATTACHMENTS).catch(() => {});
        }
        const _0x5a3bae = (await _0x13c915.evaluate(JS_POLL_AGENT_STATUS)) || {
          cnt: 0,
          txt: ""
        };
        _0x36bbf7 = Number(_0x5a3bae.cnt || 0);
        _0x29229a = String(_0x5a3bae.txt || "").trim();
        await this._sendPromptToMuse(_0x13c915, _0x3b1cfa);
        await new Promise(_0x25e466 => setTimeout(_0x25e466, 1200));
      });
      const _0x23c1d4 = Number(this.store.settings.genTimeout || 240) * 1000;
      const _0xe5d2e5 = Date.now();
      let _0x72b05d = "";
      let _0x356a68 = "";
      let _0x343713 = 0;
      while (Date.now() - _0xe5d2e5 < _0x23c1d4) {
        await new Promise(_0x1acbdc => setTimeout(_0x1acbdc, 250));
        await _0x13c915.evaluate(JS_SCROLL_BOTTOM);
        const _0x4c3114 = (await _0x13c915.evaluate(JS_POLL_AGENT_STATUS)) || {};
        const _0x41f6d7 = Number(_0x4c3114.cnt || 0);
        const _0x8c531e = String(_0x4c3114.txt || "").trim();
        const _0x23a5e0 = Boolean(_0x4c3114.stop);
        if (!_0x8c531e || _0x41f6d7 <= _0x36bbf7 && _0x8c531e === _0x29229a) {
          continue;
        }
        if (_0x8c531e !== _0x356a68) {
          const _0x7fd1a6 = _0x8c531e.startsWith(_0x72b05d) ? _0x8c531e.slice(_0x72b05d.length) : _0x8c531e;
          if (_0x7fd1a6) {
            _0x72b05d = _0x8c531e;
            if (typeof onDelta === "function") {
              onDelta(_0x7fd1a6);
            }
          }
          _0x356a68 = _0x8c531e;
          _0x343713 = 0;
        } else {
          _0x343713 += 1;
          if (!_0x23a5e0 && _0x343713 >= 4 && _0x72b05d.length > 0) {
            break;
          }
        }
      }
      if (!_0x72b05d) {
        throw new Error("Không nhận được phản hồi văn bản từ Muse.ai");
      }
      await this._syncRefreshedCookies(_0x13c915, _0x15aea4, "RUNNING");
      this.store.markLive(_0x15aea4.id, {
        vm_state: "RUNNING"
      });
      this.store.finishTask(_0x4ecc90.id, {
        text: _0x72b05d
      });
      return {
        text: _0x72b05d,
        taskId: _0x4ecc90.id,
        accountId: _0x15aea4.id
      };
    } catch (_0x448e52) {
      this.store.markFail(_0x15aea4.id, _0x448e52.message);
      this.store.finishTask(_0x4ecc90.id, null, _0x448e52.message);
      throw _0x448e52;
    } finally {
      this.activeCount = Math.max(0, this.activeCount - 1);
      await this._closeSessionPage(_0x593633);
    }
  }
}
module.exports = {
  MuseEngine: MuseEngine,
  resolveModel: resolveModel,
  findChromeBinary: findChromeBinary,
  MODEL_ALIASES: MODEL_ALIASES
};