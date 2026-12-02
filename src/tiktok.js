"use strict";

const fs = require("fs");
const path = require("path");
const {
  spawn
} = require("child_process");
const {
  CDPClient,
  getTargets
} = require("./cdp");
const {
  findChromeBinary
} = require("./engine");
const TIKTOK_STUDIO_UPLOAD_URL = "https://www.tiktok.com/tiktokstudio/upload?lang=vi-VN";
const TIKTOK_STUDIO_HOME_URL = "https://www.tiktok.com/tiktokstudio?lang=vi-VN";
const TIKTOK_LOGIN_URL = "https://www.tiktok.com/login";
const TONE_INSTRUCTIONS = {
  review_bestseller: "Review chân thực trải nghiệm sản phẩm, nêu 2-3 lợi ích nổi bật, chốt CTA nhẹ nhàng bấm vào giỏ hàng góc trái màn hình để nhận ưu đãi.",
  flash_sale: "Phong cách săn deal chốt đơn khẩn trương, nhấn mạnh giá hời/số lượng có hạn, kêu gọi bấm giỏ hàng góc trái đặt ngay kẻo lỡ.",
  storytelling: "Kể chuyện ngắn gần gũi đời thường, dẫn dắt tự nhiên vào sản phẩm giúp giải quyết vấn đề, chốt CTA tinh tế.",
  chuyen_gia: "Chia sẻ mẹo hay / kiến thức chuyên môn ngắn gọn giá trị cao, gợi ý giải pháp sản phẩm ngay trong giỏ hàng."
};
function sleep(_0x5441f8) {
  return new Promise(_0xd98849 => setTimeout(_0xd98849, _0x5441f8));
}
function normalizeHashtagList(_0xb7c221 = "", _0x3d5c66 = "") {
  const _0x3ad126 = `${_0xb7c221} ${_0x3d5c66}`.split(/[\s,;]+/).map(_0x1bd56c => _0x1bd56c.trim()).filter(Boolean).map(_0x5949e3 => _0x5949e3.startsWith("#") ? _0x5949e3 : `#${_0x5949e3}`).map(_0x274001 => _0x274001.replace(/[^\p{L}\p{N}_#]/gu, "")).filter(_0x5149e1 => _0x5149e1.length > 1);
  const _0x5a2ecc = new Set();
  const _0x23dffe = [];
  for (const _0x50fd3e of _0x3ad126) {
    const _0x48db1c = _0x50fd3e.toLowerCase();
    if (!_0x5a2ecc.has(_0x48db1c)) {
      _0x5a2ecc.add(_0x48db1c);
      _0x23dffe.push(_0x50fd3e);
    }
  }
  return _0x23dffe;
}
function parseProductTarget(_0x4b131b = "", _0xfae8fa = "") {
  const _0x16a2c0 = String(_0x4b131b || "").trim();
  let _0x52b742 = String(_0xfae8fa || "").trim();
  let _0x46d46e = _0x16a2c0;
  if (!_0x52b742 && _0x16a2c0) {
    const _0x149aef = _0x16a2c0.match(/\/product\/(\d{10,24})/i) || _0x16a2c0.match(/[?&](?:product_id|item_id|id)=(\d{10,24})/i) || _0x16a2c0.match(/\b(\d{14,24})\b/);
    if (_0x149aef && _0x149aef[1]) {
      _0x52b742 = _0x149aef[1];
    }
    if (/^https?:\/\//i.test(_0x16a2c0)) {
      _0x46d46e = _0x52b742 || _0x16a2c0;
    } else if (/^\d{10,24}$/.test(_0x16a2c0)) {
      _0x52b742 = _0x16a2c0;
      _0x46d46e = _0x16a2c0;
    }
  }
  return {
    productId: _0x52b742,
    searchKeyword: _0x46d46e.replace(/^https?:\/\/\S+$/i, _0x52b742).trim() || _0x52b742
  };
}
function normalizeCartDisplayName(_0x3da36f = "", _0x45cbc6 = "") {
  const _0x674057 = _0x27d328 => String(_0x27d328 || "").replace(/[\p{Extended_Pictographic}\uFE0F]/gu, " ").replace(/[\r\n\t]+/g, " ").replace(/#[^\s]+/g, "").replace(/^(?:Star\s*Shop|Yêu\s*thích\+?|\bMall\b|Shopee\s*Mall|TikTok\s*Shop|Official\s*Store)\s*[-:·|]?\s*/i, "").replace(/\b(?:hot\s*deal|deal\s*hot|flash\s*sale|siêu\s*sale|giá\s*hời|cực\s*sốc|chốt\s*đơn|freeship|free\s*ship|khuyến\s*mãi|giảm\s*giá|rẻ\s*nhất|sale|hot|deal|100%)\b/gi, " ").replace(/\.[a-z0-9]{2,5}$/i, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
  let _0x3feaee = _0x674057(_0x3da36f);
  if (!_0x3feaee || /^https?:\/\//i.test(_0x3feaee) || /^\d{10,24}$/.test(_0x3feaee)) {
    _0x3feaee = _0x674057(_0x45cbc6);
  }
  if (!_0x3feaee || /^https?:\/\//i.test(_0x3feaee) || /^\d{10,24}$/.test(_0x3feaee)) {
    _0x3feaee = "Sản Phẩm Chính Hãng";
  }
  if (_0x3feaee.length <= 30) {
    return _0x3feaee;
  }
  const _0x27ab70 = _0x3feaee.slice(0, 30);
  const _0x55b955 = _0x27ab70.lastIndexOf(" ");
  if (_0x55b955 >= 16) {
    return _0x27ab70.slice(0, _0x55b955).trim();
  }
  return _0x27ab70.trim();
}
function buildFallbackCaption({
  title = "",
  productKeyword = "",
  tone = "review_bestseller",
  defaultHashtags = "",
  attachProduct = true
}) {
  const _0x14aeb2 = attachProduct !== false;
  const _0x1a1f3c = parseProductTarget(productKeyword, "");
  const _0x4d58f6 = /^https?:\/\/|^\d{10,24}$/i.test(String(productKeyword || "").trim()) ? "" : productKeyword;
  const _0xf35d3 = String(_0x4d58f6 || title || "video hot trend").replace(/\.[a-z0-9]{2,5}$/i, "").replace(/[_-]+/g, " ").trim().slice(0, 70);
  const _0x4e1428 = {
    review_bestseller: {
      title: `✨ Review thật ${_0xf35d3} đang làm mưa làm gió!`,
      caption: `Dùng thử ${_0xf35d3} xong mới thấy xứng đáng từng đồng luôn mọi người ơi 😍 Chất lượng ổn áp, tiện lợi cực kỳ.
👇 Cả nhà bấm vào giỏ hàng góc trái để xem chi tiết & săn mã giảm giá nhé!`
    },
    flash_sale: {
      title: `🔥 DEAL SỐC: ${_0xf35d3} giá hời chỉ hôm nay!`,
      caption: `Săn ngay ${_0xf35d3} trước khi hết suất ưu đãi nha cả nhà ⚡ Số lượng deal có hạn thôi ạ.
🛒 Bấm thẳng vào giỏ hàng góc trái màn hình để chốt đơn liền tay!`
    },
    storytelling: {
      title: `💡 Từ ngày biết tới ${_0xf35d3} mọi thứ nhẹ nhàng hẳn!`,
      caption: `Trước đây loay hoay mãi, may sao tìm được em ${_0xf35d3} chân ái này ✨ Ai đang gặp tình trạng giống mình nhất định nên thử nha.
👉 Link sản phẩm chính hãng mình gắn ở giỏ hàng góc trái nè!`
    },
    chuyen_gia: {
      title: `✅ Bí quyết chọn ${_0xf35d3} chuẩn xịn ít người để ý`,
      caption: `Lưu ngay video này để chọn đúng ${_0xf35d3} chất lượng cao, dùng bền đẹp lâu dài 👌
🛒 Tham khảo mẫu chuẩn mình để sẵn trong giỏ hàng góc trái nhé!`
    }
  };
  const _0x28cc77 = {
    review_bestseller: {
      title: `✨ Trải nghiệm ${_0xf35d3} xem có đỉnh như lời đồn không nha!`,
      caption: "Mọi người thấy video này thế nào? Cùng chia sẻ góc nhìn hoặc để lại cảm nghĩ bên dưới bình luận nhé 😍 Chúc cả nhà ngày mới nhiều năng lượng!"
    },
    flash_sale: {
      title: "🔥 Trend này đang hot quá, thử ngay cho kịp nha cả nhà!",
      caption: "Thấy rần rần trên mạng nay mới có dịp làm video trải nghiệm cho mọi người xem ⚡ Ai mê style này thì thả tim ủng hộ mình nha! ❤️"
    },
    storytelling: {
      title: `💡 Video này dành riêng cho những ai yêu thích ${_0xf35d3}!`,
      caption: "Lướt thấy ý tưởng này cuốn quá phải chia sẻ với mọi người ngay ✨ Xem hết video và cho mình xin ý kiến nhé! Cảm ơn cả nhà đã xem ❤️"
    },
    chuyen_gia: {
      title: `✅ Những điều thú vị về ${_0xf35d3} ít người để ý`,
      caption: "Chia sẻ chút góc nhìn thực tế cho những ai quan tâm 👌 Follow kênh để cùng xem thêm nhiều video thú vị mỗi ngày nha!"
    }
  };
  const _0x2eba7f = _0x14aeb2 ? _0x4e1428 : _0x28cc77;
  const _0x156049 = _0x2eba7f[tone] || _0x2eba7f.review_bestseller;
  const _0x2d3cb5 = _0x14aeb2 ? "#xuhuong #tiktokshop #review #sanphamhot" : "#xuhuong #fyp #viral #trending #dailyvlog";
  const _0x4a3191 = normalizeHashtagList(defaultHashtags || _0x2d3cb5, `#${_0xf35d3.replace(/\s+/g, "").slice(0, 24)} #fyp`).filter(_0x1241e9 => _0x14aeb2 || !/tiktokshop|giohang|muahang/i.test(_0x1241e9)).slice(0, 8);
  const _0x35ded5 = _0x4a3191.join(" ");
  const _0x753504 = _0x14aeb2 ? normalizeCartDisplayName(_0xf35d3, "Sản Phẩm Chính Hãng") : "";
  return {
    title: _0x156049.title,
    caption: _0x156049.caption,
    hashtags: _0x35ded5,
    cartTitle: _0x753504,
    fullText: `${_0x156049.title}
${_0x156049.caption}
${_0x35ded5}`,
    provider: "template",
    parsedTarget: _0x1a1f3c
  };
}
function roundDateTo5Min(_0x14aee0) {
  const _0x297da8 = 300000;
  return Math.ceil(_0x14aee0 / _0x297da8) * _0x297da8;
}
function deriveAutoSearchKeyword(_0x346f44 = {}, _0x51bd35 = "") {
  const _0x1a445f = [_0x346f44.promptHint, !/^\d{10,}/.test(String(_0x346f44.title || "")) ? _0x346f44.title : "", String(_0x51bd35 || "").split("\n")[0], _0x346f44.productDisplayName];
  for (const _0xd6112c of _0x1a445f) {
    const _0x4be5fd = String(_0xd6112c || "").replace(/https?:\/\/\S+/gi, " ").replace(/#\S+/g, " ").replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\b(này|mặc lên|xinh xỉu|sang xỉu|cưng xỉu|tôn dáng|xỉu luôn|giá hời|cực sốc|chốt ngay|kẻo hết|săn nhanh|bấm ngay|giỏ hàng|góc trái|màn hình|deal hot|sale hời|sale)\b/gi, " ").replace(/\s+/g, " ").trim();
    if (_0x4be5fd.length >= 2) {
      return _0x4be5fd.split(/\s+/).slice(0, 4).join(" ");
    }
  }
  return "";
}
function foldVietnamese(_0x273ac9 = "") {
  return String(_0x273ac9 || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
}
function rankShowcaseProducts(_0x2b559a = [], _0x5a9fcf = {}, _0x25af3a = "") {
  const _0x35fad9 = _0x2b559a.filter(_0xcab2a3 => _0xcab2a3.inStock !== false && !/hết\s*hàng|không\s*khả\s*dụng|out\s*of\s*stock|unavailable/i.test(_0xcab2a3.status || ""));
  const _0x53603a = _0x35fad9.length > 0 ? _0x35fad9 : _0x2b559a;
  if (!_0x53603a.length) {
    return [];
  }
  const _0x2a4049 = new Set(["nay", "mac", "len", "xiu", "luon", "san", "pham", "sale", "hoi", "cuc", "sieu", "dep", "xinh", "nha", "ngay", "keo", "het", "chon", "link", "cho", "voi", "cua", "mau", "hang", "chat", "lieu", "form", "cao", "cap", "thoi", "trang", "hot", "trend", "deal", "review", "xuhuong", "tiktokshop", "sanphamhot", "nhe", "tenh", "toan", "dang", "ton", "tu", "tin", "gia", "soc", "luong", "co", "han", "bam", "goc", "trai", "man", "hinh", "de", "nhan", "uu", "dai", "oi", "ung", "qua", "phoi", "cung", "ma", "me", "thi", "khuyet", "diem", "tot", "rat", "lam", "het", "do", "cac", "nang", "ban", "minh", "em"]);
  const _0x1c4138 = new Set(["set", "ao", "quan", "nu", "nam", "do", "bo", "vay", "dam", "top", "women", "menswear"]);
  const _0x5bf5ea = _0x521759 => Array.from(new Set(foldVietnamese(_0x521759).replace(/https?:\/\/\S+/g, " ").replace(/#\S+/g, " ").split(/[^a-z0-9]+/).filter(_0x468cb6 => _0x468cb6.length >= 2 && !_0x2a4049.has(_0x468cb6))));
  const _0x403270 = new Map();
  const _0x361d52 = _0x53603a.map(_0x216ee6 => {
    const _0x129c30 = foldVietnamese(_0x216ee6.name || "");
    const _0x22d61f = _0x5bf5ea(_0x216ee6.name || "");
    for (const _0x25c64b of _0x22d61f) {
      _0x403270.set(_0x25c64b, (_0x403270.get(_0x25c64b) || 0) + 1);
    }
    return {
      item: _0x216ee6,
      fName: _0x129c30,
      tokenSet: new Set(_0x22d61f)
    };
  });
  const _0x4bc18a = foldVietnamese(_0x5a9fcf.productKeyword || "").trim();
  const _0x48a081 = String(_0x5a9fcf.productId || "").trim();
  const _0x24a3c6 = _0x5bf5ea([_0x5a9fcf.productKeyword, _0x5a9fcf.promptHint, !/^\d{10,}/.test(String(_0x5a9fcf.title || "")) ? _0x5a9fcf.title : ""].filter(Boolean).join(" "));
  const _0x11984e = _0x5bf5ea(_0x5a9fcf.productDisplayName || "");
  const _0x3b0960 = _0x5bf5ea(String(_0x25af3a || "").replace(/#[^\s]+/g, ""));
  const _0x16495f = foldVietnamese(String(_0x25af3a || ""));
  const _0x215186 = Math.max(1, _0x53603a.length);
  const _0x4c03fd = (_0x49f387, _0x15d98b = 1) => {
    const _0x22f65d = _0x403270.get(_0x49f387) || 0;
    const _0x289c81 = _0x22f65d > 0 ? Math.log(1 + _0x215186 / _0x22f65d) : 1.5;
    const _0x305ff1 = _0x1c4138.has(_0x49f387) ? 0.35 : 1.35;
    return _0x15d98b * _0x289c81 * _0x305ff1;
  };
  return _0x361d52.map(({
    item: _0x388a55,
    fName: _0x2897df,
    tokenSet: _0x4d389f
  }) => {
    let _0xfa1f6c = 0;
    if (_0x48a081 && _0x388a55.id === _0x48a081) {
      _0xfa1f6c += 10000;
    }
    if (_0x4bc18a && _0x2897df.includes(_0x4bc18a)) {
      _0xfa1f6c += 600;
    }
    const _0x42b4a7 = _0x16495f.split(/[^a-z0-9]+/).filter(_0x323f4c => _0x323f4c.length >= 2);
    for (let _0x4fba3c = 0; _0x4fba3c + 1 < _0x42b4a7.length; _0x4fba3c += 1) {
      const _0x1beaf9 = `${_0x42b4a7[_0x4fba3c]} ${_0x42b4a7[_0x4fba3c + 1]}`;
      if (_0x2a4049.has(_0x42b4a7[_0x4fba3c]) || _0x2a4049.has(_0x42b4a7[_0x4fba3c + 1])) {
        continue;
      }
      if (_0x2897df.includes(_0x1beaf9)) {
        _0xfa1f6c += 95;
      }
    }
    for (const _0x582f60 of _0x24a3c6) {
      if (_0x4d389f.has(_0x582f60) || _0x2897df.includes(_0x582f60)) {
        _0xfa1f6c += _0x4c03fd(_0x582f60, 42);
      }
    }
    for (const _0x5b4c18 of _0x11984e) {
      if (_0x4d389f.has(_0x5b4c18) || _0x2897df.includes(_0x5b4c18)) {
        _0xfa1f6c += _0x4c03fd(_0x5b4c18, 32);
      }
    }
    for (const _0x56e356 of _0x3b0960) {
      if (_0x4d389f.has(_0x56e356) || _0x2897df.includes(_0x56e356)) {
        _0xfa1f6c += _0x4c03fd(_0x56e356, 22);
      }
    }
    return {
      ..._0x388a55,
      score: Math.round(_0xfa1f6c * 10) / 10
    };
  }).sort((_0x3e67c9, _0x25da7b) => _0x25da7b.score - _0x3e67c9.score);
}
function parseVisualMatchResponse(_0x504513, _0x36d8b4 = []) {
  const _0x6f1362 = String(_0x504513 || "").replace(/```json/gi, "").replace(/```/g, "").trim();
  const _0x4faa66 = _0x6f1362.indexOf("{");
  const _0x897ac1 = _0x6f1362.lastIndexOf("}");
  if (_0x4faa66 < 0 || _0x897ac1 <= _0x4faa66) {
    return null;
  }
  let _0x3fa4ef = null;
  try {
    _0x3fa4ef = JSON.parse(_0x6f1362.slice(_0x4faa66, _0x897ac1 + 1));
  } catch (_0x189dcf) {
    return null;
  }
  const _0x380413 = Boolean(_0x3fa4ef.isExactSameProduct);
  const _0x18c9ff = Number(_0x3fa4ef.matchedIndex);
  const _0x43435c = Number.isFinite(Number(_0x3fa4ef.confidence)) ? Number(_0x3fa4ef.confidence) : _0x380413 ? 80 : 0;
  let _0x18bc39 = null;
  if (_0x380413 && _0x43435c >= 65) {
    if (Number.isInteger(_0x18c9ff) && _0x18c9ff >= 1 && _0x18c9ff <= _0x36d8b4.length) {
      _0x18bc39 = _0x36d8b4[_0x18c9ff - 1];
    } else if (_0x3fa4ef.productId) {
      const _0x85359b = String(_0x3fa4ef.productId).trim();
      _0x18bc39 = _0x36d8b4.find(_0x22c96a => _0x22c96a.id === _0x85359b) || null;
    }
  }
  return {
    ran: true,
    matched: Boolean(_0x18bc39),
    product: _0x18bc39,
    isExactSameProduct: _0x380413 && Boolean(_0x18bc39),
    confidence: _0x43435c,
    productVisualName: String(_0x3fa4ef.productVisualName || "").trim(),
    reason: String(_0x3fa4ef.reason || "").trim()
  };
}
class TikTokManager {
  constructor(_0x57b81c, _0x201911, _0x26e86b = null) {
    this.store = _0x57b81c;
    this.engine = _0x201911;
    this.log = typeof _0x26e86b === "function" ? _0x26e86b : _0x4efb52 => console.log(`[TikTok] ${_0x4efb52}`);
    this.schedulerTimer = null;
    this.accountLocks = new Map();
    this.activeUploads = new Set();
    this._portVisibility = new Map();
    this._lastNativeScheduledByAccount = new Map();
    this._recentMusicTitles = [];
    this._showcaseCatalogCache = new Map();
    try {
      const _0x2464c2 = this.store.listTiktokQueue();
      for (const _0x343c87 of _0x2464c2) {
        if (_0x343c87.status === "uploading") {
          this.store.updateTiktokJob(_0x343c87.id, {
            status: "pending",
            progress: 0,
            progressText: "Chờ đăng / lên lịch TikTok (đã khôi phục sau khởi động)"
          });
        }
      }
    } catch (_0x57f6af) {}
  }
  async _mouseClickAt(_0x1bebd6, _0x4585eb) {
    if (!_0x4585eb || !Number.isFinite(_0x4585eb.x) || !Number.isFinite(_0x4585eb.y)) {
      return false;
    }
    await _0x1bebd6.send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      x: Math.round(_0x4585eb.x),
      y: Math.round(_0x4585eb.y),
      button: "left",
      clickCount: 1
    });
    await _0x1bebd6.send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      x: Math.round(_0x4585eb.x),
      y: Math.round(_0x4585eb.y),
      button: "left",
      clickCount: 1
    });
    return true;
  }
  _getProfileDir(_0x50ce73) {
    return path.join(this.store.dataDir, "tiktok-profiles", `tt_${Number(_0x50ce73 || 9350)}`);
  }
  async _fetchTargetsQuick(_0x253567, _0xe3bf26 = 600) {
    try {
      const _0xcdce64 = await fetch(`http://127.0.0.1:${Number(_0x253567)}/json`, {
        signal: AbortSignal.timeout(_0xe3bf26)
      });
      if (!_0xcdce64.ok) {
        return null;
      }
      const _0x453f3a = await _0xcdce64.json();
      if (Array.isArray(_0x453f3a)) {
        return _0x453f3a;
      } else {
        return null;
      }
    } catch (_0x142949) {
      return null;
    }
  }
  async _isPortAlive(_0x375691, _0x40101c = 800) {
    const _0xd61769 = await this._fetchTargetsQuick(_0x375691, _0x40101c);
    return Array.isArray(_0xd61769);
  }
  async _allocateTrulyFreePort(_0x4eea44 = 9350) {
    let _0x522cc1 = Number(this.store.allocateNextTiktokCdpPort(_0x4eea44));
    for (let _0x4c2ba2 = 0; _0x4c2ba2 < 40; _0x4c2ba2 += 1) {
      if (!(await this._isPortAlive(_0x522cc1, 350))) {
        return _0x522cc1;
      }
      _0x522cc1 += 1;
    }
    return _0x522cc1;
  }
  async getChromeRuntimeSnapshot() {
    const _0x58526b = this.store.listTiktokAccounts();
    const _0x7c1d38 = await Promise.all(_0x58526b.map(async _0x534b9d => {
      const _0xbefbd5 = Number(_0x534b9d.cdp_port || 0);
      if (!_0xbefbd5) {
        return [_0x534b9d.id, {
          accountId: _0x534b9d.id,
          port: 0,
          chromeRunning: false,
          chromeVisible: null,
          activeUrl: "",
          activeTitle: "",
          needLoginOnPage: false
        }];
      }
      const _0x2cf935 = await this._fetchTargetsQuick(_0xbefbd5, 400);
      const _0x79c7ea = Array.isArray(_0x2cf935);
      let _0x5b95eb = "";
      let _0x3e01cf = "";
      let _0x485439 = false;
      let _0xe4426f = null;
      if (_0x79c7ea) {
        const _0x39a5cc = _0x2cf935.find(_0x424d13 => _0x424d13.type === "page" && /tiktok\.com/i.test(_0x424d13.url || "")) || _0x2cf935.find(_0x529a6e => _0x529a6e.type === "page");
        if (_0x39a5cc) {
          _0x5b95eb = String(_0x39a5cc.url || "");
          _0x3e01cf = String(_0x39a5cc.title || "");
          _0x485439 = /\/login/i.test(_0x5b95eb);
        }
        _0xe4426f = this._portVisibility.has(_0xbefbd5) ? Boolean(this._portVisibility.get(_0xbefbd5)) : this.store.settings?.showTiktokChromeWindow !== false;
      }
      return [_0x534b9d.id, {
        accountId: _0x534b9d.id,
        port: _0xbefbd5,
        chromeRunning: _0x79c7ea,
        chromeVisible: _0xe4426f,
        activeUrl: _0x5b95eb,
        activeTitle: _0x3e01cf,
        needLoginOnPage: _0x485439
      }];
    }));
    const _0x4c5cfe = {};
    let _0x33d0ba = 0;
    let _0x57b8ad = 0;
    let _0x9c3100 = 0;
    let _0x1cfab9 = false;
    for (const [_0x43d618, _0x25bb23] of _0x7c1d38) {
      _0x4c5cfe[_0x43d618] = _0x25bb23;
      if (_0x25bb23.chromeRunning) {
        _0x33d0ba += 1;
        if (_0x25bb23.chromeVisible) {
          _0x57b8ad += 1;
        } else {
          _0x9c3100 += 1;
        }
      }
      if (_0x25bb23.needLoginOnPage) {
        _0x1cfab9 = true;
      }
    }
    return {
      byAccount: _0x4c5cfe,
      summary: {
        totalOpen: _0x33d0ba,
        visibleCount: _0x57b8ad,
        hiddenCount: _0x9c3100,
        anyNeedLogin: _0x1cfab9
      }
    };
  }
  async closeAccountChrome(_0x5867a3) {
    const _0x3c9252 = Number(_0x5867a3?.cdp_port || 0);
    if (!_0x3c9252) {
      return false;
    }
    this._portVisibility.delete(_0x3c9252);
    try {
      const _0x40fe05 = await this._fetchTargetsQuick(_0x3c9252, 600);
      if (!Array.isArray(_0x40fe05)) {
        return false;
      }
      const _0x4c75ed = _0x40fe05.find(_0x402828 => _0x402828.type === "page" && _0x402828.webSocketDebuggerUrl) || _0x40fe05.find(_0x54beda => _0x54beda.webSocketDebuggerUrl);
      if (!_0x4c75ed) {
        return false;
      }
      const _0x3a2f7c = new CDPClient(_0x4c75ed.webSocketDebuggerUrl);
      await _0x3a2f7c.connect(3000);
      await _0x3a2f7c.send("Browser.close", {}, 3000).catch(() => {});
      await _0x3a2f7c.close().catch(() => {});
      return true;
    } catch (_0x51b99d) {
      return false;
    }
  }
  _getGridBounds(_0xd94ac1 = 0, _0x22b859 = true) {
    if (!_0x22b859) {
      return {
        left: -3200,
        top: 0,
        width: 1280,
        height: 800,
        windowState: "normal"
      };
    }
    const _0x1e0e7d = Math.max(0, Number(_0xd94ac1 || 0));
    const _0x3787b7 = _0x1e0e7d % 3;
    const _0x2705c8 = Math.floor(_0x1e0e7d / 3) % 2;
    return {
      left: 36 + _0x3787b7 * 240,
      top: 36 + _0x2705c8 * 180,
      width: 1280,
      height: 800,
      windowState: "normal"
    };
  }
  async _applyWindowVisibility(_0x4eb4fa, _0x41afe5 = true, _0x41aee8 = 0) {
    this._portVisibility.set(Number(_0x4eb4fa), Boolean(_0x41afe5));
    try {
      if (_0x41afe5 && this.engine) {
        await this.engine._setChromeWin32Visibility(true, _0x4eb4fa).catch(() => {});
      }
      const _0x3436c7 = await getTargets("127.0.0.1", _0x4eb4fa).catch(() => []);
      const _0x3ab731 = _0x3436c7.filter(_0x164392 => _0x164392.type === "page" && _0x164392.webSocketDebuggerUrl);
      const _0x46599e = new Set();
      for (const _0x201ac8 of _0x3ab731) {
        const _0x13a05d = new CDPClient(_0x201ac8.webSocketDebuggerUrl);
        await _0x13a05d.connect(3500).catch(() => {});
        try {
          await _0x13a05d.send("Emulation.setFocusEmulationEnabled", {
            enabled: true
          }).catch(() => {});
          await _0x13a05d.send("Page.setWebLifecycleState", {
            state: "active"
          }).catch(() => {});
          const _0x1aa74e = await _0x13a05d.send("Browser.getWindowForTarget", {
            targetId: _0x201ac8.id
          }).catch(() => null);
          if (_0x1aa74e && _0x1aa74e.windowId && !_0x46599e.has(_0x1aa74e.windowId)) {
            _0x46599e.add(_0x1aa74e.windowId);
            await _0x13a05d.send("Browser.setWindowBounds", {
              windowId: _0x1aa74e.windowId,
              bounds: {
                windowState: "normal"
              }
            }).catch(() => {});
            await _0x13a05d.send("Browser.setWindowBounds", {
              windowId: _0x1aa74e.windowId,
              bounds: this._getGridBounds(_0x41aee8, _0x41afe5)
            }).catch(() => {});
          }
          if (_0x41afe5) {
            await _0x13a05d.send("Page.bringToFront").catch(() => {});
          }
        } finally {
          await _0x13a05d.close().catch(() => {});
        }
      }
      if (!_0x41afe5 && this.engine) {
        await this.engine._setChromeWin32Visibility(false, _0x4eb4fa).catch(() => {});
      }
    } catch (_0x2e590c) {}
  }
  async showChromeWindows({
    saveSetting = true,
    accountId = "",
    openIfClosed = true
  } = {}) {
    if (saveSetting) {
      this.store.saveSettings({
        showTiktokChromeWindow: true
      });
    }
    let _0x200c80 = accountId ? [this.store.getTiktokAccount(accountId)].filter(Boolean) : this.store.listTiktokAccounts();
    if (!_0x200c80.length && openIfClosed) {
      const _0x3126ef = await this.openLoginBrowser("");
      _0x200c80 = _0x3126ef?.account ? [_0x3126ef.account] : [];
    }
    let _0x100a63 = 0;
    for (let _0x37b81b = 0; _0x37b81b < _0x200c80.length; _0x37b81b += 1) {
      const _0x1192ba = _0x200c80[_0x37b81b];
      if (!_0x1192ba.cdp_port) {
        continue;
      }
      if (await this._isPortAlive(_0x1192ba.cdp_port)) {
        await this._applyWindowVisibility(Number(_0x1192ba.cdp_port), true, _0x37b81b);
        _0x100a63 += 1;
      } else if (openIfClosed) {
        const _0x3a6647 = await this.ensureChrome(_0x1192ba, {
          visible: true,
          initialUrl: TIKTOK_STUDIO_HOME_URL
        });
        this._startLoginWatcher(_0x1192ba.id, _0x3a6647);
        _0x100a63 += 1;
      }
    }
    this.log(`👁 Đã HIỆN ${_0x100a63} tab Chrome truy cập TikTok lên màn hình.`);
    const _0x3ea462 = await this.getChromeRuntimeSnapshot().catch(() => null);
    return {
      ok: true,
      visible: true,
      openedCount: _0x100a63,
      runtime: _0x3ea462
    };
  }
  async hideChromeWindows({
    saveSetting = true,
    accountId = ""
  } = {}) {
    if (saveSetting) {
      this.store.saveSettings({
        showTiktokChromeWindow: false
      });
    }
    const _0x141a14 = accountId ? [this.store.getTiktokAccount(accountId)].filter(Boolean) : this.store.listTiktokAccounts();
    let _0x3659f5 = 0;
    for (let _0x421693 = 0; _0x421693 < _0x141a14.length; _0x421693 += 1) {
      const _0x2cae6b = _0x141a14[_0x421693];
      if (!_0x2cae6b.cdp_port) {
        continue;
      }
      if (await this._isPortAlive(_0x2cae6b.cdp_port)) {
        await this._applyWindowVisibility(Number(_0x2cae6b.cdp_port), false, _0x421693);
        _0x3659f5 += 1;
      } else {
        this._portVisibility.set(Number(_0x2cae6b.cdp_port), false);
      }
    }
    this.log("🙈 Đã ẨN cửa sổ Chrome TikTok chạy ngầm (giữ 100% tiến trình upload & lên lịch).");
    const _0x506cfd = await this.getChromeRuntimeSnapshot().catch(() => null);
    return {
      ok: true,
      visible: false,
      hiddenCount: _0x3659f5,
      runtime: _0x506cfd
    };
  }
  async ensureChrome(_0x21622f, {
    visible = null,
    initialUrl = TIKTOK_STUDIO_HOME_URL
  } = {}) {
    const _0x5a5921 = Number(_0x21622f.cdp_port || (await this._allocateTrulyFreePort(9350)));
    if (!_0x21622f.cdp_port) {
      this.store.upsertTiktokAccount({
        id: _0x21622f.id,
        cdp_port: _0x5a5921
      });
    }
    const _0x4c9a78 = visible !== null ? Boolean(visible) : this.store.settings?.showTiktokChromeWindow !== false;
    const _0x4964c1 = this.store.listTiktokAccounts();
    const _0xe07811 = Math.max(0, _0x4964c1.findIndex(_0x3b969e => _0x3b969e.id === _0x21622f.id));
    if (await this._isPortAlive(_0x5a5921)) {
      await this._applyWindowVisibility(_0x5a5921, _0x4c9a78, _0xe07811);
      return _0x5a5921;
    }
    const _0x174547 = findChromeBinary(this.engine?.chromeBin || "");
    if (!_0x174547) {
      throw new Error("Không tìm thấy Google Chrome hoặc Microsoft Edge trên máy.");
    }
    const _0xf9819c = this._getProfileDir(_0x5a5921);
    fs.mkdirSync(_0xf9819c, {
      recursive: true
    });
    for (const _0x583733 of ["SingletonLock", "SingletonSocket", "SingletonCookie"]) {
      try {
        const _0x32c8ca = path.join(_0xf9819c, _0x583733);
        if (fs.existsSync(_0x32c8ca)) {
          fs.unlinkSync(_0x32c8ca);
        }
      } catch (_0x5edde2) {}
    }
    const _0x57216d = this._getGridBounds(_0xe07811, _0x4c9a78);
    const _0x24f453 = [`--remote-debugging-port=${_0x5a5921}`, "--remote-allow-origins=*", `--user-data-dir=${_0xf9819c}`, "--no-first-run", "--no-default-browser-check", "--disable-blink-features=AutomationControlled", "--disable-dev-shm-usage", "--disable-background-timer-throttling", "--disable-backgrounding-occluded-windows", "--disable-renderer-backgrounding", "--disable-features=CalculateNativeWinOcclusion,IntensiveWakeUpThrottling", `--window-size=${_0x57216d.width},${_0x57216d.height}`, `--window-position=${_0x57216d.left},${_0x57216d.top}`, initialUrl];
    this.log(`Đang mở Chrome TikTok (${_0x21622f.name}, ${_0x4c9a78 ? "Hiện" : "Ẩn chạy ngầm"}) trên cổng CDP ${_0x5a5921}...`);
    this._portVisibility.set(_0x5a5921, _0x4c9a78);
    const _0x45167d = spawn(_0x174547, _0x24f453, {
      detached: true,
      stdio: "ignore",
      windowsHide: false
    });
    _0x45167d.unref();
    for (let _0x46bf0b = 0; _0x46bf0b < 38; _0x46bf0b += 1) {
      await sleep(450);
      if (await this._isPortAlive(_0x5a5921, 450)) {
        await this._applyWindowVisibility(_0x5a5921, _0x4c9a78, _0xe07811);
        return _0x5a5921;
      }
    }
    throw new Error(`Không kết nối được Chrome TikTok trên cổng ${_0x5a5921} — hãy kiểm tra trình duyệt Chrome có bị treo tiến trình cũ không hoặc bấm Xóa & tạo lại kênh.`);
  }
  async _connectMainTab(_0x464320, _0x449d0b = "", {
    forceNavigate = false
  } = {}) {
    let _0x50c1b5 = await getTargets("127.0.0.1", _0x464320);
    let _0x58643d = _0x50c1b5.find(_0x39c3d2 => _0x39c3d2.type === "page" && (_0x39c3d2.url || "").includes("tiktok.com"));
    if (!_0x58643d) {
      _0x58643d = _0x50c1b5.find(_0xb6dbd0 => _0xb6dbd0.type === "page");
    }
    if (!_0x58643d) {
      const _0x1b2240 = _0x449d0b || TIKTOK_STUDIO_HOME_URL;
      for (const _0x3671ce of ["PUT", "GET"]) {
        try {
          const _0x535788 = await fetch(`http://127.0.0.1:${_0x464320}/json/new?${encodeURIComponent(_0x1b2240)}`, {
            method: _0x3671ce,
            signal: AbortSignal.timeout(4000)
          });
          if (_0x535788.ok) {
            _0x58643d = await _0x535788.json();
            break;
          }
        } catch (_0x505d89) {}
      }
    }
    if (!_0x58643d || !_0x58643d.webSocketDebuggerUrl) {
      throw new Error(`Không tìm thấy tab Chrome trên cổng ${_0x464320}`);
    }
    const _0x2a9ac0 = new CDPClient(_0x58643d.webSocketDebuggerUrl);
    await _0x2a9ac0.connect(15000);
    _0x2a9ac0.on("Page.javascriptDialogOpening", () => {
      _0x2a9ac0.send("Page.handleJavaScriptDialog", {
        accept: true
      }).catch(() => {});
    });
    await _0x2a9ac0.send("Page.enable").catch(() => {});
    await _0x2a9ac0.send("DOM.enable").catch(() => {});
    await _0x2a9ac0.send("Runtime.enable").catch(() => {});
    await _0x2a9ac0.send("Network.enable").catch(() => {});
    if (_0x449d0b) {
      const _0x3af550 = await _0x2a9ac0.evaluate("location.href || ''").catch(() => _0x58643d.url || "");
      const _0x2cfc3f = /https:\/\/([^/]*\.)?tiktok\.com/i.test(_0x3af550);
      const _0x19dfaf = /\/tiktokstudio\/upload/i.test(_0x3af550) && /\/tiktokstudio\/upload/i.test(_0x449d0b);
      const _0x5d41ca = forceNavigate || !_0x2cfc3f || !_0x19dfaf && /\/tiktokstudio\/upload/i.test(_0x449d0b);
      if (_0x5d41ca) {
        await _0x2a9ac0.evaluate("(() => {\n          try {\n            window.onbeforeunload = null;\n            window.addEventListener('beforeunload', (e) => { e.stopImmediatePropagation(); }, true);\n          } catch (_) {}\n        })()").catch(() => {});
        await _0x2a9ac0.navigate(_0x449d0b, 2800).catch(async () => {
          await _0x2a9ac0.evaluate(`location.href = ${JSON.stringify(_0x449d0b)}`).catch(() => {});
          await sleep(2500);
        });
      }
    }
    return _0x2a9ac0;
  }
  async _extractChannelProfile(_0x5d71fb) {
    try {
      const _0x5a6bd0 = await _0x5d71fb.evaluate("(async () => {\n          const out = {\n            url: location.href || '',\n            hasLoginModal: /\\/login/i.test(location.href) || Boolean(document.querySelector('[data-e2e=\"login-modal\"], form[action*=\"login\"]')),\n            handle: '',\n            nickname: '',\n            avatar: '',\n          };\n          const cleanHandle = (h) => {\n            const s = String(h || '').trim().replace(/^@+/, '');\n            if (!s || /^(tiktok|tiktokstudio|creator|shop|explore|following|foryou)$/i.test(s)) return '';\n            return '@' + s;\n          };\n\n          // 1. Try TikTok Passport web account info inside authenticated origin\n          try {\n            const resp = await fetch('https://www.tiktok.com/passport/web/account/info/', { credentials: 'include' });\n            if (resp.ok) {\n              const j = await resp.json().catch(() => null);\n              const d = j && j.data ? j.data : null;\n              if (d) {\n                const u = d.username || d.screen_name || d.unique_id || '';\n                const n = d.nickname || d.screen_name || '';\n                if (u) out.handle = cleanHandle(u);\n                if (n) out.nickname = String(n).trim();\n                if (d.avatar_url) out.avatar = String(d.avatar_url);\n              }\n            }\n          } catch (_) {}\n\n          // 2. Try __UNIVERSAL_DATA_FOR_REHYDRATION__ / SIGI_STATE\n          if (!out.handle || !out.nickname) {\n            try {\n              const uniEl = document.getElementById('__UNIVERSAL_DATA_FOR_REHYDRATION__');\n              if (uniEl && uniEl.textContent) {\n                const uni = JSON.parse(uniEl.textContent);\n                const ctx = uni && uni.__DEFAULT_SCOPE__ && (uni.__DEFAULT_SCOPE__['webapp.app-context'] || uni.__DEFAULT_SCOPE__['seo.abtest']);\n                const user = ctx && ctx.user;\n                if (user) {\n                  if (!out.handle && user.uniqueId) out.handle = cleanHandle(user.uniqueId);\n                  if (!out.nickname && user.nickName) out.nickname = String(user.nickName).trim();\n                  if (!out.avatar && user.avatarUri && user.avatarUri[0]) out.avatar = String(user.avatarUri[0]);\n                }\n              }\n            } catch (_) {}\n          }\n\n          // 3. Try TikTok Studio & Header DOM profile links / avatar alt text\n          if (!out.handle) {\n            const links = Array.from(document.querySelectorAll('a[href*=\"/@\"]'));\n            for (const a of links) {\n              const m = (a.getAttribute('href') || '').match(/\\/@([a-zA-Z0-9._]{2,30})/);\n              if (m && m[1]) {\n                const ch = cleanHandle(m[1]);\n                if (ch) { out.handle = ch; break; }\n              }\n            }\n          }\n          if (!out.nickname) {\n            const imgs = Array.from(document.querySelectorAll('[data-e2e*=\"avatar\"] img, header img[alt], [class*=\"avatar\" i] img[alt]'));\n            for (const im of imgs) {\n              const alt = String(im.getAttribute('alt') || '').trim();\n              if (alt && !/tiktok|logo|avatar|icon/i.test(alt) && alt.length >= 2 && alt.length <= 60) {\n                out.nickname = alt;\n                if (!out.avatar && im.src) out.avatar = im.src;\n                break;\n              }\n            }\n          }\n          if (!out.handle) {\n            const bodyTxt = (document.body && document.body.innerText) || '';\n            const matches = bodyTxt.match(/@[a-zA-Z0-9._]{3,30}/g) || [];\n            for (const cand of matches) {\n              const ch = cleanHandle(cand);\n              if (ch) { out.handle = ch; break; }\n            }\n          }\n          return out;\n        })()", true, 12000);
      return _0x5a6bd0 || {};
    } catch (_0x38cf48) {
      return {};
    }
  }
  _formatChannelDisplayName(_0x3f5650, _0x216109 = {}) {
    if (_0x3f5650 && _0x3f5650.customName && _0x3f5650.name) {
      return _0x3f5650.name;
    }
    const _0x4bcab4 = String(_0x216109.nickname || _0x3f5650?.nickname || "").trim();
    const _0xbe996d = String(_0x216109.handle || _0x3f5650?.handle || "").trim();
    if (_0x4bcab4 && _0xbe996d) {
      if (_0x4bcab4.toLowerCase() === _0xbe996d.replace(/^@/, "").toLowerCase()) {
        return _0xbe996d;
      }
      return `${_0x4bcab4} (${_0xbe996d})`;
    }
    if (_0xbe996d) {
      return _0xbe996d;
    }
    if (_0x4bcab4) {
      return _0x4bcab4;
    }
    return _0x3f5650?.name || "Kênh TikTok";
  }
  async _hasSessionCookie(_0x29d142) {
    try {
      const _0x131f5d = await _0x29d142.send("Network.getAllCookies").catch(() => null);
      const _0x33cd8d = Array.isArray(_0x131f5d?.cookies) ? _0x131f5d.cookies : (await _0x29d142.send("Network.getCookies", {
        urls: ["https://www.tiktok.com", "https://studio.tiktok.com"]
      }).catch(() => ({
        cookies: []
      }))).cookies || [];
      const _0x2fe49c = _0x33cd8d.filter(_0x3b5269 => /tiktok/i.test(_0x3b5269.domain || ""));
      return _0x2fe49c.some(_0x122fc4 => ["sessionid", "sessionid_ss", "sid_tt", "sid_guard", "uid_tt", "uid_tt_ss"].includes(_0x122fc4.name) && String(_0x122fc4.value || "").trim().length > 0);
    } catch (_0x4eb2f3) {
      return false;
    }
  }
  _startLoginWatcher(_0x12e084, _0x3c9afc) {
    if (!this._loginWatchers) {
      this._loginWatchers = new Map();
    }
    if (this._loginWatchers.has(_0x12e084)) {
      return;
    }
    const _0x7989dc = setInterval(async () => {
      try {
        const _0x39d865 = await this._isPortAlive(_0x3c9afc, 600);
        if (!_0x39d865) {
          clearInterval(_0x7989dc);
          this._loginWatchers.delete(_0x12e084);
          return;
        }
        const _0x96bf43 = await getTargets("127.0.0.1", _0x3c9afc).catch(() => []);
        const _0x22774e = _0x96bf43.find(_0x1650de => _0x1650de.type === "page" && (_0x1650de.url || "").includes("tiktok.com") && _0x1650de.webSocketDebuggerUrl);
        if (!_0x22774e) {
          return;
        }
        const _0x2bc043 = new CDPClient(_0x22774e.webSocketDebuggerUrl);
        await _0x2bc043.connect(6000).catch(() => {});
        try {
          const _0xf543d9 = await this._hasSessionCookie(_0x2bc043);
          const _0x8c14e5 = await this._extractChannelProfile(_0x2bc043);
          if (_0xf543d9 && !_0x8c14e5.hasLoginModal && (_0x8c14e5.handle || _0x8c14e5.nickname || /tiktokstudio/i.test(_0x8c14e5.url || ""))) {
            const _0x83ff19 = this.store.getTiktokAccount(_0x12e084);
            if (_0x83ff19) {
              const _0x1cca5f = this._formatChannelDisplayName(_0x83ff19, _0x8c14e5);
              this.store.upsertTiktokAccount({
                id: _0x83ff19.id,
                name: _0x1cca5f,
                handle: _0x8c14e5.handle || _0x83ff19.handle || "",
                nickname: _0x8c14e5.nickname || _0x83ff19.nickname || "",
                avatar: _0x8c14e5.avatar || _0x83ff19.avatar || "",
                status: "live",
                last_checked: Math.floor(Date.now() / 1000),
                last_error: ""
              });
              this.log(`🎉 Tự động nhận diện & đăng nhập kênh TikTok thành công: ${_0x1cca5f}`);
              if (this.store.settings?.showTiktokChromeWindow === false) {
                await this.hideChromeWindows({
                  saveSetting: false,
                  accountId: _0x83ff19.id
                });
              }
            }
            clearInterval(_0x7989dc);
            this._loginWatchers.delete(_0x12e084);
          }
        } finally {
          await _0x2bc043.close().catch(() => {});
        }
      } catch (_0x3d8a5c) {}
    }, 2800);
    this._loginWatchers.set(_0x12e084, _0x7989dc);
    setTimeout(() => {
      if (this._loginWatchers.get(_0x12e084) === _0x7989dc) {
        clearInterval(_0x7989dc);
        this._loginWatchers.delete(_0x12e084);
      }
    }, 180000);
  }
  async openLoginBrowser(_0x4ad3fc = "") {
    let _0x1eeb86 = _0x4ad3fc ? this.store.getTiktokAccount(_0x4ad3fc) : null;
    if (!_0x1eeb86) {
      const _0x4f49e6 = await this._allocateTrulyFreePort(9350);
      _0x1eeb86 = this.store.upsertTiktokAccount({
        cdp_port: _0x4f49e6
      });
    }
    const _0x89944e = await this.ensureChrome(_0x1eeb86, {
      visible: true,
      initialUrl: TIKTOK_STUDIO_HOME_URL
    });
    await this._applyWindowVisibility(_0x89944e, true, 0);
    this._startLoginWatcher(_0x1eeb86.id, _0x89944e);
    this.log(`Đã mở cửa sổ Chrome đăng nhập TikTok Studio cho "${_0x1eeb86.name}" (cổng ${_0x89944e}).`);
    return {
      account: _0x1eeb86,
      port: _0x89944e
    };
  }
  async checkAccountStatus(_0x2aa14a, {
    respectHidden = true
  } = {}) {
    const _0x5eb2cc = this.store.getTiktokAccount(_0x2aa14a);
    if (!_0x5eb2cc) {
      throw new Error("Không tìm thấy kênh TikTok");
    }
    const _0x2f726c = respectHidden ? this.store.settings?.showTiktokChromeWindow !== false : true;
    const _0x2c8e68 = await this.ensureChrome(_0x5eb2cc, {
      visible: _0x2f726c,
      initialUrl: TIKTOK_STUDIO_HOME_URL
    });
    const _0x4f7aa6 = await this._connectMainTab(_0x2c8e68, TIKTOK_STUDIO_HOME_URL, {
      forceNavigate: false
    });
    try {
      await sleep(1600);
      const _0x98db8d = await this._hasSessionCookie(_0x4f7aa6);
      let _0x417642 = await this._extractChannelProfile(_0x4f7aa6);
      if (_0x98db8d && !_0x417642.handle && !_0x417642.nickname) {
        await sleep(1200);
        _0x417642 = await this._extractChannelProfile(_0x4f7aa6);
      }
      const _0x5c08d0 = Boolean(_0x417642.handle || _0x417642.nickname);
      const _0x415879 = Boolean((_0x98db8d || _0x5c08d0) && !_0x417642.hasLoginModal);
      const _0x5c2ff7 = _0x415879 ? this._formatChannelDisplayName(_0x5eb2cc, _0x417642) : _0x5eb2cc.name;
      const _0x229691 = this.store.upsertTiktokAccount({
        id: _0x5eb2cc.id,
        name: _0x5c2ff7,
        status: _0x415879 ? "live" : "need_login",
        handle: _0x417642.handle || _0x5eb2cc.handle || "",
        nickname: _0x417642.nickname || _0x5eb2cc.nickname || "",
        avatar: _0x417642.avatar || _0x5eb2cc.avatar || "",
        last_checked: Math.floor(Date.now() / 1000),
        last_error: _0x415879 ? "" : "Chưa đăng nhập TikTok trong cửa sổ Chrome này — hãy bấm 🌐 hoặc 👁 Hiện Tab để đăng nhập."
      });
      return {
        ok: true,
        account: _0x229691,
        pageInfo: _0x417642
      };
    } finally {
      await _0x4f7aa6.close();
    }
  }
  async checkAllAccounts() {
    const _0x5adc9d = this.store.listTiktokAccounts();
    const _0x5b50fd = [];
    for (const _0x34f8ba of _0x5adc9d) {
      try {
        const _0x262bcc = await this.checkAccountStatus(_0x34f8ba.id, {
          respectHidden: true
        });
        _0x5b50fd.push(_0x262bcc.account);
      } catch (_0x14c49c) {
        this.store.upsertTiktokAccount({
          id: _0x34f8ba.id,
          status: "need_login",
          last_error: _0x14c49c.message,
          last_checked: Math.floor(Date.now() / 1000)
        });
      }
    }
    return {
      ok: true,
      accounts: this.store.listTiktokAccounts(),
      checked: _0x5b50fd.length
    };
  }
  async generateCaptionAndHashtags({
    title = "",
    promptHint = "",
    productKeyword = "",
    tone = "review_bestseller",
    defaultHashtags = "",
    attachProduct = true
  } = {}) {
    const _0x25ed7f = attachProduct !== false;
    const _0x449553 = [title, _0x25ed7f ? productKeyword : "", promptHint].filter(Boolean).join(" — ") || "Video ngắn TikTok";
    const _0x3730be = TONE_INSTRUCTIONS[tone] || TONE_INSTRUCTIONS.review_bestseller;
    const _0x2e42f8 = _0x25ed7f ? "#xuhuong #tiktokshop #review" : "#xuhuong #fyp #viral #trending #dailyvlog";
    const _0x260c2a = String(defaultHashtags || this.store.settings.tiktokDefaultHashtags || _0x2e42f8).trim();
    const _0x44d56c = _0x25ed7f ? `Bạn là chuyên gia Content TikTok Shop & Affiliate triệu view tại Việt Nam.
Hãy viết tiêu đề & mô tả đăng video TikTok dựa trên thông tin sau:
- Chủ đề / Tên file video: ${_0x449553}
- Sản phẩm gắn giỏ hàng: ${productKeyword || "Sản phẩm trong giỏ hàng"}
- Phong cách: ${_0x3730be}
- Hashtag gợi ý thêm: ${_0x260c2a}

TRẢ VỀ ĐÚNG ĐỊNH DẠNG JSON THUẦN (không markdown, không giải thích):
{
  "title": "1 dòng tiêu đề hook thu hút dưới 60 ký tự kèm 1-2 emoji",
  "cartTitle": "Tên sản phẩm thật dưới 28 ký tự (VD: Nồi Điện 1.8L Inox — KHÔNG chứa chữ Sale/Hot/Deal/Giảm giá/emoji vì TikTok Shop cấm)",
  "caption": "2-3 câu mô tả ngắn gọn tự nhiên tiếng Việt, có lời kêu gọi bấm giỏ hàng góc trái màn hình",
  "hashtags": "#xuhuong #tiktokshop #review ... (5-8 hashtag tiếng Việt/trend không dấu cách)"
}` : `Bạn là chuyên gia Content sáng tạo video ngắn TikTok triệu view tại Việt Nam.
Kênh này là KÊNH CHƯA MỞ GIỎ HÀNG (chỉ làm video content, chia sẻ, kéo view/tương tác, tăng người theo dõi, nuôi nick).
Hãy viết tiêu đề & mô tả đăng video TikTok tự nhiên, cuốn hút dựa trên thông tin sau:
- Chủ đề / Tên file video: ${_0x449553}
- Phong cách: ${_0x3730be}
- Hashtag gợi ý thêm: ${_0x260c2a}

LƯU Ý QUAN TRỌNG: TUYỆT ĐỐI KHÔNG nhắc đến "giỏ hàng", "link góc trái", "mua ngay", "chốt đơn", "sản phẩm" hay bán hàng. Hãy viết lời dẫn cảm nghĩ, hook thu hút hoặc câu hỏi tương tác gần gũi với người xem.

TRẢ VỀ ĐÚNG ĐỊNH DẠNG JSON THUẦN (không markdown, không giải thích):
{
  "title": "1 dòng tiêu đề hook thu hút dưới 60 ký tự kèm 1-2 emoji",
  "cartTitle": "",
  "caption": "2-3 câu mô tả ngắn gọn tự nhiên, chia sẻ góc nhìn hoặc câu hỏi tương tác với người xem",
  "hashtags": "#xuhuong #fyp #viral #trending #dailyvlog ... (5-8 hashtag trend không dấu cách, KHÔNG chứa #tiktokshop)"
}`;
    const _0x69cf7b = _0x4993c2 => {
      const _0x43fc36 = String(_0x4993c2 || "").replace(/```json/gi, "").replace(/```/g, "").trim();
      const _0x26973d = _0x43fc36.indexOf("{");
      const _0x2a8996 = _0x43fc36.lastIndexOf("}");
      if (_0x26973d >= 0 && _0x2a8996 > _0x26973d) {
        const _0x227d26 = JSON.parse(_0x43fc36.slice(_0x26973d, _0x2a8996 + 1));
        const _0x39b0b9 = String(_0x227d26.title || "").trim();
        const _0x1b71ef = String(_0x227d26.caption || "").trim();
        const _0x566341 = normalizeHashtagList(_0x227d26.hashtags || "", _0x260c2a).filter(_0x1251fe => _0x25ed7f || !/tiktokshop|giohang|muahang/i.test(_0x1251fe)).slice(0, 9).join(" ");
        const _0x33d382 = _0x25ed7f ? normalizeCartDisplayName(_0x227d26.cartTitle || "", productKeyword || title) : "";
        if (_0x39b0b9 || _0x1b71ef) {
          return {
            title: _0x39b0b9,
            caption: _0x1b71ef,
            hashtags: _0x566341,
            cartTitle: _0x33d382,
            fullText: [_0x39b0b9, _0x1b71ef, _0x566341].filter(Boolean).join("\n")
          };
        }
      }
      throw new Error("Không phân tích được JSON caption từ AI");
    };
    const _0x56541c = String(this.store.settings.geminiApiKey || "").trim();
    const _0x3945ef = String(this.store.settings.geminiModel || "gemini-2.5-flash").trim();
    if (_0x56541c) {
      try {
        const _0x5019ed = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(_0x3945ef)}:generateContent?key=${encodeURIComponent(_0x56541c)}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: _0x44d56c
              }]
            }],
            generationConfig: {
              temperature: 0.75
            }
          }),
          signal: AbortSignal.timeout(30000)
        });
        const _0x536294 = await _0x5019ed.json().catch(() => ({}));
        if (_0x5019ed.ok) {
          const _0x4b80d1 = (_0x536294.candidates?.[0]?.content?.parts || []).map(_0x2918f4 => _0x2918f4.text || "").join("\n");
          const _0x44cfd = _0x69cf7b(_0x4b80d1);
          return {
            ..._0x44cfd,
            provider: `gemini:${_0x3945ef}`
          };
        }
      } catch (_0x497bb6) {
        this.log(`Gemini viết caption thất bại, chuyển sang dự phòng: ${_0x497bb6.message}`);
      }
    }
    const _0xd72dd6 = (this.store.listAccounts() || []).filter(_0x5d67bb => _0x5d67bb.status === "live" || _0x5d67bb.status === "active");
    if (_0xd72dd6.length > 0 && this.engine && typeof this.engine.chatCompletion === "function") {
      try {
        const _0x2a368c = await this.engine.chatCompletion({
          prompt: _0x44d56c,
          model: "muse-spark"
        });
        const _0x402217 = _0x69cf7b(_0x2a368c?.text || "");
        return {
          ..._0x402217,
          provider: "muse-spark"
        };
      } catch (_0x3e5216) {}
    }
    return buildFallbackCaption({
      title: title,
      productKeyword: _0x25ed7f ? productKeyword : "",
      tone: tone,
      defaultHashtags: _0x260c2a,
      attachProduct: _0x25ed7f
    });
  }
  async _withAccountLock(_0x1de857, _0x5731e3) {
    const _0x5eb293 = this.accountLocks.get(_0x1de857) || Promise.resolve();
    let _0x11d042;
    const _0x15eb7b = new Promise(_0x5433ee => {
      _0x11d042 = _0x5433ee;
    });
    this.accountLocks.set(_0x1de857, _0x5eb293.then(() => _0x15eb7b));
    await _0x5eb293;
    try {
      return await _0x5731e3();
    } finally {
      _0x11d042();
    }
  }
  _resolveVideoPath(_0x589abb) {
    if (_0x589abb.videoPath && fs.existsSync(_0x589abb.videoPath)) {
      return _0x589abb.videoPath;
    }
    if (_0x589abb.filename) {
      const _0x3b0313 = path.join(this.store.mediaDir, path.basename(_0x589abb.filename));
      if (fs.existsSync(_0x3b0313)) {
        return _0x3b0313;
      }
    }
    throw new Error(`Không tìm thấy file video trên máy (${_0x589abb.filename || _0x589abb.videoPath})`);
  }
  _resolveAnySampleVideoPath(_0x33dd94 = []) {
    for (const _0x5413de of Array.isArray(_0x33dd94) ? _0x33dd94 : []) {
      try {
        const _0x3d0a4e = this._resolveVideoPath(_0x5413de);
        if (_0x3d0a4e && fs.existsSync(_0x3d0a4e)) {
          return _0x3d0a4e;
        }
      } catch (_0x27ea4d) {}
    }
    try {
      const _0x5c8fad = fs.readdirSync(this.store.mediaDir).filter(_0x1f5a39 => /\.(mp4|mov|webm)$/i.test(_0x1f5a39));
      if (_0x5c8fad.length > 0) {
        return path.join(this.store.mediaDir, _0x5c8fad[0]);
      }
    } catch (_0x282309) {}
    return "";
  }
  async _parseShowcaseRestriction(_0x35750c, _0x3b1783 = []) {
    for (const _0x314c94 of _0x3b1783) {
      try {
        const _0xc3f266 = await _0x35750c.send("Network.getResponseBody", {
          requestId: _0x314c94
        });
        const _0x52228f = JSON.parse(String(_0xc3f266?.body || "{}"));
        if (_0x52228f && Number(_0x52228f.code || 0) !== 0) {
          let _0xb55839 = String(_0x52228f.message || "Không truy cập được Showcase").trim();
          let _0x156c13 = "";
          if (_0x52228f.data && _0x52228f.data.popup_message) {
            try {
              const _0x2c0d81 = JSON.parse(_0x52228f.data.popup_message);
              if (_0x2c0d81.text) {
                _0xb55839 = String(_0x2c0d81.text);
              }
              if (_0x2c0d81.end_time) {
                _0x156c13 = new Date(Number(_0x2c0d81.end_time)).toLocaleString("vi-VN", {
                  hour12: false,
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit"
                });
                _0xb55839 = _0xb55839.replace(/\{\{expiration_time\}\}/g, _0x156c13);
              }
            } catch (_0x236fc5) {}
          }
          return `🚫 Kênh TikTok đang bị TikTok Shop hạn chế quyền gắn giỏ hàng (${_0xb55839}${_0x156c13 && !_0xb55839.includes(_0x156c13) ? ` · hết hạn: ${_0x156c13}` : ""}). Hãy kiểm tra tài khoản hoặc chuyển sang kênh khác!`;
        }
      } catch (_0x5a0575) {}
    }
    return "";
  }
  async _captureVideoFrameFromLocalServer(_0x4ccfda, _0x144d0e, _0x5e632e = "") {
    if (!_0x5e632e || !_0x144d0e.filename && !_0x144d0e.videoPath) {
      return null;
    }
    let _0x42dea4 = null;
    let _0x14d88c = "";
    const _0x24ad4b = `http://127.0.0.1:${Number(_0x4ccfda)}`;
    try {
      const _0x30a607 = `${_0x5e632e}/admin/tiktok/video-frame-helper?file=${encodeURIComponent(_0x144d0e.filename || "")}&path=${encodeURIComponent(_0x144d0e.videoPath || "")}`;
      const _0x6b1754 = await fetch(`${_0x24ad4b}/json/new?${_0x30a607}`, {
        method: "PUT",
        signal: AbortSignal.timeout(4000)
      }).catch(() => null);
      let _0x54f3af = _0x6b1754 && _0x6b1754.ok ? await _0x6b1754.json().catch(() => null) : null;
      if (!_0x54f3af || !_0x54f3af.webSocketDebuggerUrl) {
        const _0x34a631 = await fetch(`${_0x24ad4b}/json/new?${_0x30a607}`, {
          signal: AbortSignal.timeout(4000)
        }).catch(() => null);
        _0x54f3af = _0x34a631 && _0x34a631.ok ? await _0x34a631.json().catch(() => null) : null;
      }
      if (!_0x54f3af || !_0x54f3af.webSocketDebuggerUrl) {
        return null;
      }
      _0x14d88c = _0x54f3af.id || "";
      _0x42dea4 = new CDPClient(_0x54f3af.webSocketDebuggerUrl);
      await _0x42dea4.connect();
      for (let _0x3b1b33 = 0; _0x3b1b33 < 20; _0x3b1b33 += 1) {
        const _0x5d789f = await _0x42dea4.evaluate("({ done: Boolean(window.__FRAME_DONE), dataUrl: window.__FRAME_DATA_URL || '', err: window.__FRAME_ERR || '' })").catch(() => ({
          done: false
        }));
        if (_0x5d789f.done) {
          if (_0x5d789f.dataUrl && _0x5d789f.dataUrl.startsWith("data:image/")) {
            const _0x5b905f = _0x5d789f.dataUrl.split(",")[1] || "";
            if (_0x5b905f) {
              const _0xcade7e = _0x144d0e.filename && this.store && typeof this.store.saveProductRefForVideo === "function" ? this.store.saveProductRefForVideo(_0x144d0e.filename, _0x5d789f.dataUrl) : "";
              return {
                path: _0xcade7e,
                mime: "image/jpeg",
                b64: _0x5b905f,
                name: `${String(_0x144d0e.filename || "video").replace(/\.[^.]+$/, "")}_frame.jpg`,
                sourceLabel: "local-video-frame"
              };
            }
          }
          break;
        }
        await sleep(300);
      }
      return null;
    } catch (_0x579f9d) {
      return null;
    } finally {
      if (_0x42dea4) {
        await _0x42dea4.close().catch(() => {});
      }
      if (_0x14d88c) {
        await fetch(`${_0x24ad4b}/json/close/${encodeURIComponent(_0x14d88c)}`, {
          signal: AbortSignal.timeout(2000)
        }).catch(() => {});
      }
    }
  }
  async fetchShowcaseCatalogForAccount(_0x3a997c = "", {
    forceRefresh = false,
    preferredJobs = []
  } = {}) {
    const _0x598e73 = this.store.getTiktokAccount(_0x3a997c) || this.store.listTiktokAccounts()[0] || null;
    if (!_0x598e73) {
      throw new Error("Chưa có kênh TikTok nào — hãy bấm '+ Kênh mới' để đăng nhập trước.");
    }
    const _0x2192b5 = this._showcaseCatalogCache.get(_0x598e73.id);
    if (!forceRefresh && _0x2192b5 && Date.now() - _0x2192b5.fetchedAt < 900000 && _0x2192b5.items.length > 0) {
      return {
        account: _0x598e73,
        items: _0x2192b5.items,
        restrictionMsg: "",
        fromCache: true
      };
    }
    const _0x4955b0 = this.store && typeof this.store.getShowcaseCache === "function" ? this.store.getShowcaseCache(_0x598e73.id) : null;
    if (!forceRefresh && _0x4955b0 && Date.now() - Number(_0x4955b0.updatedAt || 0) < 900000 && Array.isArray(_0x4955b0.items) && _0x4955b0.items.length > 0) {
      this._showcaseCatalogCache.set(_0x598e73.id, {
        fetchedAt: _0x4955b0.updatedAt,
        items: _0x4955b0.items
      });
      return {
        account: _0x598e73,
        items: _0x4955b0.items,
        restrictionMsg: "",
        fromCache: true
      };
    }
    const _0x34d93f = this._resolveAnySampleVideoPath(preferredJobs);
    if (!_0x34d93f) {
      throw new Error("Cần có ít nhất 1 file video (.mp4) trong Hàng đợi hoặc Thư viện Media để tải danh sách Showcase TikTok Shop.");
    }
    return this._withAccountLock(_0x598e73.id, async () => {
      let _0x9a3d88 = null;
      const _0x508ebf = [];
      try {
        const _0x5b5aac = this.store.settings?.showTiktokChromeWindow !== false;
        const _0x125758 = await this.ensureChrome(_0x598e73, {
          visible: _0x5b5aac,
          initialUrl: TIKTOK_STUDIO_UPLOAD_URL
        });
        _0x9a3d88 = await this._connectMainTab(_0x125758, TIKTOK_STUDIO_UPLOAD_URL, {
          forceNavigate: false
        });
        await sleep(1600);
        const _0x376918 = await this._detectBlockingGate(_0x9a3d88);
        if (_0x376918 && _0x376918.blocked) {
          throw new Error(_0x376918.reason);
        }
        await _0x9a3d88.send("Network.enable").catch(() => {});
        _0x9a3d88.on("Network.responseReceived", _0x2af283 => {
          const _0x1a14a8 = _0x2af283?.response?.url || "";
          if (/showcase_product\/list|anchor\/product/i.test(_0x1a14a8)) {
            _0x508ebf.push(_0x2af283.requestId);
          }
        });
        await this._ensureCleanUploadDropzone(_0x9a3d88);
        let _0x51547c = 0;
        for (let _0x49a91e = 0; _0x49a91e < 15; _0x49a91e += 1) {
          const _0x5857fa = await _0x9a3d88.send("DOM.getDocument", {
            depth: -1,
            pierce: true
          });
          const _0x313454 = await _0x9a3d88.send("DOM.querySelector", {
            nodeId: _0x5857fa.root.nodeId,
            selector: "input[type=\"file\"][accept*=\"video\"], input[type=\"file\"]"
          }).catch(() => ({
            nodeId: 0
          }));
          if (_0x313454 && _0x313454.nodeId) {
            _0x51547c = _0x313454.nodeId;
            break;
          }
          await sleep(500);
        }
        if (!_0x51547c) {
          throw new Error("Không tìm thấy ô chọn file trên TikTok Studio để đọc Showcase.");
        }
        await _0x9a3d88.send("DOM.setFileInputFiles", {
          nodeId: _0x51547c,
          files: [path.resolve(_0x34d93f)]
        });
        let _0x22c3e9 = false;
        for (let _0x1a8f48 = 0; _0x1a8f48 < 60; _0x1a8f48 += 1) {
          const _0x475bfa = await _0x9a3d88.evaluate("(() => {\n              const btn = document.querySelector('div[data-e2e=\"anchor_container\"] button');\n              const post = document.querySelector('button[data-e2e=\"post_video_button\"]');\n              return Boolean(btn && !btn.disabled && post && !post.disabled && post.getAttribute('aria-disabled') !== 'true');\n            })()").catch(() => false);
          if (_0x475bfa) {
            _0x22c3e9 = true;
            break;
          }
          await sleep(500);
        }
        if (!_0x22c3e9) {
          throw new Error("TikTok Studio tải lâu chưa mở mục Thêm liên kết Showcase.");
        }
        await this._dismissStudioOverlays(_0x9a3d88);
        await _0x9a3d88.evaluate("(() => {\n          const b = document.querySelector('div[data-e2e=\"anchor_container\"] button');\n          if (b) { b.scrollIntoView({ block: 'center' }); b.click(); }\n        })()");
        await sleep(900);
        await _0x9a3d88.evaluate("(() => {\n          const menuItem = Array.from(document.querySelectorAll('[role=\"menuitem\"], [role=\"option\"]')).find(el => {\n            const r = el.getBoundingClientRect();\n            return r.width > 20 && r.height > 16 && /^(sản\\s*phẩm|product|tiktok\\s*shop\\s*product|trưng\\s*bày|showcase)$/i.test((el.innerText || '').trim());\n          });\n          if (menuItem) { menuItem.click(); return; }\n          const dialogs = Array.from(document.querySelectorAll('[role=\"dialog\"], .TUXModal, .common-modal'));\n          const top = dialogs[dialogs.length - 1];\n          const nextBtn = top && Array.from(top.querySelectorAll('button')).find(b => !b.disabled && /^(tiếp|tiếp\\s*theo|next)$/i.test((b.innerText || '').trim()));\n          if (nextBtn) nextBtn.click();\n        })()");
        for (let _0x2274e2 = 0; _0x2274e2 < 16; _0x2274e2 += 1) {
          const _0x3ca4c3 = await _0x9a3d88.evaluate("(() => {\n              const rows = document.querySelectorAll('.product-selector-modal tr.product-tb-row').length;\n              const txt = document.querySelector('.product-selector-modal')?.innerText || '';\n              return { rows, emptyMsg: /không\\s*có\\s*sản\\s*phẩm|no\\s*products/i.test(txt) };\n            })()").catch(() => ({
            rows: 0,
            emptyMsg: false
          }));
          if (_0x3ca4c3.rows > 0 || _0x3ca4c3.emptyMsg && _0x508ebf.length > 0) {
            break;
          }
          await sleep(500);
        }
        const _0x2a928e = await this._collectShowcaseCatalog(_0x9a3d88, _0x598e73.id, {
          forceRefresh: true
        }).catch(() => []);
        const _0x4a6d7f = _0x2a928e.length === 0 ? await this._parseShowcaseRestriction(_0x9a3d88, _0x508ebf) : "";
        await _0x9a3d88.evaluate("(() => {\n            const m = document.querySelector('.product-selector-modal') || Array.from(document.querySelectorAll('[role=\"dialog\"], .TUXModal')).pop();\n            const cancelBtn = m && Array.from(m.querySelectorAll('button')).find(b => /^(hủy|huỷ|đóng|cancel|close)$/i.test((b.innerText || b.getAttribute('aria-label') || '').trim()));\n            if (cancelBtn) cancelBtn.click();\n          })()").catch(() => {});
        await sleep(300);
        await this._ensureCleanUploadDropzone(_0x9a3d88).catch(() => {});
        if (this.store && typeof this.store.saveShowcaseCache === "function") {
          this.store.saveShowcaseCache(_0x598e73.id, _0x2a928e, _0x4a6d7f);
        }
        return {
          account: _0x598e73,
          items: _0x2a928e,
          restrictionMsg: _0x4a6d7f,
          fromCache: false
        };
      } finally {
        if (_0x9a3d88) {
          await this._ensureCleanUploadDropzone(_0x9a3d88).catch(() => {});
          await _0x9a3d88.close().catch(() => {});
        }
      }
    });
  }
  async verifyQueueProducts(_0x2bcefc = [], {
    accountId = "",
    forceRefresh = false,
    baseUrl = ""
  } = {}) {
    const _0x5e2b76 = this.store.listTiktokQueue();
    const _0x1a3770 = Array.isArray(_0x2bcefc) && _0x2bcefc.length > 0 ? _0x5e2b76.filter(_0x3f9f81 => _0x2bcefc.includes(_0x3f9f81.id) && _0x3f9f81.status !== "posted" && _0x3f9f81.status !== "uploading") : _0x5e2b76.filter(_0x58747f => ["pending", "scheduled", "failed", "need_captcha_or_login"].includes(_0x58747f.status));
    if (!_0x1a3770.length) {
      return {
        ok: true,
        checked: 0,
        results: [],
        catalogCount: 0,
        restrictionMsg: ""
      };
    }
    const _0x27b5e9 = _0x1a3770.filter(_0x10d0d2 => _0x10d0d2.attachProduct === false);
    for (const _0x22bfb5 of _0x27b5e9) {
      this.store.updateTiktokJob(_0x22bfb5.id, {
        matchStatus: "no_cart",
        matchConfidence: 100,
        matchReason: "Kênh chưa mở giỏ hàng (Không cần kiểm tra Showcase)",
        progressText: "✅ Sẵn sàng lên lịch (Kênh chưa mở giỏ hàng)"
      });
    }
    const _0x4a2be3 = _0x1a3770.filter(_0x409c05 => _0x409c05.attachProduct !== false);
    if (!_0x4a2be3.length) {
      return {
        ok: true,
        checked: _0x1a3770.length,
        noCartCount: _0x1a3770.length,
        results: _0x1a3770.map(_0x5b54b6 => ({
          jobId: _0x5b54b6.id,
          matchStatus: "no_cart"
        })),
        catalogCount: 0,
        restrictionMsg: "",
        infoMsg: `Tất cả ${_0x1a3770.length} video thuộc chế độ "Chưa mở giỏ hàng" — đã sẵn sàng để Lên lịch tất cả!`
      };
    }
    const _0x38ddce = accountId || _0x4a2be3[0]?.accountId || this.store.listTiktokAccounts()[0]?.id || "";
    const _0x24f0d4 = await this.fetchShowcaseCatalogForAccount(_0x38ddce, {
      forceRefresh: forceRefresh,
      preferredJobs: _0x4a2be3
    });
    const _0x3e30ee = Array.isArray(_0x24f0d4.items) ? _0x24f0d4.items : [];
    const _0x10ed26 = _0x24f0d4.account;
    if (_0x24f0d4.restrictionMsg || _0x3e30ee.length === 0) {
      const _0x5e5ca4 = _0x24f0d4.restrictionMsg || `⚠ Showcase của kênh ${_0x10ed26?.name || ""} hiện đang trống (0 sản phẩm). Hãy thêm sản phẩm vào Trưng bày TikTok Shop trước khi lên lịch!`;
      for (const _0x14bf50 of _0x4a2be3) {
        this.store.updateTiktokJob(_0x14bf50.id, {
          accountId: _0x14bf50.accountId || _0x10ed26?.id || "",
          matchedProductId: "",
          matchedProductName: "",
          matchedProductImg: "",
          matchConfidence: 0,
          matchStatus: "error",
          matchReason: _0x5e5ca4,
          progressText: _0x5e5ca4
        });
      }
      return {
        ok: false,
        checked: _0x4a2be3.length,
        restrictionMsg: _0x5e5ca4,
        catalogCount: 0,
        results: []
      };
    }
    const _0xebca1a = this.store.settings?.showTiktokChromeWindow !== false;
    const _0x1d75c7 = await this.ensureChrome(_0x10ed26, {
      visible: _0xebca1a,
      initialUrl: TIKTOK_STUDIO_UPLOAD_URL
    });
    const _0x4f96f3 = await this._connectMainTab(_0x1d75c7, TIKTOK_STUDIO_UPLOAD_URL, {
      forceNavigate: false
    });
    const _0x2c4dad = [];
    try {
      for (const _0xeb8b16 of _0x4a2be3) {
        const _0xd121f2 = this.store.getTiktokJob(_0xeb8b16.id) || _0xeb8b16;
        this.store.updateTiktokJob(_0xd121f2.id, {
          accountId: _0xd121f2.accountId || _0x10ed26.id,
          progressText: "🔍 Đang kiểm tra ảnh SP với Showcase..."
        });
        const _0x342777 = parseProductTarget(_0xd121f2.productKeyword, _0xd121f2.productId);
        if (_0x342777.productId) {
          const _0x5f3f5b = _0x3e30ee.find(_0x565212 => _0x565212.id === _0x342777.productId);
          if (_0x5f3f5b && _0x5f3f5b.inStock !== false) {
            const _0x42c92d = !_0xd121f2.customCartName ? normalizeCartDisplayName("", _0x5f3f5b.name) : _0xd121f2.productDisplayName;
            this.store.updateTiktokJob(_0xd121f2.id, {
              productId: _0x5f3f5b.id,
              matchedProductId: _0x5f3f5b.id,
              matchedProductName: _0x5f3f5b.name,
              matchedProductImg: _0x5f3f5b.imgSrc || "",
              matchConfidence: 100,
              matchStatus: "matched",
              matchReason: "Khớp chính xác theo ID SP đã nhập",
              productDisplayName: _0x42c92d,
              progressText: `✅ Khớp ID Showcase: ${String(_0x5f3f5b.name).slice(0, 42)}`,
              status: _0xd121f2.status === "failed" ? "pending" : _0xd121f2.status,
              error: ""
            });
            _0x2c4dad.push({
              jobId: _0xd121f2.id,
              matchStatus: "matched",
              matchedProductId: _0x5f3f5b.id,
              confidence: 100
            });
            continue;
          }
          const _0x864251 = _0x5f3f5b ? `Sản phẩm [${_0x5f3f5b.id}] đang Hết hàng / Không khả dụng trong Showcase.` : `Không thấy ID [${_0x342777.productId}] trong ${_0x3e30ee.length} SP Showcase của kênh ${_0x10ed26.name}.`;
          this.store.updateTiktokJob(_0xd121f2.id, {
            matchedProductId: "",
            matchedProductName: _0x5f3f5b ? _0x5f3f5b.name : "",
            matchedProductImg: _0x5f3f5b ? _0x5f3f5b.imgSrc || "" : "",
            matchConfidence: 0,
            matchStatus: "mismatch",
            matchReason: _0x864251,
            progressText: `⚠ ${_0x864251}`
          });
          _0x2c4dad.push({
            jobId: _0xd121f2.id,
            matchStatus: "mismatch",
            reason: _0x864251
          });
          continue;
        }
        let _0x1fd773 = this.store && typeof this.store.resolveProductRefForVideo === "function" ? this.store.resolveProductRefForVideo(_0xd121f2.filename, _0xd121f2) : null;
        if (!_0x1fd773 || !_0x1fd773.b64) {
          _0x1fd773 = await this._captureVideoFrameFromLocalServer(_0x1d75c7, _0xd121f2, baseUrl);
        }
        if (!_0x1fd773 || !_0x1fd773.b64) {
          const _0x4eaca9 = "Chưa lấy được ảnh sản phẩm gốc / khung hình từ video này — hãy chọn thủ công trong danh sách Showcase hoặc nhập ID SP.";
          this.store.updateTiktokJob(_0xd121f2.id, {
            matchStatus: "mismatch",
            matchConfidence: 0,
            matchReason: _0x4eaca9,
            progressText: `⚠ ${_0x4eaca9}`
          });
          _0x2c4dad.push({
            jobId: _0xd121f2.id,
            matchStatus: "mismatch",
            reason: _0x4eaca9
          });
          continue;
        }
        const _0x581570 = await this._selectProductByVisualMatch(_0x4f96f3, _0x3e30ee, _0x1fd773, _0xd121f2, _0xd121f2.caption).catch(() => null);
        if (_0x581570 && _0x581570.matched && _0x581570.product) {
          const _0x135e64 = _0x581570.product;
          const _0x3a6692 = !_0xd121f2.customCartName ? normalizeCartDisplayName("", _0x135e64.name) : _0xd121f2.productDisplayName;
          const _0x543780 = _0x581570.confidence || 92;
          this.store.updateTiktokJob(_0xd121f2.id, {
            productId: _0x135e64.id,
            matchedProductId: _0x135e64.id,
            matchedProductName: _0x135e64.name,
            matchedProductImg: _0x135e64.imgSrc || "",
            matchConfidence: _0x543780,
            matchStatus: "matched",
            matchReason: _0x581570.reason || _0x581570.productVisualName || "Khớp hình ảnh gốc",
            productVisualName: _0x581570.productVisualName || "",
            productDisplayName: _0x3a6692,
            productImagePath: _0x1fd773.path || _0xd121f2.productImagePath || "",
            status: _0xd121f2.status === "failed" ? "pending" : _0xd121f2.status,
            error: "",
            progressText: `✅ Khớp SP Showcase (${_0x543780}%): ${String(_0x135e64.name).slice(0, 42)}`
          });
          this.log(`✅ Tiền kiểm [${_0xd121f2.filename}] → Khớp ${_0x543780}% SP [${_0x135e64.id}]: ${_0x135e64.name.slice(0, 60)}`);
          _0x2c4dad.push({
            jobId: _0xd121f2.id,
            matchStatus: "matched",
            matchedProductId: _0x135e64.id,
            confidence: _0x543780
          });
        } else {
          const _0x13b71f = Boolean(_0x581570 && _0x581570.ran);
          const _0x4bcadf = _0x13b71f ? "mismatch" : "error";
          const _0x4d3b8b = _0x13b71f ? `Sản phẩm video (${_0x581570.productVisualName || _0xd121f2.title || "chưa rõ"}) không có trong Showcase: ${_0x581570.reason || "khác kiểu dáng/màu sắc"}` : "AI Vision không chạy được (kiểm tra tài khoản Muse LIVE hoặc Gemini API Key trong Cài đặt).";
          this.store.updateTiktokJob(_0xd121f2.id, {
            productId: "",
            matchedProductId: "",
            matchedProductName: "",
            matchedProductImg: "",
            matchConfidence: _0x581570?.confidence || 0,
            matchStatus: _0x4bcadf,
            matchReason: _0x4d3b8b,
            productVisualName: _0x581570?.productVisualName || "",
            productImagePath: _0x1fd773.path || _0xd121f2.productImagePath || "",
            progressText: `⚠ ${_0x4d3b8b.slice(0, 110)}`
          });
          this.log(`⚠ Tiền kiểm [${_0xd121f2.filename}] → ${_0x13b71f ? "CHƯA KHỚP SHOWCASE" : "CHƯA CHẠY AI"}: ${_0x4d3b8b}`);
          _0x2c4dad.push({
            jobId: _0xd121f2.id,
            matchStatus: _0x4bcadf,
            reason: _0x4d3b8b
          });
        }
      }
      return {
        ok: true,
        checked: _0x1a3770.length,
        catalogCount: _0x3e30ee.length,
        restrictionMsg: "",
        results: _0x2c4dad
      };
    } finally {
      if (_0x4f96f3) {
        await _0x4f96f3.close().catch(() => {});
      }
    }
  }
  async _detectBlockingGate(_0x91a7e) {
    return _0x91a7e.evaluate("(() => {\n      const url = location.href || '';\n      const txt = (document.body?.innerText || '').slice(0, 3000);\n      if (/\\/login/i.test(url)) {\n        return { blocked: true, type: 'login', reason: 'TikTok yêu cầu đăng nhập lại tài khoản.' };\n      }\n      const hasCaptcha = Boolean(\n        document.querySelector('#captcha-verify-container-main-page, .captcha-verify-container, iframe[src*=\"captcha\"], [id*=\"secsdk-captcha\"]') ||\n        /xác minh|verify you are human|drag the slider|kéo thanh trượt|chọn 2 hình giống nhau/i.test(txt)\n      );\n      if (hasCaptcha) {\n        return {\n          blocked: true,\n          type: 'captcha',\n          reason: 'TikTok yêu cầu xác minh thủ công (CAPTCHA) — vui lòng thao tác trực tiếp trong cửa sổ Chrome vừa hiện lên rồi bấm Đăng lại.'\n        };\n      }\n      return { blocked: false };\n    })()");
  }
  async _collectShowcaseCatalog(_0x5b383d, _0x2dac85 = "", {
    forceRefresh = false
  } = {}) {
    const _0x56ae44 = _0x2dac85 || "default";
    const _0xb33d27 = this._showcaseCatalogCache.get(_0x56ae44);
    if (!forceRefresh && _0xb33d27 && Date.now() - _0xb33d27.fetchedAt < 600000 && _0xb33d27.items.length > 0 && _0xb33d27.items.every(_0x3fb99d => _0x3fb99d.imgSrc !== undefined)) {
      return _0xb33d27.items;
    }
    const _0x34417b = new Map();
    for (let _0x191173 = 1; _0x191173 <= 15; _0x191173 += 1) {
      const _0x4a7c82 = await _0x5b383d.evaluate("(() => {\n        const m = document.querySelector('.product-selector-modal') || document;\n        return Array.from(m.querySelectorAll('tr.product-tb-row')).map(tr => {\n          const name = tr.querySelector('.product-name')?.innerText?.trim() || '';\n          const txt = tr.innerText || '';\n          const idMatch = txt.match(/\\b(17\\d{15,20})\\b/);\n          const id = idMatch ? idMatch[1] : (tr.getAttribute('data-id') || '');\n          const stMatch = txt.match(/(Đang hoạt động|Hết hàng|Không khả dụng|Active|Out of stock|Unavailable)/i);\n          const status = stMatch ? stMatch[1] : '';\n          const inp = tr.querySelector('input[type=\"radio\"], input[type=\"checkbox\"]');\n          const inStock = !Boolean(inp && inp.disabled) && !/hết\\s*hàng|không\\s*khả\\s*dụng|out\\s*of\\s*stock|unavailable/i.test(txt);\n          const img = tr.querySelector('img');\n          const imgSrc = img?.src || img?.getAttribute('data-src') || '';\n          return { id, name: name || txt.replace(/\\s+/g, ' ').trim().slice(0, 140), status, inStock, imgSrc };\n        });\n      })()").catch(() => []);
      let _0x598e15 = 0;
      for (const _0x521024 of _0x4a7c82) {
        const _0x39fb23 = _0x521024.id || _0x521024.name;
        if (_0x39fb23 && !_0x34417b.has(_0x39fb23)) {
          _0x34417b.set(_0x39fb23, {
            page: _0x191173,
            ..._0x521024
          });
          _0x598e15 += 1;
        }
      }
      const _0x3711ec = _0x4a7c82[0]?.id || _0x4a7c82[0]?.name || "";
      const _0x492f49 = await _0x5b383d.evaluate("(() => {\n        const arrow = document.querySelector('.product-selector-modal .tiktok-pagination-item-right-arrow');\n        if (!arrow || arrow.classList.contains('tiktok-pagination-item-disabled') || arrow.getAttribute('aria-disabled') === 'true') return null;\n        const r = arrow.getBoundingClientRect();\n        return r.width > 0 ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null;\n      })()").catch(() => null);
      if (!_0x492f49 || _0x598e15 === 0) {
        break;
      }
      await this._mouseClickAt(_0x5b383d, _0x492f49);
      for (let _0x3a7333 = 0; _0x3a7333 < 10; _0x3a7333 += 1) {
        await sleep(360);
        const _0x194a6b = await _0x5b383d.evaluate("(() => {\n          const r = document.querySelector('.product-selector-modal tr.product-tb-row');\n          if (!r) return '';\n          const txt = r.innerText || '';\n          const idM = txt.match(/\\b(17\\d{15,20})\\b/);\n          return idM ? idM[1] : (r.querySelector('.product-name')?.innerText?.trim() || '');\n        })()").catch(() => "");
        if (_0x194a6b && _0x194a6b !== _0x3711ec) {
          break;
        }
      }
    }
    const _0x3289bf = Array.from(_0x34417b.values());
    if (_0x3289bf.length > 0) {
      this._showcaseCatalogCache.set(_0x56ae44, {
        fetchedAt: Date.now(),
        items: _0x3289bf
      });
      this.log(`📦 Đã đọc ${_0x3289bf.length} sản phẩm trong Showcase (${_0x3289bf.filter(_0x361ad0 => _0x361ad0.inStock).length} còn hàng) để đối chiếu tự động.`);
    }
    return _0x3289bf;
  }
  async _captureVideoProductFrame(_0x12e229) {
    try {
      const _0x147278 = await _0x12e229.evaluate("(async () => {\n        const vid = Array.from(document.querySelectorAll('video')).find(v => v.videoWidth > 0 && v.videoHeight > 0);\n        if (!vid) return '';\n        const seekTo = vid.duration && isFinite(vid.duration) ? Math.min(1.5, Math.max(0.2, vid.duration * 0.2)) : 0;\n        if (seekTo > 0 && Math.abs((vid.currentTime || 0) - seekTo) > 0.25) {\n          await new Promise((resolve) => {\n            const t = setTimeout(resolve, 1200);\n            const onSeeked = () => { clearTimeout(t); vid.removeEventListener('seeked', onSeeked); resolve(); };\n            vid.addEventListener('seeked', onSeeked);\n            try { vid.currentTime = seekTo; } catch { resolve(); }\n          });\n        }\n        const maxW = 540;\n        const scale = vid.videoWidth > maxW ? (maxW / vid.videoWidth) : 1;\n        const canvas = document.createElement('canvas');\n        canvas.width = Math.max(120, Math.round(vid.videoWidth * scale));\n        canvas.height = Math.max(120, Math.round(vid.videoHeight * scale));\n        const ctx = canvas.getContext('2d');\n        ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);\n        return canvas.toDataURL('image/jpeg', 0.85);\n      })()", true, 8000);
      if (!_0x147278 || !_0x147278.startsWith("data:image/")) {
        return null;
      }
      const _0x25667c = _0x147278.split(",")[1] || "";
      if (!_0x25667c) {
        return null;
      }
      return {
        b64: _0x25667c,
        mime: "image/jpeg",
        name: "video_keyframe.jpg",
        sourceLabel: "video-keyframe"
      };
    } catch (_0x59ecab) {
      return null;
    }
  }
  async _buildShowcaseContactSheets(_0x31e32f, _0xf49255 = []) {
    const _0x591e16 = _0xf49255.filter(_0x9f4896 => _0x9f4896 && _0x9f4896.id && _0x9f4896.imgSrc).slice(0, 98);
    if (!_0x591e16.length) {
      return [];
    }
    for (let _0x226253 = 0; _0x226253 < _0x591e16.length; _0x226253 += 12) {
      const _0xf1f217 = _0x591e16.slice(_0x226253, _0x226253 + 12);
      await Promise.all(_0xf1f217.map(async _0x146666 => {
        if (_0x146666._thumbDataUrl) {
          return;
        }
        try {
          const _0x54e0ce = await fetch(_0x146666.imgSrc, {
            signal: AbortSignal.timeout(5000)
          });
          if (_0x54e0ce.ok) {
            const _0x445c51 = await _0x54e0ce.arrayBuffer();
            const _0x393b2e = _0x54e0ce.headers.get("content-type") || "image/jpeg";
            _0x146666._thumbDataUrl = `data:${_0x393b2e};base64,${Buffer.from(_0x445c51).toString("base64")}`;
          }
        } catch (_0x2262b6) {
          _0x146666._thumbDataUrl = "";
        }
      }));
    }
    const _0x184352 = [];
    const _0x14f92e = 49;
    for (let _0x5e4ef6 = 0; _0x5e4ef6 < _0xf49255.length; _0x5e4ef6 += _0x14f92e) {
      const _0x3e0aa3 = _0xf49255.slice(_0x5e4ef6, _0x5e4ef6 + _0x14f92e);
      const _0x1c53d0 = _0x3e0aa3.map((_0x10f0e6, _0x15f6e8) => ({
        idx: _0x5e4ef6 + _0x15f6e8 + 1,
        b64: _0x10f0e6._thumbDataUrl || ""
      }));
      if (!_0x1c53d0.some(_0x4d8f17 => _0x4d8f17.b64)) {
        continue;
      }
      const _0x36e7e1 = await _0x31e32f.evaluate(`(async (list) => {
        const cols = Math.min(7, Math.max(1, list.length));
        const tileW = 168;
        const tileH = 182;
        const rowsCnt = Math.ceil(list.length / cols);
        const canvas = document.createElement('canvas');
        canvas.width = cols * tileW;
        canvas.height = rowsCnt * tileH;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        await Promise.all(list.map((item, i) => new Promise((resolve) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const x = c * tileW;
          const y = r * tileH;
          const finishTile = () => {
            ctx.fillStyle = '#111111';
            ctx.fillRect(x + 4, y + 4, 40, 24);
            ctx.fillStyle = '#fde047';
            ctx.font = 'bold 15px sans-serif';
            ctx.fillText('#' + item.idx, x + 8, y + 21);
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x, y, tileW, tileH);
            resolve();
          };
          if (!item.b64) return finishTile();
          const img = new Image();
          img.onload = () => {
            ctx.drawImage(img, x + 4, y + 4, tileW - 8, tileH - 8);
            finishTile();
          };
          img.onerror = finishTile;
          img.src = item.b64;
        })));
        return canvas.toDataURL('image/jpeg', 0.86);
      })(${JSON.stringify(_0x1c53d0)})`, true, 30000).catch(() => "");
      if (_0x36e7e1 && _0x36e7e1.startsWith("data:image/")) {
        const _0x122632 = _0x36e7e1.split(",")[1] || "";
        if (_0x122632) {
          _0x184352.push({
            b64: _0x122632,
            mime: "image/jpeg",
            name: `showcase_grid_${_0x184352.length + 1}.jpg`,
            startIdx: _0x5e4ef6 + 1,
            endIdx: _0x5e4ef6 + _0x3e0aa3.length
          });
        }
      }
    }
    return _0x184352;
  }
  async _selectProductByVisualMatch(_0x14493c, _0x5c6f20 = [], _0x29da39 = null, _0x5b7be9 = {}, _0x6297d = "") {
    if (!_0x29da39 || !_0x29da39.b64) {
      return null;
    }
    const _0xa45b39 = _0x5c6f20.filter(_0x4f4c60 => _0x4f4c60.inStock && _0x4f4c60.id);
    if (!_0xa45b39.length) {
      return null;
    }
    const _0x4ed9e5 = await this._buildShowcaseContactSheets(_0x14493c, _0xa45b39);
    if (!_0x4ed9e5.length) {
      return null;
    }
    const _0x55f87e = _0xa45b39.map((_0x4861f3, _0x17ed80) => `#${_0x17ed80 + 1}: [${_0x4861f3.id}] ${String(_0x4861f3.name || "").slice(0, 75)}`).join("\n");
    const _0x1fc243 = `SO SÁNH TRỰC QUAN HÌNH ẢNH SẢN PHẨM ĐỂ TRÁNH VI PHẠM TIKTOK SHOP (KHÔNG DỰNG ẢNH/VIDEO):
- ẢNH 1: Là ẢNH SẢN PHẨM GỐC ĐÃ DÙNG ĐỂ RENDER VIDEO (hoặc khung hình thực tế trích xuất từ video).
- ${_0x4ed9e5.length === 1 ? "ẢNH 2" : `CÁC ẢNH 2..${_0x4ed9e5.length + 1}`}: Là bảng ảnh thật các sản phẩm ĐANG CÒN HÀNG trong Giỏ hàng Showcase TikTok Shop, mỗi ô có nhãn số màu vàng từ #1 đến #${_0xa45b39.length}.

DANH SÁCH MÃ SHOWCASE TƯƠNG ỨNG:
${_0x55f87e}
${_0x5b7be9.promptHint ? `
Ngữ cảnh video gốc: ${String(_0x5b7be9.promptHint).slice(0, 200)}` : ""}
${_0x6297d ? `
Caption video: ${String(_0x6297d).slice(0, 220)}` : ""}

NHIỆM VỤ BẮT BUỘC:
Hãy nhìn thật kỹ KẾT CẤU, KIỂU DÁNG, CỔ ÁO, TAY ÁO, MÀU SẮC, HỌA TIẾT/CHỮ IN, THẮT LƯNG, CHẤT LIỆU và QUẦN/VÁY ĐI KÈM ở ẢNH 1, rồi so khớp trực tiếp với TỪNG Ô #1..#${_0xa45b39.length}:
1. KHÔNG dùng từ khóa chung chung để đoán (ví dụ tên có chữ "pijama", "kẻ sọc", "váy xòe" nhưng ảnh khác màu/họa tiết/kiểu dáng thì VẪN LÀ SAI).
2. Chỉ trả về matchedIndex = <số ô> và isExactSameProduct = true khi sản phẩm trong ô #k THỰC SỰ LÀ CÙNG MỘT MẪU SẢN PHẨM với ẢNH 1 (cho phép khác người mẫu hoặc góc chụp miễn đúng cùng một sản phẩm đó).
3. Nếu KHÔNG CÓ ô nào trùng khớp đúng sản phẩm trong ẢNH 1, BẮT BUỘC trả về matchedIndex = null và isExactSameProduct = false.
4. TUYỆT ĐỐI không gọi công cụ tạo ảnh hay tạo video.

TRẢ VỀ DUY NHẤT 1 JSON THUẦN:
{"matchedIndex": <số nguyên hoặc null>, "isExactSameProduct": <true|false>, "confidence": <0-100>, "productVisualName": "<mô tả ngắn gọn sản phẩm thật nhìn thấy ở Ảnh 1>", "reason": "<nêu rõ chi tiết hình ảnh khớp hoặc tại sao không có mẫu nào khớp>"}`;
    const _0x1d1e7c = String(this.store.settings?.geminiApiKey || "").trim();
    const _0x49ce9d = String(this.store.settings?.geminiModel || "gemini-2.5-flash").trim();
    if (_0x1d1e7c) {
      try {
        const _0x4912b4 = [{
          text: _0x1fc243
        }, {
          inlineData: {
            mimeType: _0x29da39.mime || "image/jpeg",
            data: _0x29da39.b64
          }
        }, ..._0x4ed9e5.map(_0x2ecb55 => ({
          inlineData: {
            mimeType: _0x2ecb55.mime || "image/jpeg",
            data: _0x2ecb55.b64
          }
        }))];
        const _0xe14d6d = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(_0x49ce9d)}:generateContent?key=${encodeURIComponent(_0x1d1e7c)}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            contents: [{
              parts: _0x4912b4
            }],
            generationConfig: {
              temperature: 0.1
            }
          }),
          signal: AbortSignal.timeout(25000)
        });
        const _0x408ba7 = await _0xe14d6d.json().catch(() => ({}));
        if (_0xe14d6d.ok) {
          const _0x41ea5c = (_0x408ba7.candidates?.[0]?.content?.parts || []).map(_0x4fc1d0 => _0x4fc1d0.text || "").join("\n");
          const _0x1ed0ad = parseVisualMatchResponse(_0x41ea5c, _0xa45b39);
          if (_0x1ed0ad) {
            return _0x1ed0ad;
          }
        }
      } catch (_0xa3861a) {}
    }
    const _0x46d022 = (this.store.listAccounts() || []).filter(_0x42df70 => _0x42df70.status === "live" || _0x42df70.status === "active");
    if (_0x46d022.length > 0 && this.engine && typeof this.engine.chatCompletion === "function") {
      try {
        const _0x4f4864 = await this.engine.chatCompletion({
          prompt: _0x1fc243,
          model: "muse-spark",
          referenceImages: [{
            b64: _0x29da39.b64,
            mime: _0x29da39.mime || "image/jpeg",
            name: _0x29da39.name || "video_product.jpg"
          }, ..._0x4ed9e5.map(_0xbbef43 => ({
            b64: _0xbbef43.b64,
            mime: _0xbbef43.mime || "image/jpeg",
            name: _0xbbef43.name
          }))]
        });
        const _0x35f910 = parseVisualMatchResponse(_0x4f4864?.text || "", _0xa45b39);
        if (_0x35f910) {
          return _0x35f910;
        }
      } catch (_0x3e2c55) {
        this.log(`Lưu ý so khớp ảnh trên Muse Vision: ${_0x3e2c55.message}`);
      }
    }
    return null;
  }
  async _selectProductViaAi(_0x36dc7b = [], _0xf94fab = {}, _0x36e3a4 = "") {
    const _0x2c3451 = _0x36dc7b.filter(_0x1d277c => _0x1d277c.inStock && _0x1d277c.id);
    if (_0x2c3451.length <= 1) {
      return null;
    }
    const _0xcb5e9b = _0x2c3451.slice(0, 80).map(_0x4adb27 => `- ${_0x4adb27.id} | ${String(_0x4adb27.name || "").slice(0, 110)}`).join("\n");
    const _0x3215c0 = [_0xf94fab.productKeyword ? `Từ khóa: ${_0xf94fab.productKeyword}` : "", _0xf94fab.promptHint ? `Prompt: ${_0xf94fab.promptHint}` : "", _0xf94fab.productDisplayName ? `Tên giỏ gợi ý: ${_0xf94fab.productDisplayName}` : "", _0x36e3a4 ? `Mô tả video: ${String(_0x36e3a4).slice(0, 320)}` : ""].filter(Boolean).join("\n");
    const _0xd1487c = `Bạn là trợ lý TikTok Shop. Hãy chọn ĐÚNG 1 ID sản phẩm phù hợp nhất với video dưới đây từ danh sách Showcase thật (nếu không trùng tên tuyệt đối, chọn món sát phong cách/kiểu dáng nhất):
${_0x3215c0}

DANH SÁCH SẢN PHẨM CÒN HÀNG TRONG SHOWCASE:
${_0xcb5e9b}

TRẢ VỀ ĐÚNG JSON THUẦN:
{"productId": "<id>", "reason": "<lý do ngắn dưới 15 từ>"}`;
    const _0x3a3797 = _0x3f4d8e => {
      const _0x1b1436 = String(_0x3f4d8e || "").replace(/```json/gi, "").replace(/```/g, "").trim();
      const _0x55a3c8 = _0x1b1436.indexOf("{");
      const _0x30e062 = _0x1b1436.lastIndexOf("}");
      if (_0x55a3c8 >= 0 && _0x30e062 > _0x55a3c8) {
        const _0x2681c0 = JSON.parse(_0x1b1436.slice(_0x55a3c8, _0x30e062 + 1));
        const _0x1cddc7 = String(_0x2681c0.productId || "").trim();
        const _0x3ae902 = _0x2c3451.find(_0x517af5 => _0x517af5.id === _0x1cddc7);
        if (_0x3ae902) {
          return {
            product: _0x3ae902,
            reason: String(_0x2681c0.reason || "").trim()
          };
        }
      }
      return null;
    };
    const _0x3bb03a = String(this.store.settings?.geminiApiKey || "").trim();
    const _0x18777f = String(this.store.settings?.geminiModel || "gemini-2.5-flash").trim();
    if (_0x3bb03a) {
      try {
        const _0x4eccc5 = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(_0x18777f)}:generateContent?key=${encodeURIComponent(_0x3bb03a)}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: _0xd1487c
              }]
            }],
            generationConfig: {
              temperature: 0.1
            }
          }),
          signal: AbortSignal.timeout(15000)
        });
        const _0x5708bf = await _0x4eccc5.json().catch(() => ({}));
        if (_0x4eccc5.ok) {
          const _0x56c604 = (_0x5708bf.candidates?.[0]?.content?.parts || []).map(_0x398aa6 => _0x398aa6.text || "").join("\n");
          const _0x44722c = _0x3a3797(_0x56c604);
          if (_0x44722c) {
            return _0x44722c;
          }
        }
      } catch (_0xfe5af5) {}
    }
    const _0x5e5eac = (this.store.listAccounts() || []).filter(_0x392116 => _0x392116.status === "live" || _0x392116.status === "active");
    if (_0x5e5eac.length > 0 && this.engine && typeof this.engine.chatCompletion === "function") {
      try {
        const _0x1b9c3d = await this.engine.chatCompletion({
          prompt: _0xd1487c,
          model: "muse-spark"
        });
        const _0x16f1cf = _0x3a3797(_0x1b9c3d?.text || "");
        if (_0x16f1cf) {
          return _0x16f1cf;
        }
      } catch (_0x524b18) {}
    }
    return null;
  }
  async _attachProductCart(_0x19bd86, _0x43d489, _0x2097c0 = "") {
    const _0x3bb5c4 = parseProductTarget(_0x43d489.productKeyword, _0x43d489.productId);
    const _0x1fdb81 = ["matched", "manual"].includes(_0x43d489.matchStatus) && Boolean(_0x43d489.matchedProductId || _0x43d489.productId) && (!String(_0x43d489.productKeyword || "").trim() || _0x3bb5c4.productId === String(_0x43d489.matchedProductId || _0x43d489.productId).trim());
    const _0x452259 = _0x3bb5c4.productId || (_0x1fdb81 ? String(_0x43d489.matchedProductId || _0x43d489.productId).trim() : "");
    const _0x36e5c1 = _0x3bb5c4.searchKeyword;
    const _0x55e722 = !_0x452259 && !_0x36e5c1 ? deriveAutoSearchKeyword(_0x43d489, _0x2097c0) : "";
    const _0x238837 = _0x36e5c1 || _0x55e722;
    const _0x1c9589 = _0x452259 || _0x36e5c1;
    const _0x4f35f2 = [_0x452259, _0x36e5c1, _0x55e722, _0x43d489.productDisplayName, _0x2097c0, _0x43d489.promptHint].filter(Boolean).join(" ");
    let _0x2b1b8e = normalizeCartDisplayName(_0x43d489.customCartName ? _0x43d489.productDisplayName : "", (_0x1fdb81 && _0x43d489.matchedProductName ? _0x43d489.matchedProductName : "") || _0x238837 || (!/^\d{10,}/.test(String(_0x43d489.title || "")) ? _0x43d489.title : "") || "Sản phẩm chính hãng");
    let _0x5d763b = !_0x452259 && this.store && typeof this.store.resolveProductRefForVideo === "function" ? this.store.resolveProductRefForVideo(_0x43d489.filename, _0x43d489) : null;
    if (!_0x452259 && (!_0x5d763b || !_0x5d763b.b64)) {
      _0x5d763b = await this._captureVideoProductFrame(_0x19bd86);
    }
    if (!_0x452259 && _0x5d763b && _0x5d763b.b64) {
      this.log(`🖼 Lấy ảnh gốc render video (${_0x5d763b.sourceLabel || _0x5d763b.name}) để so khớp trực tiếp sản phẩm Showcase...`);
    } else if (_0x1fdb81 && _0x452259) {
      this.log(`✅ Dùng sản phẩm Showcase đã kiểm tra trước [${_0x452259}]: ${String(_0x43d489.matchedProductName || _0x2b1b8e).slice(0, 60)}`);
    }
    const _0x2fec8b = await _0x19bd86.evaluate("(() => {\n      const anchor = document.querySelector('div[data-e2e=\"anchor_container\"]');\n      let btn = anchor ? Array.from(anchor.querySelectorAll('button')).find(b => !b.disabled) : null;\n      if (!btn) {\n        const lbl = Array.from(document.querySelectorAll('span, div, p, label')).find(\n          e => e.children.length === 0 && /^(thêm\\s*liên\\s*kết|add\\s*link|add\\s*product|thêm\\s*sản\\s*phẩm)$/i.test((e.innerText || '').trim())\n        );\n        let box = lbl;\n        for (let i = 0; i < 6 && box; i += 1) {\n          const found = Array.from(box.querySelectorAll('button')).find(b => /^(thêm|add|\\+\\s*thêm|\\+\\s*add|thêm\\s*liên\\s*kết)$/i.test((b.innerText || '').trim()));\n          if (found) { btn = found; break; }\n          box = box.parentElement;\n        }\n      }\n      if (!btn) {\n        btn = document.querySelector('[data-e2e*=\"add_link\"], [data-e2e*=\"add-link\"]');\n      }\n      if (!btn) return null;\n      btn.scrollIntoView({ block: 'center' });\n      btn.click();\n      const r = btn.getBoundingClientRect();\n      return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };\n    })()");
    if (!_0x2fec8b) {
      throw new Error("Không thấy nút 'Thêm liên kết / Giỏ hàng' trên tài khoản TikTok này (Kiểm tra tài khoản đã bật TikTok Shop Showcase chưa).");
    }
    await sleep(900);
    const _0x4d27b4 = await _0x19bd86.evaluate("Boolean(document.querySelector('.product-selector-modal'))").catch(() => false);
    if (!_0x4d27b4) {
      await _0x19bd86.evaluate("(() => {\n        // Check if dropdown has \"Sản phẩm\" / \"Product\"\n        const menuItem = Array.from(document.querySelectorAll('[role=\"menuitem\"], [role=\"option\"]')).find(el => {\n          const r = el.getBoundingClientRect();\n          if (r.width < 20 || r.height < 16) return false;\n          return /^(sản\\s*phẩm|product|tiktok\\s*shop\\s*product|trưng\\s*bày|showcase)$/i.test((el.innerText || '').trim());\n        });\n        if (menuItem) {\n          menuItem.click();\n          return 'menuitem';\n        }\n        // Check modal step 1 (\"Thêm liên kết\" -> \"Loại liên kết: Sản phẩm\" -> Click \"Tiếp\")\n        const dialogs = Array.from(document.querySelectorAll('[role=\"dialog\"], .TUXModal, .common-modal'));\n        const top = dialogs[dialogs.length - 1];\n        if (top) {\n          const nextBtn = Array.from(top.querySelectorAll('button')).find(b => !b.disabled && /^(tiếp|tiếp\\s*theo|next)$/i.test((b.innerText || '').trim()));\n          if (nextBtn) {\n            nextBtn.click();\n            return 'modal_next';\n          }\n        }\n        return 'none';\n      })()");
      await sleep(1800);
    }
    const _0x3dc5d0 = process.platform === "darwin" ? 4 : 2;
    const _0x3e4000 = async _0x208277 => {
      const _0x345b4f = await _0x19bd86.evaluate("(() => {\n        const modal = document.querySelector('.product-selector-modal') ||\n          Array.from(document.querySelectorAll('[role=\"dialog\"], .TUXModal')).pop() ||\n          document;\n        const inputs = Array.from(modal.querySelectorAll('input[type=\"text\"], input[type=\"search\"], input:not([type])'));\n        const inp = modal.querySelector('input[placeholder*=\"Tìm kiếm\" i], input[placeholder*=\"Search\" i]') ||\n          inputs.find(i => {\n            const r = i.getBoundingClientRect();\n            if (r.width < 60 || r.height < 16) return false;\n            const ph = (i.placeholder || i.getAttribute('aria-label') || '').toLowerCase();\n            return ph.includes('tìm') || ph.includes('search') || ph.includes('id') || ph.includes('sản phẩm') || ph.includes('product');\n          });\n        if (!inp) return null;\n        inp.focus();\n        inp.select && inp.select();\n        const r = inp.getBoundingClientRect();\n        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };\n      })()");
      if (!_0x345b4f) {
        return false;
      }
      await this._mouseClickAt(_0x19bd86, _0x345b4f);
      await _0x19bd86.send("Input.dispatchKeyEvent", {
        type: "keyDown",
        modifiers: _0x3dc5d0,
        key: "a",
        code: "KeyA",
        windowsVirtualKeyCode: 65
      });
      await _0x19bd86.send("Input.dispatchKeyEvent", {
        type: "keyUp",
        modifiers: _0x3dc5d0,
        key: "a",
        code: "KeyA",
        windowsVirtualKeyCode: 65
      });
      await _0x19bd86.send("Input.dispatchKeyEvent", {
        type: "keyDown",
        key: "Backspace",
        code: "Backspace",
        windowsVirtualKeyCode: 8
      });
      await _0x19bd86.send("Input.dispatchKeyEvent", {
        type: "keyUp",
        key: "Backspace",
        code: "Backspace",
        windowsVirtualKeyCode: 8
      });
      if (_0x208277) {
        await _0x19bd86.send("Input.insertText", {
          text: _0x208277
        });
      }
      await _0x19bd86.send("Input.dispatchKeyEvent", {
        type: "keyDown",
        key: "Enter",
        code: "Enter",
        windowsVirtualKeyCode: 13
      });
      await _0x19bd86.send("Input.dispatchKeyEvent", {
        type: "keyUp",
        key: "Enter",
        code: "Enter",
        windowsVirtualKeyCode: 13
      });
      await sleep(1700);
      return true;
    };
    const _0x5c04bc = async (_0x4bebe6, _0x43080d, _0x11d5b1) => _0x19bd86.evaluate(`((kwStr, targetId, ctxStr) => {
        const fold = (s) => String(s || '')
          .normalize('NFD')
          .replace(/[\\u0300-\\u036f]/g, '')
          .replace(/đ/g, 'd')
          .replace(/Đ/g, 'D')
          .toLowerCase();
        const modal = document.querySelector('.product-selector-modal') ||
          Array.from(document.querySelectorAll('[role="dialog"], .TUXModal')).pop() ||
          document;
        let rows = Array.from(modal.querySelectorAll('tr.product-tb-row, tbody tr, [role="row"]'))
          .filter(r => r.querySelector('.TUXRadio, .TUXRadioStandalone, input[type="radio"], input[type="checkbox"], button'));
        if (!rows.length) {
          rows = Array.from(modal.querySelectorAll('div[class*="product" i], div[class*="item" i]'))
            .filter(r => r.querySelector('input[type="radio"], input[type="checkbox"], button'));
        }
        if (!rows.length) return { ok: false, count: 0, reason: 'Không thấy danh sách sản phẩm trong Giỏ hàng Showcase' };

        const stopWords = new Set(['nay', 'mac', 'len', 'xiu', 'luon', 'san', 'pham', 'sale', 'hoi', 'cuc', 'sieu', 'dep', 'xinh', 'nha', 'ngay', 'keo', 'het', 'chon', 'link', 'cho', 'voi', 'cua']);
        const kwTokens = fold(kwStr).split(/[^a-z0-9]+/).filter(w => w.length >= 2 && !stopWords.has(w));
        const ctxTokens = Array.from(new Set(fold(ctxStr).split(/[^a-z0-9]+/).filter(w => w.length >= 2 && !stopWords.has(w))));

        let bestRow = null;
        let bestScore = -99999;
        const activeRows = rows.filter(r => {
          const inp = r.querySelector('input[type="radio"], input[type="checkbox"]');
          const dis = Boolean(inp && inp.disabled);
          const outOfStock = /hết\\s*hàng|không\\s*khả\\s*dụng|out\\s*of\\s*stock|unavailable/i.test(r.innerText || '');
          return !dis && !outOfStock;
        });
        const pool = activeRows.length > 0 ? activeRows : rows;

        for (const r of pool) {
          const rawTxt = (r.innerText || '') + ' ' + (r.getAttribute('data-id') || '') + ' ' + (r.innerHTML || '').slice(0, 400);
          const fTxt = fold(rawTxt);
          let score = 0;
          if (targetId && rawTxt.includes(targetId)) score += 2000;
          if (kwStr && fTxt.includes(fold(kwStr))) score += 250;
          for (const tk of kwTokens) {
            if (fTxt.includes(tk)) score += 45;
          }
          for (const tk of ctxTokens) {
            if (fTxt.includes(tk)) score += 18;
          }
          if (score > bestScore) {
            bestScore = score;
            bestRow = r;
          }
        }

        if (!bestRow) bestRow = pool[0];
        bestRow.scrollIntoView({ block: 'center' });
        const targetClickEl =
          bestRow.querySelector('.TUXRadio, .TUXRadioStandalone, input[type="radio"], input[type="checkbox"]') ||
          bestRow;
        const rect = targetClickEl.getBoundingClientRect();
        return {
          ok: true,
          count: rows.length,
          score: bestScore,
          matchedText: (bestRow.querySelector('.product-name')?.innerText || bestRow.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 80),
          coords: rect.width > 0 ? { x: Math.round(rect.left + rect.width / 2), y: Math.round(rect.top + rect.height / 2) } : null,
        };
      })(${JSON.stringify(_0x238837)}, ${JSON.stringify(_0x452259)}, ${JSON.stringify(_0x4f35f2)})`);
    let _0x742b20 = null;
    const _0x1924b6 = await this._collectShowcaseCatalog(_0x19bd86, _0x43d489.accountId || "").catch(() => []);
    const _0x176a84 = async () => _0x19bd86.evaluate("(() => {\n        const m = document.querySelector('.product-selector-modal') || document;\n        return Array.from(m.querySelectorAll('tr.product-tb-row')).map(tr => {\n          const name = tr.querySelector('.product-name')?.innerText?.trim() || '';\n          const txt = tr.innerText || '';\n          const idMatch = txt.match(/\\b(17\\d{15,20})\\b/);\n          const id = idMatch ? idMatch[1] : (tr.getAttribute('data-id') || '');\n          const stMatch = txt.match(/(Đang hoạt động|Hết hàng|Không khả dụng|Active|Out of stock|Unavailable)/i);\n          const status = stMatch ? stMatch[1] : '';\n          const inp = tr.querySelector('input[type=\"radio\"], input[type=\"checkbox\"]');\n          const inStock = !Boolean(inp && inp.disabled) && !/hết\\s*hàng|không\\s*khả\\s*dụng|out\\s*of\\s*stock|unavailable/i.test(txt);\n          const img = tr.querySelector('img');\n          const imgSrc = img?.src || img?.getAttribute('data-src') || '';\n          return { id, name: name || txt.replace(/\\s+/g, ' ').trim().slice(0, 140), status, inStock, imgSrc };\n        });\n      })()").catch(() => []);
    const _0x24aa6f = async () => {
      await _0x19bd86.evaluate("(() => {\n        const modal = document.querySelector('.product-selector-modal') ||\n          Array.from(document.querySelectorAll('[role=\"dialog\"], .TUXModal')).pop();\n        if (!modal) return;\n        const cancelBtn = Array.from(modal.querySelectorAll('button')).find(b =>\n          /^(hủy|huỷ|đóng|cancel|close)$/i.test((b.innerText || b.getAttribute('aria-label') || '').trim())\n        ) || modal.querySelector('[aria-label*=\"close\" i], [aria-label*=\"đóng\" i], .TUXModal-close-icon');\n        if (cancelBtn) cancelBtn.click();\n      })()").catch(() => {});
      await sleep(350);
    };
    if (_0x1924b6.length > 0) {
      if (_0x452259) {
        _0x742b20 = _0x1924b6.find(_0x115dfa => _0x115dfa.id === _0x452259) || null;
      }
      if (!_0x742b20 && _0x5d763b && _0x5d763b.b64) {
        let _0x140467 = await this._selectProductByVisualMatch(_0x19bd86, _0x1924b6, _0x5d763b, _0x43d489, _0x2097c0).catch(() => null);
        if (_0x140467 && _0x140467.ran && !_0x140467.matched && _0x1924b6.length >= 85) {
          const _0x5cb72c = foldVietnamese(_0x140467.productVisualName || _0x238837 || "").split(/\s+/).filter(_0x105315 => _0x105315.length >= 3);
          const _0x227d10 = Array.from(new Set([_0x140467.productVisualName, _0x238837, _0x5cb72c.slice(0, 2).join(" ")].filter(Boolean))).slice(0, 2);
          const _0x1ff872 = new Set(_0x1924b6.map(_0xd674b6 => _0xd674b6.id || _0xd674b6.name));
          const _0x29ca9e = [];
          for (const _0x472cd8 of _0x227d10) {
            await _0x3e4000(_0x472cd8);
            const _0x33b16b = await _0x176a84();
            for (const _0x54e997 of _0x33b16b) {
              const _0x47db55 = _0x54e997.id || _0x54e997.name;
              if (_0x47db55 && !_0x1ff872.has(_0x47db55)) {
                _0x1ff872.add(_0x47db55);
                const _0xfa873f = {
                  page: 99,
                  ..._0x54e997
                };
                _0x1924b6.push(_0xfa873f);
                _0x29ca9e.push(_0xfa873f);
              }
            }
          }
          if (_0x29ca9e.length > 0) {
            const _0x4fdb52 = await this._selectProductByVisualMatch(_0x19bd86, _0x29ca9e, _0x5d763b, _0x43d489, _0x2097c0).catch(() => null);
            if (_0x4fdb52) {
              _0x140467 = _0x4fdb52;
            }
          }
        }
        if (_0x140467 && _0x140467.matched && _0x140467.product) {
          _0x742b20 = _0x140467.product;
          this.log(`🎯 ẢNH GỐC KHỚP SHOWCASE [${_0x742b20.id}] (${_0x140467.confidence}%): ${String(_0x742b20.name).slice(0, 70)} — ${_0x140467.reason}`);
        } else if (_0x140467 && _0x140467.ran && !_0x140467.matched) {
          await _0x24aa6f();
          throw new Error(`🛡 DỪNG GẮN GIỎ ĐỂ TRÁNH VI PHẠM TIKTOK SHOP: Sản phẩm trong ảnh gốc video (${_0x140467.productVisualName || _0x43d489.title || "chưa xác định"}) KHÔNG khớp với bất kỳ sản phẩm còn hàng nào trong Showcase (${_0x140467.reason || "khác kiểu dáng/màu sắc/họa tiết"}). Hãy thêm đúng sản phẩm này vào Trưng bày TikTok Shop hoặc điền đúng ID SP rồi thử lại!`);
        }
      }
      if (!_0x742b20) {
        const _0x40a3e9 = _0x1c9589 ? {
          ..._0x43d489,
          productKeyword: _0x1c9589
        } : _0x43d489;
        const _0x17c6cf = rankShowcaseProducts(_0x1924b6, _0x40a3e9, _0x2097c0);
        if (!_0x1c9589) {
          const _0x94d786 = await this._selectProductViaAi(_0x1924b6, _0x43d489, _0x2097c0).catch(() => null);
          if (_0x94d786 && _0x94d786.product) {
            _0x742b20 = _0x94d786.product;
            this.log(`🤖 AI Showcase chọn [${_0x742b20.id}] (${_0x94d786.reason || "khớp mô tả"}): ${String(_0x742b20.name).slice(0, 70)}`);
          } else if (_0x17c6cf.length > 0) {
            _0x742b20 = _0x17c6cf[0];
            this.log(`🎯 IDF Showcase chọn [${_0x742b20.id}] (score=${_0x742b20.score}): ${String(_0x742b20.name).slice(0, 70)}`);
          }
        } else if (_0x17c6cf.length > 0 && _0x17c6cf[0].score > 0) {
          _0x742b20 = _0x17c6cf[0];
        }
      }
    }
    if (_0x742b20 && _0x742b20.id) {
      await _0x3e4000(_0x742b20.id);
    } else if (_0x1c9589) {
      await _0x3e4000(_0x1c9589);
    } else {
      await _0x3e4000("");
    }
    let _0x3b8700 = await _0x5c04bc(_0x742b20?.name || _0x238837, _0x742b20?.id || _0x452259, _0x4f35f2);
    if (!_0x3b8700.ok && (_0x742b20?.id || _0x1c9589)) {
      const _0x4678f4 = _0x742b20?.name ? String(_0x742b20.name).split(/\s+/).slice(0, 4).join(" ") : !_0x452259 && _0x36e5c1 ? _0x36e5c1.split(/\s+/).slice(0, 2).join(" ") : "";
      if (_0x4678f4 && _0x4678f4 !== _0x1c9589) {
        await _0x3e4000(_0x4678f4);
        _0x3b8700 = await _0x5c04bc(_0x742b20?.name || _0x4678f4, _0x742b20?.id || _0x452259, _0x4f35f2);
      }
      if (!_0x3b8700.ok) {
        await _0x3e4000("");
        if (_0x742b20 && _0x742b20.page > 1 && _0x742b20.page <= 15) {
          for (let _0x211cff = 1; _0x211cff < _0x742b20.page; _0x211cff += 1) {
            const _0x4a6043 = await _0x19bd86.evaluate("(() => {\n              const a = document.querySelector('.product-selector-modal .tiktok-pagination-item-right-arrow');\n              if (!a || a.classList.contains('tiktok-pagination-item-disabled')) return null;\n              const r = a.getBoundingClientRect();\n              return r.width > 0 ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null;\n            })()").catch(() => null);
            if (!_0x4a6043) {
              break;
            }
            await this._mouseClickAt(_0x19bd86, _0x4a6043);
            await sleep(600);
          }
        }
        _0x3b8700 = await _0x5c04bc(_0x742b20?.name || _0x238837, _0x742b20?.id || _0x452259, _0x4f35f2);
      }
    }
    if (!_0x3b8700 || !_0x3b8700.ok || !_0x3b8700.coords) {
      throw new Error(_0x3b8700?.reason || "Không chọn được sản phẩm trong Showcase TikTok Shop.");
    }
    await this._mouseClickAt(_0x19bd86, _0x3b8700.coords);
    await sleep(650);
    const _0x1e5ca3 = await _0x19bd86.evaluate("(() => {\n      const modal = document.querySelector('.product-selector-modal') ||\n        Array.from(document.querySelectorAll('[role=\"dialog\"], .TUXModal')).pop();\n      if (!modal) return false;\n      const btns = Array.from(modal.querySelectorAll('button')).filter(b => !b.disabled && b.getAttribute('aria-disabled') !== 'true');\n      const nextBtn = btns.reverse().find(b => /^(tiếp|tiếp\\s*theo|next|thêm|add)$/i.test((b.innerText || '').trim()));\n      if (!nextBtn) return false;\n      nextBtn.click();\n      return true;\n    })()");
    if (!_0x1e5ca3) {
      throw new Error("Đã chọn sản phẩm nhưng nút 'Tiếp' vẫn bị khóa — kiểm tra lại sản phẩm trong Showcase.");
    }
    if (!_0x43d489.customCartName && _0x742b20 && _0x742b20.name) {
      const _0x122247 = normalizeCartDisplayName(_0x742b20.name, _0x2b1b8e);
      if (_0x122247) {
        _0x2b1b8e = _0x122247;
      }
    }
    this.log(`🛒 Đã chọn SP Showcase (score=${_0x3b8700.score}): ${_0x3b8700.matchedText || _0x742b20?.name || _0x238837}`);
    await sleep(1100);
    const _0xb078a6 = await _0x19bd86.evaluate("(() => {\n      const dialogs = Array.from(document.querySelectorAll('[role=\"dialog\"], .TUXModal, div[class*=\"common-modal\"]'))\n        .filter(d => d.getBoundingClientRect().width > 120 && d.getBoundingClientRect().height > 80);\n      const renameModal = dialogs.find(d => /hiển\\s*thị|display\\s*on|30\\/30/i.test(d.innerText || '')) ||\n        dialogs.find(d => d.querySelector('input[type=\"text\"], input:not([type]), textarea'));\n      if (!renameModal) return null;\n      const inputs = Array.from(renameModal.querySelectorAll('input[type=\"text\"], input:not([type]), textarea'))\n        .filter(inp => inp.type !== 'radio' && inp.type !== 'checkbox');\n      const nameInput = inputs.find(inp => {\n        const r = inp.getBoundingClientRect();\n        if (r.width < 60 || r.height < 16) return false;\n        const ph = (inp.placeholder || inp.getAttribute('aria-label') || '').toLowerCase();\n        return !ph.includes('tìm') && !ph.includes('search') && inp.type !== 'search';\n      });\n      if (!nameInput) return null;\n      nameInput.focus();\n      nameInput.select && nameInput.select();\n      const r = nameInput.getBoundingClientRect();\n      return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };\n    })()");
    let _0x18f303 = _0x2b1b8e;
    if (_0xb078a6 && _0x2b1b8e) {
      await this._mouseClickAt(_0x19bd86, _0xb078a6);
      await _0x19bd86.send("Input.dispatchKeyEvent", {
        type: "keyDown",
        modifiers: _0x3dc5d0,
        key: "a",
        code: "KeyA",
        windowsVirtualKeyCode: 65
      });
      await _0x19bd86.send("Input.dispatchKeyEvent", {
        type: "keyUp",
        modifiers: _0x3dc5d0,
        key: "a",
        code: "KeyA",
        windowsVirtualKeyCode: 65
      });
      await _0x19bd86.send("Input.dispatchKeyEvent", {
        type: "keyDown",
        key: "Backspace",
        code: "Backspace",
        windowsVirtualKeyCode: 8
      });
      await _0x19bd86.send("Input.dispatchKeyEvent", {
        type: "keyUp",
        key: "Backspace",
        code: "Backspace",
        windowsVirtualKeyCode: 8
      });
      await _0x19bd86.send("Input.insertText", {
        text: _0x18f303
      });
      await sleep(350);
      const _0x10716d = await _0x19bd86.evaluate("(() => {\n        const dialogs = Array.from(document.querySelectorAll('[role=\"dialog\"], .TUXModal, div[class*=\"common-modal\"]'))\n          .filter(d => d.getBoundingClientRect().width > 120 && /hiển\\s*thị|display\\s*on|\\/30/i.test(d.innerText || ''));\n        const m = dialogs[dialogs.length - 1];\n        const btn = m && Array.from(m.querySelectorAll('button')).find(b => /^(thêm|add|xác\\s*nhận|confirm)$/i.test((b.innerText || '').trim()));\n        return Boolean(btn && (btn.disabled || btn.getAttribute('aria-disabled') === 'true'));\n      })()").catch(() => false);
      if (_0x10716d) {
        _0x18f303 = normalizeCartDisplayName(_0x2b1b8e.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "").trim(), "San pham hot");
        await this._mouseClickAt(_0x19bd86, _0xb078a6);
        await _0x19bd86.send("Input.dispatchKeyEvent", {
          type: "keyDown",
          modifiers: _0x3dc5d0,
          key: "a",
          code: "KeyA",
          windowsVirtualKeyCode: 65
        });
        await _0x19bd86.send("Input.dispatchKeyEvent", {
          type: "keyUp",
          modifiers: _0x3dc5d0,
          key: "a",
          code: "KeyA",
          windowsVirtualKeyCode: 65
        });
        await _0x19bd86.send("Input.dispatchKeyEvent", {
          type: "keyDown",
          key: "Backspace",
          code: "Backspace",
          windowsVirtualKeyCode: 8
        });
        await _0x19bd86.send("Input.dispatchKeyEvent", {
          type: "keyUp",
          key: "Backspace",
          code: "Backspace",
          windowsVirtualKeyCode: 8
        });
        await _0x19bd86.send("Input.insertText", {
          text: _0x18f303
        });
        await sleep(300);
      }
    }
    const _0x5eaaca = await _0x19bd86.evaluate("(() => {\n      const dialogs = Array.from(document.querySelectorAll('[role=\"dialog\"], .TUXModal, div[class*=\"common-modal\"]'))\n        .filter(d => d.getBoundingClientRect().width > 120 && !d.classList.contains('no-mask-modal'));\n      const scope = dialogs.find(d => /hiển\\s*thị|display\\s*on|\\/30/i.test(d.innerText || '')) || dialogs[dialogs.length - 1];\n      if (!scope) return null;\n      const btns = Array.from(scope.querySelectorAll('button')).filter(b => !b.disabled && b.getAttribute('aria-disabled') !== 'true');\n      const confirmBtn = btns.reverse().find(b => /^(thêm|add|xác\\s*nhận|confirm|xong|done|lưu|save)$/i.test((b.innerText || '').trim()));\n      if (!confirmBtn) return null;\n      const r = confirmBtn.getBoundingClientRect();\n      return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };\n    })()");
    if (_0x5eaaca) {
      await this._mouseClickAt(_0x19bd86, _0x5eaaca);
    }
    let _0x129f37 = false;
    let _0x486ee9 = false;
    for (let _0xe634c5 = 0; _0xe634c5 < 9; _0xe634c5 += 1) {
      await sleep(500);
      const _0x3ec422 = await _0x19bd86.evaluate("(() => {\n        const renameModal = Array.from(document.querySelectorAll('[role=\"dialog\"], .TUXModal'))\n          .find(d => d.getBoundingClientRect().width > 120 && !d.classList.contains('no-mask-modal'));\n        const modalTxt = renameModal ? (renameModal.innerText || '') : '';\n        const hasProhibitedErr = /bị\\s*cấm|không\\s*hợp\\s*lệ|prohibited|not\\s*allowed|banned/i.test(modalTxt);\n        const anchorTxt = (document.querySelector('div[data-e2e=\"anchor_container\"]')?.innerText || '').trim();\n        return {\n          renameStill: Boolean(renameModal),\n          hasProhibitedErr,\n          anchorHasProduct: anchorTxt.length > 22 && !/^thêm liên kết\\s+thêm$/i.test(anchorTxt.replace(/\\s+/g, ' ')),\n        };\n      })()").catch(() => ({}));
      if (!_0x3ec422.renameStill && _0x3ec422.anchorHasProduct) {
        _0x129f37 = true;
        break;
      }
      if (_0x3ec422.renameStill && (_0x3ec422.hasProhibitedErr || _0xe634c5 === 4) && !_0x486ee9 && _0xb078a6 && _0x5eaaca) {
        _0x486ee9 = true;
        _0x18f303 = normalizeCartDisplayName(_0x3b8700.matchedText, "Sản Phẩm Chính Hãng");
        this.log(`Tên giỏ hàng có từ TikTok hạn chế — tự đổi sang tên chuẩn Showcase: "${_0x18f303}"`);
        await this._mouseClickAt(_0x19bd86, _0xb078a6);
        await _0x19bd86.send("Input.dispatchKeyEvent", {
          type: "keyDown",
          modifiers: _0x3dc5d0,
          key: "a",
          code: "KeyA",
          windowsVirtualKeyCode: 65
        });
        await _0x19bd86.send("Input.dispatchKeyEvent", {
          type: "keyUp",
          modifiers: _0x3dc5d0,
          key: "a",
          code: "KeyA",
          windowsVirtualKeyCode: 65
        });
        await _0x19bd86.send("Input.dispatchKeyEvent", {
          type: "keyDown",
          key: "Backspace",
          code: "Backspace",
          windowsVirtualKeyCode: 8
        });
        await _0x19bd86.send("Input.dispatchKeyEvent", {
          type: "keyUp",
          key: "Backspace",
          code: "Backspace",
          windowsVirtualKeyCode: 8
        });
        await _0x19bd86.send("Input.insertText", {
          text: _0x18f303
        });
        await sleep(300);
        await this._mouseClickAt(_0x19bd86, _0x5eaaca);
      }
    }
    await _0x19bd86.evaluate("(() => {\n      const rem = Array.from(document.querySelectorAll('[role=\"dialog\"], .TUXModal')).filter(d => d.getBoundingClientRect().width > 120);\n      for (const m of rem) {\n        const cancelBtn = Array.from(m.querySelectorAll('button')).find(b => /^(hủy|cancel|đóng|close)$/i.test((b.innerText || '').trim()));\n        if (cancelBtn) cancelBtn.click();\n      }\n    })()").catch(() => {});
    if (!_0x129f37) {
      throw new Error("Không xác nhận được sản phẩm đã gắn vào 'Thêm liên kết' trên TikTok Studio.");
    }
    this.log(`✅ Đã gắn Giỏ hàng & đặt tên nút Giỏ hàng: "${_0x18f303}"`);
    return {
      ok: true,
      productId: _0x742b20?.id || _0x452259 || "",
      matchedText: _0x3b8700.matchedText || _0x742b20?.name || "",
      displayName: _0x18f303
    };
  }
  async _editAudioAndMusic(_0x17f0ea, {
    muteOriginalSound = true,
    addRecommendedMusic = true
  } = {}) {
    if (!muteOriginalSound && !addRecommendedMusic) {
      return {
        skipped: true
      };
    }
    let _0x480aac = null;
    for (let _0x3928fa = 0; _0x3928fa < 20; _0x3928fa += 1) {
      _0x480aac = await _0x17f0ea.evaluate("(() => {\n        const btn =\n          document.querySelector('button[data-button-name=\"sounds\"]') ||\n          document.querySelector('button[data-default-left-menu=\"MusicPanel\"]') ||\n          Array.from(document.querySelectorAll('button, [role=\"button\"]')).find(el => {\n            const r = el.getBoundingClientRect();\n            if (r.width < 20 || r.height < 16) return false;\n            return /^(âm\\s*thanh|thêm\\s*âm\\s*thanh|sounds?|add\\s*sound|chỉnh\\s*sửa\\s*video|chỉnh\\s*sửa)$/i.test((el.innerText || el.getAttribute('aria-label') || '').trim());\n          });\n        if (!btn) return { status: 'missing' };\n        if (btn.disabled || btn.getAttribute('aria-disabled') === 'true') return { status: 'disabled' };\n        btn.scrollIntoView({ block: 'center', behavior: 'instant' });\n        const r = btn.getBoundingClientRect();\n        if (r.width <= 0 || r.height <= 0) return { status: 'disabled' };\n        return { status: 'ready', x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };\n      })()").catch(() => ({
        status: "missing"
      }));
      if (_0x480aac?.status === "ready") {
        break;
      }
      await sleep(700);
    }
    if (!_0x480aac || _0x480aac.status !== "ready") {
      this.log("⚠ Không thấy nút 'Âm thanh / Chỉnh sửa' (hoặc nút chưa sẵn sàng) trên video này — bỏ qua bước chỉnh nhạc.");
      return {
        skipped: true,
        reason: "no_editor_button"
      };
    }
    await this._mouseClickAt(_0x17f0ea, _0x480aac);
    for (let _0x4c2ec4 = 0; _0x4c2ec4 < 10; _0x4c2ec4 += 1) {
      await sleep(500);
      const _0x1a2364 = await _0x17f0ea.evaluate("Boolean(document.querySelector('[class*=\"MusicPanel\"], [class*=\"EditorModal\"], .TrackOperation__root'))").catch(() => false);
      if (_0x1a2364) {
        break;
      }
    }
    await sleep(600);
    await this._dismissStudioOverlays(_0x17f0ea);
    let _0x285990 = "";
    if (addRecommendedMusic) {
      await _0x17f0ea.evaluate("(() => {\n        const tabs = Array.from(document.querySelectorAll('[role=\"tab\"], .Tabs__trigger, button'));\n        const recTab = tabs.find(el => {\n          const r = el.getBoundingClientRect();\n          if (r.width < 20 || r.height < 16) return false;\n          return /^(đề\\s*xuất|dành\\s*cho\\s*bạn|thịnh\\s*hành|gợi\\s*ý|recommended|for\\s*you|trending)$/i.test((el.innerText || '').trim());\n        });\n        if (recTab) recTab.click();\n      })()");
      for (let _0x2f6564 = 0; _0x2f6564 < 12; _0x2f6564 += 1) {
        const _0x133cfe = await _0x17f0ea.evaluate("document.querySelectorAll('.MusicPanelMusicItem__operation button').length").catch(() => 0);
        if (_0x133cfe > 0) {
          break;
        }
        await sleep(650);
      }
      await sleep(700);
      const _0x1a566e = await _0x17f0ea.evaluate("(() => {\n        const ops = Array.from(document.querySelectorAll('.MusicPanelMusicItem__operation button'));\n        return ops.map((btn, idx) => {\n          const card = btn.closest('.MusicPanelMusicItem__container');\n          const title = card?.querySelector('.MusicPanelMusicItem__infoBasicTitle')?.innerText || card?.innerText || ('Nhạc đề xuất #' + (idx + 1));\n          return { idx, title: String(title).replace(/\\s+/g, ' ').trim().slice(0, 70) };\n        });\n      })()").catch(() => []);
      const _0x1bc411 = _0x846484 => {
        const _0x2a7350 = [..._0x846484];
        for (let _0x301916 = _0x2a7350.length - 1; _0x301916 > 0; _0x301916 -= 1) {
          const _0x348af2 = Math.floor(Math.random() * (_0x301916 + 1));
          [_0x2a7350[_0x301916], _0x2a7350[_0x348af2]] = [_0x2a7350[_0x348af2], _0x2a7350[_0x301916]];
        }
        return _0x2a7350;
      };
      const _0x499910 = new Set(this._recentMusicTitles.slice(-12));
      const _0xd39fbf = _0x1bc411(_0x1a566e.filter(_0x2be14a => !_0x499910.has(_0x2be14a.title)));
      const _0x5aea41 = _0x1bc411(_0x1a566e.filter(_0x59cec6 => _0x499910.has(_0x59cec6.title)));
      const _0x2dfaef = [..._0xd39fbf, ..._0x5aea41];
      if (!_0x2dfaef.length) {
        _0x2dfaef.push({
          idx: 0,
          title: "Nhạc đề xuất TikTok"
        });
      }
      const _0x3da218 = await _0x17f0ea.evaluate("document.querySelectorAll('.TrackOperation__item').length").catch(() => 1);
      for (const _0x362a2c of _0x2dfaef.slice(0, 6)) {
        if (_0x285990) {
          break;
        }
        const _0x57061a = await _0x17f0ea.evaluate(`((idx) => {
          const ops = Array.from(document.querySelectorAll('.MusicPanelMusicItem__operation button'));
          const btn = ops[idx] ||
            Array.from(document.querySelectorAll('button')).find(b => b.querySelector('[data-testid="PlusBold"], [data-icon="PlusBold"]') && b.getBoundingClientRect().width > 0);
          if (!btn) return null;
          const card = btn.closest('.MusicPanelMusicItem__container');
          (card || btn).scrollIntoView({ block: 'center', behavior: 'instant' });
          const cr = (card || btn).getBoundingClientRect();
          return {
            cx: Math.round(cr.left + Math.min(cr.width / 2, 120)),
            cy: Math.round(cr.top + cr.height / 2),
          };
        })(${_0x362a2c.idx})`);
        if (!_0x57061a) {
          continue;
        }
        await _0x17f0ea.send("Input.dispatchMouseEvent", {
          type: "mouseMoved",
          x: _0x57061a.cx,
          y: _0x57061a.cy,
          button: "none",
          clickCount: 0
        }).catch(() => {});
        await sleep(220);
        const _0x34564b = await _0x17f0ea.evaluate(`((idx) => {
          const ops = Array.from(document.querySelectorAll('.MusicPanelMusicItem__operation button'));
          const btn = ops[idx] ||
            Array.from(document.querySelectorAll('button')).find(b => b.querySelector('[data-testid="PlusBold"], [data-icon="PlusBold"]') && b.getBoundingClientRect().width > 0);
          if (!btn) return null;
          const card = btn.closest('.MusicPanelMusicItem__container');
          const title = card?.querySelector('.MusicPanelMusicItem__infoBasicTitle')?.innerText || card?.innerText || 'Nhạc đề xuất TikTok';
          const r = btn.getBoundingClientRect();
          if (r.width <= 0 || r.height <= 0) return null;
          return {
            title: String(title).replace(/\\s+/g, ' ').trim().slice(0, 70),
            x: Math.round(r.left + r.width / 2),
            y: Math.round(r.top + r.height / 2),
          };
        })(${_0x362a2c.idx})`);
        if (!_0x34564b) {
          continue;
        }
        await this._mouseClickAt(_0x17f0ea, _0x34564b);
        await sleep(1500);
        const _0x58b799 = await _0x17f0ea.evaluate("document.querySelectorAll('.TrackOperation__item').length").catch(() => 0);
        if (_0x58b799 > _0x3da218 || _0x58b799 >= 2) {
          _0x285990 = _0x34564b.title;
          this._recentMusicTitles.push(_0x285990);
          if (this._recentMusicTitles.length > 24) {
            this._recentMusicTitles.shift();
          }
          this.log(`🎵 Đã chọn NGẪU NHIÊN nhạc đề xuất (#${_0x362a2c.idx + 1}/${Math.max(1, _0x1a566e.length)}): ${_0x285990}`);
        }
      }
      if (!_0x285990) {
        this.log("⚠ Không tìm thấy nút '+' thêm nhạc đề xuất trong bảng MusicPanel.");
      }
    }
    let _0x50ee97 = false;
    if (muteOriginalSound) {
      for (let _0xf045a1 = 0; _0xf045a1 < 2 && !_0x50ee97; _0xf045a1 += 1) {
        const _0x30bdc2 = await _0x17f0ea.evaluate("(() => {\n          const items = Array.from(document.querySelectorAll('.TrackOperation__root .TrackOperation__item'));\n          if (items.length > 0) {\n            const origItem = items[0];\n            if (origItem.querySelector('[data-testid=\"VolumeMute\"], [data-icon=\"VolumeMute\"]')) {\n              return { alreadyMuted: true };\n            }\n            const btn = origItem.querySelector('button');\n            if (btn) {\n              btn.scrollIntoView({ block: 'center' });\n              const r = btn.getBoundingClientRect();\n              return { coords: { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } };\n            }\n          }\n          const volUp = document.querySelector('.TrackOperation__item [data-testid=\"VolumeUp\"], .TrackOperation__item [data-icon=\"VolumeUp\"]')?.closest('button');\n          if (volUp) {\n            const r = volUp.getBoundingClientRect();\n            return { coords: { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } };\n          }\n          return null;\n        })()");
        if (_0x30bdc2?.alreadyMuted) {
          _0x50ee97 = true;
          break;
        }
        if (_0x30bdc2?.coords) {
          await this._mouseClickAt(_0x17f0ea, _0x30bdc2.coords);
          await sleep(600);
          const _0x592329 = await _0x17f0ea.evaluate("Boolean(document.querySelector('.TrackOperation__root .TrackOperation__item [data-testid=\"VolumeMute\"], .TrackOperation__root .TrackOperation__item [data-icon=\"VolumeMute\"]'))").catch(() => false);
          _0x50ee97 = Boolean(_0x592329);
        } else {
          break;
        }
      }
      if (_0x50ee97) {
        this.log("🔇 Đã TẮT TIẾNG VIDEO GỐC (VolumeMute) và giữ nhạc đề xuất.");
      } else {
        this.log("⚠ Chưa xác nhận được trạng thái Tắt tiếng gốc trên thanh Timeline.");
      }
      await sleep(500);
    }
    const _0x6a52e9 = async () => _0x17f0ea.evaluate("(() => {\n            const ed = document.querySelector('.Editor__bottomBlock, .MusicPanelMusicItem__container, .SideModuleRenderBox__root');\n            return Boolean(ed && ed.getBoundingClientRect().width > 50);\n          })()").catch(() => false);
    const _0x5174cf = async () => _0x17f0ea.evaluate("(() => {\n            const btns = Array.from(document.querySelectorAll('button')).filter(\n              b => !b.disabled && b.getAttribute('aria-disabled') !== 'true' && b.getBoundingClientRect().width > 0\n            );\n            const saveBtn = btns.find(b =>\n              /^(lưu(\\s*thay\\s*đổi|\\s*chỉnh\\s*sửa)?|save(\\s*edits|\\s*changes)?|áp\\s*dụng|apply|xong|done)$/i.test((b.innerText || '').trim())\n            );\n            if (!saveBtn) return null;\n            saveBtn.click();\n            const r = saveBtn.getBoundingClientRect();\n            return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };\n          })()").catch(() => null);
    const _0x5342b8 = await _0x5174cf();
    if (_0x5342b8) {
      for (let _0x3c7f0d = 0; _0x3c7f0d < 20; _0x3c7f0d += 1) {
        await sleep(750);
        if (!(await _0x6a52e9())) {
          break;
        }
        if (_0x3c7f0d === 3 || _0x3c7f0d === 8) {
          await _0x5174cf();
          if (_0x5342b8.x < 1260) {
            await this._mouseClickAt(_0x17f0ea, _0x5342b8).catch(() => {});
          }
        }
      }
    }
    return {
      skipped: false,
      mutedOriginal: _0x50ee97,
      pickedTrack: _0x285990
    };
  }
  async _dismissStudioOverlays(_0x25f716) {
    await _0x25f716.evaluate("(() => {\n      const btns = Array.from(document.querySelectorAll('button, [role=\"button\"]'));\n      for (const b of btns) {\n        const txt = (b.innerText || '').trim();\n        const inTutorial = Boolean(b.closest('.react-joyride__tooltip, [class*=\"tutorial\" i], [class*=\"Tooltip\" i], [role=\"dialog\"], .TUXModal'));\n        if (/^(đã\\s*hiểu|got\\s*it)$/i.test(txt)) {\n          b.click();\n        } else if (inTutorial && /^(cho\\s*phép|allow)$/i.test(txt)) {\n          const modalTxt = (b.closest('[role=\"dialog\"], .TUXModal')?.innerText || '');\n          if (/lịch|schedule|lưu\\s*video|save\\s*your\\s*video/i.test(modalTxt)) {\n            b.click();\n          }\n        }\n      }\n    })()").catch(() => {});
  }
  async _ensureCleanUploadDropzone(_0x2422e7) {
    await this._dismissStudioOverlays(_0x2422e7);
    const _0x41a03e = await _0x2422e7.evaluate("(() => {\n      const fileInp = document.querySelector('input[type=\"file\"][accept*=\"video\"], input[type=\"file\"]');\n      const discardBtn = document.querySelector('button[data-e2e=\"discard_post_button\"]') ||\n        Array.from(document.querySelectorAll('button')).find(b => /^(hủy\\s*bỏ|discard)$/i.test((b.innerText || '').trim()));\n      const replaceBtn = Array.from(document.querySelectorAll('button')).find(b => /^(thay\\s*thế|replace)$/i.test((b.innerText || '').trim()));\n      return {\n        hasFileInput: Boolean(fileInp),\n        hasDiscard: Boolean(discardBtn),\n        hasReplace: Boolean(replaceBtn),\n      };\n    })()").catch(() => ({}));
    if (!_0x41a03e.hasFileInput && (_0x41a03e.hasDiscard || _0x41a03e.hasReplace)) {
      this.log("Phát hiện bản nháp video cũ trên TikTok Studio — đang tự động hủy nháp để mở ô chọn video mới...");
      await _0x2422e7.evaluate("(() => {\n        const discardBtn = document.querySelector('button[data-e2e=\"discard_post_button\"]') ||\n          Array.from(document.querySelectorAll('button')).find(b => /^(hủy\\s*bỏ|discard)$/i.test((b.innerText || '').trim()));\n        if (discardBtn) {\n          discardBtn.scrollIntoView({ block: 'center' });\n          discardBtn.click();\n        }\n      })()").catch(() => {});
      await sleep(900);
      await _0x2422e7.evaluate("(() => {\n        const modals = Array.from(document.querySelectorAll('[role=\"dialog\"], .TUXModal, div[class*=\"modal\" i]'));\n        for (const m of modals) {\n          const ok = Array.from(m.querySelectorAll('button')).find(b => /^(hủy\\s*bỏ|discard|xác\\s*nhận|confirm)$/i.test((b.innerText || '').trim()));\n          if (ok) ok.click();\n        }\n      })()").catch(() => {});
      await sleep(1600);
    }
    const _0x39cb25 = await _0x2422e7.evaluate("Boolean(document.querySelector('input[type=\"file\"][accept*=\"video\"], input[type=\"file\"]'))").catch(() => false);
    if (!_0x39cb25) {
      await _0x2422e7.evaluate(`(() => { window.onbeforeunload = null; location.href = ${JSON.stringify(TIKTOK_STUDIO_UPLOAD_URL)}; })()`).catch(() => {});
      await sleep(3000);
      await this._dismissStudioOverlays(_0x2422e7);
    }
  }
  async _configureScheduleNative(_0x24118d, _0x59964c, _0x4b08e9 = "") {
    const _0x10dd3f = Date.now();
    const _0x1f424b = _0x10dd3f + 1200000;
    const _0x3d95b9 = _0x10dd3f + 864000000;
    const _0x1a45b5 = Math.max(5, Number(this.store.settings?.tiktokIntervalMin || 30)) * 60 * 1000;
    let _0x1a9f3e = Number(_0x59964c || 0);
    if (!_0x1a9f3e || _0x1a9f3e < _0x1f424b) {
      _0x1a9f3e = _0x1f424b;
    }
    const _0x2697b5 = _0x4b08e9 ? Number(this._lastNativeScheduledByAccount.get(_0x4b08e9) || 0) : 0;
    if (_0x2697b5 > 0 && _0x1a9f3e < _0x2697b5 + _0x1a45b5 - 120000) {
      _0x1a9f3e = _0x2697b5 + _0x1a45b5;
    }
    if (_0x1a9f3e > _0x3d95b9) {
      _0x1a9f3e = _0x3d95b9 - 3600000;
    }
    _0x1a9f3e = roundDateTo5Min(_0x1a9f3e);
    const _0x1441ba = new Date(_0x1a9f3e);
    const _0x296659 = _0x1441ba.getFullYear();
    const _0x2abb26 = _0x1441ba.getMonth() + 1;
    const _0x2d0a0c = _0x1441ba.getDate();
    const _0x709891 = String(_0x2d0a0c);
    const _0x152581 = String(_0x1441ba.getHours()).padStart(2, "0");
    const _0x3ae8cb = String(_0x1441ba.getMinutes()).padStart(2, "0");
    const _0xc313b6 = `${_0x296659}-${String(_0x2abb26).padStart(2, "0")}-${String(_0x2d0a0c).padStart(2, "0")}`;
    const _0x55fdb4 = `${_0x152581}:${_0x3ae8cb}`;
    await this._dismissStudioOverlays(_0x24118d);
    let _0x18b048 = false;
    for (let _0x3ce081 = 0; _0x3ce081 < 3; _0x3ce081 += 1) {
      const _0x4f2a83 = await _0x24118d.evaluate("(() => {\n        const directRadio = document.querySelector('input[type=\"radio\"][name=\"postSchedule\"][value=\"schedule\"], input[type=\"radio\"][value=\"schedule\"]');\n        let schedTarget = directRadio ? (directRadio.closest('label') || directRadio.parentElement) : null;\n        if (!schedTarget) {\n          const candidates = Array.from(document.querySelectorAll('label, [role=\"radio\"], .TUXRadio, button, div, span'));\n          schedTarget = candidates.find(el => {\n            const r = el.getBoundingClientRect();\n            if (r.width < 15 || r.height < 14) return false;\n            const txt = (el.innerText || el.getAttribute('aria-label') || '').trim();\n            return /^(lên\\s*lịch|schedule|hẹn\\s*giờ)$/i.test(txt);\n          });\n        }\n        if (!schedTarget) return { found: false };\n        schedTarget.scrollIntoView({ block: 'center' });\n        const rect = schedTarget.getBoundingClientRect();\n        if (directRadio) directRadio.click();\n        schedTarget.click();\n        const checkedNow = Boolean(directRadio && (directRadio.checked || directRadio.getAttribute('aria-checked') === 'true'));\n        return {\n          found: true,\n          checkedNow,\n          cx: Math.round(rect.left + rect.width / 2),\n          cy: Math.round(rect.top + rect.height / 2),\n        };\n      })()");
      if (!_0x4f2a83 || !_0x4f2a83.found) {
        throw new Error("Không tìm thấy tùy chọn 'Lên lịch / Schedule' trên TikTok Studio.");
      }
      if (!_0x4f2a83.checkedNow && _0x4f2a83.cx > 0 && _0x4f2a83.cy > 0) {
        await this._mouseClickAt(_0x24118d, {
          x: _0x4f2a83.cx,
          y: _0x4f2a83.cy
        });
      }
      await sleep(750);
      const _0x3831fb = await _0x24118d.evaluate("(() => {\n        const modals = Array.from(document.querySelectorAll('[role=\"dialog\"], .TUXModal, .common-modal-confirm-modal, div[class*=\"common-modal\" i]'));\n        let clicked = false;\n        for (const m of modals) {\n          const r = m.getBoundingClientRect();\n          if (r.width < 40 || r.height < 40) continue;\n          const allowBtn = Array.from(m.querySelectorAll('button')).find(b => /^(cho\\s*phép|allow|đồng\\s*ý|agree|xác\\s*nhận|confirm|đã\\s*hiểu|got\\s*it)$/i.test((b.innerText || '').trim()));\n          if (allowBtn) {\n            allowBtn.click();\n            clicked = true;\n          }\n        }\n        return clicked;\n      })()");
      if (_0x3831fb) {
        this.log("Đã tự động bấm 'Cho phép' xác nhận tính năng Lên lịch trên TikTok Studio.");
        await sleep(900);
      }
      _0x18b048 = await _0x24118d.evaluate("(() => {\n        const r = document.querySelector('input[type=\"radio\"][name=\"postSchedule\"][value=\"schedule\"], input[type=\"radio\"][value=\"schedule\"]');\n        if (r && (r.checked || r.getAttribute('aria-checked') === 'true')) return true;\n        const btn = document.querySelector('button[data-e2e=\"post_video_button\"]');\n        return Boolean(btn && /lên\\s*lịch|schedule/i.test(btn.innerText || ''));\n      })()").catch(() => false);
      if (_0x18b048) {
        break;
      }
    }
    await sleep(600);
    this.log(`📅 Đang thiết lập ngày lên lịch TikTok Studio: Ngày ${_0x2d0a0c}/${_0x2abb26}/${_0x296659}...`);
    let _0x54b6d3 = await _0x24118d.evaluate("(() => {\n      const triggers = Array.from(document.querySelectorAll('.schedule-picker .Picker__trigger, .scheduled-picker .Picker__trigger, [role=\"combobox\"]'));\n      const dateTrig = triggers.find(t => {\n        const txt = (t.innerText || '').toLowerCase();\n        const aria = (t.getAttribute('aria-label') || '').toLowerCase();\n        return txt.includes('tháng') || txt.includes('month') || aria.includes('date');\n      }) || triggers[0];\n      return dateTrig ? dateTrig.innerText.trim() : '';\n    })()").catch(() => "");
    const _0xbed2f6 = new RegExp(`(^|\\D)${_0x709891}(\\D|\$)`);
    const _0xb5ed48 = _0xbed2f6.test(_0x54b6d3) && _0x54b6d3.includes(String(_0x296659));
    if (!_0xb5ed48) {
      for (let _0x1018ff = 0; _0x1018ff < 3; _0x1018ff += 1) {
        await _0x24118d.evaluate("(() => {\n          const triggers = Array.from(document.querySelectorAll('.schedule-picker .Picker__trigger, .scheduled-picker .Picker__trigger, [role=\"combobox\"]'));\n          const dateTrig = triggers.find(t => {\n            const txt = (t.innerText || '').toLowerCase();\n            const aria = (t.getAttribute('aria-label') || '').toLowerCase();\n            return txt.includes('tháng') || txt.includes('month') || aria.includes('date');\n          }) || triggers[0];\n          if (!dateTrig) return;\n          const isOpen = Boolean(document.querySelector('.DatePicker__day, .DatePicker__dayCell'));\n          if (!isOpen) {\n            dateTrig.scrollIntoView({ block: 'center' });\n            dateTrig.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));\n            dateTrig.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));\n            dateTrig.dispatchEvent(new MouseEvent('click', { bubbles: true }));\n          }\n        })()");
        await sleep(700);
        const _0x9e30e8 = new Date().getMonth() + 1;
        if (_0x2abb26 !== _0x9e30e8) {
          const _0x5c79ef = await _0x24118d.evaluate("(() => {\n            const nextBtn = document.querySelector('button[aria-label=\"Next month\"], .DatePicker__nav:last-of-type');\n            if (!nextBtn) return null;\n            nextBtn.scrollIntoView({ block: 'center' });\n            const r = nextBtn.getBoundingClientRect();\n            return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };\n          })()");
          if (_0x5c79ef) {
            await this._mouseClickAt(_0x24118d, _0x5c79ef);
            await sleep(500);
          }
        }
        const _0x1b9690 = await _0x24118d.evaluate(`((targetDay) => {
          const dayButtons = Array.from(document.querySelectorAll('.DatePicker__day, button[class*="day" i]'));
          const btn = dayButtons.find(b => (b.innerText || '').trim() === String(targetDay) && !b.disabled && b.getAttribute('aria-disabled') !== 'true');
          if (!btn) return null;
          btn.scrollIntoView({ block: 'center' });
          const r = btn.getBoundingClientRect();
          return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
        })(${JSON.stringify(_0x709891)})`);
        if (_0x1b9690) {
          await this._mouseClickAt(_0x24118d, _0x1b9690);
          await sleep(600);
        }
        _0x54b6d3 = await _0x24118d.evaluate("(() => {\n          const triggers = Array.from(document.querySelectorAll('.schedule-picker .Picker__trigger, .scheduled-picker .Picker__trigger, [role=\"combobox\"]'));\n          const dateTrig = triggers.find(t => {\n            const txt = (t.innerText || '').toLowerCase();\n            const aria = (t.getAttribute('aria-label') || '').toLowerCase();\n            return txt.includes('tháng') || txt.includes('month') || aria.includes('date');\n          }) || triggers[0];\n          return dateTrig ? dateTrig.innerText.trim() : '';\n        })()").catch(() => "");
        if (_0xbed2f6.test(_0x54b6d3)) {
          this.log(`✅ TikTok Studio đã cập nhật ngày hẹn giờ: "${_0x54b6d3}"`);
          break;
        }
      }
    } else {
      this.log(`✅ TikTok Studio đã đúng ngày hẹn giờ: "${_0x54b6d3}"`);
    }
    await sleep(400);
    this.log(`⏰ Đang thiết lập giờ lên lịch TikTok Studio: ${_0x55fdb4} (${_0x152581}:${_0x3ae8cb})...`);
    let _0x1094ce = await _0x24118d.evaluate("(() => {\n      const triggers = Array.from(document.querySelectorAll('.schedule-picker .Picker__trigger, .scheduled-picker .Picker__trigger, [role=\"combobox\"]'));\n      const timeTrig = triggers.find(t => /\\d{1,2}:\\d{2}/.test(t.innerText || '')) || triggers[1];\n      return timeTrig ? timeTrig.innerText.trim() : '';\n    })()").catch(() => "");
    for (let _0x109a19 = 0; _0x109a19 < 3; _0x109a19 += 1) {
      if (_0x1094ce === _0x55fdb4) {
        break;
      }
      await _0x24118d.evaluate("(() => {\n        const isOpen = Boolean(document.querySelector('.TimePicker__panel, .TimePicker__column'));\n        if (!isOpen) {\n          const triggers = Array.from(document.querySelectorAll('.schedule-picker .Picker__trigger, .scheduled-picker .Picker__trigger, [role=\"combobox\"]'));\n          const timeTrig = triggers.find(t => /\\d{1,2}:\\d{2}/.test(t.innerText || '')) || triggers[1];\n          if (timeTrig) {\n            timeTrig.scrollIntoView({ block: 'center' });\n            timeTrig.click();\n          }\n        }\n      })()");
      await sleep(600);
      const _0x21fdad = await _0x24118d.evaluate(`((targetH) => {
        const columns = Array.from(document.querySelectorAll('.TimePicker__column'));
        if (!columns.length) return null;
        const hCol = columns[0];
        const btn = Array.from(hCol.querySelectorAll('.TimePicker__item')).find(b => b.innerText.trim() === targetH);
        if (!btn) return null;
        hCol.scrollTop = btn.offsetTop - hCol.clientHeight / 2 + btn.clientHeight / 2;
        const r = btn.getBoundingClientRect();
        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
      })(${JSON.stringify(_0x152581)})`);
      if (_0x21fdad) {
        await this._mouseClickAt(_0x24118d, _0x21fdad);
        await sleep(350);
      }
      const _0x1bf430 = await _0x24118d.evaluate(`((targetM) => {
        const columns = Array.from(document.querySelectorAll('.TimePicker__column'));
        if (columns.length < 2) return null;
        const mCol = columns[1];
        const btn = Array.from(mCol.querySelectorAll('.TimePicker__item')).find(b => b.innerText.trim() === targetM);
        if (!btn) return null;
        mCol.scrollTop = btn.offsetTop - mCol.clientHeight / 2 + btn.clientHeight / 2;
        const r = btn.getBoundingClientRect();
        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
      })(${JSON.stringify(_0x3ae8cb)})`);
      if (_0x1bf430) {
        await this._mouseClickAt(_0x24118d, _0x1bf430);
        await sleep(350);
      }
      await _0x24118d.evaluate("(() => {\n        const title = document.querySelector('.scheduled-title-container, h1, h2, label');\n        if (title) title.click();\n        else document.body.click();\n      })()").catch(() => {});
      await sleep(500);
      _0x1094ce = await _0x24118d.evaluate("(() => {\n        const triggers = Array.from(document.querySelectorAll('.schedule-picker .Picker__trigger, .scheduled-picker .Picker__trigger, [role=\"combobox\"]'));\n        const timeTrig = triggers.find(t => /\\d{1,2}:\\d{2}/.test(t.innerText || '')) || triggers[1];\n        return timeTrig ? timeTrig.innerText.trim() : '';\n      })()").catch(() => "");
      if (_0x1094ce === _0x55fdb4 || _0x1094ce && /\\d{1,2}:\\d{2}/.test(_0x1094ce)) {
        this.log(`✅ TikTok Studio đã cập nhật giờ hẹn: "${_0x1094ce}"`);
        break;
      }
    }
    const _0x8fb31 = await _0x24118d.evaluate("Boolean(document.querySelector('.schedule-picker-error, [class*=\"picker-error\"]'))").catch(() => false);
    if (_0x8fb31) {
      this.log("⚠️ TikTok Studio cảnh báo giờ hẹn chưa hợp lệ — đang tự động tăng thêm 30 phút để hợp lệ...");
      _0x1a9f3e = roundDateTo5Min(Date.now() + 1800000);
      const _0x56d3ff = new Date(_0x1a9f3e);
      const _0x1b3eaf = String(_0x56d3ff.getHours()).padStart(2, "0");
      const _0x55a1ee = String(_0x56d3ff.getMinutes()).padStart(2, "0");
      await _0x24118d.evaluate("(() => {\n        const triggers = Array.from(document.querySelectorAll('.schedule-picker .Picker__trigger'));\n        const timeTrig = triggers.find(t => /\\d{1,2}:\\d{2}/.test(t.innerText || '')) || triggers[1];\n        if (timeTrig) timeTrig.click();\n      })()");
      await sleep(500);
      const _0x48eb6d = await _0x24118d.evaluate(`((targetH) => {
        const columns = Array.from(document.querySelectorAll('.TimePicker__column'));
        if (!columns.length) return null;
        const btn = Array.from(columns[0].querySelectorAll('.TimePicker__item')).find(b => b.innerText.trim() === targetH);
        if (!btn) return null;
        columns[0].scrollTop = btn.offsetTop - columns[0].clientHeight / 2 + btn.clientHeight / 2;
        const r = btn.getBoundingClientRect();
        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
      })(${JSON.stringify(_0x1b3eaf)})`);
      if (_0x48eb6d) {
        await this._mouseClickAt(_0x24118d, _0x48eb6d);
      }
      const _0x4c7810 = await _0x24118d.evaluate(`((targetM) => {
        const columns = Array.from(document.querySelectorAll('.TimePicker__column'));
        if (!columns.length) return null;
        const btn = Array.from(columns[1].querySelectorAll('.TimePicker__item')).find(b => b.innerText.trim() === targetM);
        if (!btn) return null;
        columns[1].scrollTop = btn.offsetTop - columns[1].clientHeight / 2 + btn.clientHeight / 2;
        const r = btn.getBoundingClientRect();
        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
      })(${JSON.stringify(_0x55a1ee)})`);
      if (_0x4c7810) {
        await this._mouseClickAt(_0x24118d, _0x4c7810);
      }
      await _0x24118d.evaluate("document.querySelector('.scheduled-title-container, h1, h2')?.click();");
      await sleep(500);
    }
    const _0x3e88f9 = await _0x24118d.evaluate("(() => {\n      const btn = document.querySelector('button[data-e2e=\"post_video_button\"]') ||\n        Array.from(document.querySelectorAll('button')).find(b => /^(đăng|post|lên\\s*lịch|schedule)$/i.test((b.innerText || '').trim()));\n      const txt = btn ? (btn.innerText || '').trim() : '';\n      return {\n        btnText: txt,\n        isScheduleBtn: /lên\\s*lịch|schedule/i.test(txt),\n        isDisabled: Boolean(btn && (btn.disabled || btn.getAttribute('aria-disabled') === 'true'))\n      };\n    })()");
    if (!_0x3e88f9.isScheduleBtn) {
      throw new Error(`Chưa kích hoạt được chế độ Lên lịch trên TikTok Studio (nút vẫn là "${_0x3e88f9.btnText || "Đăng"}") — đã dừng để tránh đăng ngay!`);
    }
    if (_0x4b08e9) {
      this._lastNativeScheduledByAccount.set(_0x4b08e9, _0x1a9f3e);
    }
    return {
      dateStr: _0xc313b6,
      timeStr: _0x1094ce || _0x55fdb4,
      scheduledMs: _0x1a9f3e
    };
  }
  async uploadAndPublishJob(_0x2cf028, {
    manualOverride = false
  } = {}) {
    const _0x4c561a = this.store.getTiktokJob(_0x2cf028);
    if (!_0x4c561a) {
      throw new Error("Không tìm thấy tác vụ đăng TikTok");
    }
    const _0xacc8d2 = _0x4c561a.scheduleType === "now" ? "now" : "tiktok_native";
    if (this.activeUploads.has(_0x2cf028)) {
      return {
        ok: true,
        alreadyRunning: true
      };
    }
    const _0x5f282a = this.store.getTiktokAccount(_0x4c561a.accountId) || this.store.listTiktokAccounts()[0] || null;
    if (!_0x5f282a) {
      const _0x5a269b = "Chưa có kênh TikTok nào — hãy bấm 'Mở Chrome đăng nhập TikTok' trước.";
      this.store.updateTiktokJob(_0x2cf028, {
        status: "failed",
        error: _0x5a269b,
        progressText: _0x5a269b
      });
      throw new Error(_0x5a269b);
    }
    return this._withAccountLock(_0x5f282a.id, async () => {
      this.activeUploads.add(_0x2cf028);
      let _0x21f0ae = null;
      try {
        const _0x261c11 = this._resolveVideoPath(_0x4c561a);
        this.store.updateTiktokJob(_0x2cf028, {
          accountId: _0x5f282a.id,
          status: "uploading",
          progress: 8,
          progressText: "Đang kiểm tra AI Caption...",
          error: ""
        });
        let _0x795ead = String(_0x4c561a.caption || "").trim();
        let _0x303092 = String(_0x4c561a.productDisplayName || "").trim();
        const _0x1b19f3 = _0x4c561a.attachProduct !== false;
        if ((!_0x795ead || !_0x303092 && _0x1b19f3) && _0x4c561a.autoWriteAi) {
          const _0x5096d8 = await this.generateCaptionAndHashtags({
            title: _0x4c561a.title || _0x4c561a.filename,
            promptHint: _0x4c561a.promptHint,
            productKeyword: _0x1b19f3 ? _0x4c561a.productKeyword : "",
            tone: _0x4c561a.tone,
            defaultHashtags: _0x4c561a.hashtags,
            attachProduct: _0x1b19f3
          });
          if (!_0x795ead) {
            _0x795ead = _0x5096d8.fullText;
          }
          if (_0x1b19f3 && !_0x303092 && _0x5096d8.cartTitle) {
            _0x303092 = _0x5096d8.cartTitle;
          }
          this.store.updateTiktokJob(_0x2cf028, {
            caption: _0x795ead,
            hashtags: _0x5096d8.hashtags,
            productDisplayName: _0x1b19f3 ? _0x303092.slice(0, 30) : ""
          });
          if (_0x1b19f3) {
            _0x4c561a.productDisplayName = _0x303092.slice(0, 30);
          }
        }
        this.store.updateTiktokJob(_0x2cf028, {
          progress: 18,
          progressText: `Đang mở TikTok Studio (${_0x5f282a.name})...`
        });
        const _0x1ce2cc = this.store.settings?.showTiktokChromeWindow !== false;
        const _0xf5a55 = await this.ensureChrome(_0x5f282a, {
          visible: _0x1ce2cc,
          initialUrl: TIKTOK_STUDIO_UPLOAD_URL
        });
        _0x21f0ae = await this._connectMainTab(_0xf5a55, TIKTOK_STUDIO_UPLOAD_URL, {
          forceNavigate: false
        });
        await sleep(2200);
        const _0x371088 = await this._detectBlockingGate(_0x21f0ae);
        if (_0x371088 && _0x371088.blocked) {
          await this.showChromeWindows({
            saveSetting: false,
            accountId: _0x5f282a.id
          }).catch(() => {});
          this.store.updateTiktokJob(_0x2cf028, {
            status: _0x371088.type === "login" ? "failed" : "need_captcha_or_login",
            progressText: _0x371088.reason,
            error: _0x371088.reason
          });
          if (_0x371088.type === "login") {
            this.store.upsertTiktokAccount({
              id: _0x5f282a.id,
              status: "need_login",
              last_error: _0x371088.reason
            });
          }
          throw new Error(_0x371088.reason);
        }
        this.store.updateTiktokJob(_0x2cf028, {
          progress: 30,
          progressText: "Đang chuẩn bị ô tải video lên TikTok Studio..."
        });
        await this._ensureCleanUploadDropzone(_0x21f0ae);
        let _0x4e3a52 = 0;
        for (let _0x4421e3 = 0; _0x4421e3 < 20; _0x4421e3 += 1) {
          const _0x4859c5 = await _0x21f0ae.send("DOM.getDocument", {
            depth: -1,
            pierce: true
          });
          const _0x501c78 = await _0x21f0ae.send("DOM.querySelector", {
            nodeId: _0x4859c5.root.nodeId,
            selector: "input[type=\"file\"][accept*=\"video\"], input[type=\"file\"]"
          }).catch(() => ({
            nodeId: 0
          }));
          if (_0x501c78 && _0x501c78.nodeId) {
            _0x4e3a52 = _0x501c78.nodeId;
            break;
          }
          await sleep(600);
        }
        if (!_0x4e3a52) {
          throw new Error("Không tìm thấy ô chọn file video trên TikTok Studio.");
        }
        await _0x21f0ae.send("DOM.setFileInputFiles", {
          nodeId: _0x4e3a52,
          files: [path.resolve(_0x261c11)]
        });
        const _0x1a38fe = Date.now() + 240000;
        let _0x4c7237 = false;
        while (Date.now() < _0x1a38fe) {
          const _0x2a0044 = await _0x21f0ae.evaluate("(() => {\n            const editor = document.querySelector('div.public-DraftEditor-content[contenteditable=\"true\"], [data-e2e*=\"caption\"] [contenteditable=\"true\"], [contenteditable=\"true\"]');\n            const postBtn = document.querySelector('button[data-e2e=\"post_video_button\"]');\n            const txt = (document.body?.innerText || '');\n            const pctMatch = txt.match(/(\\d{1,3})\\s*%/);\n            return {\n              hasEditor: Boolean(editor),\n              hasPostBtn: Boolean(postBtn),\n              postEnabled: Boolean(postBtn && !postBtn.disabled && postBtn.getAttribute('aria-disabled') !== 'true'),\n              pct: pctMatch ? Number(pctMatch[1]) : 0,\n            };\n          })()");
          if (_0x2a0044.hasEditor && _0x2a0044.hasPostBtn) {
            _0x4c7237 = true;
            if (_0x2a0044.postEnabled) {
              break;
            }
            const _0x5d90cf = Math.min(68, 35 + Math.round((_0x2a0044.pct || 0) * 0.3));
            this.store.updateTiktokJob(_0x2cf028, {
              progress: _0x5d90cf,
              progressText: `TikTok đang xử lý video (${_0x2a0044.pct || "..."}%)...`
            });
          }
          const _0x2a4604 = await this._detectBlockingGate(_0x21f0ae);
          if (_0x2a4604 && _0x2a4604.blocked) {
            throw new Error(_0x2a4604.reason);
          }
          await sleep(1500);
        }
        if (!_0x4c7237) {
          throw new Error("TikTok Studio không hiển thị trình soạn bài sau khi tải video lên.");
        }
        await this._dismissStudioOverlays(_0x21f0ae);
        if (_0x4c561a.muteOriginalSound || _0x4c561a.addRecommendedMusic) {
          this.store.updateTiktokJob(_0x2cf028, {
            progress: 70,
            progressText: "Đang tắt tiếng gốc & chèn nhạc đề xuất TikTok..."
          });
          await this._editAudioAndMusic(_0x21f0ae, {
            muteOriginalSound: _0x4c561a.muteOriginalSound !== false,
            addRecommendedMusic: _0x4c561a.addRecommendedMusic !== false
          }).catch(_0x19aa7b => {
            this.log(`Lưu ý chỉnh âm thanh/nhạc [${_0x4c561a.filename}]: ${_0x19aa7b.message}`);
          });
        }
        this.store.updateTiktokJob(_0x2cf028, {
          progress: 72,
          progressText: "Đang viết tiêu đề & hashtag vào TikTok..."
        });
        const _0x590d36 = _0x795ead || [_0x4c561a.title, _0x4c561a.hashtags].filter(Boolean).join("\n") || "#xuhuong #tiktokshop #review";
        await _0x21f0ae.evaluate("(() => {\n          const ed = document.querySelector('div.public-DraftEditor-content[contenteditable=\"true\"], [data-e2e*=\"caption\"] [contenteditable=\"true\"], [contenteditable=\"true\"]');\n          if (ed) {\n            ed.scrollIntoView({ block: 'center' });\n            ed.focus();\n            ed.click();\n          }\n        })()");
        await sleep(300);
        const _0x211840 = process.platform === "darwin" ? 4 : 2;
        await _0x21f0ae.send("Input.dispatchKeyEvent", {
          type: "keyDown",
          modifiers: _0x211840,
          key: "a",
          code: "KeyA",
          windowsVirtualKeyCode: 65
        });
        await _0x21f0ae.send("Input.dispatchKeyEvent", {
          type: "keyUp",
          modifiers: _0x211840,
          key: "a",
          code: "KeyA",
          windowsVirtualKeyCode: 65
        });
        await _0x21f0ae.send("Input.dispatchKeyEvent", {
          type: "keyDown",
          key: "Backspace",
          code: "Backspace",
          windowsVirtualKeyCode: 8
        });
        await _0x21f0ae.send("Input.dispatchKeyEvent", {
          type: "keyUp",
          key: "Backspace",
          code: "Backspace",
          windowsVirtualKeyCode: 8
        });
        await sleep(250);
        await _0x21f0ae.send("Input.insertText", {
          text: _0x590d36
        });
        await sleep(900);
        if (_0x4c561a.attachProduct !== false) {
          this.store.updateTiktokJob(_0x2cf028, {
            progress: 82,
            progressText: `Đang gắn giỏ hàng sản phẩm (${_0x4c561a.matchedProductName || _0x4c561a.productKeyword || _0x4c561a.productDisplayName || "tự nhận Showcase"})...`
          });
          const _0x51c66b = await this._attachProductCart(_0x21f0ae, {
            ..._0x4c561a,
            accountId: _0x5f282a.id
          }, _0x590d36);
          if (_0x51c66b && _0x51c66b.displayName) {
            this.store.updateTiktokJob(_0x2cf028, {
              productId: _0x51c66b.productId || _0x4c561a.productId || "",
              matchedProductId: _0x51c66b.productId || _0x4c561a.matchedProductId || "",
              productDisplayName: _0x51c66b.displayName
            });
          }
          await sleep(800);
        }
        if (_0xacc8d2 === "tiktok_native") {
          this.store.updateTiktokJob(_0x2cf028, {
            progress: 88,
            progressText: "Đang thiết lập hẹn giờ trực tiếp trên TikTok Studio..."
          });
          const _0xe82e14 = await this._configureScheduleNative(_0x21f0ae, _0x4c561a.scheduledAt, _0x5f282a.id);
          if (_0xe82e14.scheduledMs && _0xe82e14.scheduledMs !== _0x4c561a.scheduledAt) {
            this.store.updateTiktokJob(_0x2cf028, {
              scheduledAt: _0xe82e14.scheduledMs
            });
          }
          this.log(`📅 Đã đặt lịch TikTok Studio: ${_0xe82e14.dateStr} ${_0xe82e14.timeStr}`);
        }
        this.store.updateTiktokJob(_0x2cf028, {
          progress: 92,
          progressText: _0xacc8d2 === "tiktok_native" ? "Đang xác nhận Lên lịch..." : "Đang bấm Đăng video lên TikTok..."
        });
        let _0x29d65f = false;
        const _0x3b8a8d = Date.now() + 90000;
        const _0x2af4d3 = _0xacc8d2 === "tiktok_native";
        while (Date.now() < _0x3b8a8d) {
          const _0x340ccb = await _0x21f0ae.evaluate(`((mustBeSchedule) => {
            const btn = document.querySelector('button[data-e2e="post_video_button"]') ||
              Array.from(document.querySelectorAll('button')).find(b => /^(đăng|post|lên\\s*lịch|schedule)\$/i.test((b.innerText || '').trim()));
            if (!btn) return 'missing';
            const btnText = (btn.innerText || '').trim();
            if (mustBeSchedule && !/lên\\s*lịch|schedule/i.test(btnText)) {
              return 'not_schedule_mode:' + btnText;
            }
            if (btn.disabled || btn.getAttribute('aria-disabled') === 'true') return 'disabled';
            btn.scrollIntoView({ block: 'center' });
            btn.click();
            return 'clicked';
          })(${JSON.stringify(_0x2af4d3)})`);
          if (typeof _0x340ccb === "string" && _0x340ccb.startsWith("not_schedule_mode:")) {
            throw new Error(`Nút trên TikTok Studio vẫn là "${_0x340ccb.split(":")[1]}" (không phải Lên lịch) — đã hủy để không đăng ngay!`);
          }
          if (_0x340ccb === "clicked") {
            _0x29d65f = true;
            break;
          }
          await sleep(1200);
        }
        if (!_0x29d65f) {
          throw new Error("Nút Đăng / Lên lịch vẫn bị vô hiệu hóa — kiểm tra thông tin video trên Chrome.");
        }
        await sleep(2500);
        await _0x21f0ae.evaluate("(() => {\n          const modalBtns = Array.from(document.querySelectorAll('[role=\"dialog\"] button, .TUXModal button'));\n          const ok = modalBtns.find(b => /^(đăng\\s*ngay|post\\s*now|xác\\s*nhận|confirm|tiếp\\s*tục|continue)$/i.test((b.innerText || '').trim()));\n          if (ok) ok.click();\n        })()");
        const _0x1f076a = Date.now() + 35000;
        let _0x3c9cae = false;
        while (Date.now() < _0x1f076a) {
          const _0x4a5078 = await _0x21f0ae.evaluate("(() => {\n            const url = location.href || '';\n            const txt = (document.body?.innerText || '');\n            return {\n              redirected: /\\/tiktokstudio\\/content|\\/manage/i.test(url),\n              doneText: /đã\\s*đăng|đã\\s*lên\\s*lịch|video\\s*(của\\s*bạn\\s*)?đang\\s*được\\s*tải\\s*lên|your\\s*video\\s*(is\\s*being|has\\s*been)\\s*(uploaded|posted|scheduled)/i.test(txt),\n            };\n          })()");
          if (_0x4a5078.redirected || _0x4a5078.doneText) {
            _0x3c9cae = true;
            break;
          }
          const _0x4c4267 = await this._detectBlockingGate(_0x21f0ae);
          if (_0x4c4267 && _0x4c4267.blocked) {
            throw new Error(_0x4c4267.reason);
          }
          await sleep(1200);
        }
        const _0x49239f = Math.floor(Date.now() / 1000);
        this.store.upsertTiktokAccount({
          id: _0x5f282a.id,
          status: "live",
          total_posted: Number(_0x5f282a.total_posted || 0) + 1,
          last_checked: _0x49239f,
          last_error: ""
        });
        this.store.updateTiktokJob(_0x2cf028, {
          status: "posted",
          progress: 100,
          progressText: _0xacc8d2 === "tiktok_native" ? "Đã lên lịch trên TikTok Studio!" : _0x3c9cae ? "Đã đăng lên TikTok thành công!" : "Đã gửi lệnh đăng lên TikTok!",
          postedAt: Date.now(),
          error: ""
        });
        this.log(`Hoàn tất đăng TikTok [${_0x4c561a.filename}] trên kênh ${_0x5f282a.name}!`);
        return {
          ok: true,
          job: this.store.getTiktokJob(_0x2cf028)
        };
      } catch (_0x123e3d) {
        const _0x4ea71e = this.store.getTiktokJob(_0x2cf028);
        if (_0x4ea71e && _0x4ea71e.status !== "need_captcha_or_login") {
          this.store.updateTiktokJob(_0x2cf028, {
            status: "failed",
            error: _0x123e3d.message || "Lỗi đăng TikTok",
            progressText: `Lỗi: ${String(_0x123e3d.message || "").slice(0, 120)}`
          });
          if (_0x21f0ae) {
            await this._ensureCleanUploadDropzone(_0x21f0ae).catch(() => {});
          }
        }
        this.log(`Lỗi đăng TikTok [${_0x4c561a.filename}]: ${_0x123e3d.message}`);
        throw _0x123e3d;
      } finally {
        this.activeUploads.delete(_0x2cf028);
        if (_0x21f0ae) {
          await _0x21f0ae.close().catch(() => {});
        }
      }
    });
  }
  async _tickScheduler() {
    if (this.store.settings.tiktokSchedulerEnabled === false) {
      return;
    }
    const _0x20f8aa = this.store.listTiktokQueue().filter(_0x1f6f3d => !this.activeUploads.has(_0x1f6f3d.id) && _0x1f6f3d.status === "pending" && (_0x1f6f3d.scheduleType === "now" || _0x1f6f3d.scheduleType === "tiktok_native")).sort((_0xd0fa1b, _0x19f5ad) => Number(_0xd0fa1b.scheduledAt || 0) - Number(_0x19f5ad.scheduledAt || 0));
    if (!_0x20f8aa.length) {
      return;
    }
    const _0x225461 = new Set();
    for (const _0x440ad of this.activeUploads) {
      const _0x97aac8 = this.store.getTiktokJob(_0x440ad);
      if (_0x97aac8) {
        _0x225461.add(_0x97aac8.accountId || "default");
      }
    }
    const _0x2dea32 = new Set();
    for (const _0xf36d06 of _0x20f8aa) {
      const _0x39a333 = _0xf36d06.accountId || "default";
      if (_0x225461.has(_0x39a333) || _0x2dea32.has(_0x39a333)) {
        continue;
      }
      _0x2dea32.add(_0x39a333);
      this.log(`Tự động kích hoạt đăng/lên lịch TikTok [${_0xf36d06.scheduleType}]: ${_0xf36d06.filename}`);
      this.uploadAndPublishJob(_0xf36d06.id).catch(_0x30dedf => {
        this.log(`Đăng TikTok lỗi [${_0xf36d06.filename}]: ${_0x30dedf.message}`);
      });
    }
  }
  startScheduler() {
    if (this.schedulerTimer) {
      return;
    }
    this.schedulerTimer = setInterval(() => {
      this._tickScheduler().catch(() => {});
    }, 5000);
  }
  stopScheduler() {
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this._loginWatchers) {
      for (const _0x22e060 of this._loginWatchers.values()) {
        clearInterval(_0x22e060);
      }
      this._loginWatchers.clear();
    }
  }
}
module.exports = {
  TikTokManager: TikTokManager,
  buildFallbackCaption: buildFallbackCaption,
  normalizeHashtagList: normalizeHashtagList,
  roundDateTo5Min: roundDateTo5Min,
  parseProductTarget: parseProductTarget,
  normalizeCartDisplayName: normalizeCartDisplayName,
  deriveAutoSearchKeyword: deriveAutoSearchKeyword,
  rankShowcaseProducts: rankShowcaseProducts,
  parseVisualMatchResponse: parseVisualMatchResponse
};