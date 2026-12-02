"use strict";

class CDPClient {
  constructor(_0x558e4a) {
    this.wsUrl = _0x558e4a;
    this.ws = null;
    this.msgId = 0;
    this.pending = new Map();
    this.eventHandlers = new Map();
    this.closed = false;
  }
  async connect(_0x52ceba = 15000) {
    if (this.ws && !this.closed) {
      return;
    }
    await new Promise((_0x2cda37, _0x2ee4bc) => {
      let _0x1c10f5 = false;
      const _0x2ba345 = setTimeout(() => {
        if (!_0x1c10f5) {
          _0x1c10f5 = true;
          _0x2ee4bc(new Error(`CDP connect timeout (${_0x52ceba}ms): ${this.wsUrl}`));
        }
      }, _0x52ceba);
      try {
        const _0x3f5fe8 = new WebSocket(this.wsUrl);
        this.ws = _0x3f5fe8;
        _0x3f5fe8.addEventListener("open", () => {
          if (!_0x1c10f5) {
            _0x1c10f5 = true;
            clearTimeout(_0x2ba345);
            this.closed = false;
            _0x2cda37();
          }
        });
        _0x3f5fe8.addEventListener("message", _0x329417 => {
          try {
            const _0x72aee7 = typeof _0x329417.data === "string" ? _0x329417.data : _0x329417.data.toString();
            const _0x4bbb14 = JSON.parse(_0x72aee7);
            if (typeof _0x4bbb14.id === "number") {
              const _0xa2fcee = this.pending.get(_0x4bbb14.id);
              if (_0xa2fcee) {
                this.pending.delete(_0x4bbb14.id);
                clearTimeout(_0xa2fcee.timer);
                if (_0x4bbb14.error) {
                  _0xa2fcee.reject(new Error(`CDP Error [${_0x4bbb14.error.code}]: ${_0x4bbb14.error.message}`));
                } else {
                  _0xa2fcee.resolve(_0x4bbb14.result || {});
                }
              }
            } else if (_0x4bbb14.method) {
              const _0x4b9dd4 = this.eventHandlers.get(_0x4bbb14.method);
              if (_0x4b9dd4) {
                for (const _0x263679 of _0x4b9dd4) {
                  try {
                    _0x263679(_0x4bbb14.params || {});
                  } catch (_0x3248db) {}
                }
              }
            }
          } catch (_0x7344ba) {}
        });
        _0x3f5fe8.addEventListener("close", () => {
          this.closed = true;
          for (const [_0x225f70, _0x3fd801] of this.pending.entries()) {
            clearTimeout(_0x3fd801.timer);
            _0x3fd801.reject(new Error("CDP WebSocket closed"));
            this.pending.delete(_0x225f70);
          }
        });
        _0x3f5fe8.addEventListener("error", _0x5ccd46 => {
          if (!_0x1c10f5) {
            _0x1c10f5 = true;
            clearTimeout(_0x2ba345);
            _0x2ee4bc(new Error(`CDP WebSocket error: ${_0x5ccd46?.message || "connection failed"}`));
          }
        });
      } catch (_0x46835a) {
        clearTimeout(_0x2ba345);
        _0x2ee4bc(_0x46835a);
      }
    });
  }
  on(_0x32756c, _0x2fa1c5) {
    if (!this.eventHandlers.has(_0x32756c)) {
      this.eventHandlers.set(_0x32756c, []);
    }
    this.eventHandlers.get(_0x32756c).push(_0x2fa1c5);
  }
  async send(_0x3552cc, _0x320fe7 = {}, _0x4a089f = 30000) {
    if (!this.ws || this.closed) {
      throw new Error("CDP client is not connected");
    }
    this.msgId += 1;
    const _0x2f263d = this.msgId;
    const _0x245e06 = JSON.stringify({
      id: _0x2f263d,
      method: _0x3552cc,
      params: _0x320fe7
    });
    return new Promise((_0x5132bb, _0x113d63) => {
      const _0x128c6f = setTimeout(() => {
        this.pending.delete(_0x2f263d);
        _0x113d63(new Error(`CDP timeout (${_0x4a089f}ms) on ${_0x3552cc}`));
      }, _0x4a089f);
      this.pending.set(_0x2f263d, {
        resolve: _0x5132bb,
        reject: _0x113d63,
        timer: _0x128c6f
      });
      try {
        this.ws.send(_0x245e06);
      } catch (_0x15778e) {
        clearTimeout(_0x128c6f);
        this.pending.delete(_0x2f263d);
        _0x113d63(_0x15778e);
      }
    });
  }
  async evaluate(_0x14496e, _0xdc617a = false, _0x50ccc9 = 30000) {
    const _0x352c93 = await this.send("Runtime.evaluate", {
      expression: _0x14496e,
      returnByValue: true,
      awaitPromise: _0xdc617a
    }, _0x50ccc9);
    if (_0x352c93 && _0x352c93.exceptionDetails) {
      const _0x4d7f30 = _0x352c93.exceptionDetails.exception?.description || _0x352c93.exceptionDetails.text || JSON.stringify(_0x352c93.exceptionDetails);
      throw new Error(`JS Error: ${_0x4d7f30}`);
    }
    return _0x352c93?.result?.value;
  }
  async navigate(_0x469312, _0x325171 = 3000) {
    await this.send("Page.navigate", {
      url: _0x469312
    });
    if (_0x325171 > 0) {
      await new Promise(_0x262c3a => setTimeout(_0x262c3a, _0x325171));
    }
  }
  async close() {
    this.closed = true;
    if (this.ws) {
      try {
        this.ws.close();
      } catch (_0x5ca7bb) {}
      this.ws = null;
    }
  }
}
async function getTargets(_0x488403 = "127.0.0.1", _0x51539a = 9222) {
  const _0x399e43 = await fetch(`http://${_0x488403}:${_0x51539a}/json`, {
    signal: AbortSignal.timeout(5000)
  });
  if (!_0x399e43.ok) {
    throw new Error(`HTTP ${_0x399e43.status} from CDP /json`);
  }
  return _0x399e43.json();
}
async function getBrowserWsUrl(_0x3479ff = "127.0.0.1", _0x4d5b42 = 9222) {
  const _0x336230 = await fetch(`http://${_0x3479ff}:${_0x4d5b42}/json/version`, {
    signal: AbortSignal.timeout(5000)
  });
  if (!_0x336230.ok) {
    throw new Error(`HTTP ${_0x336230.status} from CDP /json/version`);
  }
  const _0x243aef = await _0x336230.json();
  return _0x243aef.webSocketDebuggerUrl;
}
async function createIncognitoTarget(_0x5c651b = "127.0.0.1", _0x122458 = 9222, _0xf099b = "about:blank") {
  const _0xb75c5 = await getBrowserWsUrl(_0x5c651b, _0x122458);
  const _0x384d11 = new CDPClient(_0xb75c5);
  await _0x384d11.connect();
  try {
    const _0x4a9918 = await _0x384d11.send("Target.createBrowserContext", {
      disposeOnDetach: false
    });
    const _0x3e0245 = _0x4a9918.browserContextId;
    const _0x20bc6b = await _0x384d11.send("Target.createTarget", {
      url: _0xf099b,
      browserContextId: _0x3e0245
    });
    const _0x2a5e37 = _0x20bc6b.targetId;
    await new Promise(_0x3c4155 => setTimeout(_0x3c4155, 350));
    const _0x481239 = await getTargets(_0x5c651b, _0x122458);
    for (const _0x181c11 of _0x481239) {
      if (_0x181c11.id === _0x2a5e37 && _0x181c11.webSocketDebuggerUrl) {
        return {
          browserContextId: _0x3e0245,
          targetId: _0x2a5e37,
          wsUrl: _0x181c11.webSocketDebuggerUrl
        };
      }
    }
    return {
      browserContextId: _0x3e0245,
      targetId: _0x2a5e37,
      wsUrl: `ws://${_0x5c651b}:${_0x122458}/devtools/page/${_0x2a5e37}`
    };
  } finally {
    await _0x384d11.close();
  }
}
async function disposeBrowserContext(_0xb27b22 = "127.0.0.1", _0x547e5d = 9222, _0xc396e7) {
  if (!_0xc396e7) {
    return;
  }
  const _0x203dfc = await getBrowserWsUrl(_0xb27b22, _0x547e5d);
  const _0x32a5a5 = new CDPClient(_0x203dfc);
  await _0x32a5a5.connect();
  try {
    await _0x32a5a5.send("Target.disposeBrowserContext", {
      browserContextId: _0xc396e7
    });
  } catch (_0x49b508) {} finally {
    await _0x32a5a5.close();
  }
}
async function closeTarget(_0x3c002a = "127.0.0.1", _0x239475 = 9222, _0x2cbba1) {
  if (!_0x2cbba1) {
    return;
  }
  try {
    await fetch(`http://${_0x3c002a}:${_0x239475}/json/close/${_0x2cbba1}`, {
      signal: AbortSignal.timeout(5000)
    });
  } catch (_0x5b6721) {}
}
module.exports = {
  CDPClient: CDPClient,
  getTargets: getTargets,
  getBrowserWsUrl: getBrowserWsUrl,
  createIncognitoTarget: createIncognitoTarget,
  disposeBrowserContext: disposeBrowserContext,
  closeTarget: closeTarget
};