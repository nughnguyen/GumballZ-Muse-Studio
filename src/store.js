"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const ESSENTIAL_COOKIES = ["hatch_sess", "hatch_gw", "hatch_vml", "hatch_native_auth_device"];
function defaultCookieDomain(_0x4b4bb0, _0x110ce0) {
  const _0x300316 = String(_0x110ce0 || "").trim();
  const _0x4e439b = String(_0x4b4bb0 || "").trim();
  if (_0x4e439b.startsWith("hatch_native_auth_") || _0x4e439b.startsWith("__Host-") || _0x4e439b === "theme") {
    return "muse.ai";
  }
  if (_0x300316) {
    if (_0x300316 === "muse.ai") {
      return ".muse.ai";
    } else {
      return _0x300316;
    }
  }
  return ".muse.ai";
}
function parseCookieInput(_0x104627) {
  _0x104627 = String(_0x104627 || "").trim();
  if (!_0x104627) {
    return [];
  }
  if (_0x104627.startsWith("[")) {
    try {
      const _0x232446 = JSON.parse(_0x104627);
      return _0x232446.filter(_0x955fa8 => _0x955fa8 && typeof _0x955fa8 === "object" && _0x955fa8.name && _0x955fa8.value !== undefined).map(_0xea088d => {
        const _0x4eff45 = {
          name: String(_0xea088d.name),
          value: String(_0xea088d.value),
          domain: defaultCookieDomain(_0xea088d.name, _0xea088d.domain),
          path: _0xea088d.path || "/",
          secure: _0xea088d.secure !== undefined ? Boolean(_0xea088d.secure) : true,
          httpOnly: _0xea088d.httpOnly !== undefined ? Boolean(_0xea088d.httpOnly) : ["hatch_sess", "hatch_vml", "hatch_native_auth_device"].includes(String(_0xea088d.name))
        };
        for (const _0x8a1d79 of ["sameSite", "expires", "expirationDate"]) {
          if (_0xea088d[_0x8a1d79] !== undefined) {
            _0x4eff45[_0x8a1d79] = _0xea088d[_0x8a1d79];
          }
        }
        if (!_0x4eff45.expires && _0x4eff45.expirationDate) {
          _0x4eff45.expires = Number(_0x4eff45.expirationDate);
        }
        return _0x4eff45;
      });
    } catch (_0x2e1326) {}
  }
  if (_0x104627.startsWith("{")) {
    try {
      const _0x549369 = JSON.parse(_0x104627);
      if (_0x549369.name && _0x549369.value !== undefined) {
        return [{
          name: String(_0x549369.name),
          value: String(_0x549369.value),
          domain: defaultCookieDomain(_0x549369.name, _0x549369.domain),
          path: _0x549369.path || "/",
          secure: true,
          httpOnly: _0x549369.httpOnly !== undefined ? Boolean(_0x549369.httpOnly) : ["hatch_sess", "hatch_vml", "hatch_native_auth_device"].includes(String(_0x549369.name))
        }];
      }
      return Object.entries(_0x549369).map(([_0x30e192, _0x934248]) => ({
        name: String(_0x30e192),
        value: String(_0x934248),
        domain: defaultCookieDomain(_0x30e192, ""),
        path: "/",
        secure: true,
        httpOnly: ["hatch_sess", "hatch_vml", "hatch_native_auth_device"].includes(String(_0x30e192))
      }));
    } catch (_0x537dcd) {}
  }
  const _0x30cef3 = [];
  for (const _0x462d81 of _0x104627.split(";")) {
    const _0x22020a = _0x462d81.trim();
    if (_0x22020a.includes("=")) {
      const _0x59e344 = _0x22020a.indexOf("=");
      const _0x47ab09 = _0x22020a.slice(0, _0x59e344).trim();
      const _0x12ca77 = _0x22020a.slice(_0x59e344 + 1).trim();
      if (_0x47ab09) {
        _0x30cef3.push({
          name: _0x47ab09,
          value: _0x12ca77,
          domain: defaultCookieDomain(_0x47ab09, ""),
          path: "/",
          secure: true,
          httpOnly: ["hatch_sess", "hatch_vml", "hatch_native_auth_device"].includes(_0x47ab09)
        });
      }
    }
  }
  return _0x30cef3;
}
function getCookieFingerprint(_0x5a1c32) {
  const _0x3d554c = (_0x5a1c32 || []).find(_0x3b363c => _0x3b363c && _0x3b363c.name === "hatch_sess" && _0x3b363c.value);
  if (_0x3d554c) {
    return crypto.createHash("sha256").update(`hatch_sess=${_0x3d554c.value}`).digest("hex").slice(0, 16);
  }
  const _0x12de64 = new Set(ESSENTIAL_COOKIES);
  const _0x18148b = [];
  const _0x1d9eb2 = [...(_0x5a1c32 || [])].sort((_0x4b6159, _0x426d56) => String(_0x4b6159.name).localeCompare(String(_0x426d56.name)));
  for (const _0xb6225c of _0x1d9eb2) {
    if (_0x12de64.has(_0xb6225c.name)) {
      _0x18148b.push(`${_0xb6225c.name}=${_0xb6225c.value || ""}`);
    }
  }
  if (_0x18148b.length === 0) {
    for (const _0x596cb8 of _0x1d9eb2) {
      _0x18148b.push(`${_0x596cb8.name || ""}=${_0x596cb8.value || ""}`);
    }
  }
  const _0x10a3a1 = _0x18148b.join(";");
  return crypto.createHash("sha256").update(_0x10a3a1).digest("hex").slice(0, 16);
}
function getCookieExpires(_0x460dfc) {
  for (const _0xcbf7d5 of _0x460dfc || []) {
    const _0x3a6d3c = Number(_0xcbf7d5.expires || _0xcbf7d5.expirationDate || 0);
    if (_0xcbf7d5.name === "hatch_vml" && _0x3a6d3c > 0) {
      return _0x3a6d3c;
    }
  }
  let _0x5e69f4 = 0;
  for (const _0x31d151 of _0x460dfc || []) {
    const _0x2cb941 = Number(_0x31d151.expires || _0x31d151.expirationDate || 0);
    if (_0x2cb941 > 0 && (_0x5e69f4 === 0 || _0x2cb941 < _0x5e69f4)) {
      _0x5e69f4 = _0x2cb941;
    }
  }
  return _0x5e69f4;
}
function getMissingEssentialCookies(_0x2b2908) {
  const _0x1543bc = new Set((_0x2b2908 || []).filter(_0x30ee4a => _0x30ee4a && _0x30ee4a.name && _0x30ee4a.value).map(_0x389988 => _0x389988.name));
  return ESSENTIAL_COOKIES.filter(_0x241858 => !_0x1543bc.has(_0x241858));
}
class Store {
  constructor(_0x56da93) {
    this.dataDir = _0x56da93;
    this.mediaDir = path.join(_0x56da93, "media");
    this.productRefsDir = path.join(_0x56da93, "product-refs");
    this.accountsFile = path.join(_0x56da93, "accounts.json");
    this.tasksFile = path.join(_0x56da93, "tasks.json");
    this.settingsFile = path.join(_0x56da93, "settings.json");
    this.batchRowsFile = path.join(_0x56da93, "batch-rows.json");
    this.tiktokAccountsFile = path.join(_0x56da93, "tiktok-accounts.json");
    this.tiktokQueueFile = path.join(_0x56da93, "tiktok-queue.json");
    this.showcaseCacheFile = path.join(_0x56da93, "showcase-cache.json");
    fs.mkdirSync(this.mediaDir, {
      recursive: true
    });
    fs.mkdirSync(this.productRefsDir, {
      recursive: true
    });
    this.accounts = this._loadJson(this.accountsFile, []);
    this.tasks = this._loadJson(this.tasksFile, []);
    this.settings = this._loadJson(this.settingsFile, {
      apiKey: "",
      port: 18638,
      maxConcurrency: 5,
      genTimeout: 240,
      videoTimeout: 600,
      keepaliveIntervalMinutes: 360,
      defaultAspectRatio: "9:16",
      defaultDuration: "20s",
      defaultQuality: "4K",
      defaultMode: "video",
      autoKeepalive: true,
      showChromeWindow: true,
      geminiApiKey: "",
      geminiModel: "gemini-2.5-flash",
      tiktokAccountMode: "affiliate",
      tiktokAutoPush: true,
      tiktokAutoGenerateCaption: true,
      tiktokAutoRenameCart: true,
      tiktokMuteOriginalSound: true,
      tiktokAddRecommendedMusic: true,
      tiktokAttachProduct: true,
      tiktokUseFixedProduct: false,
      tiktokProductKeyword: "",
      tiktokProductDisplayName: "",
      tiktokTone: "review_bestseller",
      tiktokDefaultHashtags: "#xuhuong #tiktokshop #review #sanphamhot",
      tiktokScheduleMode: "tiktok_native",
      tiktokStartAt: 0,
      tiktokFirstDelayMin: 20,
      tiktokIntervalMin: 60,
      tiktokSchedulerEnabled: true,
      tiktokDefaultAccountId: "",
      showTiktokChromeWindow: true
    });
    const _0x4788bd = {
      tiktokAccountMode: "affiliate",
      tiktokAutoPush: true,
      tiktokAutoGenerateCaption: true,
      tiktokAutoRenameCart: true,
      tiktokMuteOriginalSound: true,
      tiktokAddRecommendedMusic: true,
      tiktokAttachProduct: true,
      tiktokUseFixedProduct: false,
      tiktokProductKeyword: "",
      tiktokProductDisplayName: "",
      tiktokTone: "review_bestseller",
      tiktokDefaultHashtags: "#xuhuong #tiktokshop #review #sanphamhot",
      tiktokScheduleMode: "tiktok_native",
      tiktokStartAt: 0,
      tiktokFirstDelayMin: 20,
      tiktokIntervalMin: 60,
      tiktokSchedulerEnabled: true,
      tiktokDefaultAccountId: "",
      showTiktokChromeWindow: true
    };
    let _0x5f1bab = false;
    for (const [_0x5c902b, _0x261f93] of Object.entries(_0x4788bd)) {
      if (this.settings[_0x5c902b] === undefined) {
        this.settings[_0x5c902b] = _0x261f93;
        _0x5f1bab = true;
      }
    }
    if (!["now", "tiktok_native"].includes(this.settings.tiktokScheduleMode)) {
      this.settings.tiktokScheduleMode = "tiktok_native";
      _0x5f1bab = true;
    }
    if (_0x5f1bab) {
      this._saveJson(this.settingsFile, this.settings);
    }
    this.tiktokAccounts = this._loadJson(this.tiktokAccountsFile, []);
    this.tiktokQueue = this._loadJson(this.tiktokQueueFile, []);
    this.showcaseCache = this._loadJson(this.showcaseCacheFile, {});
    let _0xa27c18 = false;
    for (const _0x200b60 of this.tiktokQueue) {
      if (!_0x200b60) {
        continue;
      }
      if (_0x200b60.status === "uploading") {
        _0x200b60.status = "failed";
        _0x200b60.error = "Đã dừng do khởi động lại ứng dụng";
        _0x200b60.progressText = "Bị gián đoạn khi tắt app";
        _0xa27c18 = true;
      }
      if (_0x200b60.status !== "posted" && _0x200b60.scheduleType === "app_timer") {
        _0x200b60.scheduleType = "tiktok_native";
        if (_0x200b60.status === "scheduled") {
          _0x200b60.status = "pending";
          _0x200b60.progressText = "Chờ kiểm tra SP & bấm Lên lịch TikTok";
        }
        _0xa27c18 = true;
      }
    }
    if (_0xa27c18) {
      this._saveJson(this.tiktokQueueFile, this.tiktokQueue);
    }
    if (this.settings.showChromeWindow === undefined) {
      this.settings.showChromeWindow = true;
    }
    if (!this.settings.defaultQuality) {
      this.settings.defaultQuality = "4K";
    }
    if (!this.settings.geminiModel) {
      this.settings.geminiModel = "gemini-2.5-flash";
    }
    this.batchRows = this._loadJson(this.batchRowsFile, []);
    if (!this.settings.apiKey) {
      this.settings.apiKey = "sk-muse-" + crypto.randomBytes(12).toString("hex");
      this._saveJson(this.settingsFile, this.settings);
    }
    let _0x32bf41 = false;
    const _0x2bf98a = new Set();
    for (let _0x6e3ddb = 0; _0x6e3ddb < this.accounts.length; _0x6e3ddb += 1) {
      const _0x160438 = this.accounts[_0x6e3ddb];
      if (Array.isArray(_0x160438.cookies)) {
        for (const _0x797544 of _0x160438.cookies) {
          if (_0x797544 && _0x797544.name) {
            const _0x2b2beb = defaultCookieDomain(_0x797544.name, _0x797544.domain);
            if (_0x797544.domain !== _0x2b2beb) {
              _0x797544.domain = _0x2b2beb;
              _0x32bf41 = true;
            }
          }
        }
      }
      if (!_0x160438.fingerprint) {
        _0x160438.fingerprint = getCookieFingerprint(_0x160438.cookies || []);
        _0x32bf41 = true;
      }
      if (_0x160438.cookie_expires === undefined) {
        _0x160438.cookie_expires = getCookieExpires(_0x160438.cookies || []);
        _0x32bf41 = true;
      }
      if (!_0x160438.quota) {
        _0x160438.quota = {};
      }
      if (_0x160438.status === "invalid") {
        _0x160438.status = "die";
        _0x32bf41 = true;
      }
      if (_0x160438.status === "die") {
        const _0x1e83bb = getMissingEssentialCookies(_0x160438.cookies || []);
        const _0x1d1563 = Date.now() / 1000;
        const _0x1defaf = Number(_0x160438.cookie_expires || 0);
        const _0x3ad57d = !_0x1defaf || _0x1defaf > _0x1d1563;
        const _0x3e1445 = String(_0x160438.last_error || "").toLowerCase();
        const _0x5eef80 = _0x3e1445.includes("401") || _0x3e1445.includes("403") || _0x3e1445.includes("sign in") || _0x3e1445.includes("log in") || _0x3e1445.includes("create an account") || _0x3e1445.includes("unauthorized") || _0x3e1445.includes("đăng xuất") || _0x3e1445.includes("hết hạn") || _0x3e1445.includes("unassigned") || _0x3e1445.includes("thiếu cookie");
        if (_0x1e83bb.length === 0 && _0x3ad57d && !_0x5eef80) {
          _0x160438.status = "live";
          _0x160438.verified_live = true;
          _0x160438.fail_count = 0;
          _0x160438.last_error = "";
          _0x32bf41 = true;
        }
      }
      let _0x1e447e = Number(_0x160438.cdp_port || 0);
      if (!_0x1e447e || _0x2bf98a.has(_0x1e447e)) {
        _0x1e447e = 9225 + _0x6e3ddb;
        while (_0x2bf98a.has(_0x1e447e)) {
          _0x1e447e += 1;
        }
        _0x160438.cdp_port = _0x1e447e;
        _0x32bf41 = true;
      }
      _0x2bf98a.add(_0x1e447e);
    }
    if (_0x32bf41) {
      this.saveAccounts();
    }
    let _0x1fa13e = false;
    for (const _0x226759 of this.tasks) {
      if (_0x226759 && _0x226759.status === "running") {
        _0x226759.status = "failed";
        _0x226759.error = "Đã hủy do khởi động lại ứng dụng";
        _0x1fa13e = true;
      }
    }
    if (_0x1fa13e) {
      this.saveTasks();
    }
  }
  allocateNextCdpPort(_0x582b29 = 9225, _0x3421e3 = null) {
    const _0x40b955 = new Set(this.accounts.map(_0x3fa329 => Number(_0x3fa329.cdp_port || 0)).filter(_0x1a6ebf => _0x1a6ebf > 0));
    if (_0x3421e3) {
      for (const _0x28b938 of _0x3421e3) {
        if (Number(_0x28b938) > 0) {
          _0x40b955.add(Number(_0x28b938));
        }
      }
    }
    let _0x3d5fbb = Number(_0x582b29 || 9225);
    while (_0x40b955.has(_0x3d5fbb)) {
      _0x3d5fbb += 1;
    }
    return _0x3d5fbb;
  }
  _nextAutoAccountName() {
    let _0x108f77 = this.accounts.length + 1;
    const _0x36ae22 = new Set(this.accounts.map(_0x132b71 => String(_0x132b71.name || "").trim()));
    while (_0x36ae22.has(`Ních Muse #${_0x108f77}`)) {
      _0x108f77 += 1;
    }
    return `Ních Muse #${_0x108f77}`;
  }
  _loadJson(_0x38b26c, _0x556949) {
    try {
      if (fs.existsSync(_0x38b26c)) {
        return JSON.parse(fs.readFileSync(_0x38b26c, "utf-8"));
      }
    } catch (_0x4977ca) {}
    return _0x556949;
  }
  _saveJson(_0x539ca0, _0x2d8c9d) {
    try {
      const _0x3b6ab8 = `${_0x539ca0}.tmp`;
      fs.writeFileSync(_0x3b6ab8, JSON.stringify(_0x2d8c9d, null, 2), "utf-8");
      fs.renameSync(_0x3b6ab8, _0x539ca0);
    } catch (_0x2b9449) {
      try {
        fs.writeFileSync(_0x539ca0, JSON.stringify(_0x2d8c9d, null, 2), "utf-8");
      } catch (_0xf856bf) {}
    }
  }
  saveAccounts() {
    this._saveJson(this.accountsFile, this.accounts);
  }
  saveTasks() {
    this._saveJson(this.tasksFile, this.tasks.slice(-500));
  }
  saveSettings(_0x2c5189 = {}) {
    if (_0x2c5189.maxConcurrency !== undefined) {
      _0x2c5189.maxConcurrency = Math.min(20, Math.max(1, Number(_0x2c5189.maxConcurrency) || 1));
    }
    this.settings = {
      ...this.settings,
      ..._0x2c5189
    };
    this._saveJson(this.settingsFile, this.settings);
    return this.settings;
  }
  saveBatchRows(_0x3ca058) {
    if (Array.isArray(_0x3ca058)) {
      this.batchRows = _0x3ca058;
      this.saveBatchRowsToDisk();
    }
    return this.batchRows;
  }
  saveBatchRowsToDisk() {
    this._saveJson(this.batchRowsFile, this.batchRows);
  }
  getBatchRows() {
    return this.batchRows;
  }
  rotateApiKey() {
    const _0xa2f70b = "sk-muse-" + crypto.randomBytes(12).toString("hex");
    this.saveSettings({
      apiKey: _0xa2f70b
    });
    return _0xa2f70b;
  }
  listAccounts() {
    const _0x2fa25e = Date.now() / 1000;
    return this.accounts.map((_0x25115f, _0x41a94d) => {
      const _0x704b13 = Number(_0x25115f.cookie_expires || 0);
      let _0x27d2f8 = null;
      if (_0x704b13 > 0) {
        _0x27d2f8 = Math.round((_0x704b13 - _0x2fa25e) / 3600 * 10) / 10;
      }
      const _0x1be8f5 = getMissingEssentialCookies(_0x25115f.cookies || []);
      const _0x4bcc6d = _0x27d2f8 !== null && _0x27d2f8 <= 0;
      let _0x37cf5b = _0x25115f.status || "active";
      if (_0x4bcc6d && _0x37cf5b !== "disabled") {
        _0x37cf5b = "die";
      }
      return {
        id: _0x25115f.id,
        name: _0x25115f.name,
        email: _0x25115f.email || "",
        cdp_port: Number(_0x25115f.cdp_port || 9225 + _0x41a94d),
        status: _0x37cf5b,
        verified_live: Boolean(_0x25115f.verified_live && _0x37cf5b === "live"),
        vm_state: _0x25115f.vm_state || "",
        cookie_count: (_0x25115f.cookies || []).length,
        has_session: (_0x25115f.cookies || []).some(_0x19fe46 => _0x19fe46.name === "hatch_sess" && _0x19fe46.value),
        missing_essential: _0x1be8f5,
        created_at: _0x25115f.created_at,
        last_used: _0x25115f.last_used,
        last_keepalive: _0x25115f.last_keepalive || 0,
        use_count: _0x25115f.use_count || 0,
        fail_count: _0x25115f.fail_count || 0,
        last_error: _0x25115f.last_error || (_0x4bcc6d ? "Cookie hatch_vml đã hết hạn 48h" : ""),
        cookie_expires: _0x704b13,
        expires_in_hours: _0x27d2f8,
        quota: _0x25115f.quota || {}
      };
    });
  }
  getAccount(_0x3216bb) {
    return this.accounts.find(_0x1ed9b4 => _0x1ed9b4.id === _0x3216bb) || null;
  }
  addAccount(_0x4152ad, _0x4c047d, _0x2e5036 = "", _0x24b4b9 = {}) {
    const _0x186003 = Array.isArray(_0x4c047d) ? _0x4c047d : parseCookieInput(_0x4c047d);
    if (!_0x186003.length) {
      throw new Error("Không nhận diện được dữ liệu Cookie hợp lệ");
    }
    const _0x1b06aa = getCookieFingerprint(_0x186003);
    const _0x25237e = getCookieExpires(_0x186003);
    const _0x1d7538 = _0x186003.some(_0x2d9d63 => _0x2d9d63.name === "hatch_sess" && _0x2d9d63.value);
    const _0x7fa5c8 = _0x1d7538 ? "active" : "die";
    const _0xacd473 = _0x1d7538 ? "" : "Thiếu cookie cốt lõi hatch_sess (Ních DIE)";
    const _0x334e24 = !_0x4152ad || _0x4152ad.startsWith("Ních #") || _0x4152ad.startsWith("Ních Muse #") || _0x4152ad.startsWith("账号#");
    const _0x19bb71 = _0x24b4b9 && _0x24b4b9.accountId ? String(_0x24b4b9.accountId) : "";
    const _0x295b22 = _0x24b4b9 && _0x24b4b9.cdpPort ? Number(_0x24b4b9.cdpPort) : 0;
    const _0x231e99 = _0x19bb71 ? this.accounts.find(_0x252015 => _0x252015.id === _0x19bb71) : this.accounts.find(_0x3ca589 => _0x3ca589.fingerprint === _0x1b06aa || _0x2e5036 && _0x3ca589.email && _0x3ca589.email === _0x2e5036 || !_0x334e24 && _0x3ca589.name === _0x4152ad);
    if (_0x231e99) {
      _0x231e99.cookies = _0x186003;
      _0x231e99.fingerprint = _0x1b06aa;
      _0x231e99.cookie_expires = _0x25237e;
      _0x231e99.status = _0x7fa5c8;
      _0x231e99.verified_live = false;
      _0x231e99.fail_count = 0;
      _0x231e99.last_error = _0xacd473;
      _0x231e99.last_keepalive = Math.floor(Date.now() / 1000);
      if (_0x4152ad && !_0x334e24) {
        _0x231e99.name = _0x4152ad;
      }
      if (_0x2e5036) {
        _0x231e99.email = _0x2e5036;
      }
      if (_0x295b22 > 0 && !this.accounts.some(_0x2f8133 => _0x2f8133.id !== _0x231e99.id && Number(_0x2f8133.cdp_port) === _0x295b22)) {
        _0x231e99.cdp_port = _0x295b22;
      } else if (!_0x231e99.cdp_port) {
        _0x231e99.cdp_port = this.allocateNextCdpPort(9225);
      }
      this.saveAccounts();
      return {
        account: _0x231e99,
        isNew: false
      };
    }
    const _0x77f218 = _0x295b22 > 0 && !this.accounts.some(_0x436437 => Number(_0x436437.cdp_port) === _0x295b22) ? _0x295b22 : this.allocateNextCdpPort(9225);
    const _0xb27604 = {
      id: crypto.randomUUID().slice(0, 8),
      name: !_0x334e24 && _0x4152ad || _0x2e5036 || this._nextAutoAccountName(),
      email: _0x2e5036 || "",
      cdp_port: _0x77f218,
      cookies: _0x186003,
      fingerprint: _0x1b06aa,
      cookie_expires: _0x25237e,
      status: _0x7fa5c8,
      verified_live: false,
      vm_state: "",
      created_at: Math.floor(Date.now() / 1000),
      last_used: 0,
      last_keepalive: Math.floor(Date.now() / 1000),
      use_count: 0,
      fail_count: 0,
      last_error: _0xacd473,
      quota: {}
    };
    this.accounts.push(_0xb27604);
    this.saveAccounts();
    return {
      account: _0xb27604,
      isNew: true
    };
  }
  updateAccountCookies(_0x42e551, _0x1b78de, _0x4cc095 = "", _0x1488fc = "") {
    const _0x26f440 = this.getAccount(_0x42e551);
    if (!_0x26f440) {
      return false;
    }
    const _0x39935f = new Map();
    for (const _0x33af77 of _0x26f440.cookies || []) {
      _0x39935f.set(_0x33af77.name, _0x33af77);
    }
    for (const _0x169fd4 of _0x1b78de || []) {
      if (_0x169fd4 && _0x169fd4.name && _0x169fd4.value !== undefined && _0x169fd4.value !== "") {
        _0x39935f.set(_0x169fd4.name, {
          name: _0x169fd4.name,
          value: _0x169fd4.value,
          domain: defaultCookieDomain(_0x169fd4.name, _0x169fd4.domain),
          path: _0x169fd4.path || "/",
          secure: _0x169fd4.secure !== undefined ? Boolean(_0x169fd4.secure) : true,
          httpOnly: _0x169fd4.httpOnly !== undefined ? Boolean(_0x169fd4.httpOnly) : ["hatch_sess", "hatch_vml", "hatch_native_auth_device"].includes(String(_0x169fd4.name)),
          sameSite: _0x169fd4.sameSite || "Lax",
          expires: Number(_0x169fd4.expires || _0x169fd4.expirationDate || 0)
        });
      }
    }
    _0x26f440.cookies = Array.from(_0x39935f.values());
    _0x26f440.fingerprint = getCookieFingerprint(_0x26f440.cookies);
    const _0x1f19c4 = getCookieExpires(_0x26f440.cookies);
    if (_0x1f19c4 > 0) {
      _0x26f440.cookie_expires = _0x1f19c4;
    }
    _0x26f440.last_keepalive = Math.floor(Date.now() / 1000);
    _0x26f440.status = "live";
    _0x26f440.verified_live = true;
    if (_0x1488fc) {
      _0x26f440.vm_state = _0x1488fc;
    }
    _0x26f440.fail_count = 0;
    _0x26f440.last_error = "";
    if (_0x4cc095) {
      _0x26f440.email = _0x4cc095;
      if (_0x26f440.name.startsWith("Ních #") || _0x26f440.name.startsWith("Ních Muse #")) {
        _0x26f440.name = _0x4cc095;
      }
    }
    this.saveAccounts();
    return true;
  }
  updateAccountQuota(_0xbcf466, _0x324643) {
    const _0x527794 = this.getAccount(_0xbcf466);
    if (_0x527794) {
      _0x527794.quota = _0x324643 || {};
      this.saveAccounts();
    }
  }
  deleteAccount(_0x311a91) {
    const _0x27a29f = this.accounts.length;
    this.accounts = this.accounts.filter(_0x350810 => _0x350810.id !== _0x311a91);
    if (this.accounts.length < _0x27a29f) {
      this.saveAccounts();
      return true;
    }
    return false;
  }
  toggleAccount(_0x58120c) {
    const _0x103096 = this.getAccount(_0x58120c);
    if (!_0x103096) {
      return null;
    }
    if (_0x103096.status === "disabled") {
      _0x103096.status = _0x103096.verified_live ? "live" : "active";
      _0x103096.fail_count = 0;
      _0x103096.last_error = "";
    } else {
      _0x103096.status = "disabled";
    }
    this.saveAccounts();
    return _0x103096;
  }
  pickAccount() {
    const _0x2cd8ff = Date.now() / 1000;
    const _0x7892e0 = this.accounts.filter(_0xb0b574 => {
      if (_0xb0b574.status === "disabled" || _0xb0b574.status === "die" || _0xb0b574.status === "invalid") {
        return false;
      }
      const _0x8d1514 = Number(_0xb0b574.cookie_expires || 0);
      if (_0x8d1514 > 0 && _0x8d1514 <= _0x2cd8ff) {
        _0xb0b574.status = "die";
        _0xb0b574.verified_live = false;
        _0xb0b574.last_error = "Cookie hatch_vml đã hết hạn";
        return false;
      }
      return true;
    });
    if (!_0x7892e0.length) {
      return null;
    }
    _0x7892e0.sort((_0x4b963f, _0x4e81da) => (_0x4b963f.last_used || 0) - (_0x4e81da.last_used || 0));
    const _0xb06a8d = _0x7892e0[0];
    _0xb06a8d.last_used = Math.floor(Date.now() / 1000);
    _0xb06a8d.use_count = (_0xb06a8d.use_count || 0) + 1;
    this.saveAccounts();
    return _0xb06a8d;
  }
  markLive(_0x508e10, _0x21319f = {}) {
    const _0x3a454f = this.getAccount(_0x508e10);
    if (_0x3a454f) {
      _0x3a454f.status = "live";
      _0x3a454f.verified_live = true;
      _0x3a454f.fail_count = 0;
      _0x3a454f.last_error = "";
      _0x3a454f.last_keepalive = Math.floor(Date.now() / 1000);
      if (_0x21319f.vm_state) {
        _0x3a454f.vm_state = _0x21319f.vm_state;
      }
      if (_0x21319f.email) {
        _0x3a454f.email = _0x21319f.email;
      }
      this.saveAccounts();
    }
  }
  markSuccess(_0x1966f6) {
    this.markLive(_0x1966f6);
  }
  markDie(_0x2e48e7, _0x54171d = "Cookie hết hạn hoặc bị đăng xuất (DIE)") {
    const _0x4fb52b = this.getAccount(_0x2e48e7);
    if (_0x4fb52b) {
      _0x4fb52b.status = "die";
      _0x4fb52b.verified_live = false;
      _0x4fb52b.fail_count = (_0x4fb52b.fail_count || 0) + 1;
      _0x4fb52b.last_error = String(_0x54171d || "Ních DIE").slice(0, 250);
      _0x4fb52b.last_keepalive = Math.floor(Date.now() / 1000);
      this.saveAccounts();
    }
  }
  markFail(_0x3a05de, _0x2ffdf1) {
    const _0x435bb6 = this.getAccount(_0x3a05de);
    if (_0x435bb6) {
      _0x435bb6.fail_count = (_0x435bb6.fail_count || 0) + 1;
      _0x435bb6.last_error = String(_0x2ffdf1 || "").slice(0, 250);
      const _0x392c99 = String(_0x2ffdf1 || "").toLowerCase();
      const _0x5693fa = _0x392c99.includes("401") || _0x392c99.includes("403") || _0x392c99.includes("sign in") || _0x392c99.includes("log in") || _0x392c99.includes("create an account") || _0x392c99.includes("unauthorized") || _0x392c99.includes("đăng xuất") || _0x392c99.includes("hết hạn") || _0x392c99.includes("nich die") || _0x392c99.includes("ních die") || _0x392c99.includes("unassigned") || _0x392c99.includes("thiếu cookie");
      if (_0x5693fa) {
        _0x435bb6.status = "die";
        _0x435bb6.verified_live = false;
      }
      this.saveAccounts();
    }
  }
  createTask(_0x5699a6, _0x3b60d2, _0x32d852, _0x4e0f0f = "", _0x566c85 = {}) {
    const _0x594efc = {
      id: "task_" + crypto.randomUUID().replace(/-/g, "").slice(0, 12),
      type: _0x5699a6,
      model: _0x32d852,
      prompt: String(_0x3b60d2 || "").slice(0, 500),
      account_id: _0x4e0f0f,
      status: "running",
      progress: 5,
      progress_text: "Đang khởi tạo Chrome...",
      created_at: Math.floor(Date.now() / 1000),
      finished_at: 0,
      duration_ms: 0,
      result: null,
      error: "",
      ..._0x566c85
    };
    this.tasks.push(_0x594efc);
    this.saveTasks();
    return _0x594efc;
  }
  updateTaskProgress(_0x182753, _0x5ac5e7, _0x151db8) {
    for (let _0x4b3398 = this.tasks.length - 1; _0x4b3398 >= 0; _0x4b3398 -= 1) {
      const _0x1b3033 = this.tasks[_0x4b3398];
      if (_0x1b3033.id === _0x182753) {
        if (typeof _0x5ac5e7 === "number") {
          _0x1b3033.progress = _0x5ac5e7;
        }
        if (_0x151db8) {
          _0x1b3033.progress_text = _0x151db8;
        }
        return _0x1b3033;
      }
    }
    return null;
  }
  finishTask(_0x185e16, _0x3c164f = null, _0x385d58 = "") {
    for (let _0x36ac77 = this.tasks.length - 1; _0x36ac77 >= 0; _0x36ac77 -= 1) {
      const _0x1c1b2f = this.tasks[_0x36ac77];
      if (_0x1c1b2f.id === _0x185e16) {
        const _0x47b60b = Math.floor(Date.now() / 1000);
        _0x1c1b2f.finished_at = _0x47b60b;
        _0x1c1b2f.duration_ms = Math.max(0, (_0x47b60b - _0x1c1b2f.created_at) * 1000);
        if (_0x385d58) {
          _0x1c1b2f.status = "failed";
          _0x1c1b2f.progress_text = `Lỗi: ${String(_0x385d58).slice(0, 120)}`;
          _0x1c1b2f.error = String(_0x385d58).slice(0, 500);
        } else {
          _0x1c1b2f.status = "succeeded";
          _0x1c1b2f.progress = 100;
          _0x1c1b2f.progress_text = "Hoàn tất 100%";
          _0x1c1b2f.result = _0x3c164f;
        }
        this.saveTasks();
        return _0x1c1b2f;
      }
    }
    return null;
  }
  getTask(_0x2e710f) {
    for (let _0x421599 = this.tasks.length - 1; _0x421599 >= 0; _0x421599 -= 1) {
      if (this.tasks[_0x421599].id === _0x2e710f) {
        return this.tasks[_0x421599];
      }
    }
    return null;
  }
  listTasks(_0x5e24d9 = 50) {
    return [...this.tasks].reverse().slice(0, _0x5e24d9);
  }
  clearTasks() {
    this.tasks = [];
    this.saveTasks();
  }
  stats() {
    const _0x577bc9 = this.listAccounts();
    const _0x1c0abb = _0x577bc9.length;
    const _0x725199 = _0x577bc9.filter(_0x364252 => _0x364252.status === "live" || _0x364252.status === "active").length;
    const _0x5208d1 = _0x577bc9.filter(_0x489bf8 => _0x489bf8.status === "die").length;
    const _0x4767b3 = _0x577bc9.filter(_0x287733 => _0x287733.status === "disabled").length;
    const _0x535362 = this.tasks.length;
    const _0x583243 = this.tasks.filter(_0x2b601c => _0x2b601c.status === "succeeded").length;
    const _0x626395 = this.tasks.filter(_0x86242b => _0x86242b.status === "failed").length;
    const _0xd4922e = this.tasks.filter(_0xff04e7 => _0xff04e7.status === "running").length;
    let _0x1cf476 = 0;
    try {
      _0x1cf476 = fs.readdirSync(this.mediaDir).filter(_0x196710 => {
        const _0x2da22b = path.extname(_0x196710).toLowerCase();
        return [".png", ".jpg", ".jpeg", ".webp", ".mp4", ".webm"].includes(_0x2da22b);
      }).length;
    } catch (_0x41a247) {}
    return {
      accounts: {
        total: _0x1c0abb,
        active: _0x725199,
        live: _0x725199,
        invalid: _0x5208d1,
        die: _0x5208d1,
        disabled: _0x4767b3
      },
      tasks: {
        total: _0x535362,
        succeeded: _0x583243,
        failed: _0x626395,
        running: _0xd4922e
      },
      media_count: _0x1cf476
    };
  }
  saveTiktokAccounts() {
    this._saveJson(this.tiktokAccountsFile, this.tiktokAccounts);
  }
  saveTiktokQueue() {
    this._saveJson(this.tiktokQueueFile, this.tiktokQueue.slice(-500));
  }
  allocateNextTiktokCdpPort(_0x646536 = 9350) {
    const _0x356a3b = new Set([...this.accounts.map(_0x31f6dc => Number(_0x31f6dc.cdp_port || 0)), ...this.tiktokAccounts.map(_0x2cb327 => Number(_0x2cb327.cdp_port || 0))]);
    let _0x4913dd = Number(_0x646536 || 9350);
    while (_0x356a3b.has(_0x4913dd)) {
      _0x4913dd += 1;
    }
    return _0x4913dd;
  }
  listTiktokAccounts() {
    return [...this.tiktokAccounts];
  }
  getTiktokAccount(_0x32fa7c) {
    return this.tiktokAccounts.find(_0x4a8b02 => _0x4a8b02.id === _0x32fa7c) || null;
  }
  _nextAutoTiktokAccountName() {
    let _0x1c141a = this.tiktokAccounts.length + 1;
    const _0x5a74e9 = new Set(this.tiktokAccounts.map(_0x454190 => String(_0x454190.name || "").trim()));
    while (_0x5a74e9.has(`Kênh TikTok #${_0x1c141a}`)) {
      _0x1c141a += 1;
    }
    return `Kênh TikTok #${_0x1c141a}`;
  }
  upsertTiktokAccount(_0x4835f6 = {}) {
    const _0x434a03 = Math.floor(Date.now() / 1000);
    let _0x8cc1e2 = _0x4835f6.id ? this.getTiktokAccount(_0x4835f6.id) : null;
    if (_0x8cc1e2) {
      if (_0x4835f6.accountMode !== undefined) {
        _0x4835f6.accountMode = String(_0x4835f6.accountMode || "affiliate").trim();
      }
      Object.assign(_0x8cc1e2, _0x4835f6, {
        updated_at: _0x434a03
      });
    } else {
      _0x8cc1e2 = {
        id: "tt_" + crypto.randomBytes(6).toString("hex"),
        name: String(_0x4835f6.name || this._nextAutoTiktokAccountName()).trim(),
        handle: String(_0x4835f6.handle || "").trim(),
        nickname: String(_0x4835f6.nickname || "").trim(),
        avatar: String(_0x4835f6.avatar || "").trim(),
        customName: Boolean(_0x4835f6.customName),
        accountMode: String(_0x4835f6.accountMode || "affiliate").trim(),
        cdp_port: Number(_0x4835f6.cdp_port || this.allocateNextTiktokCdpPort(9350)),
        status: String(_0x4835f6.status || "need_login"),
        last_error: "",
        last_checked: 0,
        total_posted: 0,
        created_at: _0x434a03,
        updated_at: _0x434a03,
        ..._0x4835f6
      };
      this.tiktokAccounts.push(_0x8cc1e2);
    }
    this.saveTiktokAccounts();
    return _0x8cc1e2;
  }
  deleteTiktokAccount(_0x1bedb7) {
    const _0x2a22ce = this.tiktokAccounts.length;
    this.tiktokAccounts = this.tiktokAccounts.filter(_0x7619b9 => _0x7619b9.id !== _0x1bedb7);
    if (this.tiktokAccounts.length !== _0x2a22ce) {
      this.saveTiktokAccounts();
      return true;
    }
    return false;
  }
  listTiktokQueue() {
    return [...this.tiktokQueue];
  }
  getTiktokJob(_0x2a7aaf) {
    return this.tiktokQueue.find(_0x5b0081 => _0x5b0081.id === _0x2a7aaf) || null;
  }
  _extractImagePayload(_0x541905) {
    if (!_0x541905) {
      return null;
    }
    if (typeof _0x541905 === "string" && _0x541905.startsWith("data:image/")) {
      const _0x305236 = _0x541905.match(/^data:(image\/[a-z0-9+.-]+);base64,(.+)$/i);
      if (_0x305236) {
        return {
          mime: _0x305236[1].toLowerCase(),
          b64: _0x305236[2]
        };
      }
    }
    if (typeof _0x541905 === "object") {
      if (_0x541905.b64) {
        return {
          mime: String(_0x541905.mime || "image/jpeg").toLowerCase(),
          b64: String(_0x541905.b64),
          name: String(_0x541905.name || "")
        };
      }
      if (_0x541905.dataUrl && String(_0x541905.dataUrl).startsWith("data:image/")) {
        const _0x28cedb = String(_0x541905.dataUrl).match(/^data:(image\/[a-z0-9+.-]+);base64,(.+)$/i);
        if (_0x28cedb) {
          return {
            mime: _0x28cedb[1].toLowerCase(),
            b64: _0x28cedb[2],
            name: String(_0x541905.name || "")
          };
        }
      }
    }
    return null;
  }
  _guessImageMimeFromPath(_0x5e43a3) {
    const _0x403cc7 = path.extname(String(_0x5e43a3 || "")).toLowerCase();
    if (_0x403cc7 === ".png") {
      return "image/png";
    }
    if (_0x403cc7 === ".webp") {
      return "image/webp";
    }
    return "image/jpeg";
  }
  saveProductRefForVideo(_0x12a861, _0x44cf8e) {
    try {
      if (!_0x12a861 || !_0x44cf8e) {
        return "";
      }
      const _0x262fbf = path.basename(String(_0x12a861)).replace(/\.[^.]+$/, "");
      if (!_0x262fbf) {
        return "";
      }
      let _0x74d2e4 = null;
      let _0x397224 = "jpg";
      if (typeof _0x44cf8e === "string" && fs.existsSync(_0x44cf8e)) {
        _0x74d2e4 = fs.readFileSync(_0x44cf8e);
        _0x397224 = path.extname(_0x44cf8e).replace(/^\./, "").toLowerCase() || "jpg";
      } else {
        const _0xa42b38 = this._extractImagePayload(_0x44cf8e);
        if (!_0xa42b38 || !_0xa42b38.b64) {
          return "";
        }
        _0x74d2e4 = Buffer.from(_0xa42b38.b64, "base64");
        if (_0xa42b38.mime.includes("png")) {
          _0x397224 = "png";
        } else if (_0xa42b38.mime.includes("webp")) {
          _0x397224 = "webp";
        }
      }
      if (!_0x74d2e4 || !_0x74d2e4.length) {
        return "";
      }
      fs.mkdirSync(this.productRefsDir, {
        recursive: true
      });
      const _0x41bea7 = path.join(this.productRefsDir, `${_0x262fbf}.${_0x397224}`);
      fs.writeFileSync(_0x41bea7, _0x74d2e4);
      return _0x41bea7;
    } catch (_0x249cc5) {
      return "";
    }
  }
  resolveProductRefForVideo(_0x1edff0 = "", _0x17d745 = {}) {
    const _0x45e829 = (_0xb89d50, _0x1d6aed) => {
      try {
        if (!_0xb89d50 || !fs.existsSync(_0xb89d50)) {
          return null;
        }
        const _0x5a3507 = fs.readFileSync(_0xb89d50);
        if (!_0x5a3507.length) {
          return null;
        }
        const _0x318baf = this._guessImageMimeFromPath(_0xb89d50);
        return {
          path: _0xb89d50,
          mime: _0x318baf,
          b64: _0x5a3507.toString("base64"),
          name: path.basename(_0xb89d50),
          sourceLabel: _0x1d6aed
        };
      } catch (_0x22a66c) {
        return null;
      }
    };
    if (_0x17d745.productImagePath) {
      const _0x4a5090 = _0x45e829(_0x17d745.productImagePath, "job.productImagePath");
      if (_0x4a5090) {
        return _0x4a5090;
      }
    }
    const _0x44fdb6 = this._extractImagePayload(_0x17d745.productImage || _0x17d745.productImageDataUrl);
    if (_0x44fdb6 && _0x44fdb6.b64) {
      const _0x325aac = _0x1edff0 ? this.saveProductRefForVideo(_0x1edff0, _0x44fdb6) : "";
      return {
        path: _0x325aac,
        mime: _0x44fdb6.mime,
        b64: _0x44fdb6.b64,
        name: _0x44fdb6.name || "product_ref.jpg",
        sourceLabel: "job.productImage"
      };
    }
    const _0x4f7497 = path.basename(String(_0x1edff0 || _0x17d745.filename || _0x17d745.videoPath || ""));
    const _0x4f4bec = _0x4f7497.replace(/\.[^.]+$/, "");
    if (_0x4f4bec && fs.existsSync(this.productRefsDir)) {
      for (const _0x1ff96f of ["jpg", "jpeg", "png", "webp"]) {
        const _0x1b9f57 = path.join(this.productRefsDir, `${_0x4f4bec}.${_0x1ff96f}`);
        const _0x2995c6 = _0x45e829(_0x1b9f57, "product-refs");
        if (_0x2995c6) {
          return _0x2995c6;
        }
      }
    }
    const _0x2d795e = Array.isArray(this.batchRows) ? this.batchRows : [];
    const _0x11fca9 = _0x2d795e.find(_0x301af4 => {
      if (!_0x301af4) {
        return false;
      }
      if (_0x17d745.rowId && _0x301af4.id === _0x17d745.rowId) {
        return true;
      }
      if (_0x4f7497 && _0x301af4.filename && path.basename(_0x301af4.filename) === _0x4f7497) {
        return true;
      }
      if (_0x17d745.mediaUrl && _0x301af4.mediaUrl && _0x301af4.mediaUrl === _0x17d745.mediaUrl) {
        return true;
      }
      if (_0x4f4bec && _0x301af4.productImage?.name) {
        const _0x569f96 = path.basename(String(_0x301af4.productImage.name)).replace(/\.[^.]+$/, "");
        if (_0x569f96 && (_0x569f96 === _0x4f4bec || _0x4f4bec.includes(_0x569f96) || _0x569f96.includes(_0x4f4bec))) {
          return true;
        }
      }
      return false;
    });
    if (_0x11fca9) {
      const _0x426f1f = this._extractImagePayload(_0x11fca9.productImage);
      if (_0x426f1f && _0x426f1f.b64) {
        const _0x38df6e = _0x4f7497 ? this.saveProductRefForVideo(_0x4f7497, _0x426f1f) : "";
        return {
          path: _0x38df6e,
          mime: _0x426f1f.mime,
          b64: _0x426f1f.b64,
          name: _0x426f1f.name || "batch_product.jpg",
          sourceLabel: "batchRow.productImage"
        };
      }
      if (_0x11fca9.referenceImage?.linkedFilename) {
        const _0xccdea3 = path.join(this.mediaDir, path.basename(_0x11fca9.referenceImage.linkedFilename));
        const _0x299e28 = _0x45e829(_0xccdea3, "batchRow.linkedImage");
        if (_0x299e28) {
          return _0x299e28;
        }
      }
      const _0x2e1721 = this._extractImagePayload(_0x11fca9.referenceImage);
      if (_0x2e1721 && _0x2e1721.b64) {
        const _0x19f830 = _0x4f7497 ? this.saveProductRefForVideo(_0x4f7497, _0x2e1721) : "";
        return {
          path: _0x19f830,
          mime: _0x2e1721.mime,
          b64: _0x2e1721.b64,
          name: _0x2e1721.name || "batch_ref.jpg",
          sourceLabel: "batchRow.referenceImage"
        };
      }
    }
    if (_0x17d745.linkedImageFilename) {
      const _0x43451a = path.join(this.mediaDir, path.basename(String(_0x17d745.linkedImageFilename)));
      const _0x4cfd84 = _0x45e829(_0x43451a, "linkedImageFilename");
      if (_0x4cfd84) {
        return _0x4cfd84;
      }
    }
    return null;
  }
  enqueueTiktokJobs(_0x35a773 = []) {
    const _0x9fe0eb = Date.now();
    const _0x43ded1 = [];
    for (const _0x334d48 of _0x35a773) {
      let _0x4a6053 = String(_0x334d48.productImagePath || "").trim();
      if (!_0x4a6053 && (_0x334d48.filename || _0x334d48.videoPath || _0x334d48.productImage || _0x334d48.productImageDataUrl || _0x334d48.rowId)) {
        const _0x5a84d9 = this.resolveProductRefForVideo(_0x334d48.filename || _0x334d48.videoPath, _0x334d48);
        if (_0x5a84d9 && _0x5a84d9.path) {
          _0x4a6053 = _0x5a84d9.path;
        }
      }
      const _0x2363e9 = _0x334d48.scheduleType === "now" ? "now" : "tiktok_native";
      const _0x44b821 = String(_0x334d48.productId || "").trim();
      const _0x4d6194 = String(_0x334d48.accountId || "").trim();
      const _0x1c52b7 = _0x4d6194 ? this.getTiktokAccount(_0x4d6194) : null;
      const _0x47b716 = _0x334d48.attachProduct === false || _0x334d48.accountMode === "no_cart" || _0x1c52b7 && _0x1c52b7.accountMode === "no_cart" || this.settings.tiktokAccountMode === "no_cart" && _0x334d48.attachProduct !== true;
      const _0x2d0e7d = !_0x47b716;
      const _0x23fe0a = !_0x2d0e7d ? "no_cart" : _0x44b821 ? "manual" : "unchecked";
      const _0x200710 = !_0x2d0e7d ? "Kênh chưa mở giỏ hàng (Không gắn SP Showcase)" : "";
      const _0x58c934 = String(_0x334d48.progressText || (!_0x2d0e7d ? "Sẵn sàng lên lịch (Kênh chưa mở giỏ hàng)" : _0x2363e9 === "now" ? "Đang chờ đăng" : "Chờ kiểm tra SP & bấm Lên lịch TikTok"));
      const _0x313e1f = {
        id: "ttjob_" + crypto.randomBytes(6).toString("hex"),
        videoPath: String(_0x334d48.videoPath || "").trim(),
        mediaUrl: String(_0x334d48.mediaUrl || "").trim(),
        filename: String(_0x334d48.filename || path.basename(String(_0x334d48.videoPath || "video.mp4"))).trim(),
        title: String(_0x334d48.title || "").trim(),
        promptHint: String(_0x334d48.promptHint || "").trim(),
        accountId: _0x4d6194,
        caption: String(_0x334d48.caption || ""),
        hashtags: String(_0x334d48.hashtags || ""),
        attachProduct: _0x2d0e7d,
        muteOriginalSound: _0x334d48.muteOriginalSound !== undefined ? Boolean(_0x334d48.muteOriginalSound) : this.settings.tiktokMuteOriginalSound !== false,
        addRecommendedMusic: _0x334d48.addRecommendedMusic !== undefined ? Boolean(_0x334d48.addRecommendedMusic) : this.settings.tiktokAddRecommendedMusic !== false,
        productKeyword: _0x2d0e7d ? String(_0x334d48.productKeyword || "").trim() : "",
        productId: _0x2d0e7d ? _0x44b821 : "",
        productDisplayName: _0x2d0e7d ? String(_0x334d48.productDisplayName || "").trim().slice(0, 30) : "",
        customCartName: _0x2d0e7d && Boolean(_0x334d48.customCartName || _0x334d48.productDisplayName && String(_0x334d48.productDisplayName).trim()),
        productImagePath: _0x4a6053,
        matchedProductId: _0x2d0e7d ? String(_0x334d48.matchedProductId || _0x44b821 || "").trim() : "",
        matchedProductName: _0x2d0e7d ? String(_0x334d48.matchedProductName || "").trim() : "",
        matchedProductImg: _0x2d0e7d ? String(_0x334d48.matchedProductImg || "").trim() : "",
        matchConfidence: Number(_0x334d48.matchConfidence || (!_0x2d0e7d ? 100 : 0)),
        matchStatus: String(_0x334d48.matchStatus || _0x23fe0a),
        matchReason: String(_0x334d48.matchReason || _0x200710).trim(),
        productVisualName: String(_0x334d48.productVisualName || "").trim(),
        scheduleType: _0x2363e9,
        scheduledAt: Number(_0x334d48.scheduledAt || 0),
        autoWriteAi: _0x334d48.autoWriteAi !== undefined ? Boolean(_0x334d48.autoWriteAi) : true,
        tone: String(_0x334d48.tone || this.settings.tiktokTone || "review_bestseller"),
        status: String(_0x334d48.status || "pending"),
        progress: Number(_0x334d48.progress || 0),
        progressText: _0x58c934,
        error: "",
        postedUrl: "",
        postedAt: 0,
        createdAt: _0x9fe0eb,
        updatedAt: _0x9fe0eb
      };
      this.tiktokQueue.push(_0x313e1f);
      _0x43ded1.push(_0x313e1f);
    }
    this.saveTiktokQueue();
    return _0x43ded1;
  }
  updateTiktokJob(_0x2b11d3, _0x3e1e5e = {}) {
    const _0x13e6f3 = this.getTiktokJob(_0x2b11d3);
    if (!_0x13e6f3) {
      return null;
    }
    Object.assign(_0x13e6f3, _0x3e1e5e, {
      updatedAt: Date.now()
    });
    if (_0x3e1e5e.productDisplayName !== undefined) {
      _0x13e6f3.productDisplayName = String(_0x13e6f3.productDisplayName || "").slice(0, 30);
    }
    this.saveTiktokQueue();
    return _0x13e6f3;
  }
  deleteTiktokJob(_0x14e885) {
    const _0x167e84 = this.tiktokQueue.length;
    this.tiktokQueue = this.tiktokQueue.filter(_0x200721 => _0x200721.id !== _0x14e885);
    if (this.tiktokQueue.length !== _0x167e84) {
      this.saveTiktokQueue();
      return true;
    }
    return false;
  }
  clearTiktokQueue(_0x1bd4c3 = "finished") {
    if (_0x1bd4c3 === "all") {
      this.tiktokQueue = this.tiktokQueue.filter(_0x2cd8a0 => _0x2cd8a0.status === "uploading");
    } else {
      this.tiktokQueue = this.tiktokQueue.filter(_0x1cb91b => !["posted", "failed"].includes(_0x1cb91b.status));
    }
    this.saveTiktokQueue();
    return this.tiktokQueue.length;
  }
  getShowcaseCache(_0x5cb8a2 = "") {
    if (!this.showcaseCache || typeof this.showcaseCache !== "object") {
      this.showcaseCache = {};
    }
    return this.showcaseCache[String(_0x5cb8a2 || "default")] || null;
  }
  getShowcaseCacheAll() {
    if (!this.showcaseCache || typeof this.showcaseCache !== "object") {
      return {};
    }
    return this.showcaseCache;
  }
  saveShowcaseCache(_0x465432 = "", _0x526149 = [], _0x5dfa52 = "") {
    if (!this.showcaseCache || typeof this.showcaseCache !== "object") {
      this.showcaseCache = {};
    }
    const _0x16a5db = (Array.isArray(_0x526149) ? _0x526149 : []).map(_0x7daa86 => ({
      id: String(_0x7daa86.id || ""),
      name: String(_0x7daa86.name || "").slice(0, 140),
      status: String(_0x7daa86.status || ""),
      inStock: _0x7daa86.inStock !== false,
      imgSrc: String(_0x7daa86.imgSrc || ""),
      page: Number(_0x7daa86.page || 1)
    }));
    const _0x5a7025 = {
      updatedAt: Date.now(),
      restrictionMsg: String(_0x5dfa52 || ""),
      items: _0x16a5db
    };
    this.showcaseCache[String(_0x465432 || "default")] = _0x5a7025;
    this._saveJson(this.showcaseCacheFile, this.showcaseCache);
    return _0x5a7025;
  }
}
module.exports = {
  Store: Store,
  parseCookieInput: parseCookieInput,
  getCookieFingerprint: getCookieFingerprint,
  getCookieExpires: getCookieExpires,
  getMissingEssentialCookies: getMissingEssentialCookies,
  ESSENTIAL_COOKIES: ESSENTIAL_COOKIES
};