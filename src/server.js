"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const {
  Store
} = require("./store");
const {
  MuseEngine,
  resolveModel,
  findChromeBinary
} = require("./engine");
const {
  TikTokManager
} = require("./tiktok");
const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
  ".webm": "video/webm"
};
function buildZipBuffer(_0x5ce3b5) {
  const _0x3d3e6f = [];
  const _0x1f8dab = [];
  let _0x55b3f2 = 0;
  function _0x33759b(_0xfe34b6) {
    let _0x5e603e = 4294967295;
    for (let _0xce2e71 = 0; _0xce2e71 < _0xfe34b6.length; _0xce2e71 += 1) {
      _0x5e603e ^= _0xfe34b6[_0xce2e71];
      for (let _0x3230a5 = 0; _0x3230a5 < 8; _0x3230a5 += 1) {
        _0x5e603e = _0x5e603e >>> 1 ^ (_0x5e603e & 1 ? 3988292384 : 0);
      }
    }
    return (_0x5e603e ^ -1) >>> 0;
  }
  for (const _0x1906ba of _0x5ce3b5) {
    const _0x13429b = Buffer.from(_0x1906ba.name, "utf-8");
    const _0x11d221 = Buffer.isBuffer(_0x1906ba.data) ? _0x1906ba.data : Buffer.from(_0x1906ba.data, "utf-8");
    const _0x8d9cc4 = _0x33759b(_0x11d221);
    const _0x272478 = Buffer.alloc(30 + _0x13429b.length);
    _0x272478.writeUInt32LE(67324752, 0);
    _0x272478.writeUInt16LE(20, 4);
    _0x272478.writeUInt16LE(0, 6);
    _0x272478.writeUInt16LE(0, 8);
    _0x272478.writeUInt16LE(0, 10);
    _0x272478.writeUInt16LE(0, 12);
    _0x272478.writeUInt32LE(_0x8d9cc4, 14);
    _0x272478.writeUInt32LE(_0x11d221.length, 18);
    _0x272478.writeUInt32LE(_0x11d221.length, 22);
    _0x272478.writeUInt16LE(_0x13429b.length, 26);
    _0x272478.writeUInt16LE(0, 28);
    _0x13429b.copy(_0x272478, 30);
    const _0x3ded1e = Buffer.alloc(46 + _0x13429b.length);
    _0x3ded1e.writeUInt32LE(33639248, 0);
    _0x3ded1e.writeUInt16LE(20, 4);
    _0x3ded1e.writeUInt16LE(20, 6);
    _0x3ded1e.writeUInt16LE(0, 8);
    _0x3ded1e.writeUInt16LE(0, 10);
    _0x3ded1e.writeUInt16LE(0, 12);
    _0x3ded1e.writeUInt16LE(0, 14);
    _0x3ded1e.writeUInt32LE(_0x8d9cc4, 16);
    _0x3ded1e.writeUInt32LE(_0x11d221.length, 20);
    _0x3ded1e.writeUInt32LE(_0x11d221.length, 24);
    _0x3ded1e.writeUInt16LE(_0x13429b.length, 28);
    _0x3ded1e.writeUInt16LE(0, 30);
    _0x3ded1e.writeUInt16LE(0, 32);
    _0x3ded1e.writeUInt16LE(0, 34);
    _0x3ded1e.writeUInt16LE(0, 36);
    _0x3ded1e.writeUInt32LE(0, 38);
    _0x3ded1e.writeUInt32LE(_0x55b3f2, 42);
    _0x13429b.copy(_0x3ded1e, 46);
    _0x3d3e6f.push(_0x272478, _0x11d221);
    _0x1f8dab.push(_0x3ded1e);
    _0x55b3f2 += _0x272478.length + _0x11d221.length;
  }
  const _0x17de20 = _0x1f8dab.reduce((_0x5dbccb, _0xb05970) => _0x5dbccb + _0xb05970.length, 0);
  const _0x46b264 = Buffer.alloc(22);
  _0x46b264.writeUInt32LE(101010256, 0);
  _0x46b264.writeUInt16LE(0, 4);
  _0x46b264.writeUInt16LE(0, 6);
  _0x46b264.writeUInt16LE(_0x5ce3b5.length, 8);
  _0x46b264.writeUInt16LE(_0x5ce3b5.length, 10);
  _0x46b264.writeUInt32LE(_0x17de20, 12);
  _0x46b264.writeUInt32LE(_0x55b3f2, 16);
  _0x46b264.writeUInt16LE(0, 20);
  return Buffer.concat([..._0x3d3e6f, ..._0x1f8dab, _0x46b264]);
}
function parseMultipart(_0x205d08, _0x16023b) {
  const _0x25cbc2 = {};
  const _0x55f7d2 = [];
  const _0x1b687a = `--${_0x16023b}`;
  const _0x2120da = _0x205d08.toString("latin1");
  const _0x4f1cbb = _0x2120da.split(_0x1b687a).slice(1, -1);
  for (const _0x3e5fc6 of _0x4f1cbb) {
    const _0x2db5eb = _0x3e5fc6.replace(/^\r\n/, "").replace(/\r\n$/, "");
    const _0x4842e7 = _0x2db5eb.indexOf("\r\n\r\n");
    if (_0x4842e7 < 0) {
      continue;
    }
    const _0x2449f3 = _0x2db5eb.slice(0, _0x4842e7);
    const _0x45fff5 = _0x2db5eb.slice(_0x4842e7 + 4);
    const _0x2c9ed4 = Buffer.from(_0x45fff5, "latin1");
    const _0x17715a = _0x2449f3.match(/name="([^"]+)"/i);
    const _0x2f1b57 = _0x2449f3.match(/filename="([^"]+)"/i);
    const _0x175d82 = _0x2449f3.match(/Content-Type:\s*([^\r\n]+)/i);
    const _0x18e375 = _0x17715a ? _0x17715a[1] : "file";
    if (_0x2f1b57) {
      _0x55f7d2.push({
        fieldName: _0x18e375,
        filename: Buffer.from(_0x2f1b57[1], "latin1").toString("utf-8"),
        mime: _0x175d82 ? _0x175d82[1].trim() : "application/octet-stream",
        buffer: _0x2c9ed4,
        b64: _0x2c9ed4.toString("base64")
      });
    } else {
      _0x25cbc2[_0x18e375] = _0x2c9ed4.toString("utf-8");
    }
  }
  return {
    fields: _0x25cbc2,
    files: _0x55f7d2
  };
}
class MuseServer {
  constructor(_0x365600 = {}) {
    this.rootDir = _0x365600.rootDir || path.resolve(__dirname, "..");
    this.dataDir = _0x365600.dataDir || path.join(this.rootDir, "data");
    this.desktopDir = path.join(this.rootDir, "desktop");
    this.store = _0x365600.store || new Store(this.dataDir);
    this.engine = _0x365600.engine || new MuseEngine(this.store, _0x365600);
    this.tiktok = _0x365600.tiktok || new TikTokManager(this.store, this.engine, _0x5d89df => this.engine.log(`[TikTok] ${_0x5d89df}`));
    this.host = _0x365600.host || "127.0.0.1";
    this.port = _0x365600.port !== undefined ? Number(_0x365600.port) : Number(this.store.settings.port || 18638);
    this.server = null;
    this.asyncJobs = new Map();
  }
  get baseUrl() {
    return `http://127.0.0.1:${this.port}`;
  }
  async start() {
    if (this.server) {
      return this.baseUrl;
    }
    this.engine.startKeepaliveLoop();
    this.tiktok.startScheduler();
    let _0x1cc802 = 0;
    await new Promise((_0x2c14a3, _0x2a4412) => {
      const _0x1118d6 = http.createServer((_0x341117, _0x34f994) => {
        this._handleRequest(_0x341117, _0x34f994).catch(_0x21a741 => {
          console.error("[MuseServer] Request error:", _0x21a741);
          if (!_0x34f994.headersSent) {
            this._sendJson(_0x34f994, 500, {
              error: {
                message: _0x21a741.message || "Internal server error",
                type: "server_error"
              }
            });
          }
        });
      });
      _0x1118d6.on("error", _0xbcbc7b => {
        if ((_0xbcbc7b.code === "EADDRINUSE" || _0xbcbc7b.code === "EACCES") && _0x1cc802 < 20) {
          _0x1cc802 += 1;
          this.port = _0x1cc802 > 10 ? 0 : this.port + 17;
          _0x1118d6.listen(this.port, this.host);
        } else {
          _0x2a4412(_0xbcbc7b);
        }
      });
      _0x1118d6.listen(this.port, this.host, () => {
        const _0x5d7bab = _0x1118d6.address();
        if (_0x5d7bab && typeof _0x5d7bab === "object") {
          this.port = _0x5d7bab.port;
        }
        this.server = _0x1118d6;
        _0x2c14a3();
      });
    });
    return this.baseUrl;
  }
  async stop() {
    if (this.engine.keepaliveTimer) {
      clearInterval(this.engine.keepaliveTimer);
      this.engine.keepaliveTimer = null;
    }
    if (this.tiktok) {
      this.tiktok.stopScheduler();
    }
    if (!this.server) {
      return;
    }
    await new Promise(_0x550812 => {
      this.server.close(() => _0x550812());
    });
    this.server = null;
  }
  async _maybeAutoQueueVideoForTiktok(_0x3689ee, _0x1f4fc8 = "", _0x2834da = {}) {
    try {
      if (!this.store.settings.tiktokAutoPush || !_0x3689ee?.video?.filename) {
        return null;
      }
      const _0x1ba2be = _0x3689ee.video.filename;
      const _0x38ac09 = String(_0x2834da.rowId || "").trim();
      const _0x126aad = this.store.listTiktokQueue().some(_0x421af => {
        if (_0x38ac09 && _0x421af.rowId && _0x421af.rowId === _0x38ac09) {
          return ["pending", "scheduled", "uploading"].includes(_0x421af.status);
        }
        return _0x421af.filename === _0x1ba2be && ["pending", "scheduled", "uploading"].includes(_0x421af.status);
      });
      if (_0x126aad) {
        return null;
      }
      const _0x2d2d29 = this.store.settings;
      const _0x2fa72f = _0x2d2d29.tiktokScheduleMode === "now" ? "now" : "tiktok_native";
      const _0x4ac213 = Math.max(1, Number(_0x2d2d29.tiktokIntervalMin || 60)) * 60 * 1000;
      const _0x1a5e8c = _0x2fa72f === "tiktok_native" ? 1500000 : Math.max(1, Number(_0x2d2d29.tiktokFirstDelayMin || 20)) * 60 * 1000;
      const _0x174061 = this.store.listTiktokQueue().filter(_0x2f1f5d => ["scheduled", "pending", "uploading", "posted"].includes(_0x2f1f5d.status) && Number(_0x2f1f5d.scheduledAt) > Date.now()).map(_0x23578f => Number(_0x23578f.scheduledAt));
      const _0xcbf624 = Number(_0x2d2d29.tiktokStartAt || 0);
      const _0x3a8dd0 = _0x2fa72f === "tiktok_native" ? Math.max(_0xcbf624, Date.now() + _0x1a5e8c) : _0xcbf624 > Date.now() + 60000 ? _0xcbf624 : Date.now() + _0x1a5e8c;
      let _0x275d15 = Date.now();
      if (_0x2fa72f !== "now") {
        _0x275d15 = _0x174061.length ? Math.max(..._0x174061) + _0x4ac213 : _0x3a8dd0;
      }
      const _0x48bf86 = String(_0x2834da.productImageName || "").replace(/\.[a-z0-9]{2,5}$/i, "").replace(/[_-]+/g, " ").trim();
      const _0x1373f8 = String(_0x3689ee.productTitle || "").trim();
      const _0x4172d3 = String(_0x2834da.tiktokProductKeyword || "").trim();
      const _0x567954 = String(_0x2d2d29.tiktokProductKeyword || "").trim();
      let _0x40a712 = "";
      if (_0x4172d3) {
        _0x40a712 = _0x4172d3;
      } else if (_0x2d2d29.tiktokUseFixedProduct && _0x567954) {
        _0x40a712 = _0x567954;
      } else {
        _0x40a712 = _0x1373f8 || _0x48bf86 || _0x567954;
      }
      const _0x574880 = String(_0x2834da.tiktokProductDisplayName || (_0x2d2d29.tiktokUseFixedProduct ? _0x2d2d29.tiktokProductDisplayName : "") || "").trim().slice(0, 30);
      const _0x577903 = _0x2d2d29.tiktokDefaultAccountId || "";
      const _0x4cc8b9 = _0x577903 ? this.store.getTiktokAccount(_0x577903) : null;
      const _0x32d908 = _0x4cc8b9 && _0x4cc8b9.accountMode === "no_cart" || _0x2d2d29.tiktokAccountMode === "no_cart" || _0x2d2d29.tiktokAttachProduct === false;
      const _0xacf433 = !_0x32d908;
      const [_0x95d5da] = this.store.enqueueTiktokJobs([{
        filename: _0x1ba2be,
        mediaUrl: _0x3689ee.video.url,
        title: _0x1373f8 || _0x48bf86 || _0x1ba2be,
        promptHint: _0x1f4fc8,
        rowId: _0x2834da.rowId || "",
        productImage: _0x2834da.productImage || null,
        referenceImage: _0x2834da.referenceImage || null,
        linkedImageFilename: _0x2834da.linkedImageFilename || "",
        accountId: _0x577903,
        attachProduct: _0xacf433,
        muteOriginalSound: _0x2d2d29.tiktokMuteOriginalSound !== false,
        addRecommendedMusic: _0x2d2d29.tiktokAddRecommendedMusic !== false,
        productKeyword: _0xacf433 ? _0x40a712 : "",
        productDisplayName: _0xacf433 ? _0x574880 : "",
        customCartName: _0xacf433 && Boolean(_0x574880),
        hashtags: _0xacf433 ? _0x2d2d29.tiktokDefaultHashtags || "#xuhuong #tiktokshop #review" : _0x2d2d29.tiktokDefaultHashtags && !_0x2d2d29.tiktokDefaultHashtags.includes("#tiktokshop") ? _0x2d2d29.tiktokDefaultHashtags : "#xuhuong #fyp #viral #trending #dailyvlog",
        tone: _0x2d2d29.tiktokTone || "review_bestseller",
        autoWriteAi: _0x2d2d29.tiktokAutoGenerateCaption !== false,
        scheduleType: _0x2fa72f,
        scheduledAt: _0x275d15
      }]);
      if (_0x95d5da && _0x95d5da.autoWriteAi) {
        try {
          const _0xd8d8a9 = await this.tiktok.generateCaptionAndHashtags({
            title: _0x95d5da.title,
            promptHint: _0x95d5da.promptHint,
            productKeyword: _0x95d5da.attachProduct ? _0x95d5da.productKeyword : "",
            tone: _0x95d5da.tone,
            defaultHashtags: _0x95d5da.hashtags,
            attachProduct: _0x95d5da.attachProduct !== false
          });
          this.store.updateTiktokJob(_0x95d5da.id, {
            caption: _0xd8d8a9.fullText,
            hashtags: _0xd8d8a9.hashtags,
            productDisplayName: _0x95d5da.productDisplayName || _0xd8d8a9.cartTitle || ""
          });
        } catch (_0x27402b) {}
      }
      this.engine.log(`[TikTok] Tự động thêm video "${_0x1ba2be}" vào Hàng chờ kiểm tra SP (SP: "${_0x40a712 || "Tự nhận Showcase"}" · Chế độ: ${_0x2fa72f} · Giờ dự kiến: ${new Date(_0x275d15).toLocaleString()}).`);
      if (_0x95d5da && this.store.settings.tiktokSchedulerEnabled !== false && this.tiktok) {
        this.tiktok._tickScheduler().catch(() => {});
      }
      return this.store.getTiktokJob(_0x95d5da.id);
    } catch (_0x588cf2) {
      return null;
    }
  }
  _sendJson(_0x512b76, _0x435f29, _0x1512a7) {
    const _0x599b87 = JSON.stringify(_0x1512a7);
    _0x512b76.writeHead(_0x435f29, {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS"
    });
    _0x512b76.end(_0x599b87);
  }
  async _readBodyBuffer(_0x37b0c2, _0x59f4c2 = 262144000) {
    return new Promise((_0x45952e, _0x9a660) => {
      const _0x4dbd10 = [];
      let _0x1e8d44 = 0;
      _0x37b0c2.on("data", _0x2ae4e2 => {
        _0x1e8d44 += _0x2ae4e2.length;
        if (_0x1e8d44 > _0x59f4c2) {
          _0x9a660(new Error("Payload too large"));
          _0x37b0c2.destroy();
          return;
        }
        _0x4dbd10.push(_0x2ae4e2);
      });
      _0x37b0c2.on("end", () => _0x45952e(Buffer.concat(_0x4dbd10)));
      _0x37b0c2.on("error", _0x9a660);
    });
  }
  async _readJson(_0x349fb2) {
    const _0xec6f4f = await this._readBodyBuffer(_0x349fb2);
    if (!_0xec6f4f.length) {
      return {};
    }
    try {
      return JSON.parse(_0xec6f4f.toString("utf-8"));
    } catch (_0x35e4e9) {
      return {};
    }
  }
  _checkApiKey(_0x1658f5) {
    const _0x57848c = this.store.settings.apiKey;
    if (!_0x57848c) {
      return true;
    }
    const _0x39fb84 = String(_0x1658f5.headers.authorization || "");
    if (!_0x39fb84) {
      return true;
    }
    const _0x17970c = _0x39fb84.replace(/^Bearer\s+/i, "").trim();
    return !_0x17970c || _0x17970c === _0x57848c;
  }
  async _handleRequest(_0x1a2dde, _0x4ee9f3) {
    if (_0x1a2dde.method === "OPTIONS") {
      _0x4ee9f3.writeHead(204, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "*",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS"
      });
      _0x4ee9f3.end();
      return;
    }
    const _0x2e736b = new URL(_0x1a2dde.url || "/", `http://${_0x1a2dde.headers.host || "127.0.0.1"}`);
    const _0xaf7369 = _0x2e736b.pathname;
    if (_0x1a2dde.method === "GET" && (_0xaf7369 === "/" || _0xaf7369 === "/admin" || _0xaf7369 === "/index.html")) {
      const _0x46751b = path.join(this.desktopDir, "index.html");
      if (fs.existsSync(_0x46751b)) {
        _0x4ee9f3.writeHead(200, {
          "Content-Type": "text/html; charset=utf-8"
        });
        _0x4ee9f3.end(fs.readFileSync(_0x46751b));
        return;
      }
    }
    if (_0x1a2dde.method === "GET" && (_0xaf7369 === "/styles.css" || _0xaf7369 === "/renderer.js")) {
      const _0x52269b = path.join(this.desktopDir, _0xaf7369.slice(1));
      if (fs.existsSync(_0x52269b)) {
        const _0x391d9f = path.extname(_0x52269b).toLowerCase();
        _0x4ee9f3.writeHead(200, {
          "Content-Type": MIME_TYPES[_0x391d9f] || "text/plain"
        });
        _0x4ee9f3.end(fs.readFileSync(_0x52269b));
        return;
      }
    }
    if (_0x1a2dde.method === "GET" && _0xaf7369.startsWith("/assets/")) {
      const _0x1c358b = path.basename(_0xaf7369);
      const _0x22bc7e = path.join(this.desktopDir, "assets", _0x1c358b);
      if (fs.existsSync(_0x22bc7e)) {
        const _0x28067a = path.extname(_0x22bc7e).toLowerCase();
        _0x4ee9f3.writeHead(200, {
          "Content-Type": MIME_TYPES[_0x28067a] || "application/octet-stream"
        });
        _0x4ee9f3.end(fs.readFileSync(_0x22bc7e));
        return;
      }
    }
    if (_0x1a2dde.method === "GET" && _0xaf7369.startsWith("/v1/media/")) {
      const _0x392cc4 = path.basename(decodeURIComponent(_0xaf7369.slice("/v1/media/".length)));
      const _0xd5240 = path.join(this.store.mediaDir, _0x392cc4);
      if (!fs.existsSync(_0xd5240)) {
        return this._sendJson(_0x4ee9f3, 404, {
          error: "Media file not found"
        });
      }
      const _0x4f7988 = path.extname(_0xd5240).toLowerCase();
      const _0x56e650 = fs.statSync(_0xd5240);
      _0x4ee9f3.writeHead(200, {
        "Content-Type": MIME_TYPES[_0x4f7988] || "application/octet-stream",
        "Content-Length": _0x56e650.size,
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=86400"
      });
      fs.createReadStream(_0xd5240).pipe(_0x4ee9f3);
      return;
    }
    if (_0xaf7369 === "/admin/status" && _0x1a2dde.method === "GET") {
      const _0x3dd689 = await this.engine.isChromeAlive();
      if (_0x3dd689 && typeof this.engine.syncActiveBrowserSession === "function") {
        this.engine.syncActiveBrowserSession().catch(() => {});
      }
      const _0x5eaff5 = findChromeBinary(this.engine.chromeBin);
      const _0x26c510 = this.store.listTasks(30).filter(_0x596a43 => _0x596a43.status === "running").map(_0x289c77 => ({
        id: _0x289c77.id,
        row_id: _0x289c77.row_id || "",
        type: _0x289c77.type,
        prompt: _0x289c77.prompt,
        account_id: _0x289c77.account_id,
        progress: _0x289c77.progress || 10,
        progress_text: _0x289c77.progress_text || "Đang xử lý trên Chrome..."
      }));
      return this._sendJson(_0x4ee9f3, 200, {
        ok: true,
        base_url: this.baseUrl,
        api_key: this.store.settings.apiKey,
        chrome_alive: _0x3dd689,
        chrome_installed: Boolean(_0x5eaff5),
        chrome_bin: _0x5eaff5,
        cdp_port: this.engine.cdpPort,
        active_tasks: this.engine.activeCount,
        running_tasks: _0x26c510,
        max_concurrency: Math.min(20, Math.max(1, Number(this.store.settings.maxConcurrency || 5))),
        keepalive_running: this.engine.keepaliveRunning,
        keepalive_interval_minutes: this.store.settings.keepaliveIntervalMinutes || 360,
        settings: this.store.settings,
        stats: this.store.stats()
      });
    }
    if (_0xaf7369 === "/admin/chrome/show" && _0x1a2dde.method === "POST") {
      try {
        this.store.saveSettings({
          showChromeWindow: true
        });
        await this.engine.ensureChrome(true);
        await this.engine.bringChromeToFront({
          saveSetting: true
        });
        if (typeof this.engine.syncActiveBrowserSession === "function") {
          this.engine.syncActiveBrowserSession({
            force: true
          }).catch(() => {});
        }
        return this._sendJson(_0x4ee9f3, 200, {
          ok: true,
          visible: true,
          cdp_port: this.engine.cdpPort
        });
      } catch (_0x3920fb) {
        return this._sendJson(_0x4ee9f3, 500, {
          ok: false,
          error: _0x3920fb.message
        });
      }
    }
    if (_0xaf7369 === "/admin/chrome/hide" && _0x1a2dde.method === "POST") {
      try {
        this.store.saveSettings({
          showChromeWindow: false
        });
        if (typeof this.engine.hideChromeWindows === "function") {
          await this.engine.hideChromeWindows({
            saveSetting: true
          });
        }
        return this._sendJson(_0x4ee9f3, 200, {
          ok: true,
          visible: false,
          cdp_port: this.engine.cdpPort
        });
      } catch (_0xeb4633) {
        return this._sendJson(_0x4ee9f3, 500, {
          ok: false,
          error: _0xeb4633.message
        });
      }
    }
    if (_0xaf7369 === "/admin/chrome/close" && _0x1a2dde.method === "POST") {
      try {
        let _0x5c657e = {
          ok: true,
          closed: false
        };
        if (typeof this.engine.closeAllChromeBrowsers === "function") {
          _0x5c657e = await this.engine.closeAllChromeBrowsers();
        }
        return this._sendJson(_0x4ee9f3, 200, _0x5c657e);
      } catch (_0x417ab7) {
        return this._sendJson(_0x4ee9f3, 500, {
          ok: false,
          error: _0x417ab7.message
        });
      }
    }
    if (_0xaf7369 === "/admin/accounts" && _0x1a2dde.method === "GET") {
      return this._sendJson(_0x4ee9f3, 200, {
        accounts: this.store.listAccounts()
      });
    }
    if (_0xaf7369 === "/admin/accounts" && _0x1a2dde.method === "POST") {
      const _0x440ea3 = await this._readJson(_0x1a2dde);
      try {
        const {
          account: _0x39896a,
          isNew: _0x55a4e4
        } = this.store.addAccount(_0x440ea3.name || "", _0x440ea3.cookies || _0x440ea3.cookie || "", _0x440ea3.email || "");
        let _0x4ec271 = null;
        if (_0x440ea3.autoCheck && typeof this.engine.renewAccount === "function") {
          _0x4ec271 = await this.engine.renewAccount(_0x39896a);
        }
        const _0x5146c8 = this.store.listAccounts().find(_0x38acc6 => _0x38acc6.id === _0x39896a.id) || {
          id: _0x39896a.id,
          name: _0x39896a.name,
          cookie_count: _0x39896a.cookies.length,
          status: _0x39896a.status
        };
        return this._sendJson(_0x4ee9f3, 200, {
          ok: true,
          is_new: _0x55a4e4,
          check: _0x4ec271,
          account: _0x5146c8
        });
      } catch (_0x230bd1) {
        return this._sendJson(_0x4ee9f3, 400, {
          ok: false,
          error: _0x230bd1.message
        });
      }
    }
    if (_0xaf7369 === "/admin/accounts/browser-login" && _0x1a2dde.method === "POST") {
      const _0x2376a2 = await this._readJson(_0x1a2dde);
      try {
        const _0x3c2175 = await this.engine.loginWithBrowser({
          accountName: _0x2376a2.name || "",
          accountId: _0x2376a2.accountId || "",
          forceNewProfile: Boolean(_0x2376a2.forceNewProfile),
          slotOffset: Number(_0x2376a2.slotOffset || 0),
          timeoutSec: Number(_0x2376a2.timeoutSec || 240)
        });
        return this._sendJson(_0x4ee9f3, 200, _0x3c2175);
      } catch (_0x6bef9d) {
        return this._sendJson(_0x4ee9f3, 400, {
          ok: false,
          error: _0x6bef9d.message
        });
      }
    }
    if ((_0xaf7369 === "/admin/accounts/renew-all" || _0xaf7369 === "/admin/accounts/keepalive") && _0x1a2dde.method === "POST") {
      const _0x3c4b8f = await this.engine.renewAllAccounts();
      return this._sendJson(_0x4ee9f3, 200, _0x3c4b8f);
    }
    const _0x3c90a5 = _0xaf7369.match(/^\/admin\/accounts\/([^/]+)\/(toggle|test|renew|quota|open-chrome)$/);
    if (_0x3c90a5) {
      const _0x4c1bce = _0x3c90a5[1];
      const _0x2a004d = _0x3c90a5[2];
      const _0x1dfc80 = this.store.getAccount(_0x4c1bce);
      if (!_0x1dfc80) {
        return this._sendJson(_0x4ee9f3, 404, {
          ok: false,
          error: "Không tìm thấy ních"
        });
      }
      if (_0x2a004d === "toggle" && _0x1a2dde.method === "POST") {
        const _0xe20c10 = this.store.toggleAccount(_0x4c1bce);
        return this._sendJson(_0x4ee9f3, 200, {
          ok: true,
          status: _0xe20c10.status
        });
      }
      if ((_0x2a004d === "test" || _0x2a004d === "renew") && _0x1a2dde.method === "POST") {
        const _0x22d18d = await this.engine.renewAccount(_0x1dfc80);
        return this._sendJson(_0x4ee9f3, 200, _0x22d18d);
      }
      if (_0x2a004d === "quota" && (_0x1a2dde.method === "GET" || _0x1a2dde.method === "POST")) {
        const _0x23a916 = await this.engine.checkAccountQuota(_0x1dfc80);
        return this._sendJson(_0x4ee9f3, 200, _0x23a916);
      }
      if (_0x2a004d === "open-chrome" && _0x1a2dde.method === "POST") {
        try {
          const _0x44cb03 = await this.engine.loginWithBrowser({
            accountId: _0x1dfc80.id,
            accountName: _0x1dfc80.name || "",
            timeoutSec: 240
          });
          return this._sendJson(_0x4ee9f3, 200, _0x44cb03);
        } catch (_0x4c1476) {
          return this._sendJson(_0x4ee9f3, 400, {
            ok: false,
            error: _0x4c1476.message
          });
        }
      }
    }
    const _0x22195c = _0xaf7369.match(/^\/admin\/accounts\/([^/]+)$/);
    if (_0x22195c && _0x1a2dde.method === "DELETE") {
      const _0x1c9e74 = this.store.deleteAccount(_0x22195c[1]);
      return this._sendJson(_0x4ee9f3, 200, {
        ok: _0x1c9e74
      });
    }
    if (_0xaf7369 === "/admin/tasks" && _0x1a2dde.method === "GET") {
      const _0x4e2250 = Number(_0x2e736b.searchParams.get("limit") || 100);
      return this._sendJson(_0x4ee9f3, 200, {
        tasks: this.store.listTasks(_0x4e2250)
      });
    }
    if (_0xaf7369 === "/admin/tasks" && _0x1a2dde.method === "DELETE") {
      this.store.clearTasks();
      return this._sendJson(_0x4ee9f3, 200, {
        ok: true
      });
    }
    if (_0xaf7369 === "/admin/media" && _0x1a2dde.method === "GET") {
      const _0xdf071e = [];
      try {
        const _0x399a65 = fs.readdirSync(this.store.mediaDir);
        for (const _0x5f0315 of _0x399a65) {
          const _0x3e5f57 = path.extname(_0x5f0315).toLowerCase();
          if (![".png", ".jpg", ".jpeg", ".webp", ".mp4", ".webm"].includes(_0x3e5f57)) {
            continue;
          }
          const _0x2c788f = fs.statSync(path.join(this.store.mediaDir, _0x5f0315));
          _0xdf071e.push({
            name: _0x5f0315,
            url: `/v1/media/${encodeURIComponent(_0x5f0315)}`,
            type: [".mp4", ".webm"].includes(_0x3e5f57) ? "video" : "image",
            size: _0x2c788f.size,
            created_at: Math.floor(_0x2c788f.mtimeMs / 1000)
          });
        }
        _0xdf071e.sort((_0x4469eb, _0x45e37f) => _0x45e37f.created_at - _0x4469eb.created_at);
      } catch (_0x1a5c60) {}
      return this._sendJson(_0x4ee9f3, 200, {
        media: _0xdf071e
      });
    }
    const _0x5e57fe = _0xaf7369.match(/^\/admin\/media\/([^/]+)$/);
    if (_0x5e57fe && _0x1a2dde.method === "DELETE") {
      const _0x5846bc = path.basename(decodeURIComponent(_0x5e57fe[1]));
      const _0xcb495e = path.join(this.store.mediaDir, _0x5846bc);
      if (fs.existsSync(_0xcb495e)) {
        fs.unlinkSync(_0xcb495e);
        return this._sendJson(_0x4ee9f3, 200, {
          ok: true
        });
      }
      return this._sendJson(_0x4ee9f3, 404, {
        ok: false,
        error: "File not found"
      });
    }
    if (_0xaf7369 === "/admin/media/delete-batch" && _0x1a2dde.method === "POST") {
      const _0x2039b4 = await this._readJson(_0x1a2dde);
      const _0x4df56c = Array.isArray(_0x2039b4.names) ? _0x2039b4.names : [];
      let _0x383a47 = 0;
      for (const _0x14f115 of _0x4df56c) {
        const _0x90246b = path.basename(decodeURIComponent(String(_0x14f115 || "").trim()));
        if (!_0x90246b) {
          continue;
        }
        const _0x2e30c2 = path.join(this.store.mediaDir, _0x90246b);
        if (fs.existsSync(_0x2e30c2)) {
          try {
            fs.unlinkSync(_0x2e30c2);
            _0x383a47 += 1;
          } catch (_0x5b6f57) {}
        }
      }
      return this._sendJson(_0x4ee9f3, 200, {
        ok: true,
        deletedCount: _0x383a47
      });
    }
    if (_0xaf7369 === "/admin/batch-rows" && _0x1a2dde.method === "GET") {
      return this._sendJson(_0x4ee9f3, 200, {
        rows: this.store.getBatchRows()
      });
    }
    if (_0xaf7369 === "/admin/batch-rows" && _0x1a2dde.method === "POST") {
      const _0x1e17f8 = await this._readJson(_0x1a2dde);
      const _0xae05a = this.store.saveBatchRows(_0x1e17f8.rows || []);
      return this._sendJson(_0x4ee9f3, 200, {
        ok: true,
        count: _0xae05a.length
      });
    }
    if (_0xaf7369 === "/admin/settings" && _0x1a2dde.method === "GET") {
      return this._sendJson(_0x4ee9f3, 200, {
        settings: this.store.settings
      });
    }
    if (_0xaf7369 === "/admin/settings" && _0x1a2dde.method === "POST") {
      const _0x54ed06 = await this._readJson(_0x1a2dde);
      const _0x1c3ac8 = this.store.saveSettings(_0x54ed06);
      this.engine.startKeepaliveLoop();
      return this._sendJson(_0x4ee9f3, 200, {
        ok: true,
        settings: _0x1c3ac8
      });
    }
    if (_0xaf7369 === "/admin/apikey/rotate" && _0x1a2dde.method === "POST") {
      const _0x36b893 = this.store.rotateApiKey();
      return this._sendJson(_0x4ee9f3, 200, {
        ok: true,
        api_key: _0x36b893
      });
    }
    if (_0xaf7369 === "/admin/logs" && _0x1a2dde.method === "GET") {
      return this._sendJson(_0x4ee9f3, 200, {
        logs: this.engine.getLogs(120)
      });
    }
    if (_0xaf7369 === "/admin/ai/test-gemini" && _0x1a2dde.method === "POST") {
      const _0x4e958d = await this._readJson(_0x1a2dde);
      const _0x2b57cd = String(_0x4e958d.apiKey || this.store.settings.geminiApiKey || "").trim();
      const _0x254ca4 = String(_0x4e958d.model || this.store.settings.geminiModel || "gemini-2.5-flash").trim();
      if (!_0x2b57cd) {
        return this._sendJson(_0x4ee9f3, 400, {
          ok: false,
          error: "Vui lòng nhập Gemini API Key"
        });
      }
      try {
        const _0x247b21 = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(_0x254ca4)}:generateContent?key=${encodeURIComponent(_0x2b57cd)}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: "Trả lời ngắn gọn: OK"
              }]
            }]
          }),
          signal: AbortSignal.timeout(15000)
        });
        const _0x49a527 = await _0x247b21.json().catch(() => ({}));
        if (!_0x247b21.ok) {
          throw new Error(_0x49a527.error?.message || `Gemini HTTP ${_0x247b21.status}`);
        }
        this.store.saveSettings({
          geminiApiKey: _0x2b57cd,
          geminiModel: _0x254ca4
        });
        return this._sendJson(_0x4ee9f3, 200, {
          ok: true,
          model: _0x254ca4,
          reply: _0x49a527.candidates?.[0]?.content?.parts?.[0]?.text || "OK"
        });
      } catch (_0x4f02c3) {
        return this._sendJson(_0x4ee9f3, 400, {
          ok: false,
          error: _0x4f02c3.message
        });
      }
    }
    if (_0xaf7369 === "/admin/ai/generate-script" && _0x1a2dde.method === "POST") {
      const _0x4536fc = await this._readJson(_0x1a2dde);
      const _0x51e45e = String(_0x4536fc.provider || "gemini").toLowerCase();
      const _0x32497f = String(_0x4536fc.topic || "").trim();
      const _0x5ccd21 = Math.max(1, Math.min(30, Number(_0x4536fc.count || 5)));
      const _0x374e68 = String(_0x4536fc.duration || "20s");
      const _0x5cab77 = Math.max(5, parseInt(_0x374e68.replace(/[^\d]/g, ""), 10) || 20);
      const _0xbae4f5 = String(_0x4536fc.quality || "4K");
      const _0x27477f = String(_0x4536fc.aspectRatio || "9:16");
      const _0x20e6c8 = String(_0x4536fc.mode || _0x4536fc.targetMode || "both");
      const _0x409ca8 = _0x4536fc.characterImage || null;
      const _0xa6af94 = Array.isArray(_0x4536fc.productImages) ? _0x4536fc.productImages.filter(_0xf7be1e => _0xf7be1e && _0xf7be1e.b64) : _0x4536fc.productImage && _0x4536fc.productImage.b64 ? [_0x4536fc.productImage] : [];
      if (!_0x32497f) {
        return this._sendJson(_0x4ee9f3, 400, {
          ok: false,
          error: "Vui lòng nhập chủ đề kịch bản"
        });
      }
      const _0xb9f65d = (_0x20e6c8 === "video" || _0x20e6c8 === "both") && _0x5cab77 > 10 ? `
- Vì mỗi video có độ dài ${_0x5cab77} giây (>10s), trong mỗi dòng Prompt Video hãy mô tả chuỗi chuyển động nối tiếp qua ${Math.ceil(_0x5cab77 / 10)} phân cảnh nhỏ liên mạch và kèm yêu cầu ghép nối các đoạn thành 1 video hoàn chỉnh dài ${_0x5cab77} giây.` : "";
      const _0x3ca37a = _0x409ca8 && _0x409ca8.b64 ? "\nLưu ý về Nhân vật mẫu: Người dùng có đính kèm Ảnh tham chiếu Nhân vật. Hãy quan sát kỹ khuôn mặt, kiểu tóc, trang phục, vóc dáng và thần thái của nhân vật trong ảnh để mô tả đồng nhất xuyên suốt tất cả các phân cảnh." : "";
      const _0x296ea8 = _0xa6af94.length > 0 ? `
Lưu ý về Sản phẩm mẫu (${_0xa6af94.length} sản phẩm): Người dùng có đính kèm ${_0xa6af94.length} Ảnh tham chiếu Sản phẩm. Hãy quan sát kỹ đặc điểm sản phẩm trong ảnh (màu sắc, kiểu dáng, bao bì, chất liệu) và mô tả đồng nhất sản phẩm trong từng phân cảnh.` : "";
      const _0x434ee9 = _0x20e6c8 === "both" ? `Hãy viết bộ kịch bản gồm 2 phần theo đúng thứ tự Luồng (Tạo Ảnh trước ➔ Tạo Video sau):
- Phần 1: Viết chính xác ${_0x5ccd21} dòng bắt đầu bằng tiền tố "[IMAGE] " để tạo Ảnh AI sắc nét (${_0xbae4f5}) làm khung hình chuẩn.
- Phần 2: Viết chính xác ${_0x5ccd21} dòng bắt đầu bằng tiền tố "[VIDEO] " để tạo Video AI chuyển động mượt mà (tỉ lệ ${_0x27477f}, thời lượng ${_0x374e68}, chất lượng ${_0xbae4f5}) tương ứng với ${_0x5ccd21} ảnh ở Phần 1.` : `Hãy viết chính xác ${_0x5ccd21} câu lệnh Prompt chi tiết để tạo ${_0x20e6c8 === "video" ? `Video AI (tỉ lệ ${_0x27477f}, thời lượng ${_0x374e68}, chất lượng ${_0xbae4f5})` : `Ảnh AI (tỉ lệ ${_0x27477f}, chất lượng ${_0xbae4f5})`} về chủ đề: "${_0x32497f}".`;
      const _0x1a6f79 = `Bạn là đạo diễn hình ảnh & biên kịch AI chuyên nghiệp của PHƯƠNG AI Studio.
Chủ đề kịch bản: "${_0x32497f}".${_0x3ca37a}${_0x296ea8}
${_0x434ee9}
Yêu cầu bắt buộc:
- Mỗi dòng là 1 Prompt hoàn chỉnh (mô tả bối cảnh, nhân vật/sản phẩm, góc máy, ánh sáng điện ảnh ${_0xbae4f5}).${_0xb9f65d}
- KHÔNG đánh số thứ tự đầu dòng, KHÔNG dùng dấu gạch đầu dòng, KHÔNG viết lời mở đầu hay kết thúc.`;
      const _0x3a9379 = _0x5ef4fd => {
        const _0x1b456e = String(_0x5ef4fd || "").split("\n").map(_0xc3749f => _0xc3749f.replace(/^(\d+[\.\)\-]|[-*•])\s*/, "").trim()).filter(_0x5cab75 => _0x5cab75.length > 8);
        if (_0x20e6c8 === "both") {
          const _0x5def61 = [];
          const _0x26f400 = [];
          const _0x585e75 = [];
          for (const _0x246b50 of _0x1b456e) {
            if (/^\[(IMAGE|ANH|ẢNH)\]/i.test(_0x246b50)) {
              _0x5def61.push(_0x246b50.replace(/^\[(IMAGE|ANH|ẢNH)\]\s*:?\s*/i, "").trim());
            } else if (/^\[(VIDEO|VID)\]/i.test(_0x246b50)) {
              _0x26f400.push(_0x246b50.replace(/^\[(VIDEO|VID)\]\s*:?\s*/i, "").trim());
            } else {
              _0x585e75.push(_0x246b50);
            }
          }
          if (!_0x5def61.length && !_0x26f400.length && _0x585e75.length) {
            const _0x103d3d = Math.ceil(_0x585e75.length / 2);
            _0x5def61.push(..._0x585e75.slice(0, _0x103d3d));
            _0x26f400.push(..._0x585e75.slice(_0x103d3d));
          }
          const _0x314d17 = [..._0x5def61.slice(0, _0x5ccd21).map(_0x5f2273 => `[IMAGE] ${_0x5f2273}`), ..._0x26f400.slice(0, _0x5ccd21).map(_0x3d3a15 => `[VIDEO] ${_0x3d3a15}`)];
          return {
            imagePrompts: _0x5def61.slice(0, _0x5ccd21),
            videoPrompts: _0x26f400.slice(0, _0x5ccd21),
            prompts: _0x314d17,
            text: _0x314d17.join("\n")
          };
        }
        const _0x5c3bc7 = _0x1b456e.map(_0x346f84 => _0x346f84.replace(/^\[(IMAGE|ANH|ẢNH|VIDEO|VID)\]\s*:?\s*/i, "").trim()).slice(0, _0x5ccd21);
        return {
          imagePrompts: _0x20e6c8 === "image" ? _0x5c3bc7 : [],
          videoPrompts: _0x20e6c8 === "video" ? _0x5c3bc7 : [],
          prompts: _0x5c3bc7,
          text: _0x5c3bc7.join("\n")
        };
      };
      if (_0x51e45e === "gemini") {
        const _0x5bc513 = _0x4536fc.apiKey || _0x4536fc.geminiApiKey || this.store.settings.geminiApiKey || "";
        const _0x57b7b4 = String(_0x5bc513).trim();
        const _0x130e55 = _0x4536fc.model || _0x4536fc.geminiModel || this.store.settings.geminiModel || "gemini-2.5-flash";
        const _0x52e039 = String(_0x130e55).trim();
        if (!_0x57b7b4) {
          return this._sendJson(_0x4ee9f3, 400, {
            ok: false,
            error: "Chưa nhập Gemini API Key! Vui lòng dán Gemini API Key ở ô cấu hình bên trên."
          });
        }
        if (_0x4536fc.apiKey || _0x4536fc.geminiApiKey) {
          this.store.saveSettings({
            geminiApiKey: _0x57b7b4,
            geminiModel: _0x52e039
          });
        }
        try {
          const _0x195767 = [{
            text: _0x1a6f79
          }];
          if (_0x409ca8 && _0x409ca8.b64) {
            _0x195767.push({
              inlineData: {
                mimeType: _0x409ca8.mime || "image/png",
                data: _0x409ca8.b64
              }
            });
          }
          for (const _0x11d274 of _0xa6af94.slice(0, 6)) {
            _0x195767.push({
              inlineData: {
                mimeType: _0x11d274.mime || "image/png",
                data: _0x11d274.b64
              }
            });
          }
          const _0x49f711 = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(_0x52e039)}:generateContent?key=${encodeURIComponent(_0x57b7b4)}`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              contents: [{
                parts: _0x195767
              }],
              generationConfig: {
                temperature: 0.7
              }
            }),
            signal: AbortSignal.timeout(45000)
          });
          const _0x3e1d78 = await _0x49f711.json().catch(() => ({}));
          if (!_0x49f711.ok) {
            throw new Error(_0x3e1d78.error?.message || `Gemini API lỗi HTTP ${_0x49f711.status}`);
          }
          const _0x2fedb0 = (_0x3e1d78.candidates?.[0]?.content?.parts || []).map(_0x52322e => _0x52322e.text || "").join("\n").trim() || "";
          const _0x48b131 = _0x3a9379(_0x2fedb0);
          return this._sendJson(_0x4ee9f3, 200, {
            ok: true,
            provider: "gemini",
            model: _0x52e039,
            ..._0x48b131
          });
        } catch (_0x519c1d) {
          return this._sendJson(_0x4ee9f3, 500, {
            ok: false,
            error: `Lỗi Gemini API: ${_0x519c1d.message}`
          });
        }
      }
      try {
        const _0x14256b = await this.engine.chatCompletion({
          prompt: _0x1a6f79,
          model: "muse-spark"
        });
        const _0x21fa27 = _0x3a9379(_0x14256b.text || "");
        return this._sendJson(_0x4ee9f3, 200, {
          ok: true,
          provider: "muse-spark",
          ..._0x21fa27
        });
      } catch (_0x45afec) {
        return this._sendJson(_0x4ee9f3, 500, {
          ok: false,
          error: _0x45afec.message
        });
      }
    }
    if (_0xaf7369 === "/admin/generate" && _0x1a2dde.method === "POST") {
      const _0x4655bf = await this._readJson(_0x1a2dde);
      const _0x2aacb2 = String(_0x4655bf.mode || "video").toLowerCase();
      const _0x2cdd17 = String(_0x4655bf.prompt || "").trim();
      if (!_0x2cdd17) {
        return this._sendJson(_0x4ee9f3, 400, {
          ok: false,
          error: "Prompt không được để trống"
        });
      }
      const _0x5b0851 = [];
      if (_0x4655bf.characterImage && _0x4655bf.characterImage.b64) {
        _0x5b0851.push({
          ..._0x4655bf.characterImage,
          role: "character"
        });
      }
      if (_0x4655bf.productImage && _0x4655bf.productImage.b64) {
        _0x5b0851.push({
          ..._0x4655bf.productImage,
          role: "product"
        });
      }
      if (Array.isArray(_0x4655bf.referenceImages)) {
        for (const _0x4de028 of _0x4655bf.referenceImages) {
          if (_0x4de028 && _0x4de028.b64) {
            _0x5b0851.push(_0x4de028);
          }
        }
      } else if (_0x4655bf.referenceImage && _0x4655bf.referenceImage.b64) {
        _0x5b0851.push(_0x4655bf.referenceImage);
      } else if (_0x4655bf.linkedImageFilename) {
        try {
          const _0x42dd29 = path.basename(String(_0x4655bf.linkedImageFilename));
          const _0x42950b = path.join(this.store.mediaDir, _0x42dd29);
          if (fs.existsSync(_0x42950b)) {
            const _0x408b17 = fs.readFileSync(_0x42950b);
            const _0x3516cc = path.extname(_0x42dd29).toLowerCase();
            const _0x2467b5 = _0x3516cc === ".jpg" || _0x3516cc === ".jpeg" ? "image/jpeg" : _0x3516cc === ".webp" ? "image/webp" : "image/png";
            _0x5b0851.push({
              b64: _0x408b17.toString("base64"),
              mime: _0x2467b5,
              name: _0x42dd29,
              role: "reference"
            });
          }
        } catch (_0xc69b9a) {}
      }
      const _0x1fdfce = async () => {
        if (_0x2aacb2 === "image") {
          const _0xea1950 = await this.engine.generateImage({
            prompt: _0x2cdd17,
            model: _0x4655bf.model || "muse-image",
            aspectRatio: _0x4655bf.aspectRatio || "1:1",
            quality: _0x4655bf.quality || "4K",
            referenceImages: _0x5b0851,
            accountId: _0x4655bf.accountId || "",
            rowId: _0x4655bf.rowId || ""
          });
          return {
            ok: true,
            mode: "image",
            taskId: _0xea1950.taskId,
            accountName: _0xea1950.accountName,
            productTitle: _0xea1950.productTitle || "",
            mediaUrl: _0xea1950.images[0]?.url || "",
            filename: _0xea1950.images[0]?.filename || "",
            images: _0xea1950.images.map(_0x2a6f74 => ({
              url: _0x2a6f74.url,
              filename: _0x2a6f74.filename
            }))
          };
        }
        if (_0x2aacb2 === "chat") {
          const _0xcf10f2 = await this.engine.chatCompletion({
            prompt: _0x2cdd17,
            model: _0x4655bf.model || "muse-spark"
          });
          return {
            ok: true,
            mode: "chat",
            taskId: _0xcf10f2.taskId,
            text: _0xcf10f2.text
          };
        }
        const _0x1ace60 = await this.engine.generateVideo({
          prompt: _0x2cdd17,
          model: _0x4655bf.model || "muse-video",
          aspectRatio: _0x4655bf.aspectRatio || "9:16",
          duration: _0x4655bf.duration || "20s",
          quality: _0x4655bf.quality || "4K",
          referenceImages: _0x5b0851,
          accountId: _0x4655bf.accountId || "",
          rowId: _0x4655bf.rowId || ""
        });
        await this._maybeAutoQueueVideoForTiktok(_0x1ace60, _0x2cdd17, {
          tiktokProductKeyword: _0x4655bf.tiktokProductKeyword || "",
          tiktokProductDisplayName: _0x4655bf.tiktokProductDisplayName || "",
          productImageName: _0x4655bf.productImage?.name || _0x4655bf.linkedImageFilename || "",
          productImage: _0x4655bf.productImage || null,
          referenceImage: _0x4655bf.referenceImage || null,
          linkedImageFilename: _0x4655bf.linkedImageFilename || "",
          rowId: _0x4655bf.rowId || ""
        });
        return {
          ok: true,
          mode: "video",
          taskId: _0x1ace60.taskId,
          accountName: _0x1ace60.accountName,
          productTitle: _0x1ace60.productTitle || "",
          mediaUrl: _0x1ace60.video?.url || "",
          filename: _0x1ace60.video?.filename || "",
          video: {
            url: _0x1ace60.video?.url,
            filename: _0x1ace60.video?.filename
          }
        };
      };
      if (_0x4655bf.async) {
        const _0x22752d = `job_${crypto.randomBytes(6).toString("hex")}`;
        const _0x34f22d = {
          jobId: _0x22752d,
          rowId: _0x4655bf.rowId || "",
          status: "running",
          createdAt: Date.now(),
          result: null,
          error: null
        };
        this.asyncJobs.set(_0x22752d, _0x34f22d);
        _0x1fdfce().then(_0x2dd31d => {
          _0x34f22d.status = "done";
          _0x34f22d.result = _0x2dd31d;
        }).catch(_0x150383 => {
          _0x34f22d.status = "error";
          _0x34f22d.error = _0x150383.message || "Lỗi tạo video";
        }).finally(() => {
          setTimeout(() => {
            this.asyncJobs.delete(_0x22752d);
          }, 7200000);
        });
        return this._sendJson(_0x4ee9f3, 200, {
          ok: true,
          async: true,
          jobId: _0x22752d
        });
      }
      try {
        const _0x3d019b = await _0x1fdfce();
        return this._sendJson(_0x4ee9f3, 200, _0x3d019b);
      } catch (_0x191048) {
        return this._sendJson(_0x4ee9f3, 500, {
          ok: false,
          error: _0x191048.message
        });
      }
    }
    const _0x234399 = _0xaf7369.match(/^\/admin\/generate\/job\/([^/]+)$/);
    if (_0x234399 && _0x1a2dde.method === "GET") {
      const _0x4bed3c = this.asyncJobs.get(_0x234399[1]);
      if (!_0x4bed3c) {
        return this._sendJson(_0x4ee9f3, 404, {
          ok: false,
          error: "Job not found"
        });
      }
      let _0x520efe = _0x4bed3c.status === "done" ? 100 : 0;
      let _0x218e0a = "";
      if (_0x4bed3c.status === "running" && _0x4bed3c.rowId) {
        const _0x29deee = (this.store.listActiveTasks() || []).find(_0x4c48df => _0x4c48df.row_id === _0x4bed3c.rowId);
        if (_0x29deee) {
          _0x520efe = Number(_0x29deee.progress || 0);
          _0x218e0a = String(_0x29deee.progress_text || "");
        }
      }
      return this._sendJson(_0x4ee9f3, 200, {
        ok: true,
        jobId: _0x4bed3c.jobId,
        status: _0x4bed3c.status,
        progress: _0x520efe,
        progress_text: _0x218e0a,
        result: _0x4bed3c.result,
        error: _0x4bed3c.error
      });
    }
    if (_0xaf7369 === "/admin/tiktok/state" && _0x1a2dde.method === "GET") {
      const _0x2dd896 = [];
      try {
        for (const _0xe41878 of fs.readdirSync(this.store.mediaDir)) {
          const _0x1022c1 = path.extname(_0xe41878).toLowerCase();
          if (![".mp4", ".webm", ".mov"].includes(_0x1022c1)) {
            continue;
          }
          const _0x4ac514 = fs.statSync(path.join(this.store.mediaDir, _0xe41878));
          _0x2dd896.push({
            name: _0xe41878,
            url: `/v1/media/${encodeURIComponent(_0xe41878)}`,
            size: _0x4ac514.size,
            created_at: Math.floor(_0x4ac514.mtimeMs / 1000)
          });
        }
        _0x2dd896.sort((_0x27e3e5, _0x35fd44) => _0x35fd44.created_at - _0x27e3e5.created_at);
      } catch (_0x350823) {}
      const _0x3b14e0 = await this.tiktok.getChromeRuntimeSnapshot().catch(() => ({
        byAccount: {},
        summary: {
          totalOpen: 0,
          visibleCount: 0,
          hiddenCount: 0,
          anyNeedLogin: false
        }
      }));
      return this._sendJson(_0x4ee9f3, 200, {
        ok: true,
        accounts: this.store.listTiktokAccounts(),
        queue: this.store.listTiktokQueue(),
        mediaVideos: _0x2dd896,
        schedulerEnabled: this.store.settings.tiktokSchedulerEnabled !== false,
        showTiktokChromeWindow: this.store.settings.showTiktokChromeWindow !== false,
        chromeRuntime: _0x3b14e0.byAccount,
        tiktokChromeSummary: _0x3b14e0.summary,
        showcaseCatalogByAccount: typeof this.store.getShowcaseCacheAll === "function" ? this.store.getShowcaseCacheAll() : {},
        activeUploads: Array.from(this.tiktok.activeUploads),
        settings: this.store.settings
      });
    }
    if (_0xaf7369 === "/admin/tiktok/accounts" && _0x1a2dde.method === "POST") {
      const _0x4406b1 = await this._readJson(_0x1a2dde);
      const _0x140119 = this.store.upsertTiktokAccount(_0x4406b1);
      return this._sendJson(_0x4ee9f3, 200, {
        ok: true,
        account: _0x140119
      });
    }
    const _0x3a23ac = _0xaf7369.match(/^\/admin\/tiktok\/accounts\/([^/]+)$/);
    if (_0x3a23ac && _0x1a2dde.method === "PUT") {
      const _0x3c6ab5 = decodeURIComponent(_0x3a23ac[1]);
      const _0x4ed415 = this.store.getTiktokAccount(_0x3c6ab5);
      if (!_0x4ed415) {
        return this._sendJson(_0x4ee9f3, 404, {
          ok: false,
          error: "Không tìm thấy kênh"
        });
      }
      const _0x4a36f9 = await this._readJson(_0x1a2dde);
      const _0x3d2d33 = this.store.upsertTiktokAccount({
        id: _0x3c6ab5,
        name: _0x4a36f9.name !== undefined ? String(_0x4a36f9.name).trim() || _0x4ed415.name : _0x4ed415.name,
        customName: _0x4a36f9.name !== undefined ? true : _0x4ed415.customName,
        accountMode: _0x4a36f9.accountMode !== undefined ? String(_0x4a36f9.accountMode).trim() : _0x4ed415.accountMode
      });
      return this._sendJson(_0x4ee9f3, 200, {
        ok: true,
        account: _0x3d2d33
      });
    }
    const _0x52cf70 = _0xaf7369.match(/^\/admin\/tiktok\/accounts\/([^/]+)\/toggle-mode$/);
    if (_0x52cf70 && _0x1a2dde.method === "POST") {
      const _0x3c4eb6 = decodeURIComponent(_0x52cf70[1]);
      const _0x335531 = this.store.getTiktokAccount(_0x3c4eb6);
      if (!_0x335531) {
        return this._sendJson(_0x4ee9f3, 404, {
          ok: false,
          error: "Không tìm thấy kênh"
        });
      }
      const _0x66dee8 = _0x335531.accountMode === "no_cart" ? "affiliate" : "no_cart";
      const _0x42bb62 = this.store.upsertTiktokAccount({
        id: _0x3c4eb6,
        accountMode: _0x66dee8
      });
      return this._sendJson(_0x4ee9f3, 200, {
        ok: true,
        accountMode: _0x66dee8,
        account: _0x42bb62
      });
    }
    if (_0x3a23ac && _0x1a2dde.method === "DELETE") {
      const _0x3c99f7 = decodeURIComponent(_0x3a23ac[1]);
      const _0x453ef3 = this.store.getTiktokAccount(_0x3c99f7);
      if (_0x453ef3) {
        this.tiktok.closeAccountChrome(_0x453ef3).catch(() => {});
      }
      const _0x1412e9 = this.store.deleteTiktokAccount(_0x3c99f7);
      return this._sendJson(_0x4ee9f3, _0x1412e9 ? 200 : 404, {
        ok: _0x1412e9
      });
    }
    if (_0xaf7369 === "/admin/tiktok/accounts/browser-login" && _0x1a2dde.method === "POST") {
      const _0x4372da = await this._readJson(_0x1a2dde);
      try {
        const _0x253ef0 = await this.tiktok.openLoginBrowser(_0x4372da.accountId || "");
        return this._sendJson(_0x4ee9f3, 200, {
          ok: true,
          ..._0x253ef0
        });
      } catch (_0x2dcb5f) {
        return this._sendJson(_0x4ee9f3, 500, {
          ok: false,
          error: _0x2dcb5f.message
        });
      }
    }
    if (_0xaf7369 === "/admin/tiktok/accounts/check" && _0x1a2dde.method === "POST") {
      const _0x59c68b = await this._readJson(_0x1a2dde);
      try {
        const _0x6f1063 = await this.tiktok.checkAccountStatus(_0x59c68b.accountId);
        return this._sendJson(_0x4ee9f3, 200, _0x6f1063);
      } catch (_0x5e8f1d) {
        return this._sendJson(_0x4ee9f3, 500, {
          ok: false,
          error: _0x5e8f1d.message
        });
      }
    }
    if (_0xaf7369 === "/admin/tiktok/accounts/check-all" && _0x1a2dde.method === "POST") {
      try {
        const _0x4c30c9 = await this.tiktok.checkAllAccounts();
        return this._sendJson(_0x4ee9f3, 200, _0x4c30c9);
      } catch (_0x5a14d1) {
        return this._sendJson(_0x4ee9f3, 500, {
          ok: false,
          error: _0x5a14d1.message
        });
      }
    }
    if (_0xaf7369 === "/admin/tiktok/chrome/show" && _0x1a2dde.method === "POST") {
      const _0x7c8379 = await this._readJson(_0x1a2dde);
      try {
        const _0x5a4e7c = await this.tiktok.showChromeWindows({
          saveSetting: !_0x7c8379.accountId,
          accountId: _0x7c8379.accountId || "",
          openIfClosed: _0x7c8379.openIfClosed !== false
        });
        return this._sendJson(_0x4ee9f3, 200, _0x5a4e7c);
      } catch (_0x483987) {
        return this._sendJson(_0x4ee9f3, 500, {
          ok: false,
          error: _0x483987.message
        });
      }
    }
    if (_0xaf7369 === "/admin/tiktok/chrome/hide" && _0x1a2dde.method === "POST") {
      const _0x3bbf1f = await this._readJson(_0x1a2dde);
      try {
        const _0x204dff = await this.tiktok.hideChromeWindows({
          saveSetting: !_0x3bbf1f.accountId,
          accountId: _0x3bbf1f.accountId || ""
        });
        return this._sendJson(_0x4ee9f3, 200, _0x204dff);
      } catch (_0x3cd216) {
        return this._sendJson(_0x4ee9f3, 500, {
          ok: false,
          error: _0x3cd216.message
        });
      }
    }
    if (_0xaf7369 === "/admin/tiktok/chrome/toggle" && _0x1a2dde.method === "POST") {
      const _0x21ddd4 = await this._readJson(_0x1a2dde);
      try {
        const _0x15d3ad = _0x21ddd4.accountId || "";
        const _0x4e0cdb = await this.tiktok.getChromeRuntimeSnapshot();
        let _0x204ffc = false;
        if (_0x15d3ad) {
          const _0xabe574 = _0x4e0cdb.byAccount[_0x15d3ad];
          _0x204ffc = Boolean(_0xabe574 && _0xabe574.chromeRunning && _0xabe574.chromeVisible);
        } else {
          _0x204ffc = _0x4e0cdb.summary.visibleCount > 0;
        }
        const _0x2c5a8a = _0x204ffc ? await this.tiktok.hideChromeWindows({
          saveSetting: !_0x15d3ad,
          accountId: _0x15d3ad
        }) : await this.tiktok.showChromeWindows({
          saveSetting: !_0x15d3ad,
          accountId: _0x15d3ad,
          openIfClosed: _0x21ddd4.openIfClosed !== false
        });
        return this._sendJson(_0x4ee9f3, 200, _0x2c5a8a);
      } catch (_0x13a6a2) {
        return this._sendJson(_0x4ee9f3, 500, {
          ok: false,
          error: _0x13a6a2.message
        });
      }
    }
    if (_0xaf7369 === "/admin/tiktok/generate-caption" && _0x1a2dde.method === "POST") {
      const _0x1f48de = await this._readJson(_0x1a2dde);
      try {
        if (Array.isArray(_0x1f48de.items)) {
          const _0x1bb79f = [];
          for (const _0x2e4931 of _0x1f48de.items) {
            const _0xfbffd1 = await this.tiktok.generateCaptionAndHashtags(_0x2e4931);
            if (_0x2e4931.jobId) {
              const _0x289a7b = this.store.getTiktokJob(_0x2e4931.jobId);
              this.store.updateTiktokJob(_0x2e4931.jobId, {
                caption: _0xfbffd1.fullText,
                hashtags: _0xfbffd1.hashtags,
                productDisplayName: _0xfbffd1.cartTitle || _0x289a7b?.productDisplayName || ""
              });
            }
            _0x1bb79f.push({
              jobId: _0x2e4931.jobId || "",
              ..._0xfbffd1
            });
          }
          return this._sendJson(_0x4ee9f3, 200, {
            ok: true,
            results: _0x1bb79f
          });
        }
        const _0x11d12c = await this.tiktok.generateCaptionAndHashtags(_0x1f48de);
        if (_0x1f48de.jobId) {
          const _0x5950af = this.store.getTiktokJob(_0x1f48de.jobId);
          this.store.updateTiktokJob(_0x1f48de.jobId, {
            caption: _0x11d12c.fullText,
            hashtags: _0x11d12c.hashtags,
            productDisplayName: _0x11d12c.cartTitle || _0x5950af?.productDisplayName || ""
          });
        }
        return this._sendJson(_0x4ee9f3, 200, {
          ok: true,
          ..._0x11d12c
        });
      } catch (_0x573431) {
        return this._sendJson(_0x4ee9f3, 500, {
          ok: false,
          error: _0x573431.message
        });
      }
    }
    if (_0xaf7369 === "/admin/tiktok/queue" && _0x1a2dde.method === "POST") {
      const _0x5c74c3 = await this._readJson(_0x1a2dde);
      const _0x27b427 = Array.isArray(_0x5c74c3.items) ? _0x5c74c3.items : [_0x5c74c3];
      const _0x187eb = _0x5c74c3.scheduleType === "now" ? "now" : "tiktok_native";
      const _0x3f60f8 = Math.max(1, Number(_0x5c74c3.intervalMin || 60)) * 60 * 1000;
      const _0xc4bf7 = Number(_0x5c74c3.startAt || 0) || Date.now() + 1500000;
      const _0x16e78b = _0x187eb === "tiktok_native" ? Math.max(_0xc4bf7, Date.now() + 1320000) : _0xc4bf7;
      const _0xdb6e7f = _0x5c74c3.accountMode === "no_cart" || this.store.settings.tiktokAccountMode === "no_cart";
      const _0x57ad77 = _0x27b427.map((_0x466ba6, _0x10ea1b) => {
        const _0x1cb7f4 = _0x466ba6.accountId ? this.store.getTiktokAccount(_0x466ba6.accountId) : _0x5c74c3.accountId ? this.store.getTiktokAccount(_0x5c74c3.accountId) : null;
        const _0x19e948 = _0x1cb7f4 && _0x1cb7f4.accountMode === "no_cart" || _0x466ba6.accountMode === "no_cart" || _0xdb6e7f && _0x466ba6.attachProduct === undefined && _0x5c74c3.attachProduct === undefined;
        const _0x176761 = _0x466ba6.attachProduct !== undefined ? Boolean(_0x466ba6.attachProduct) : _0x5c74c3.attachProduct !== undefined ? Boolean(_0x5c74c3.attachProduct) : !_0x19e948;
        return {
          ..._0x466ba6,
          accountId: _0x466ba6.accountId || _0x5c74c3.accountId || "",
          attachProduct: _0x176761,
          muteOriginalSound: _0x466ba6.muteOriginalSound !== undefined ? _0x466ba6.muteOriginalSound : _0x5c74c3.muteOriginalSound !== undefined ? _0x5c74c3.muteOriginalSound : this.store.settings.tiktokMuteOriginalSound !== false,
          addRecommendedMusic: _0x466ba6.addRecommendedMusic !== undefined ? _0x466ba6.addRecommendedMusic : _0x5c74c3.addRecommendedMusic !== undefined ? _0x5c74c3.addRecommendedMusic : this.store.settings.tiktokAddRecommendedMusic !== false,
          productKeyword: _0x176761 ? _0x466ba6.productKeyword ?? _0x5c74c3.productKeyword ?? "" : "",
          productId: _0x176761 ? _0x466ba6.productId ?? _0x5c74c3.productId ?? "" : "",
          productDisplayName: _0x176761 ? _0x466ba6.productDisplayName ?? _0x5c74c3.productDisplayName ?? "" : "",
          customCartName: _0x176761 && Boolean(_0x466ba6.customCartName || _0x466ba6.productDisplayName && String(_0x466ba6.productDisplayName).trim() || _0x5c74c3.productDisplayName && String(_0x5c74c3.productDisplayName).trim()),
          productImagePath: _0x466ba6.productImagePath || _0x5c74c3.productImagePath || "",
          productImage: _0x466ba6.productImage || _0x5c74c3.productImage || null,
          productImageDataUrl: _0x466ba6.productImageDataUrl || _0x5c74c3.productImageDataUrl || "",
          rowId: _0x466ba6.rowId || _0x5c74c3.rowId || "",
          hashtags: _0x466ba6.hashtags ?? _0x5c74c3.hashtags ?? (_0x176761 ? this.store.settings.tiktokDefaultHashtags : "#xuhuong #fyp #viral #trending #dailyvlog"),
          tone: _0x466ba6.tone || _0x5c74c3.tone || this.store.settings.tiktokTone || "review_bestseller",
          autoWriteAi: _0x466ba6.autoWriteAi !== undefined ? _0x466ba6.autoWriteAi : _0x5c74c3.autoWriteAi !== false,
          scheduleType: _0x466ba6.scheduleType === "now" ? "now" : _0x187eb,
          scheduledAt: Number(_0x466ba6.scheduledAt || 0) || (_0x187eb === "now" ? Date.now() : _0x16e78b + _0x10ea1b * _0x3f60f8)
        };
      });
      const _0x47d45c = this.store.enqueueTiktokJobs(_0x57ad77);
      if (_0x5c74c3.generateCaptionsNow) {
        for (const _0x6b12fa of _0x47d45c) {
          if (!_0x6b12fa.caption && _0x6b12fa.autoWriteAi) {
            try {
              const _0x462396 = await this.tiktok.generateCaptionAndHashtags({
                title: _0x6b12fa.title || _0x6b12fa.filename,
                promptHint: _0x6b12fa.promptHint,
                productKeyword: _0x6b12fa.attachProduct ? _0x6b12fa.productKeyword : "",
                tone: _0x6b12fa.tone,
                defaultHashtags: _0x6b12fa.hashtags,
                attachProduct: _0x6b12fa.attachProduct !== false
              });
              this.store.updateTiktokJob(_0x6b12fa.id, {
                caption: _0x462396.fullText,
                hashtags: _0x462396.hashtags,
                productDisplayName: _0x6b12fa.attachProduct ? _0x6b12fa.productDisplayName || _0x462396.cartTitle || "" : ""
              });
            } catch (_0x39c953) {}
          }
        }
      }
      if (_0x5c74c3.runImmediately || _0x187eb === "now") {
        for (const _0x4f7c41 of _0x47d45c) {
          this.tiktok.uploadAndPublishJob(_0x4f7c41.id, {
            manualOverride: true
          }).catch(() => {});
        }
      }
      return this._sendJson(_0x4ee9f3, 200, {
        ok: true,
        jobs: _0x47d45c.map(_0x1b0205 => this.store.getTiktokJob(_0x1b0205.id))
      });
    }
    const _0x51d403 = _0xaf7369.match(/^\/admin\/tiktok\/queue\/([^/]+)$/);
    if (_0x51d403 && _0x1a2dde.method === "PUT") {
      const _0x4c2c77 = decodeURIComponent(_0x51d403[1]);
      const _0x508fda = await this._readJson(_0x1a2dde);
      const _0x15b0e4 = this.store.updateTiktokJob(_0x4c2c77, _0x508fda);
      return this._sendJson(_0x4ee9f3, _0x15b0e4 ? 200 : 404, {
        ok: Boolean(_0x15b0e4),
        job: _0x15b0e4
      });
    }
    if (_0x51d403 && _0x1a2dde.method === "DELETE") {
      const _0x5b5e08 = decodeURIComponent(_0x51d403[1]);
      const _0xd06f32 = this.store.deleteTiktokJob(_0x5b5e08);
      return this._sendJson(_0x4ee9f3, _0xd06f32 ? 200 : 404, {
        ok: _0xd06f32
      });
    }
    if (_0xaf7369 === "/admin/tiktok/queue/clear" && _0x1a2dde.method === "POST") {
      const _0x3ae5d8 = await this._readJson(_0x1a2dde);
      const _0x69aece = this.store.clearTiktokQueue(_0x3ae5d8.mode || "finished");
      return this._sendJson(_0x4ee9f3, 200, {
        ok: true,
        remaining: _0x69aece
      });
    }
    const _0x10c9c9 = _0xaf7369.match(/^\/admin\/tiktok\/job-image\/([^/]+)$/);
    if (_0x10c9c9 && _0x1a2dde.method === "GET") {
      const _0x36c846 = decodeURIComponent(_0x10c9c9[1]);
      const _0x2d8cd9 = this.store.getTiktokJob(_0x36c846);
      if (!_0x2d8cd9) {
        _0x4ee9f3.writeHead(404);
        return _0x4ee9f3.end();
      }
      const _0x41d09c = this.store.resolveProductRefForVideo(_0x2d8cd9.filename, _0x2d8cd9);
      if (!_0x41d09c || !_0x41d09c.b64) {
        _0x4ee9f3.writeHead(404);
        return _0x4ee9f3.end();
      }
      const _0x4ecd7f = Buffer.from(_0x41d09c.b64, "base64");
      _0x4ee9f3.writeHead(200, {
        "Content-Type": _0x41d09c.mime || "image/jpeg",
        "Cache-Control": "no-cache",
        "Content-Length": _0x4ecd7f.length
      });
      _0x4ee9f3.end(_0x4ecd7f);
      return;
    }
    if (_0xaf7369 === "/admin/tiktok/video-frame-helper" && _0x1a2dde.method === "GET") {
      const _0x2869a0 = new URL(_0x1a2dde.url, this.baseUrl);
      const _0xf5bf98 = _0x2869a0.searchParams.get("file") || "";
      const _0x43275d = _0x2869a0.searchParams.get("path") || "";
      const _0x507d27 = _0xf5bf98 ? path.join(this.store.mediaDir, path.basename(_0xf5bf98)) : "";
      const _0x1cf2c1 = _0x43275d && fs.existsSync(_0x43275d) ? `/admin/tiktok/local-video?path=${encodeURIComponent(_0x43275d)}` : _0x507d27 && fs.existsSync(_0x507d27) ? `/v1/media/${encodeURIComponent(path.basename(_0xf5bf98))}` : `/admin/tiktok/local-video?path=${encodeURIComponent(_0x43275d)}`;
      const _0x311c39 = `<!doctype html><html><body><video id="v" muted playsinline crossorigin="anonymous" src="${_0x1cf2c1}"></video><script>
        (async () => {
          try {
            const v = document.getElementById('v');
            await new Promise((res, rej) => {
              v.onloadeddata = () => res();
              v.onerror = () => rej(new Error('video load failed'));
              setTimeout(() => rej(new Error('timeout')), 5000);
            });
            const t = v.duration && isFinite(v.duration) ? Math.min(1.5, Math.max(0.2, v.duration * 0.25)) : 0;
            if (t > 0) {
              await new Promise((res) => {
                const to = setTimeout(res, 1200);
                v.onseeked = () => { clearTimeout(to); res(); };
                try { v.currentTime = t; } catch { res(); }
              });
            }
            const maxW = 540;
            const scale = v.videoWidth > maxW ? (maxW / v.videoWidth) : 1;
            const c = document.createElement('canvas');
            c.width = Math.max(120, Math.round(v.videoWidth * scale));
            c.height = Math.max(120, Math.round(v.videoHeight * scale));
            c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
            window.__FRAME_DATA_URL = c.toDataURL('image/jpeg', 0.85);
          } catch (e) {
            window.__FRAME_ERR = String(e && e.message || e);
          } finally {
            window.__FRAME_DONE = true;
          }
        })();
      </script></body></html>`;
      _0x4ee9f3.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8"
      });
      _0x4ee9f3.end(_0x311c39);
      return;
    }
    if (_0xaf7369 === "/admin/tiktok/local-video" && _0x1a2dde.method === "GET") {
      const _0x4cf904 = new URL(_0x1a2dde.url, this.baseUrl);
      const _0x1c8de0 = path.resolve(String(_0x4cf904.searchParams.get("path") || ""));
      const _0x2b0ccd = new Set(this.store.listTiktokQueue().map(_0x3f049e => _0x3f049e.videoPath ? path.resolve(_0x3f049e.videoPath) : "").filter(Boolean));
      const _0x2ad7f0 = this.store.mediaDir && _0x1c8de0.startsWith(path.resolve(this.store.mediaDir) + path.sep);
      if (!_0x1c8de0 || !_0x2b0ccd.has(_0x1c8de0) && !_0x2ad7f0 || !fs.existsSync(_0x1c8de0)) {
        _0x4ee9f3.writeHead(404);
        return _0x4ee9f3.end();
      }
      const _0x55387a = fs.statSync(_0x1c8de0);
      _0x4ee9f3.writeHead(200, {
        "Content-Type": "video/mp4",
        "Accept-Ranges": "bytes",
        "Content-Length": _0x55387a.size
      });
      fs.createReadStream(_0x1c8de0).pipe(_0x4ee9f3);
      return;
    }
    if (_0xaf7369 === "/admin/tiktok/queue/verify-products" && _0x1a2dde.method === "POST") {
      const _0x44a0ca = await this._readJson(_0x1a2dde);
      try {
        const _0x36bd4b = await this.tiktok.verifyQueueProducts(_0x44a0ca.jobIds || [], {
          accountId: _0x44a0ca.accountId || "",
          forceRefresh: Boolean(_0x44a0ca.forceRefresh),
          baseUrl: this.baseUrl
        });
        return this._sendJson(_0x4ee9f3, 200, {
          ..._0x36bd4b,
          queue: this.store.listTiktokQueue(),
          showcaseCatalogByAccount: typeof this.store.getShowcaseCacheAll === "function" ? this.store.getShowcaseCacheAll() : {}
        });
      } catch (_0x52e1b5) {
        return this._sendJson(_0x4ee9f3, 500, {
          ok: false,
          error: _0x52e1b5.message
        });
      }
    }
    if (_0xaf7369 === "/admin/tiktok/queue/run" && _0x1a2dde.method === "POST") {
      const _0x750e52 = await this._readJson(_0x1a2dde);
      const _0x3e40d8 = Array.isArray(_0x750e52.jobIds) ? _0x750e52.jobIds : _0x750e52.jobId ? [_0x750e52.jobId] : this.store.listTiktokQueue().filter(_0x2667ea => ["pending", "scheduled", "failed", "need_captcha_or_login"].includes(_0x2667ea.status)).map(_0x2d1b35 => _0x2d1b35.id);
      const _0x3fc17a = [..._0x3e40d8].sort((_0x39d9fd, _0x4c6810) => {
        const _0x48612a = this.store.getTiktokJob(_0x39d9fd);
        const _0x386a07 = this.store.getTiktokJob(_0x4c6810);
        return (Number(_0x48612a?.scheduledAt || 0) || Number(_0x48612a?.createdAt || 0)) - (Number(_0x386a07?.scheduledAt || 0) || Number(_0x386a07?.createdAt || 0));
      });
      const _0x1ae185 = this.store.settings || {};
      const _0x1848a1 = Math.max(5, Number(_0x1ae185.tiktokIntervalMin || 60)) * 60 * 1000;
      const _0x38f01e = Date.now() + 1500000;
      let _0x178c9f = Math.max(Number(_0x1ae185.tiktokStartAt || 0) || 0, _0x38f01e);
      for (const _0x388e79 of _0x3fc17a) {
        const _0x6760c = this.store.getTiktokJob(_0x388e79);
        if (!_0x6760c || _0x6760c.status === "posted" || _0x6760c.status === "uploading") {
          continue;
        }
        const _0x3cbe52 = _0x6760c.scheduleType === "now" ? "now" : "tiktok_native";
        const _0x2e52f3 = {
          scheduleType: _0x3cbe52
        };
        if (_0x3cbe52 === "tiktok_native") {
          let _0x3999b2 = Number(_0x6760c.scheduledAt || 0);
          if (!_0x3999b2 || _0x3999b2 < Date.now() + 1320000 || _0x3999b2 < _0x178c9f) {
            _0x3999b2 = _0x178c9f;
          }
          _0x2e52f3.scheduledAt = _0x3999b2;
          _0x178c9f = _0x3999b2 + _0x1848a1;
        }
        this.store.updateTiktokJob(_0x6760c.id, _0x2e52f3);
      }
      for (const _0x5491aa of _0x3fc17a) {
        this.tiktok.uploadAndPublishJob(_0x5491aa, {
          manualOverride: true
        }).catch(() => {});
      }
      return this._sendJson(_0x4ee9f3, 200, {
        ok: true,
        started: _0x3fc17a.length,
        jobIds: _0x3fc17a,
        queue: this.store.listTiktokQueue()
      });
    }
    if (_0xaf7369 === "/admin/tiktok/scheduler/toggle" && _0x1a2dde.method === "POST") {
      const _0x599665 = await this._readJson(_0x1a2dde);
      const _0x3feb2c = _0x599665.enabled !== undefined ? Boolean(_0x599665.enabled) : this.store.settings.tiktokSchedulerEnabled === false;
      this.store.saveSettings({
        tiktokSchedulerEnabled: _0x3feb2c
      });
      return this._sendJson(_0x4ee9f3, 200, {
        ok: true,
        schedulerEnabled: _0x3feb2c
      });
    }
    if (_0xaf7369 === "/admin/extension.zip" && _0x1a2dde.method === "GET") {
      const _0x51b5b6 = path.join(this.rootDir, "extension");
      const _0x56b40b = [];
      if (fs.existsSync(_0x51b5b6)) {
        for (const _0x34856d of fs.readdirSync(_0x51b5b6)) {
          const _0x2f2ac9 = path.join(_0x51b5b6, _0x34856d);
          if (!fs.statSync(_0x2f2ac9).isFile()) {
            continue;
          }
          let _0x254e92 = fs.readFileSync(_0x2f2ac9);
          if (_0x34856d === "popup.js") {
            let _0x53988a = _0x254e92.toString("utf-8");
            _0x53988a = _0x53988a.replace(/http:\/\/localhost:8638/g, this.baseUrl);
            _0x254e92 = Buffer.from(_0x53988a, "utf-8");
          }
          _0x56b40b.push({
            name: `muse-cookie-grabber/${_0x34856d}`,
            data: _0x254e92
          });
        }
      }
      const _0x447201 = buildZipBuffer(_0x56b40b);
      _0x4ee9f3.writeHead(200, {
        "Content-Type": "application/zip",
        "Content-Disposition": "attachment; filename=\"gumballzai-muse-cookie-extension.zip\"",
        "Content-Length": _0x447201.length
      });
      _0x4ee9f3.end(_0x447201);
      return;
    }
    if (_0xaf7369 === "/admin/tampermonkey.user.js" && _0x1a2dde.method === "GET") {
      const _0x2679af = `// ==UserScript==
// @name         PHƯƠNG AI · Muse.ai Cookie Sync
// @namespace    https://gumballzai.local/
// @version      1.0.0
// @description  Đồng bộ Cookie Muse.ai 1-Click về PHƯƠNG AI Muse Studio
// @match        https://muse.ai/*
// @grant        GM_xmlhttpRequest
// ==/UserScript==

(function() {
  'use strict';
  const SERVER = ${JSON.stringify(this.baseUrl)};
  const btn = document.createElement('button');
  btn.textContent = '✨ Đồng bộ về PHƯƠNG AI';
  btn.style.cssText = 'position:fixed;bottom:18px;right:18px;z-index:999999;background:linear-gradient(135deg,#fde047,#f59e0b);color:#261401;border:none;border-radius:10px;padding:10px 16px;font-weight:800;cursor:pointer;box-shadow:0 8px 24px rgba(245,158,11,0.4);font-family:sans-serif;';
  btn.onclick = () => {
    GM_xmlhttpRequest({
      method: 'POST',
      url: SERVER + '/admin/accounts',
      headers: { 'Content-Type': 'application/json' },
      data: JSON.stringify({ name: document.title || 'Muse Web', cookies: document.cookie }),
      onload: (r) => alert('Đã gửi Cookie về PHƯƠNG AI Studio! (' + r.status + ')'),
      onerror: () => alert('Không kết nối được PHƯƠNG AI Studio tại ' + SERVER)
    });
  };
  document.body.appendChild(btn);
})();
`;
      _0x4ee9f3.writeHead(200, {
        "Content-Type": "application/javascript; charset=utf-8",
        "Content-Disposition": "attachment; filename=\"gumballzai-muse.user.js\""
      });
      _0x4ee9f3.end(_0x2679af);
      return;
    }
    if (_0xaf7369.startsWith("/v1/")) {
      if (!this._checkApiKey(_0x1a2dde)) {
        return this._sendJson(_0x4ee9f3, 401, {
          error: {
            message: "Invalid API Key",
            type: "authentication_error"
          }
        });
      }
    }
    if (_0xaf7369 === "/v1/models" && _0x1a2dde.method === "GET") {
      const _0xfc1f4e = Math.floor(Date.now() / 1000);
      const _0x101046 = ["muse-spark", "muse-image", "muse-video", "muse-code", "gpt-4o", "gpt-4o-mini", "claude-sonnet-4-20250514", "dall-e-3", "gpt-image-1", "sora", "veo-3"];
      return this._sendJson(_0x4ee9f3, 200, {
        object: "list",
        data: _0x101046.map(_0xa21745 => ({
          id: _0xa21745,
          object: "model",
          created: _0xfc1f4e,
          owned_by: "phuong-ai-muse"
        }))
      });
    }
    if (_0xaf7369 === "/v1/chat/completions" && _0x1a2dde.method === "POST") {
      const _0xeb318f = await this._readJson(_0x1a2dde);
      const _0x2b489e = _0xeb318f.model || "muse-spark";
      const _0xaa8b7e = Boolean(_0xeb318f.stream);
      const _0x4721d1 = Array.isArray(_0xeb318f.messages) ? _0xeb318f.messages : [];
      const _0x2ae914 = _0x4721d1.map(_0x163b34 => {
        if (typeof _0x163b34.content === "string") {
          return _0x163b34.content;
        }
        if (Array.isArray(_0x163b34.content)) {
          return _0x163b34.content.map(_0x3c8d01 => typeof _0x3c8d01 === "string" ? _0x3c8d01 : _0x3c8d01.text || "").join("\n");
        }
        return "";
      }).filter(Boolean).join("\n\n");
      const _0x6db462 = resolveModel(_0x2b489e);
      const _0x530d3b = "chatcmpl-" + crypto.randomUUID().replace(/-/g, "").slice(0, 16);
      const _0x330493 = Math.floor(Date.now() / 1000);
      try {
        if (_0x6db462.type === "image") {
          const _0xfda58a = await this.engine.generateImage({
            prompt: _0x2ae914,
            model: _0x2b489e
          });
          const _0x282108 = _0xfda58a.images.map(_0x4525ef => `![Generated Image](${this.baseUrl}${_0x4525ef.url})`).join("\n\n");
          return this._sendChatResponse(_0x4ee9f3, {
            chatId: _0x530d3b,
            created: _0x330493,
            model: _0x2b489e,
            text: _0x282108,
            stream: _0xaa8b7e
          });
        }
        if (_0x6db462.type === "video") {
          const _0x3bd1cc = await this.engine.generateVideo({
            prompt: _0x2ae914,
            model: _0x2b489e
          });
          const _0x332f02 = `${this.baseUrl}${_0x3bd1cc.video.url}`;
          const _0x55bc7b = `[🎬 Tải Video (${_0x3bd1cc.video.filename})](${_0x332f02})

<video controls src="${_0x332f02}" width="480"></video>`;
          return this._sendChatResponse(_0x4ee9f3, {
            chatId: _0x530d3b,
            created: _0x330493,
            model: _0x2b489e,
            text: _0x55bc7b,
            stream: _0xaa8b7e
          });
        }
        if (_0xaa8b7e) {
          _0x4ee9f3.writeHead(200, {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
            "Access-Control-Allow-Origin": "*"
          });
          const _0x3f5183 = {
            id: _0x530d3b,
            object: "chat.completion.chunk",
            created: _0x330493,
            model: _0x2b489e,
            choices: [{
              index: 0,
              delta: {
                role: "assistant"
              },
              finish_reason: null
            }]
          };
          _0x4ee9f3.write(`data: ${JSON.stringify(_0x3f5183)}

`);
          await this.engine.chatCompletion({
            prompt: _0x2ae914,
            model: _0x2b489e,
            onDelta: _0x4c7822 => {
              const _0x53fca7 = {
                id: _0x530d3b,
                object: "chat.completion.chunk",
                created: _0x330493,
                model: _0x2b489e,
                choices: [{
                  index: 0,
                  delta: {
                    content: _0x4c7822
                  },
                  finish_reason: null
                }]
              };
              _0x4ee9f3.write(`data: ${JSON.stringify(_0x53fca7)}

`);
            }
          });
          const _0x89fb6b = {
            id: _0x530d3b,
            object: "chat.completion.chunk",
            created: _0x330493,
            model: _0x2b489e,
            choices: [{
              index: 0,
              delta: {},
              finish_reason: "stop"
            }]
          };
          _0x4ee9f3.write(`data: ${JSON.stringify(_0x89fb6b)}

`);
          _0x4ee9f3.write("data: [DONE]\n\n");
          _0x4ee9f3.end();
          return;
        }
        const _0x2841a5 = await this.engine.chatCompletion({
          prompt: _0x2ae914,
          model: _0x2b489e
        });
        return this._sendChatResponse(_0x4ee9f3, {
          chatId: _0x530d3b,
          created: _0x330493,
          model: _0x2b489e,
          text: _0x2841a5.text,
          stream: false
        });
      } catch (_0x53e15b) {
        return this._sendJson(_0x4ee9f3, 500, {
          error: {
            message: _0x53e15b.message,
            type: "api_error"
          }
        });
      }
    }
    if (_0xaf7369 === "/v1/responses" && _0x1a2dde.method === "POST") {
      const _0x825bd8 = await this._readJson(_0x1a2dde);
      const _0x1b1c29 = _0x825bd8.model || "muse-spark";
      let _0x3e4178 = "";
      if (typeof _0x825bd8.input === "string") {
        _0x3e4178 = _0x825bd8.input;
      } else if (Array.isArray(_0x825bd8.input)) {
        _0x3e4178 = _0x825bd8.input.map(_0x1b17ea => {
          if (typeof _0x1b17ea === "string") {
            return _0x1b17ea;
          }
          if (typeof _0x1b17ea.content === "string") {
            return _0x1b17ea.content;
          }
          if (Array.isArray(_0x1b17ea.content)) {
            return _0x1b17ea.content.map(_0x4b467b => _0x4b467b.text || "").join("\n");
          }
          return "";
        }).filter(Boolean).join("\n\n");
      }
      try {
        const _0x3d3332 = await this.engine.chatCompletion({
          prompt: _0x3e4178,
          model: _0x1b1c29
        });
        const _0x4aa98b = "resp_" + crypto.randomUUID().replace(/-/g, "").slice(0, 16);
        return this._sendJson(_0x4ee9f3, 200, {
          id: _0x4aa98b,
          object: "response",
          created_at: Math.floor(Date.now() / 1000),
          status: "completed",
          model: _0x1b1c29,
          output: [{
            type: "message",
            role: "assistant",
            content: [{
              type: "output_text",
              text: _0x3d3332.text
            }]
          }],
          output_text: _0x3d3332.text
        });
      } catch (_0x4d15ba) {
        return this._sendJson(_0x4ee9f3, 500, {
          error: {
            message: _0x4d15ba.message,
            type: "api_error"
          }
        });
      }
    }
    if (_0xaf7369 === "/v1/images/generations" && _0x1a2dde.method === "POST") {
      const _0x555e80 = await this._readJson(_0x1a2dde);
      const _0x24b362 = _0x555e80.prompt || "";
      const _0x50bef3 = _0x555e80.response_format || "url";
      try {
        const _0x399bfa = await this.engine.generateImage({
          prompt: _0x24b362,
          model: _0x555e80.model || "muse-image",
          aspectRatio: _0x555e80.aspect_ratio || ""
        });
        return this._sendJson(_0x4ee9f3, 200, {
          created: Math.floor(Date.now() / 1000),
          data: _0x399bfa.images.map(_0x2388f1 => _0x50bef3 === "b64_json" ? {
            b64_json: _0x2388f1.b64,
            revised_prompt: _0x24b362
          } : {
            url: `${this.baseUrl}${_0x2388f1.url}`,
            revised_prompt: _0x24b362
          })
        });
      } catch (_0x35670a) {
        return this._sendJson(_0x4ee9f3, 500, {
          error: {
            message: _0x35670a.message,
            type: "api_error"
          }
        });
      }
    }
    if (_0xaf7369 === "/v1/images/edits" && _0x1a2dde.method === "POST") {
      const _0x362d95 = String(_0x1a2dde.headers["content-type"] || "");
      let _0x171823 = "";
      let _0xa69b65 = "muse-image";
      let _0x50cd66 = "url";
      const _0x2fb361 = [];
      if (_0x362d95.includes("multipart/form-data")) {
        const _0x14f655 = _0x362d95.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
        const _0x4c8ad7 = _0x14f655 ? _0x14f655[1] || _0x14f655[2] : "";
        const _0x429c9c = await this._readBodyBuffer(_0x1a2dde);
        const {
          fields: _0x4fc323,
          files: _0x1993b0
        } = parseMultipart(_0x429c9c, _0x4c8ad7);
        _0x171823 = _0x4fc323.prompt || "";
        _0xa69b65 = _0x4fc323.model || "muse-image";
        _0x50cd66 = _0x4fc323.response_format || "url";
        for (const _0xac15ad of _0x1993b0) {
          _0x2fb361.push({
            b64: _0xac15ad.b64,
            mime: _0xac15ad.mime,
            name: _0xac15ad.filename
          });
        }
      } else {
        const _0x37ecf7 = await this._readJson(_0x1a2dde);
        _0x171823 = _0x37ecf7.prompt || "";
        _0xa69b65 = _0x37ecf7.model || "muse-image";
        _0x50cd66 = _0x37ecf7.response_format || "url";
        if (Array.isArray(_0x37ecf7.images)) {
          for (const _0x20d530 of _0x37ecf7.images) {
            if (typeof _0x20d530 === "string") {
              const _0x192b7f = _0x20d530.includes(",") ? _0x20d530.split(",")[1] : _0x20d530;
              _0x2fb361.push({
                b64: _0x192b7f,
                mime: "image/png",
                name: "ref.png"
              });
            } else if (_0x20d530 && _0x20d530.b64) {
              _0x2fb361.push(_0x20d530);
            }
          }
        }
      }
      try {
        const _0x1cdf3a = await this.engine.generateImage({
          prompt: _0x171823,
          model: _0xa69b65,
          referenceImages: _0x2fb361
        });
        return this._sendJson(_0x4ee9f3, 200, {
          created: Math.floor(Date.now() / 1000),
          data: _0x1cdf3a.images.map(_0x30de5a => _0x50cd66 === "b64_json" ? {
            b64_json: _0x30de5a.b64,
            revised_prompt: _0x171823
          } : {
            url: `${this.baseUrl}${_0x30de5a.url}`,
            revised_prompt: _0x171823
          })
        });
      } catch (_0x30cfab) {
        return this._sendJson(_0x4ee9f3, 500, {
          error: {
            message: _0x30cfab.message,
            type: "api_error"
          }
        });
      }
    }
    if (_0xaf7369 === "/v1/images/tasks" && _0x1a2dde.method === "POST") {
      const _0x118fdc = await this._readJson(_0x1a2dde);
      const _0x21a742 = _0x118fdc.prompt || "";
      const _0xfc0f01 = _0x118fdc.model || "muse-image";
      const _0x57f02e = this.store.createTask("image_async", _0x21a742, _0xfc0f01);
      this.engine.generateImage({
        prompt: _0x21a742,
        model: _0xfc0f01,
        aspectRatio: _0x118fdc.aspect_ratio || ""
      }).then(_0x1499af => {
        this.store.finishTask(_0x57f02e.id, {
          data: _0x1499af.images.map(_0x32a1f0 => ({
            url: `${this.baseUrl}${_0x32a1f0.url}`
          }))
        });
      }).catch(_0x3bf943 => {
        this.store.finishTask(_0x57f02e.id, null, _0x3bf943.message);
      });
      return this._sendJson(_0x4ee9f3, 200, {
        id: _0x57f02e.id,
        status: "running",
        created_at: _0x57f02e.created_at
      });
    }
    const _0x1ab96a = _0xaf7369.match(/^\/v1\/images\/tasks\/([^/]+)$/);
    if (_0x1ab96a && _0x1a2dde.method === "GET") {
      const _0x946da7 = this.store.getTask(_0x1ab96a[1]);
      if (!_0x946da7) {
        return this._sendJson(_0x4ee9f3, 404, {
          error: "Task not found"
        });
      }
      return this._sendJson(_0x4ee9f3, 200, _0x946da7);
    }
    if (_0xaf7369 === "/v1/videos" && _0x1a2dde.method === "POST") {
      const _0x182f07 = String(_0x1a2dde.headers["content-type"] || "");
      let _0x42711b = "";
      let _0x43f377 = "muse-video";
      let _0x195c13 = "9:16";
      let _0x389bec = "5s";
      let _0x4c857b = null;
      let _0x809564 = false;
      if (_0x182f07.includes("multipart/form-data")) {
        const _0xdfe9a5 = _0x182f07.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
        const _0x560d22 = _0xdfe9a5 ? _0xdfe9a5[1] || _0xdfe9a5[2] : "";
        const _0x2de045 = await this._readBodyBuffer(_0x1a2dde);
        const {
          fields: _0x422654,
          files: _0x5cdc03
        } = parseMultipart(_0x2de045, _0x560d22);
        _0x42711b = _0x422654.prompt || "";
        _0x43f377 = _0x422654.model || "muse-video";
        _0x195c13 = _0x422654.aspect_ratio || _0x422654.size || "9:16";
        _0x389bec = _0x422654.duration || "5s";
        _0x809564 = _0x422654.async === "true";
        if (_0x5cdc03.length > 0) {
          _0x4c857b = {
            b64: _0x5cdc03[0].b64,
            mime: _0x5cdc03[0].mime,
            name: _0x5cdc03[0].filename
          };
        }
      } else {
        const _0x2fb6de = await this._readJson(_0x1a2dde);
        _0x42711b = _0x2fb6de.prompt || "";
        _0x43f377 = _0x2fb6de.model || "muse-video";
        _0x195c13 = _0x2fb6de.aspect_ratio || _0x2fb6de.size || "9:16";
        _0x389bec = _0x2fb6de.duration || "5s";
        _0x809564 = Boolean(_0x2fb6de.async);
        if (_0x2fb6de.input_reference) {
          const _0x3d0fbd = String(_0x2fb6de.input_reference).includes(",") ? String(_0x2fb6de.input_reference).split(",")[1] : String(_0x2fb6de.input_reference);
          _0x4c857b = {
            b64: _0x3d0fbd,
            mime: "image/png",
            name: "first_frame.png"
          };
        }
      }
      if (_0x809564) {
        const _0xec91cc = this.store.createTask("video_async", _0x42711b, _0x43f377);
        this.engine.generateVideo({
          prompt: _0x42711b,
          model: _0x43f377,
          aspectRatio: _0x195c13,
          duration: _0x389bec,
          referenceImage: _0x4c857b
        }).then(_0x4f445d => {
          this.store.finishTask(_0xec91cc.id, {
            url: `${this.baseUrl}${_0x4f445d.video.url}`,
            filename: _0x4f445d.video.filename
          });
        }).catch(_0x380b5e => {
          this.store.finishTask(_0xec91cc.id, null, _0x380b5e.message);
        });
        return this._sendJson(_0x4ee9f3, 200, {
          id: _0xec91cc.id,
          object: "video",
          status: "in_progress",
          created_at: _0xec91cc.created_at
        });
      }
      try {
        const _0x2cfd31 = await this.engine.generateVideo({
          prompt: _0x42711b,
          model: _0x43f377,
          aspectRatio: _0x195c13,
          duration: _0x389bec,
          referenceImage: _0x4c857b
        });
        return this._sendJson(_0x4ee9f3, 200, {
          id: _0x2cfd31.taskId,
          object: "video",
          status: "completed",
          created_at: Math.floor(Date.now() / 1000),
          url: `${this.baseUrl}${_0x2cfd31.video.url}`,
          data: [{
            url: `${this.baseUrl}${_0x2cfd31.video.url}`
          }]
        });
      } catch (_0x572899) {
        return this._sendJson(_0x4ee9f3, 500, {
          error: {
            message: _0x572899.message,
            type: "api_error"
          }
        });
      }
    }
    const _0xc3eb01 = _0xaf7369.match(/^\/v1\/videos\/([^/]+)$/);
    if (_0xc3eb01 && _0x1a2dde.method === "GET") {
      const _0x5752d1 = this.store.getTask(_0xc3eb01[1]);
      if (!_0x5752d1) {
        return this._sendJson(_0x4ee9f3, 404, {
          error: "Video task not found"
        });
      }
      return this._sendJson(_0x4ee9f3, 200, {
        id: _0x5752d1.id,
        object: "video",
        status: _0x5752d1.status === "succeeded" ? "completed" : _0x5752d1.status === "failed" ? "failed" : "in_progress",
        url: _0x5752d1.result?.url || (_0x5752d1.result?.video?.url ? `${this.baseUrl}${_0x5752d1.result.video.url}` : null),
        error: _0x5752d1.error || null
      });
    }
    return this._sendJson(_0x4ee9f3, 404, {
      error: `Not found: ${_0xaf7369}`
    });
  }
  _sendChatResponse(_0x59c017, {
    chatId: _0x3192f0,
    created: _0x15e4a8,
    model: _0x34985f,
    text: _0x40564f,
    stream: _0x248305
  }) {
    if (_0x248305) {
      _0x59c017.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "Access-Control-Allow-Origin": "*"
      });
      const _0x3bef43 = {
        id: _0x3192f0,
        object: "chat.completion.chunk",
        created: _0x15e4a8,
        model: _0x34985f,
        choices: [{
          index: 0,
          delta: {
            role: "assistant",
            content: _0x40564f
          },
          finish_reason: null
        }]
      };
      const _0x5a5cfe = {
        id: _0x3192f0,
        object: "chat.completion.chunk",
        created: _0x15e4a8,
        model: _0x34985f,
        choices: [{
          index: 0,
          delta: {},
          finish_reason: "stop"
        }]
      };
      _0x59c017.write(`data: ${JSON.stringify(_0x3bef43)}

`);
      _0x59c017.write(`data: ${JSON.stringify(_0x5a5cfe)}

`);
      _0x59c017.write("data: [DONE]\n\n");
      _0x59c017.end();
      return;
    }
    this._sendJson(_0x59c017, 200, {
      id: _0x3192f0,
      object: "chat.completion",
      created: _0x15e4a8,
      model: _0x34985f,
      choices: [{
        index: 0,
        message: {
          role: "assistant",
          content: _0x40564f
        },
        finish_reason: "stop"
      }],
      usage: {
        prompt_tokens: 20,
        completion_tokens: 80,
        total_tokens: 100
      }
    });
  }
}
module.exports = {
  MuseServer: MuseServer,
  buildZipBuffer: buildZipBuffer
};