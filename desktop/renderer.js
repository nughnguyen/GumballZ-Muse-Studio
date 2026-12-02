"use strict";

(() => {
  const _0x24b766 = {
    status: null,
    accounts: [],
    batchRows: [],
    media: [],
    tasks: [],
    logs: [],
    zoom: Number(localStorage.getItem("emHung_zoom") || 100),
    theme: "light",
    pendingImageRowId: null,
    pendingCharacterTarget: null,
    pendingProductTarget: null,
    bulkCharacterImage: null,
    bulkProductImage: null,
    bulkProductImages: [],
    scriptCharacterImage: null,
    scriptProductImage: null,
    scriptProductImages: [],
    batchRunning: false,
    batchFilterStatus: "all",
    batchSearchQuery: "",
    mediaSearchQuery: "",
    tiktok: {
      accounts: [],
      queue: [],
      mediaVideos: [],
      localFiles: [],
      selectedVideoKeys: new Set(),
      selectedJobIds: new Set(),
      filterStatus: "all",
      searchQuery: "",
      schedulerEnabled: true,
      showTiktokChromeWindow: true,
      chromeRuntime: {},
      chromeSummary: {
        totalOpen: 0,
        visibleCount: 0,
        hiddenCount: 0,
        anyNeedLogin: false
      },
      showcaseCatalogByAccount: {},
      loadedOnce: false
    },
    customPresets: (() => {
      try {
        const storageKey = "gumballzai_custom_presets";
        const legacyStorageKey = ["phuong", "ai_custom_presets"].join("");
        const savedPresets = localStorage.getItem(storageKey) || localStorage.getItem(legacyStorageKey) || "[]";
        if (!localStorage.getItem(storageKey) && savedPresets !== "[]") {
          localStorage.setItem(storageKey, savedPresets);
        }
        return JSON.parse(savedPresets);
      } catch (_0x20b2d9) {
        return [];
      }
    })()
  };
  const _0x4d5516 = ["5s", "6s", "8s", "10s", "15s", "20s", "30s", "40s", "50s", "60s"];
  const _0x24579c = ["1K", "2K", "4K"];
  const _0x31e60d = "Khung hình dọc 9:16. Nhà xưởng công nghiệp rộng, trần cao, mái và tường tôn xám, dầm thép tối màu, sàn bê tông. Chuyển động camera mượt mà quay cận cảnh và xoay quanh sản phẩm trong không gian nhà xưởng công nghiệp sáng rõ, giữ nguyên thiết kế và chi tiết sản phẩm mẫu đính kèm, chất lượng 4K sắc nét.";
  const _0x4681ab = [{
    id: "preset_fashion",
    title: "👗 Thời trang Studio",
    prompt: "Khung hình dọc 9:16. Người mẫu mặc trang phục đính kèm bước đi tự tin trong không gian studio tối giản ánh sáng vàng ấm dịu nhẹ, chuyển động camera mượt mà tôn dáng trang phục, giữ nguyên từng chi tiết sản phẩm mẫu, chất lượng 4K sắc nét."
  }, {
    id: "preset_cosmetic",
    title: "💄 Mỹ phẩm Luxury",
    prompt: "Khung hình dọc 9:16. Cận cảnh sản phẩm mỹ phẩm cao cấp đặt trên phiến đá cẩm thạch sang trọng cùng hiệu ứng giọt nước long lanh và ánh nắng vàng ấm áp phản chiếu, camera xoay chậm điện ảnh giữ nguyên nhãn mác sản phẩm, chất lượng 4K."
  }, {
    id: "preset_food",
    title: "🍔 Ẩm thực Hấp dẫn",
    prompt: "Khung hình dọc 9:16. Cận cảnh món ăn nóng hổi vừa chế biến, làn khói mỏng bay lên dưới ánh đèn vàng ấm áp, chuyển động camera slow-motion xoay quanh bàn ăn cực kỳ sống động, giữ nguyên sản phẩm mẫu, 4K Ultra HD."
  }, {
    id: "preset_interior",
    title: "🏠 Nội thất & Kiến trúc",
    prompt: "Khung hình ngang 16:9. Góc quay gimbal lướt mượt mà xuyên qua không gian nội thất sang trọng, ánh nắng hoàng hôn vàng rực chiếu qua cửa kính lớn tạo chiều sâu, giữ nguyên thiết kế sản phẩm mẫu, 4K sắc nét."
  }, {
    id: "preset_cinematic",
    title: "🎬 Điện ảnh Cinematic",
    prompt: "Khung hình ngang 16:9. Cảnh quay điện ảnh góc rộng đầy kịch tính, ánh sáng vàng hoàng hôn tương phản sâu, chuyển động camera theo sát chủ thể mượt mà như phim Hollywood, chất lượng 4K sắc nét."
  }, {
    id: "preset_kol",
    title: "🎙️ KOL Review SP",
    prompt: "Khung hình dọc 9:16. Nhân vật trẻ trung thân thiện cầm trên tay sản phẩm mẫu giới thiệu tự nhiên trước ống kính, bối cảnh căn phòng sáng sủa hiện đại, nét mặt rạng rỡ, giữ nguyên chi tiết sản phẩm đính kèm, chất lượng 4K."
  }];
  function _0x12b299(_0x10e91d) {
    return document.querySelector(_0x10e91d);
  }
  function _0x38973a(_0x271a0b) {
    return Array.from(document.querySelectorAll(_0x271a0b));
  }
  function _0x1fb26a(_0x15ce66, _0x41d440 = false) {
    const _0x1bde96 = _0x12b299("#toastContainer");
    if (!_0x1bde96) {
      return;
    }
    const _0x4cbeb7 = document.createElement("div");
    _0x4cbeb7.className = `toast${_0x41d440 ? " error" : ""}`;
    _0x4cbeb7.textContent = _0x15ce66;
    _0x1bde96.appendChild(_0x4cbeb7);
    setTimeout(() => {
      _0x4cbeb7.remove();
    }, 3800);
  }
  async function _0x1a1665(_0x57c96d, _0x509a74 = {}) {
    const _0x3f8e75 = {
      method: _0x509a74.method || "GET",
      headers: {
        "Content-Type": "application/json",
        ...(_0x509a74.headers || {})
      }
    };
    if (_0x509a74.body !== undefined) {
      _0x3f8e75.body = typeof _0x509a74.body === "string" ? _0x509a74.body : JSON.stringify(_0x509a74.body);
    }
    const _0x21734f = await fetch(_0x57c96d, _0x3f8e75);
    const _0x4ca96f = await _0x21734f.json().catch(() => ({}));
    if (!_0x21734f.ok) {
      throw new Error(_0x4ca96f.error?.message || _0x4ca96f.error || `HTTP ${_0x21734f.status}`);
    }
    return _0x4ca96f;
  }
  function _0x13250f() {
    return "row_" + Math.random().toString(36).slice(2, 10);
  }
  function _0x44d7bf(_0x459f39) {
    return String(_0x459f39 || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function _0x54afa4(_0x31aa23) {
    if (!_0x31aa23) {
      return "Chưa từng";
    }
    const _0x3cb458 = Math.max(0, Math.floor(Date.now() / 1000) - Number(_0x31aa23));
    if (_0x3cb458 < 60) {
      return `${_0x3cb458}s trước`;
    }
    if (_0x3cb458 < 3600) {
      return `${Math.floor(_0x3cb458 / 60)} phút trước`;
    }
    if (_0x3cb458 < 86400) {
      return `${Math.floor(_0x3cb458 / 3600)} giờ trước`;
    }
    return `${Math.floor(_0x3cb458 / 86400)} ngày trước`;
  }
  function _0x2ebf7e() {
    const _0x1366a0 = _0x12b299("#bulkVideoPromptsInput");
    return String(_0x1366a0 ? _0x1366a0.value : localStorage.getItem("emHung_fixed_video_prompt") || "").trim();
  }
  function _0x10727c() {
    const _0x13431d = localStorage.getItem("emHung_fixed_video_prompt");
    const _0x132c26 = _0x13431d && _0x13431d.trim() ? _0x13431d : _0x31e60d;
    if (_0x12b299("#bulkVideoPromptsInput")) {
      _0x12b299("#bulkVideoPromptsInput").value = _0x132c26;
    }
    if (!_0x13431d) {
      localStorage.setItem("emHung_fixed_video_prompt", _0x132c26);
    }
  }
  const _0x3d244c = new Set();
  function _0x4121d8() {
    const _0x599406 = [];
    _0x24b766.batchRows.forEach((_0x1429c8, _0x1a38b8) => {
      _0x1429c8.streamIndex = _0x1a38b8 + 1;
      if (!_0x1429c8.streamId) {
        _0x1429c8.streamId = `stream_${_0x1429c8.id}`;
      }
      const _0x499f30 = _0x1429c8.productImage?.name ? _0x1429c8.productImage.name.replace(/\.[^.]+$/, "").slice(0, 14) : "";
      _0x1429c8.streamLabel = _0x1429c8.productImage ? `Luồng SP #${_0x1a38b8 + 1}${_0x499f30 ? ` (${_0x499f30})` : ""}` : `Luồng Video #${_0x1a38b8 + 1}`;
      if (_0x1429c8.productImage && (_0x1429c8.productImage.b64 || _0x1429c8.productImage.dataUrl)) {
        _0x599406.push({
          ..._0x1429c8.productImage,
          id: _0x1429c8.streamId,
          rowId: _0x1429c8.id,
          streamIndex: _0x1a38b8 + 1
        });
      }
    });
    _0x24b766.bulkProductImages = _0x599406;
    _0x24b766.bulkProductImage = _0x599406[0] || null;
  }
  function _0x30ef98() {
    _0x4121d8();
    const _0x2b5de4 = _0x12b299("#bulkProductListBox");
    const _0x210db4 = _0x12b299("#btnClearBulkProduct");
    const _0x5b8454 = _0x12b299("#bulkProductCountBadge");
    const _0x32f6bb = _0x24b766.bulkProductImages || [];
    const _0x51241c = _0x24b766.batchRows.length;
    if (_0x5b8454) {
      const _0x2a6291 = _0x32f6bb.length;
      _0x5b8454.textContent = `📦 ${_0x2a6291} SP (${_0x51241c || _0x2a6291} luồng Video) · 🔗 >10s tự ghép Video`;
    }
    if (_0x210db4) {
      _0x210db4.style.display = _0x32f6bb.length > 0 || _0x51241c > 0 ? "inline-flex" : "none";
    }
    if (_0x2b5de4) {
      _0x2b5de4.innerHTML = _0x32f6bb.map((_0xfa6610, _0x3541b9) => `
          <span class="product-chip" title="Luồng SP #${_0xfa6610.streamIndex || _0x3541b9 + 1}: ${_0x44d7bf(_0xfa6610.name)}">
            <img src="${_0xfa6610.dataUrl}" alt="" />
            <span>SP#${_0xfa6610.streamIndex || _0x3541b9 + 1}</span>
            <button type="button" class="product-chip-remove" data-remove-bulk-row="${_0x44d7bf(_0xfa6610.rowId || "")}" data-remove-bulk-prod="${_0x3541b9}" title="Bỏ Luồng SP #${_0xfa6610.streamIndex || _0x3541b9 + 1}">×</button>
          </span>`).join("");
    }
    const _0x3835d2 = _0x12b299("#scriptProductListBox");
    const _0xd4439b = _0x12b299("#btnClearScriptProduct");
    const _0x4139d8 = _0x24b766.scriptProductImages || [];
    _0x24b766.scriptProductImage = _0x4139d8[0] || null;
    if (_0xd4439b) {
      _0xd4439b.style.display = _0x4139d8.length > 0 ? "inline-flex" : "none";
    }
    if (_0x3835d2) {
      _0x3835d2.innerHTML = _0x4139d8.map((_0x4b2283, _0x91756f) => `
          <span class="product-chip" title="Luồng SP #${_0x91756f + 1}: ${_0x44d7bf(_0x4b2283.name)}">
            <img src="${_0x4b2283.dataUrl}" alt="" />
            <span>SP#${_0x91756f + 1}</span>
            <button type="button" class="product-chip-remove" data-remove-script-prod="${_0x91756f}" title="Bỏ SP #${_0x91756f + 1}">×</button>
          </span>`).join("");
    }
  }
  function _0x1b518e({
    preserveFinished = true,
    clearIfEmpty = false
  } = {}) {
    const _0x1c60ba = _0x2ebf7e() || _0x31e60d;
    const _0x562a08 = _0x12b299("#bulkAspectSelect")?.value || "9:16";
    const _0x11c12a = _0x12b299("#bulkDurationSelect")?.value || "20s";
    const _0x30aaa1 = _0x12b299("#bulkQualitySelect")?.value || "4K";
    const _0xc259f9 = _0x12b299("#bulkAccountSelect")?.value || "";
    const _0x4c0b7e = _0x24b766.accounts.find(_0xda82f4 => _0xda82f4.id === _0xc259f9);
    const _0x54987a = _0x4c0b7e ? _0x4c0b7e.name : "";
    const _0x3c41d8 = _0x24b766.bulkCharacterImage;
    if (clearIfEmpty && _0x24b766.batchRows.length === 0) {
      _0x431b76();
      _0x22b479();
      return;
    }
    for (const _0x2af99c of _0x24b766.batchRows) {
      const _0x2b25da = _0x2af99c.status === "running" || _0x3d244c.has(_0x2af99c.id) || preserveFinished && _0x2af99c.status === "done";
      if (!_0x2b25da) {
        _0x2af99c.prompt = _0x1c60ba;
        _0x2af99c.aspectRatio = _0x562a08;
        _0x2af99c.duration = _0x11c12a;
        _0x2af99c.quality = _0x30aaa1;
        if (_0xc259f9 !== undefined) {
          _0x2af99c.accountId = _0xc259f9;
          if (_0x54987a) {
            _0x2af99c.accountName = _0x54987a;
          }
        }
        if (_0x3c41d8) {
          _0x2af99c.characterImage = {
            ..._0x3c41d8
          };
        }
      }
    }
    const _0x1b20e8 = _0x24b766.batchRows.length;
    if (_0x1b20e8 > 0) {
      const _0x1c5a63 = _0x12b299("#bulkConcurrencySelect");
      if (_0x1c5a63) {
        const _0x4be4da = String(Math.min(20, Math.max(1, _0x1b20e8)));
        if (Array.from(_0x1c5a63.options).some(_0x3087f8 => _0x3087f8.value === _0x4be4da)) {
          _0x1c5a63.value = _0x4be4da;
        }
      }
      if (_0x12b299("#promptStreamCountInput")) {
        _0x12b299("#promptStreamCountInput").value = String(_0x1b20e8);
      }
    }
    _0x30ef98();
    _0x431b76();
    _0x22b479();
  }
  function _0x15bad9(_0x206818) {
    const _0x45c815 = _0x2ebf7e() || _0x31e60d;
    if (!_0x45c815.trim()) {
      _0x1fb26a("Vui lòng nhập nội dung Prompt Tạo Video trước khi tạo luồng!", true);
      _0x12b299("#bulkVideoPromptsInput")?.focus();
      return;
    }
    const _0x145dd8 = Number(_0x12b299("#promptStreamCountInput")?.value || 3);
    const _0x2a3a9e = Math.max(1, Math.min(20, Number(_0x206818 || _0x145dd8 || 3)));
    const _0xe7efd7 = _0x12b299("#bulkAspectSelect")?.value || "9:16";
    const _0x3818f8 = _0x12b299("#bulkDurationSelect")?.value || "20s";
    const _0x971577 = _0x12b299("#bulkQualitySelect")?.value || "4K";
    const _0x4336cd = _0x12b299("#bulkAccountSelect")?.value || "";
    const _0x52908b = _0x24b766.bulkCharacterImage;
    for (const _0xecfeda of _0x24b766.batchRows) {
      if (_0xecfeda.status !== "running" && !_0x3d244c.has(_0xecfeda.id) && _0xecfeda.status !== "done") {
        _0xecfeda.prompt = _0x45c815;
        _0xecfeda.aspectRatio = _0xe7efd7;
        _0xecfeda.duration = _0x3818f8;
        _0xecfeda.quality = _0x971577;
        if (_0x52908b) {
          _0xecfeda.characterImage = {
            ..._0x52908b
          };
        }
        if (_0x4336cd) {
          _0xecfeda.accountId = _0x4336cd;
        }
      }
    }
    const _0x2dd2a6 = _0x24b766.batchRows.length === 0 ? _0x2a3a9e : Math.max(0, _0x2a3a9e - _0x24b766.batchRows.length);
    const _0x5287f2 = _0x2dd2a6 > 0 ? _0x2dd2a6 : _0x206818 ? Number(_0x206818) : 0;
    for (let _0x26149b = 0; _0x26149b < _0x5287f2; _0x26149b += 1) {
      const _0x5dae09 = _0x24b766.batchRows.length + 1;
      const _0x2d5b09 = _0x13250f();
      const _0x4d6f09 = `stream_vid_${_0x5dae09}_${_0x2d5b09}`;
      _0x24b766.batchRows.push({
        id: _0x2d5b09,
        selected: true,
        mode: "video",
        stepOrder: 1,
        streamIndex: _0x5dae09,
        streamId: _0x4d6f09,
        streamLabel: `Luồng Video #${_0x5dae09}`,
        prompt: _0x45c815,
        aspectRatio: _0xe7efd7,
        duration: _0x3818f8,
        quality: _0x971577,
        characterImage: _0x52908b ? {
          ..._0x52908b
        } : null,
        productImage: null,
        referenceImage: null,
        accountId: _0x4336cd,
        accountName: "",
        status: "idle",
        error: "",
        mediaUrl: "",
        filename: ""
      });
    }
    const _0x19e201 = _0x24b766.batchRows.length;
    const _0x3ef64c = _0x12b299("#bulkConcurrencySelect");
    if (_0x3ef64c) {
      const _0x4ac318 = String(Math.min(20, Math.max(1, _0x19e201)));
      if (Array.from(_0x3ef64c.options).some(_0x28a0ee => _0x28a0ee.value === _0x4ac318)) {
        _0x3ef64c.value = _0x4ac318;
      }
    }
    if (_0x12b299("#promptStreamCountInput")) {
      _0x12b299("#promptStreamCountInput").value = String(_0x19e201);
    }
    _0x30ef98();
    _0xf2b949();
    _0x22b479();
    _0x1fb26a(`🎬 Đã sẵn sàng ${_0x19e201} Luồng Video từ Prompt cố định!`);
  }
  function _0x4887a8() {
    const _0x54e7c9 = _0x2ebf7e() || _0x31e60d;
    const _0x16b42c = _0x12b299("#bulkAspectSelect")?.value || "9:16";
    const _0x4e014b = _0x12b299("#bulkDurationSelect")?.value || "20s";
    const _0x1b77b4 = _0x12b299("#bulkQualitySelect")?.value || "4K";
    const _0x4daa41 = _0x12b299("#bulkAccountSelect")?.value || "";
    const _0x519869 = _0x24b766.bulkCharacterImage;
    const _0x4b3084 = _0x24b766.batchRows.length + 1;
    const _0x157da7 = _0x13250f();
    const _0x197ef6 = `stream_vid_${_0x4b3084}_${_0x157da7}`;
    _0x24b766.batchRows.push({
      id: _0x157da7,
      selected: true,
      mode: "video",
      stepOrder: 1,
      streamIndex: _0x4b3084,
      streamId: _0x197ef6,
      streamLabel: `Luồng Video #${_0x4b3084}`,
      prompt: _0x54e7c9,
      aspectRatio: _0x16b42c,
      duration: _0x4e014b,
      quality: _0x1b77b4,
      characterImage: _0x519869 ? {
        ..._0x519869
      } : null,
      productImage: null,
      referenceImage: null,
      accountId: _0x4daa41,
      accountName: "",
      status: "idle",
      error: "",
      mediaUrl: "",
      filename: ""
    });
    const _0x4c6fed = _0x12b299("#bulkConcurrencySelect");
    if (_0x4c6fed) {
      const _0x2fe386 = String(Math.min(20, Math.max(1, _0x24b766.batchRows.length)));
      if (Array.from(_0x4c6fed.options).some(_0x3a0e49 => _0x3a0e49.value === _0x2fe386)) {
        _0x4c6fed.value = _0x2fe386;
      }
    }
    if (_0x12b299("#promptStreamCountInput")) {
      _0x12b299("#promptStreamCountInput").value = String(_0x24b766.batchRows.length);
    }
    _0x30ef98();
    _0xf2b949();
    _0x22b479();
    _0x1fb26a(`➕ Đã thêm Luồng Video #${_0x4b3084} vào bảng!`);
  }
  function _0x2b3722() {
    _0x24b766.batchRows = _0x24b766.batchRows.filter(_0x1f53e0 => _0x1f53e0.mode !== "image");
    _0x24b766.batchRows.forEach((_0x2e438f, _0x2155c3) => {
      _0x2e438f.mode = "video";
      _0x2e438f.stepOrder = 1;
      _0x2e438f.streamIndex = _0x2155c3 + 1;
      if (!_0x2e438f.streamId) {
        _0x2e438f.streamId = `stream_${_0x2e438f.id}`;
      }
      const _0x7e16f9 = _0x2e438f.productImage?.name ? _0x2e438f.productImage.name.replace(/\.[^.]+$/, "").slice(0, 14) : "";
      _0x2e438f.streamLabel = _0x2e438f.productImage ? `Luồng SP #${_0x2155c3 + 1}${_0x7e16f9 ? ` (${_0x7e16f9})` : ""}` : `Luồng Video #${_0x2155c3 + 1}`;
    });
  }
  function _0x1843a4() {
    _0x24b766.theme = "light";
    document.documentElement.setAttribute("data-theme", "light");
    localStorage.setItem("emHung_theme", "light");
  }
  function _0x3893f8(_0x31ed12) {
    _0x24b766.zoom = Math.min(140, Math.max(65, Math.round(Number(_0x31ed12) || 100)));
    localStorage.setItem("emHung_zoom", String(_0x24b766.zoom));
    const _0x4320ff = _0x24b766.zoom / 100;
    if (window.emHungDesktop && typeof window.emHungDesktop.setZoomFactor === "function") {
      document.body.style.zoom = "";
      document.documentElement.style.setProperty("--app-zoom", "1");
      window.emHungDesktop.setZoomFactor(_0x4320ff);
    } else {
      document.documentElement.style.setProperty("--app-zoom", String(_0x4320ff));
      document.body.style.zoom = `${_0x24b766.zoom}%`;
    }
    const _0x3b29d4 = _0x12b299("#zoomValueText");
    if (_0x3b29d4) {
      _0x3b29d4.textContent = `${_0x24b766.zoom}%`;
    }
  }
  function _0x17d572(_0x214638) {
    const _0x28c8a4 = _0x12b299("#btnShowChromeWindow");
    const _0x1ae3bb = _0x12b299("#btnHideChromeWindow");
    const _0x386e90 = _0x12b299("#btnSideShowChrome");
    const _0x4df55e = _0x12b299("#btnSideHideChrome");
    if (_0x214638 === false) {
      if (_0x1ae3bb) {
        _0x1ae3bb.classList.add("btn-warn");
        _0x1ae3bb.textContent = "🙈 Đang Ẩn Chrome";
      }
      if (_0x28c8a4) {
        _0x28c8a4.classList.remove("btn-primary");
        _0x28c8a4.textContent = "👁 Hiện Chrome (Gọn)";
      }
      if (_0x4df55e) {
        _0x4df55e.textContent = "🙈 Đang Ẩn";
      }
      if (_0x386e90) {
        _0x386e90.textContent = "👁 Hiện Chrome";
      }
    } else {
      if (_0x1ae3bb) {
        _0x1ae3bb.classList.remove("btn-warn");
        _0x1ae3bb.textContent = "🙈 Ẩn Chrome";
      }
      if (_0x28c8a4) {
        _0x28c8a4.textContent = "👁 Hiện Chrome (Gọn)";
      }
      if (_0x4df55e) {
        _0x4df55e.textContent = "🙈 Ẩn Chrome";
      }
      if (_0x386e90) {
        _0x386e90.textContent = "👁 Hiện Chrome";
      }
    }
  }
  function _0x3eca3b(_0x30f65f) {
    const _0x4aaad5 = Math.min(99, Math.max(5, Number(_0x30f65f.progressPct) || 15));
    const _0x5ae777 = String(_0x30f65f.progressText || "Đang xử lý trên Chrome...");
    const _0x3f7271 = _0x5ae777.match(/\((\d+s)\)/);
    const _0x1a313f = _0x3f7271 ? ` (${_0x3f7271[1]})` : "";
    let _0x1c144b = "Đang tạo";
    if (/mở cửa sổ|nạp cookie|kết nối/i.test(_0x5ae777)) {
      _0x1c144b = "Mở Chrome";
    } else if (/tải.*ảnh|tham chiếu|upload/i.test(_0x5ae777)) {
      _0x1c144b = "Nạp ảnh";
    } else if (/gửi lệnh|nhập prompt/i.test(_0x5ae777)) {
      _0x1c144b = "Gửi lệnh";
    } else if (/ghép|stitch|ffmpeg|nối/i.test(_0x5ae777)) {
      _0x1c144b = "Ghép video";
    } else if (/tải file|lưu|hoàn chỉnh về máy/i.test(_0x5ae777)) {
      _0x1c144b = "Tải MP4";
    } else if (/phân cảnh|render|tạo video/i.test(_0x5ae777)) {
      _0x1c144b = "Tạo cảnh";
    }
    return {
      pct: _0x4aaad5,
      shortText: `⏳ ${_0x4aaad5}% · ${_0x1c144b}${_0x1a313f}`,
      fullTitle: `${_0x4aaad5}% — ${_0x5ae777}`
    };
  }
  function _0x3d8229(_0x1b9df5) {
    _0x38973a(".nav-item").forEach(_0x25dac7 => {
      _0x25dac7.classList.toggle("active", _0x25dac7.dataset.view === _0x1b9df5);
    });
    _0x38973a(".view-panel").forEach(_0x2aa046 => {
      _0x2aa046.classList.toggle("active", _0x2aa046.id === `view-${_0x1b9df5}`);
    });
    if (_0x1b9df5 === "media") {
      _0x18bace();
    }
    if (_0x1b9df5 === "tasks") {
      _0x278a10();
    }
    if (_0x1b9df5 === "accounts") {
      _0x9d10a0();
    }
    if (_0x1b9df5 === "tiktok") {
      _0x328f58();
    }
  }
  async function _0x14e034() {
    try {
      const _0x58ec57 = await _0x1a1665("/admin/status");
      _0x24b766.status = _0x58ec57;
      const _0x4048d9 = `${_0x58ec57.base_url}/v1`;
      if (_0x12b299("#sideBaseUrlText")) {
        _0x12b299("#sideBaseUrlText").textContent = _0x4048d9;
      }
      if (_0x12b299("#apiBaseUrlInput")) {
        _0x12b299("#apiBaseUrlInput").value = _0x4048d9;
      }
      if (_0x12b299("#apiKeyInput")) {
        _0x12b299("#apiKeyInput").value = _0x58ec57.api_key || "";
      }
      const _0x4c30ec = _0x12b299("#sideCdpStatus");
      if (_0x4c30ec) {
        const _0x5eb0f1 = _0x58ec57.settings && _0x58ec57.settings.showChromeWindow === false;
        if (_0x58ec57.chrome_alive) {
          _0x4c30ec.innerHTML = `<span class="status-dot"></span>${_0x5eb0f1 ? "Chạy ngầm" : "Đang mở"} (:${_0x58ec57.cdp_port})`;
        } else if (_0x58ec57.chrome_installed) {
          _0x4c30ec.innerHTML = "<span class=\"status-dot\"></span>Tự bật khi chạy";
        } else {
          _0x4c30ec.innerHTML = "<span class=\"status-dot warn\"></span>Chưa thấy Chrome";
        }
      }
      if (_0x58ec57.settings) {
        _0x17d572(_0x58ec57.settings.showChromeWindow !== false);
      }
      if (_0x12b299("#sideActiveAccounts")) {
        _0x12b299("#sideActiveAccounts").textContent = `${_0x58ec57.stats.accounts.live ?? _0x58ec57.stats.accounts.active} / ${_0x58ec57.stats.accounts.total} ních`;
      }
      if (_0x12b299("#sideRunningTasks")) {
        _0x12b299("#sideRunningTasks").textContent = `${_0x58ec57.active_tasks || 0} luồng`;
      }
      if (_0x12b299("#navBadgeAccounts")) {
        _0x12b299("#navBadgeAccounts").textContent = String(_0x58ec57.stats.accounts.live ?? _0x58ec57.stats.accounts.active);
      }
      if (_0x12b299("#navBadgeMedia")) {
        _0x12b299("#navBadgeMedia").textContent = String(_0x58ec57.stats.media_count || 0);
      }
      if (_0x12b299("#navBadgeTasks")) {
        _0x12b299("#navBadgeTasks").textContent = String(_0x58ec57.stats.tasks.total || 0);
      }
      if (_0x58ec57.stats && _0x58ec57.stats.accounts) {
        const _0x570a31 = _0x24b766.accounts.filter(_0x39bc79 => _0x39bc79.status === "live" || _0x39bc79.status === "active").length;
        if (_0x58ec57.stats.accounts.total !== _0x24b766.accounts.length || _0x58ec57.stats.accounts.active !== _0x570a31) {
          _0x9d10a0();
        }
      }
      if (Array.isArray(_0x58ec57.running_tasks) && _0x58ec57.running_tasks.length > 0) {
        let _0x5168d4 = false;
        const _0x27e4db = new Set();
        for (const _0x4ca75d of _0x58ec57.running_tasks) {
          let _0x5b23ec = null;
          if (_0x4ca75d.row_id) {
            _0x5b23ec = _0x24b766.batchRows.find(_0x1ddb79 => _0x1ddb79.id === _0x4ca75d.row_id);
          }
          if (!_0x5b23ec) {
            _0x5b23ec = _0x24b766.batchRows.find(_0x536793 => _0x536793.status === "running" && !_0x27e4db.has(_0x536793.id) && _0x536793.prompt && _0x4ca75d.prompt && _0x4ca75d.prompt.includes(_0x536793.prompt.trim().slice(0, 25)));
          }
          if (_0x5b23ec) {
            _0x27e4db.add(_0x5b23ec.id);
            _0x5b23ec.progressPct = _0x4ca75d.progress || 15;
            _0x5b23ec.progressText = _0x4ca75d.progress_text || "Đang xử lý trên Chrome...";
            _0x5168d4 = true;
          }
        }
        if (_0x5168d4) {
          _0x2a2e61();
        }
      } else if (Number(_0x58ec57.active_tasks || 0) === 0) {
        let _0x4cbb0b = false;
        for (const _0x4e5bd0 of _0x24b766.batchRows) {
          if (_0x4e5bd0.status === "running" && !_0x3d244c.has(_0x4e5bd0.id)) {
            _0x4e5bd0.status = _0x4e5bd0.mediaUrl ? "done" : "idle";
            _0x4cbb0b = true;
          }
        }
        if (_0x4cbb0b) {
          _0xf2b949();
          _0x22b479();
        }
      }
      if (_0x58ec57.settings) {
        if (_0x12b299("#setMaxConcurrency") && document.activeElement !== _0x12b299("#setMaxConcurrency")) {
          _0x12b299("#setMaxConcurrency").value = _0x58ec57.settings.maxConcurrency || 3;
        }
        if (_0x12b299("#setKeepaliveMin") && document.activeElement !== _0x12b299("#setKeepaliveMin")) {
          _0x12b299("#setKeepaliveMin").value = _0x58ec57.settings.keepaliveIntervalMinutes || 360;
        }
        if (_0x12b299("#setGenTimeout") && document.activeElement !== _0x12b299("#setGenTimeout")) {
          _0x12b299("#setGenTimeout").value = _0x58ec57.settings.genTimeout || 180;
        }
        if (_0x12b299("#setVideoTimeout") && document.activeElement !== _0x12b299("#setVideoTimeout")) {
          _0x12b299("#setVideoTimeout").value = _0x58ec57.settings.videoTimeout || 600;
        }
        if (_0x58ec57.settings.geminiApiKey && _0x12b299("#scriptGeminiKeyInput") && !_0x12b299("#scriptGeminiKeyInput").value && document.activeElement !== _0x12b299("#scriptGeminiKeyInput")) {
          _0x12b299("#scriptGeminiKeyInput").value = _0x58ec57.settings.geminiApiKey;
        }
        if (_0x58ec57.settings.geminiApiKey && _0x12b299("#setGeminiApiKey") && !_0x12b299("#setGeminiApiKey").value && document.activeElement !== _0x12b299("#setGeminiApiKey")) {
          _0x12b299("#setGeminiApiKey").value = _0x58ec57.settings.geminiApiKey;
        }
        if (_0x58ec57.settings.geminiModel && _0x12b299("#scriptGeminiModelSelect") && document.activeElement !== _0x12b299("#scriptGeminiModelSelect")) {
          _0x12b299("#scriptGeminiModelSelect").value = _0x58ec57.settings.geminiModel;
        }
      }
      _0xfa383a(_0x4048d9, _0x58ec57.api_key);
    } catch (_0x20b258) {}
  }
  function _0x2a2e61() {
    for (const _0x521937 of _0x24b766.batchRows) {
      if (_0x521937.status === "running") {
        const _0x29caa0 = document.querySelector(`[data-row-status-id="${_0x521937.id}"]`);
        if (_0x29caa0) {
          const {
            pct: _0x4a0cfd,
            shortText: _0x3e6479,
            fullTitle: _0x3a5170
          } = _0x3eca3b(_0x521937);
          _0x29caa0.title = _0x3a5170;
          const _0x593956 = _0x29caa0.querySelector(".badge-running");
          if (_0x593956) {
            _0x593956.textContent = _0x3e6479;
          }
          const _0x3c2f07 = _0x29caa0.querySelector(".mini-progress-fill");
          if (_0x3c2f07) {
            _0x3c2f07.style.width = `${_0x4a0cfd}%`;
          }
        }
      }
    }
  }
  function _0xfa383a(_0x4df857, _0x558904) {
    const _0xbb9213 = _0x12b299("#apiCodeExamplesBox");
    if (!_0xbb9213) {
      return;
    }
    _0xbb9213.textContent = `# 1. Chat / Viết code với Muse-Spark (Chuẩn OpenAI SDK)
curl ${_0x4df857}/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${_0x558904}" \\
  -d '{
    "model": "muse-spark",
    "messages": [{"role": "user", "content": "Viết kịch bản 5 cảnh TikTok về cà phê Việt Nam"}],
    "stream": true
  }'

# 2. Tạo Ảnh AI (muse-image / dall-e-3) hỗ trợ 1K / 2K / 4K
curl ${_0x4df857}/images/generations \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${_0x558904}" \\
  -d '{
    "model": "muse-image",
    "prompt": "Poster trà sữa kem cheese ánh sáng studio 4K",
    "aspect_ratio": "9:16",
    "quality": "4K"
  }'

# 3. Tạo Video AI (muse-video / sora / veo-3) hỗ trợ 20s / 30s / 40s / 50s & 1K/2K/4K
curl ${_0x4df857}/videos \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${_0x558904}" \\
  -d '{
    "model": "muse-video",
    "prompt": "Flycam ruộng bậc thang Mù Cang Chải mùa lúa chín vàng óng",
    "aspect_ratio": "9:16",
    "duration": "20s",
    "quality": "4K"
  }'`;
  }
  async function _0x9d10a0() {
    try {
      const _0x28a1a8 = await _0x1a1665("/admin/accounts");
      _0x24b766.accounts = _0x28a1a8.accounts || [];
      _0x3c85a3();
      _0x4e6790();
    } catch (_0x4738c2) {
      _0x1fb26a(`Lỗi tải danh sách ních: ${_0x4738c2.message}`, true);
    }
  }
  function _0x4e6790() {
    const _0xfa0aae = _0x12b299("#bulkAccountSelect");
    if (!_0xfa0aae) {
      return;
    }
    const _0x13312d = _0xfa0aae.value;
    const _0x47a00b = ["<option value=\"\">🔄 Xoay vòng ních LIVE</option>"];
    for (const _0xededcf of _0x24b766.accounts) {
      if (_0xededcf.status === "live" || _0xededcf.status === "active") {
        const _0x37f589 = _0xededcf.status === "live" ? "🟢" : "🟡";
        _0x47a00b.push(`<option value="${_0x44d7bf(_0xededcf.id)}">${_0x37f589} ${_0x44d7bf(_0xededcf.name)} (${_0xededcf.use_count || 0})</option>`);
      }
    }
    _0xfa0aae.innerHTML = _0x47a00b.join("");
    _0xfa0aae.value = _0x13312d;
  }
  function _0x3c85a3() {
    const _0x3dd4cf = _0x12b299("#accountsTableBody");
    if (!_0x3dd4cf) {
      return;
    }
    const _0x1fdafc = _0x24b766.accounts.filter(_0xa535f6 => _0xa535f6.status === "live" || _0xa535f6.status === "active").length;
    const _0xe4a977 = _0x24b766.accounts.filter(_0x240a43 => _0x240a43.status === "die" || _0x240a43.status === "invalid").length;
    if (_0x12b299("#accStatActive")) {
      _0x12b299("#accStatActive").textContent = String(_0x1fdafc);
    }
    if (_0x12b299("#accStatTotal")) {
      _0x12b299("#accStatTotal").textContent = String(_0x24b766.accounts.length);
    }
    if (_0x12b299("#accStatInvalid")) {
      _0x12b299("#accStatInvalid").textContent = String(_0xe4a977);
    }
    if (_0x12b299("#navBadgeAccounts")) {
      _0x12b299("#navBadgeAccounts").textContent = String(_0x1fdafc);
    }
    if (!_0x24b766.accounts.length) {
      _0x3dd4cf.innerHTML = "\n        <tr>\n          <td colspan=\"9\" style=\"text-align:center; padding: 28px; color: var(--muted)\">\n            Chưa có ních Muse.ai nào. Hãy bấm nút\n            <strong style=\"color: var(--accent-strong)\">🌐 Mở Chrome đăng nhập (Tự lấy Cookie)</strong>\n            ở góc trên hoặc dán Cookie vào ô bên trên!\n          </td>\n        </tr>";
      return;
    }
    _0x3dd4cf.innerHTML = _0x24b766.accounts.map(_0x4ffb86 => {
      let _0x5e0c6d = "<span class=\"badge badge-warn\">🟡 Chưa Check Live</span>";
      if (_0x4ffb86.status === "live") {
        _0x5e0c6d = "<span class=\"badge badge-ok\">🟢 LIVE (Dùng được)</span>";
      } else if (_0x4ffb86.status === "disabled") {
        _0x5e0c6d = "<span class=\"badge badge-idle\">⏸ Đang tạm dừng</span>";
      } else if (_0x4ffb86.status === "die" || _0x4ffb86.status === "invalid") {
        _0x5e0c6d = `<span class="badge badge-fail" title="${_0x44d7bf(_0x4ffb86.last_error)}">🔴 DIE (Không dùng được)</span>`;
      }
      let _0x24b6eb = "<span class=\"badge badge-idle\">Không rõ</span>";
      if (_0x4ffb86.expires_in_hours !== null && _0x4ffb86.expires_in_hours !== undefined) {
        if (_0x4ffb86.expires_in_hours <= 0) {
          _0x24b6eb = "<span class=\"badge badge-fail\">Đã hết hạn</span>";
        } else if (_0x4ffb86.expires_in_hours < 12) {
          _0x24b6eb = `<span class="badge badge-warn">Còn ${_0x4ffb86.expires_in_hours}h</span>`;
        } else {
          _0x24b6eb = `<span class="badge badge-ok">Còn ${_0x4ffb86.expires_in_hours}h</span>`;
        }
      }
      const _0x547fc5 = _0x4ffb86.quota?.used_percent || "Chưa đo";
      const _0x2b92ca = (_0x4ffb86.status === "die" || _0x4ffb86.status === "invalid" || _0x4ffb86.last_error) && _0x4ffb86.last_error ? `<div style="font-size:11px; color:var(--danger); margin-top:3px; max-width:260px">${_0x44d7bf(_0x4ffb86.last_error)}</div>` : _0x4ffb86.vm_state ? `<div style="font-size:11px; color:var(--accent-strong); margin-top:2px">VM: ${_0x44d7bf(_0x4ffb86.vm_state)}</div>` : "";
      const _0x52a438 = _0x4ffb86.cdp_port || 9225;
      return `
          <tr>
            <td>
              <code>${_0x44d7bf(_0x4ffb86.id)}</code>
              <div style="font-size:10.5px; color:var(--accent-strong); margin-top:2px" title="Profile Chrome độc lập của ních này (Cổng CDP :${_0x52a438})">🌐 :${_0x52a438}</div>
            </td>
            <td>
              <strong>${_0x44d7bf(_0x4ffb86.name)}</strong>
              ${_0x4ffb86.email ? `<div style="font-size:11px;color:var(--muted)">${_0x44d7bf(_0x4ffb86.email)}</div>` : ""}
            </td>
            <td>
              ${_0x5e0c6d}
              ${_0x2b92ca}
            </td>
            <td>${_0x4ffb86.cookie_count} cookies ${_0x4ffb86.has_session ? "✓" : "⚠️ Thiếu hatch_sess"}</td>
            <td>${_0x24b6eb}</td>
            <td><span class="badge badge-idle">${_0x44d7bf(_0x547fc5)}</span></td>
            <td>${_0x4ffb86.use_count || 0} lượt / ${_0x4ffb86.fail_count || 0} lỗi</td>
            <td>${_0x54afa4(_0x4ffb86.last_keepalive)}</td>
            <td>
              <div style="display:flex; gap:5px; flex-wrap:wrap">
                <button class="btn btn-primary btn-sm" data-acc-action="open-chrome" data-id="${_0x44d7bf(_0x4ffb86.id)}" title="Mở cửa sổ Chrome riêng của ních này (Cổng :${_0x52a438}) để xem hoặc đăng nhập lại">🌐 Mở Chrome</button>
                <button class="btn btn-soft btn-sm" data-acc-action="renew" data-id="${_0x44d7bf(_0x4ffb86.id)}" title="Mở Chrome kiểm tra LIVE / DIE và gia hạn 48h">🔍 Check Live/Die</button>
                <button class="btn btn-sm" data-acc-action="quota" data-id="${_0x44d7bf(_0x4ffb86.id)}" title="Kiểm tra Quota">📊 Quota</button>
                <button class="btn btn-sm" data-acc-action="toggle" data-id="${_0x44d7bf(_0x4ffb86.id)}">${_0x4ffb86.status === "disabled" ? "▶ Bật" : "⏸"}</button>
                <button class="btn btn-danger btn-sm" data-acc-action="delete" data-id="${_0x44d7bf(_0x4ffb86.id)}">🗑</button>
              </div>
            </td>
          </tr>
        `;
    }).join("");
  }
  async function _0x285971() {
    try {
      const _0x1fcf3d = await _0x1a1665("/admin/batch-rows");
      const _0x33c0fd = Array.isArray(_0x1fcf3d.rows) ? _0x1fcf3d.rows : [];
      const _0x264bda = _0x33c0fd.filter(_0x2daf50 => _0x2daf50.mode !== "image");
      if (_0x264bda.length > 0) {
        let _0x2c2302 = false;
        _0x24b766.batchRows = _0x264bda.map(_0x528ed5 => {
          const _0x24e51f = _0x528ed5.status === "error" && /still sending/i.test(String(_0x528ed5.error || ""));
          const _0x30e4d8 = _0x528ed5.status === "done" && !_0x528ed5.mediaUrl;
          if (_0x30e4d8 || _0x24e51f) {
            _0x2c2302 = true;
          }
          const _0x45de2c = _0x528ed5.status === "running" && !_0x3d244c.has(_0x528ed5.id) || _0x24e51f || _0x30e4d8 ? _0x528ed5.mediaUrl ? "done" : "idle" : _0x528ed5.status || "idle";
          return {
            quality: "4K",
            duration: "20s",
            characterImage: null,
            productImage: null,
            referenceImage: null,
            ..._0x528ed5,
            status: _0x45de2c,
            error: _0x24e51f ? "" : _0x528ed5.error || "",
            mode: "video",
            stepOrder: 1
          };
        });
        if (_0x2c2302) {
          _0xf2b949();
        }
        for (const _0x312777 of _0x24b766.batchRows) {
          if (!_0x24b766.bulkCharacterImage && _0x312777.characterImage && _0x312777.characterImage.dataUrl) {
            _0x24b766.bulkCharacterImage = {
              ..._0x312777.characterImage
            };
            if (_0x12b299("#bulkCharacterThumb")) {
              _0x12b299("#bulkCharacterThumb").src = _0x312777.characterImage.dataUrl;
            }
            if (_0x12b299("#bulkCharacterName")) {
              _0x12b299("#bulkCharacterName").textContent = _0x312777.characterImage.name || "NV";
            }
            if (_0x12b299("#bulkCharacterPreviewBox")) {
              _0x12b299("#bulkCharacterPreviewBox").style.display = "inline-flex";
            }
            break;
          }
        }
        _0x2b3722();
        _0x30ef98();
      } else {
        _0x24b766.batchRows = [];
        _0x30ef98();
        await _0xf2b949();
      }
      _0x22b479();
    } catch (_0x1d8127) {
      _0x22b479();
    }
  }
  let _0x3cec72 = null;
  function _0x431b76() {
    if (_0x3cec72) {
      clearTimeout(_0x3cec72);
    }
    _0x3cec72 = setTimeout(() => {
      _0xf2b949();
    }, 450);
  }
  async function _0xf2b949() {
    try {
      const _0x5521a7 = _0x24b766.batchRows.map(_0xeccead => ({
        ..._0xeccead,
        status: _0xeccead.status === "running" ? "idle" : _0xeccead.status
      }));
      await _0x1a1665("/admin/batch-rows", {
        method: "POST",
        body: {
          rows: _0x5521a7
        }
      });
    } catch (_0x18fb51) {}
  }
  function _0x2bde4e() {
    const _0x4f065c = _0x24b766.batchRows.length;
    const _0x264295 = _0x24b766.batchRows.filter(_0x43f3af => _0x43f3af.selected).length;
    const _0x400791 = _0x24b766.batchRows.filter(_0x1fabfb => _0x1fabfb.status === "running").length;
    const _0x27548c = _0x24b766.batchRows.filter(_0x246993 => _0x246993.status === "done").length;
    if (_0x12b299("#batchStatTotal")) {
      _0x12b299("#batchStatTotal").textContent = String(_0x4f065c);
    }
    if (_0x12b299("#batchStatSelected")) {
      _0x12b299("#batchStatSelected").textContent = String(_0x264295);
    }
    if (_0x12b299("#batchStatRunning")) {
      _0x12b299("#batchStatRunning").textContent = String(_0x400791);
    }
    if (_0x12b299("#batchStatDone")) {
      _0x12b299("#batchStatDone").textContent = String(_0x27548c);
    }
    if (_0x12b299("#navBadgeBatch")) {
      _0x12b299("#navBadgeBatch").textContent = String(_0x4f065c);
    }
    const _0x51f3b5 = _0x4f065c > 0 ? Math.round(_0x27548c / _0x4f065c * 100) : 0;
    if (_0x12b299("#batchOverallProgressFill")) {
      _0x12b299("#batchOverallProgressFill").style.width = `${_0x51f3b5}%`;
    }
    if (_0x12b299("#batchOverallProgressText")) {
      _0x12b299("#batchOverallProgressText").textContent = `${_0x27548c}/${_0x4f065c} · ${_0x51f3b5}%`;
    }
  }
  function _0x22b479() {
    _0x2bde4e();
    const _0x1a6a04 = _0x12b299("#batchTableBody");
    if (!_0x1a6a04) {
      return;
    }
    if (!_0x24b766.batchRows.length) {
      _0x1a6a04.innerHTML = "\n        <tr>\n          <td colspan=\"10\" style=\"text-align:center; padding: 34px; color: var(--muted)\">\n            <div style=\"display:flex; flex-direction:column; align-items:center; gap:10px\">\n              <div>🎬 <strong>Chưa có Luồng Video nào trong bảng.</strong> Bạn có thể bấm Tạo Luồng ngay từ Prompt cố định hoặc Ném ảnh sản phẩm vào!</div>\n              <div style=\"display:flex; gap:8px; flex-wrap:wrap; justify-content:center\">\n                <button type=\"button\" class=\"btn btn-primary\" data-empty-create-from-prompt=\"1\">\n                  ➕ Tạo Luồng từ Prompt cố định\n                </button>\n                <button type=\"button\" class=\"btn btn-soft\" data-empty-upload-products=\"1\">\n                  📦 +Ném / Chọn nhiều Ảnh Sản phẩm (Mỗi SP = 1 Luồng)\n                </button>\n              </div>\n              <span style=\"font-size:11.5px\">Hoặc kéo thả trực tiếp các file ảnh sản phẩm từ máy tính vào bảng này</span>\n            </div>\n          </td>\n        </tr>";
      return;
    }
    const _0x30cf9f = _0x24b766.batchFilterStatus || "all";
    const _0x1308ce = String(_0x24b766.batchSearchQuery || "").trim().toLowerCase();
    const _0x110b4a = _0x24b766.batchRows.filter(_0x3b8c80 => {
      if (_0x30cf9f !== "all" && (_0x3b8c80.status || "idle") !== _0x30cf9f) {
        return false;
      }
      if (_0x1308ce) {
        const _0x5b85c0 = `${_0x3b8c80.streamLabel || ""} ${_0x3b8c80.prompt || ""} ${_0x3b8c80.productImage?.name || ""} ${_0x3b8c80.filename || ""}`.toLowerCase();
        if (!_0x5b85c0.includes(_0x1308ce)) {
          return false;
        }
      }
      return true;
    });
    if (!_0x110b4a.length) {
      _0x1a6a04.innerHTML = "\n        <tr>\n          <td colspan=\"10\" style=\"text-align:center; padding: 32px; color: var(--muted)\">\n            <div>🔍 Không tìm thấy luồng nào khớp với bộ lọc hiện tại.</div>\n          </td>\n        </tr>";
      return;
    }
    _0x1a6a04.innerHTML = _0x110b4a.map(_0x206ac3 => {
      const _0xc6cbd1 = _0x24b766.batchRows.indexOf(_0x206ac3);
      const _0x38f088 = _0x206ac3.duration || "20s";
      const _0x46cd0f = _0x206ac3.quality || "4K";
      const _0x595370 = _0x206ac3.streamLabel || (_0x206ac3.productImage?.name ? `SP (${_0x206ac3.productImage.name.slice(0, 9)})` : `Luồng #${_0x206ac3.streamIndex || _0xc6cbd1 + 1}`);
      let _0x47f170 = "<span class=\"badge badge-idle\">Chờ chạy</span>";
      if (_0x206ac3.status === "running") {
        const {
          pct: _0x4819d8,
          shortText: _0x371476,
          fullTitle: _0x2321c9
        } = _0x3eca3b(_0x206ac3);
        _0x47f170 = `
            <div class="compact-status-wrap" data-row-status-id="${_0x206ac3.id}" title="${_0x44d7bf(_0x2321c9)}">
              <span class="badge badge-running">${_0x44d7bf(_0x371476)}</span>
              <div class="mini-progress-track">
                <div class="mini-progress-fill" style="width:${_0x4819d8}%"></div>
              </div>
            </div>`;
      } else if (_0x206ac3.status === "done") {
        _0x47f170 = "<span class=\"badge badge-ok\">✓ Hoàn tất</span>";
      } else if (_0x206ac3.status === "error") {
        _0x47f170 = `<span class="badge badge-fail" title="${_0x44d7bf(_0x206ac3.error)}">✕ Lỗi</span>`;
      }
      let _0x5ec50a = `
          <button class="btn btn-soft btn-sm" style="padding:2px 5px; font-size:10px" data-row-action="upload-character" data-id="${_0x206ac3.id}" title="Thêm ảnh tham chiếu Nhân vật">
            👤+NV
          </button>`;
      if (_0x206ac3.characterImage && _0x206ac3.characterImage.dataUrl) {
        _0x5ec50a = `
            <div style="display:inline-flex; align-items:center; gap:2px; background:var(--accent-soft); padding:1px 3px; border-radius:6px; border:1px solid var(--line-strong)">
              <img src="${_0x206ac3.characterImage.dataUrl}" class="ref-thumb" data-row-action="preview-character" data-id="${_0x206ac3.id}" title="Ảnh Nhân vật: ${_0x44d7bf(_0x206ac3.characterImage.name || "NV")}" />
              <button class="btn btn-danger btn-sm" style="padding:1px 3px;font-size:9.5px" data-row-action="clear-character" data-id="${_0x206ac3.id}" title="Xóa ảnh nhân vật">×</button>
            </div>`;
      }
      let _0x524b12 = `
          <button class="btn btn-soft btn-sm" style="padding:2px 5px; font-size:10px" data-row-action="upload-product" data-id="${_0x206ac3.id}" title="Thêm ảnh tham chiếu Sản phẩm">
            📦+SP
          </button>`;
      if (_0x206ac3.productImage && _0x206ac3.productImage.dataUrl) {
        _0x524b12 = `
            <div style="display:inline-flex; align-items:center; gap:2px; background:var(--accent-soft); padding:1px 3px; border-radius:6px; border:1px solid var(--line-strong)">
              <img src="${_0x206ac3.productImage.dataUrl}" class="ref-thumb" data-row-action="preview-product" data-id="${_0x206ac3.id}" title="Ảnh Sản phẩm: ${_0x44d7bf(_0x206ac3.productImage.name || "SP")}" />
              <button class="btn btn-danger btn-sm" style="padding:1px 3px;font-size:9.5px" data-row-action="clear-product" data-id="${_0x206ac3.id}" title="Xóa ảnh sản phẩm">×</button>
            </div>`;
      }
      let _0x4742d2 = `
          <button class="btn btn-sm" style="padding:2px 4px; font-size:10px" data-row-action="upload-ref" data-id="${_0x206ac3.id}" title="Thêm ảnh khung hình đầu / bối cảnh">
            🖼
          </button>`;
      if (_0x206ac3.referenceImage && _0x206ac3.referenceImage.dataUrl) {
        _0x4742d2 = `
            <div style="display:inline-flex; align-items:center; gap:2px; background:var(--bg-soft); padding:1px 3px; border-radius:6px; border:1px solid var(--line)">
              <img src="${_0x206ac3.referenceImage.dataUrl}" class="ref-thumb" data-row-action="preview-ref" data-id="${_0x206ac3.id}" title="Ảnh khung đầu: ${_0x44d7bf(_0x206ac3.referenceImage.name || "Ref")}" />
              <button class="btn btn-danger btn-sm" style="padding:1px 3px;font-size:9.5px" data-row-action="clear-ref" data-id="${_0x206ac3.id}">×</button>
            </div>`;
      }
      const _0x21157c = `
          <div class="ref-box">
            ${_0x5ec50a}
            ${_0x524b12}
            ${_0x4742d2}
          </div>`;
      let _0x55ca94 = "<span style=\"color:var(--muted); font-size:11px\">—</span>";
      if (_0x206ac3.mediaUrl) {
        const _0x465eba = _0x206ac3.mode === "video" || _0x206ac3.mediaUrl.toLowerCase().endsWith(".mp4") || _0x206ac3.mediaUrl.toLowerCase().endsWith(".webm");
        const _0x30315d = _0x206ac3.filename || _0x206ac3.productTitle || "Video";
        _0x55ca94 = `
            <div class="result-thumb-wrap" title="Tên file: ${_0x44d7bf(_0x30315d)}">
              ${_0x465eba ? `<video src="${_0x44d7bf(_0x206ac3.mediaUrl)}" class="result-thumb" muted loop onmouseover="this.play()" onmouseout="this.pause()" data-row-action="preview-media" data-id="${_0x206ac3.id}"></video>` : `<img src="${_0x44d7bf(_0x206ac3.mediaUrl)}" class="result-thumb" data-row-action="preview-media" data-id="${_0x206ac3.id}" />`}
              <div style="display:flex; gap:2px">
                <button class="btn btn-soft btn-sm" style="padding:2px 5px; font-size:10px" data-row-action="preview-media" data-id="${_0x206ac3.id}" title="Xem trước: ${_0x44d7bf(_0x30315d)}">🔍</button>
                <a class="btn btn-sm" style="padding:2px 5px; font-size:10px" href="${_0x44d7bf(_0x206ac3.mediaUrl)}" download="${_0x44d7bf(_0x206ac3.filename || "")}" title="Tải về: ${_0x44d7bf(_0x30315d)}">⬇</a>
              </div>
            </div>`;
      } else if (_0x206ac3.status === "error" && _0x206ac3.error) {
        _0x55ca94 = `<span style="color:var(--danger); font-size:10.5px; display:block; max-width:98px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap" title="${_0x44d7bf(_0x206ac3.error)}">${_0x44d7bf(_0x206ac3.error)}</span>`;
      }
      const _0x162fbf = _0x4d5516.map(_0x5841cd => {
        const _0x544959 = parseInt(_0x5841cd, 10) || 5;
        const _0x4566f3 = _0x544959 > 10 ? `🔗${_0x5841cd}` : _0x5841cd;
        return `<option value="${_0x5841cd}" ${_0x38f088 === _0x5841cd ? "selected" : ""}>${_0x4566f3}</option>`;
      }).join("");
      const _0x5cce9b = _0x24579c.map(_0x2f67a5 => `<option value="${_0x2f67a5}" ${_0x46cd0f === _0x2f67a5 ? "selected" : ""}>${_0x2f67a5}</option>`).join("");
      return `
          <tr class="${_0x206ac3.selected ? "row-selected" : ""}" data-row-id="${_0x206ac3.id}">
            <td>
              <input type="checkbox" class="row-check" data-id="${_0x206ac3.id}" ${_0x206ac3.selected ? "checked" : ""} />
            </td>
            <td><strong>${_0xc6cbd1 + 1}</strong></td>
            <td>
              <span class="stream-badge" title="${_0x44d7bf(_0x206ac3.productTitle || _0x206ac3.filename || _0x595370)}">🎬 ${_0x44d7bf(_0x595370)}</span>
            </td>
            <td>
              <textarea class="cell-prompt-textarea row-prompt-input" spellcheck="false" data-id="${_0x206ac3.id}" title="${_0x44d7bf(_0x206ac3.prompt)}" placeholder="Prompt Tạo Video...">${_0x44d7bf(_0x206ac3.prompt)}</textarea>
            </td>
            <td>${_0x21157c}</td>
            <td>
              <div style="display:flex; gap:2px; flex-wrap:nowrap; align-items:center">
                <select class="select row-aspect-select" data-id="${_0x206ac3.id}" style="padding:2px 3px; font-size:10.5px; width:52px" title="Tỉ lệ khung hình">
                  <option value="9:16" ${_0x206ac3.aspectRatio === "9:16" ? "selected" : ""}>9:16</option>
                  <option value="16:9" ${_0x206ac3.aspectRatio === "16:9" ? "selected" : ""}>16:9</option>
                  <option value="1:1" ${_0x206ac3.aspectRatio === "1:1" ? "selected" : ""}>1:1</option>
                  <option value="4:3" ${_0x206ac3.aspectRatio === "4:3" ? "selected" : ""}>4:3</option>
                  <option value="3:4" ${_0x206ac3.aspectRatio === "3:4" ? "selected" : ""}>3:4</option>
                </select>
                <select class="select row-duration-select" data-id="${_0x206ac3.id}" style="padding:2px 3px; font-size:10.5px; width:68px" title="Thời lượng Video (>10s tự ghép)">
                  ${_0x162fbf}
                </select>
                <select class="select row-quality-select" data-id="${_0x206ac3.id}" style="padding:2px 3px; font-size:10.5px; width:46px; font-weight:700; color:var(--accent-strong)" title="Chất lượng 1K / 2K / 4K">
                  ${_0x5cce9b}
                </select>
              </div>
            </td>
            <td>
              <span class="badge badge-idle" title="${_0x44d7bf(_0x206ac3.accountName || "Tự động LRU")}">${_0x44d7bf((_0x206ac3.accountName || "Tự động").slice(0, 10))}</span>
            </td>
            <td>${_0x47f170}</td>
            <td>${_0x55ca94}</td>
            <td class="sticky-action-col">
              <div style="display:flex; gap:3px; justify-content:center">
                <button class="btn btn-primary btn-sm" style="padding:3px 7px" data-row-action="run" data-id="${_0x206ac3.id}" title="Chạy tạo Video cho luồng này">▶</button>
                <button class="btn btn-danger btn-sm" style="padding:3px 6px" data-row-action="delete" data-id="${_0x206ac3.id}" title="Xóa luồng">🗑</button>
              </div>
            </td>
          </tr>
        `;
    }).join("");
  }
  async function _0xcbe387(_0x5e5b10, _0x58dab0 = {}) {
    if (!_0x5e5b10 || !_0x5e5b10.prompt.trim()) {
      _0x1fb26a("Prompt không được để trống!", true);
      return;
    }
    if (_0x3d244c.has(_0x5e5b10.id)) {
      return;
    }
    _0x3d244c.add(_0x5e5b10.id);
    _0x5e5b10.mode = "video";
    _0x5e5b10.status = "running";
    _0x5e5b10.error = "";
    _0x5e5b10.mediaUrl = "";
    _0x5e5b10.filename = "";
    _0x5e5b10.progressPct = 5;
    _0x5e5b10.progressText = "Đang khởi tạo trên Chrome...";
    _0x22b479();
    try {
      const _0x3598cc = [];
      let _0x136935 = null;
      let _0x44c6e5 = null;
      const _0x5085e2 = _0x4f8490 => _0x4f8490?.b64 || (String(_0x4f8490?.dataUrl || "").startsWith("data:") ? String(_0x4f8490.dataUrl).split(",")[1] || "" : "");
      if (_0x5e5b10.characterImage && _0x5085e2(_0x5e5b10.characterImage)) {
        _0x136935 = {
          b64: _0x5085e2(_0x5e5b10.characterImage),
          mime: _0x5e5b10.characterImage.mime || "image/png",
          name: _0x5e5b10.characterImage.name || "character.png",
          role: "character"
        };
      }
      if (_0x5e5b10.productImage && _0x5085e2(_0x5e5b10.productImage)) {
        _0x44c6e5 = {
          b64: _0x5085e2(_0x5e5b10.productImage),
          mime: _0x5e5b10.productImage.mime || "image/png",
          name: _0x5e5b10.productImage.name || "product.png",
          role: "product"
        };
      }
      if (_0x5e5b10.referenceImage && _0x5085e2(_0x5e5b10.referenceImage)) {
        _0x3598cc.push({
          b64: _0x5085e2(_0x5e5b10.referenceImage),
          mime: _0x5e5b10.referenceImage.mime || "image/png",
          name: _0x5e5b10.referenceImage.name || "ref.png",
          role: "reference"
        });
      }
      const _0xbb19b = await _0x1a1665("/admin/generate", {
        method: "POST",
        body: {
          async: true,
          rowId: _0x5e5b10.id,
          mode: "video",
          prompt: _0x5e5b10.prompt,
          aspectRatio: _0x5e5b10.aspectRatio || "9:16",
          duration: _0x5e5b10.duration || "20s",
          quality: _0x5e5b10.quality || "4K",
          characterImage: _0x136935,
          productImage: _0x44c6e5,
          referenceImages: _0x3598cc,
          linkedImageFilename: _0x5e5b10.referenceImage?.linkedFilename || "",
          accountId: _0x5e5b10.accountId || "",
          tiktokProductKeyword: String(_0x12b299("#batchTiktokProductInput")?.value || "").trim()
        }
      });
      let _0x13360a = null;
      if (_0xbb19b.async && _0xbb19b.jobId) {
        const _0x25f5bd = Date.now();
        const _0x43c534 = 7200000;
        while (Date.now() - _0x25f5bd < _0x43c534) {
          await new Promise(_0x15ba39 => setTimeout(_0x15ba39, 1500));
          let _0x440fb4 = null;
          try {
            _0x440fb4 = await _0x1a1665(`/admin/generate/job/${encodeURIComponent(_0xbb19b.jobId)}`);
          } catch (_0x6aa9b6) {
            if (/Job not found|404/i.test(String(_0x6aa9b6.message || ""))) {
              throw new Error("Tiến trình tạo video trên máy chủ đã bị ngắt hoặc hết hạn");
            }
            continue;
          }
          if (typeof _0x440fb4.progress === "number" && _0x440fb4.progress > 0) {
            _0x5e5b10.progressPct = _0x440fb4.progress;
          }
          if (_0x440fb4.progress_text) {
            _0x5e5b10.progressText = _0x440fb4.progress_text;
          }
          if (_0x440fb4.status === "done" && _0x440fb4.result) {
            _0x13360a = _0x440fb4.result;
            break;
          }
          if (_0x440fb4.status === "error") {
            throw new Error(_0x440fb4.error || "Lỗi tạo video trên Chrome");
          }
        }
        if (!_0x13360a) {
          throw new Error("Quá thời gian chờ Chrome tạo & ghép video hoàn tất");
        }
      } else {
        _0x13360a = _0xbb19b;
      }
      if (!_0x13360a || !_0x13360a.mediaUrl) {
        throw new Error("Chrome chưa xuất xong file Video hoàn chỉnh");
      }
      _0x5e5b10.status = "done";
      _0x5e5b10.progressPct = 100;
      _0x5e5b10.progressText = "Hoàn tất 100%";
      _0x5e5b10.mediaUrl = _0x13360a.mediaUrl || "";
      _0x5e5b10.filename = _0x13360a.filename || "";
      if (_0x13360a.productTitle) {
        _0x5e5b10.productTitle = _0x13360a.productTitle;
      }
      _0x5e5b10.accountName = _0x13360a.accountName || _0x5e5b10.accountName || "Muse OK";
      _0xf2b949();
      _0x22b479();
      _0x14e034();
      _0x1fb26a(`📥 Đã tải video [${_0x5e5b10.filename}] về Downloads & chuyển sang TikTok!`);
      if (window.emHungDesktop && window.emHungDesktop.exportMediaFiles && _0x5e5b10.filename) {
        window.emHungDesktop.exportMediaFiles({
          filenames: [_0x5e5b10.filename]
        }).catch(() => {});
      }
      if (_0x12b299("#batchAutoTiktokToggle")?.checked || _0x12b299("#ttAutoPushToggle")?.checked) {
        _0x328f58();
      }
    } catch (_0x2467a3) {
      _0x5e5b10.status = "error";
      _0x5e5b10.error = _0x2467a3.message;
      _0xf2b949();
      _0x22b479();
      _0x1fb26a(`Lỗi dòng [${_0x5e5b10.prompt.slice(0, 28)}...]: ${_0x2467a3.message}`, true);
    } finally {
      _0x3d244c.delete(_0x5e5b10.id);
      if (!_0x58dab0.fromBatch && _0x3d244c.size === 0 && !_0x24b766.batchRunning) {
        await _0x1a1665("/admin/chrome/close", {
          method: "POST"
        }).catch(() => {});
        _0x14e034();
      }
    }
  }
  async function _0x35c082() {
    _0x2b3722();
    _0x30ef98();
    if (!_0x24b766.accounts || _0x24b766.accounts.length === 0) {
      _0x1fb26a("⚠️ Vui lòng thêm hoặc đăng nhập Ních Muse.ai ở mục [Ních Muse.ai] trước khi sản xuất!", true);
      _0x3d8229("accounts");
      return;
    }
    for (const _0x5e8331 of _0x24b766.batchRows) {
      if (_0x5e8331.status === "running" && !_0x3d244c.has(_0x5e8331.id) || _0x5e8331.status === "done" && !_0x5e8331.mediaUrl) {
        _0x5e8331.status = _0x5e8331.mediaUrl ? "done" : "idle";
      }
    }
    const _0xccea3f = _0x24b766.batchRows.filter(_0x19e965 => !_0x3d244c.has(_0x19e965.id) && _0x19e965.prompt && _0x19e965.prompt.trim());
    const _0xbe58d5 = _0xccea3f.filter(_0x4c18cb => _0x4c18cb.selected);
    const _0xf1560b = _0xbe58d5.filter(_0x11255f => _0x11255f.status !== "done");
    let _0x12a9b4 = [];
    if (_0xf1560b.length > 0) {
      _0x12a9b4 = _0xf1560b;
    } else if (_0xbe58d5.length > 0) {
      _0x12a9b4 = _0xbe58d5;
    } else {
      const _0x392104 = _0xccea3f.filter(_0x41d1ce => _0x41d1ce.status !== "done");
      if (_0x392104.length > 0) {
        _0x392104.forEach(_0x5299df => {
          _0x5299df.selected = true;
        });
        _0x12a9b4 = _0x392104;
      }
    }
    _0xf2b949();
    _0x22b479();
    if (!_0x12a9b4.length) {
      if (_0x3d244c.size > 0) {
        _0x1fb26a(`⏳ Đang có ${_0x3d244c.size} luồng đang chạy trên Chrome!`, false);
      } else {
        _0x1fb26a("Vui lòng tích chọn ít nhất 1 luồng (hoặc thêm sản phẩm mới) để chạy!", true);
      }
      return;
    }
    _0x24b766.batchRunning = true;
    const _0x39c61d = Math.min(20, Math.max(1, Number(_0x12b299("#bulkConcurrencySelect")?.value || 3)));
    const _0x14c90b = Math.min(_0x39c61d, _0x12a9b4.length, 20);
    _0x1fb26a(`🚀 Bắt đầu chạy song song ${Math.min(_0x14c90b, _0x12a9b4.length)} Luồng Video (Tổng ${_0x12a9b4.length} luồng cần render)...`);
    const _0x354fb7 = [..._0x12a9b4];
    const _0x41d5a2 = Array.from({
      length: Math.min(_0x14c90b, _0x354fb7.length)
    }, async () => {
      while (_0x354fb7.length > 0) {
        const _0x434f8a = _0x354fb7.shift();
        if (_0x434f8a) {
          await _0xcbe387(_0x434f8a, {
            fromBatch: true
          });
        }
      }
    });
    await Promise.all(_0x41d5a2);
    if (_0x3d244c.size === 0) {
      _0x24b766.batchRunning = false;
      await _0x1a1665("/admin/chrome/close", {
        method: "POST"
      }).catch(() => {});
      _0x14e034();
      const _0xb1d8de = _0x12a9b4.filter(_0x550b44 => _0x550b44.status === "done" && _0x550b44.mediaUrl).length;
      const _0x39c6e7 = _0x12a9b4.filter(_0xe6963 => _0xe6963.status === "error").length;
      if (_0x39c6e7 === 0) {
        _0x1fb26a(`✅ Đã hoàn tất toàn bộ ${_0xb1d8de}/${_0x12a9b4.length} Luồng sản xuất Video & tự động đóng Chrome!`);
      } else {
        _0x1fb26a(`⚠️ Đã xử lý xong: Hoàn tất ${_0xb1d8de}/${_0x12a9b4.length} luồng, lỗi ${_0x39c6e7} luồng.`, _0x39c6e7 === _0x12a9b4.length);
      }
    }
  }
  async function _0x520423() {
    const _0x126a02 = _0x24b766.batchRows.filter(_0x5cc2b8 => _0x5cc2b8.selected && _0x5cc2b8.mediaUrl && _0x5cc2b8.filename);
    if (!_0x126a02.length) {
      _0x1fb26a("Chưa có dòng nào được chọn có sẵn file Video/Ảnh hoàn tất!", true);
      return;
    }
    if (window.emHungDesktop && window.emHungDesktop.chooseDownloadFolder) {
      const _0x3a2690 = await window.emHungDesktop.chooseDownloadFolder();
      if (_0x3a2690.canceled || !_0x3a2690.folderPath) {
        return;
      }
      const _0x2d426a = _0x126a02.map(_0x5ebe90 => _0x5ebe90.filename);
      const _0x5a2f1f = await window.emHungDesktop.exportMediaFiles({
        filenames: _0x2d426a,
        targetDir: _0x3a2690.folderPath
      });
      if (_0x5a2f1f.ok) {
        _0x1fb26a(`Đã xuất ${_0x5a2f1f.copied} file vào thư mục: ${_0x3a2690.folderPath}`);
      }
      return;
    }
    for (const _0x38b0de of _0x126a02) {
      const _0x388a63 = document.createElement("a");
      _0x388a63.href = _0x38b0de.mediaUrl;
      _0x388a63.download = _0x38b0de.filename || "muse_media";
      document.body.appendChild(_0x388a63);
      _0x388a63.click();
      _0x388a63.remove();
    }
    _0x1fb26a(`Đang tải xuống ${_0x126a02.length} file...`);
  }
  async function _0x18bace() {
    try {
      const _0x335f72 = await _0x1a1665("/admin/media");
      _0x24b766.media = _0x335f72.media || [];
      _0x422755();
    } catch (_0x1d62a7) {}
  }
  function _0x535a30() {
    const _0x4d89d2 = _0x12b299("#mediaFilterSelect")?.value || "all";
    const _0xb05eef = String(_0x24b766.mediaSearchQuery || "").trim().toLowerCase();
    return _0x24b766.media.filter(_0x12b936 => {
      if (_0x4d89d2 !== "all" && _0x12b936.type !== _0x4d89d2) {
        return false;
      }
      if (_0xb05eef && !String(_0x12b936.name || "").toLowerCase().includes(_0xb05eef)) {
        return false;
      }
      return true;
    });
  }
  function _0x422755() {
    const _0x3f5918 = _0x12b299("#mediaGalleryGrid");
    if (!_0x3f5918) {
      return;
    }
    const _0x20a932 = _0x535a30();
    if (_0x12b299("#mediaStatTotal")) {
      _0x12b299("#mediaStatTotal").textContent = String(_0x20a932.length);
    }
    if (!_0x20a932.length) {
      _0x3f5918.innerHTML = "<div class=\"card\" style=\"grid-column: 1 / -1; text-align:center; padding: 36px; color: var(--muted)\">Chưa có Video hoặc Ảnh nào phù hợp.</div>";
      return;
    }
    _0x3f5918.innerHTML = _0x20a932.map(_0xf66bc2 => {
      const _0x283777 = Math.round((_0xf66bc2.size || 0) / 1024);
      return `
          <div class="media-item">
            ${_0xf66bc2.type === "video" ? `<video src="${_0x44d7bf(_0xf66bc2.url)}" class="media-preview" muted loop onmouseover="this.play()" onmouseout="this.pause()" data-media-preview="${_0x44d7bf(_0xf66bc2.url)}" data-media-type="video" data-media-name="${_0x44d7bf(_0xf66bc2.name)}"></video>` : `<img src="${_0x44d7bf(_0xf66bc2.url)}" class="media-preview" data-media-preview="${_0x44d7bf(_0xf66bc2.url)}" data-media-type="image" data-media-name="${_0x44d7bf(_0xf66bc2.name)}" />`}
            <div class="media-meta">
              <div class="media-name" title="${_0x44d7bf(_0xf66bc2.name)}">${_0x44d7bf(_0xf66bc2.name)}</div>
              <div style="display:flex; justify-content:space-between; align-items:center; font-size:11px; color:var(--muted)">
                <span>${_0xf66bc2.type === "video" ? "🎬 Video" : "🖼 Ảnh"} · ${_0x283777} KB</span>
                <span>${_0x54afa4(_0xf66bc2.created_at)}</span>
              </div>
              <div style="display:flex; gap:6px; margin-top:4px">
                <button class="btn btn-soft btn-sm" style="flex:1" data-media-preview="${_0x44d7bf(_0xf66bc2.url)}" data-media-type="${_0xf66bc2.type}" data-media-name="${_0x44d7bf(_0xf66bc2.name)}">🔍 Xem</button>
                <a class="btn btn-sm" href="${_0x44d7bf(_0xf66bc2.url)}" download="${_0x44d7bf(_0xf66bc2.name)}">⬇</a>
                <button class="btn btn-danger btn-sm" data-media-delete="${_0x44d7bf(_0xf66bc2.name)}">🗑</button>
              </div>
            </div>
          </div>
        `;
    }).join("");
  }
  async function _0x278a10() {
    try {
      const [_0x3f5345, _0x4b2b36] = await Promise.all([_0x1a1665("/admin/tasks"), _0x1a1665("/admin/logs")]);
      _0x24b766.tasks = _0x3f5345.tasks || [];
      _0x24b766.logs = _0x4b2b36.logs || [];
      const _0x1c640d = _0x12b299("#tasksTableBody");
      if (_0x1c640d) {
        if (!_0x24b766.tasks.length) {
          _0x1c640d.innerHTML = "<tr><td colspan=\"5\" style=\"text-align:center;padding:24px;color:var(--muted)\">Chưa có tiến trình nào.</td></tr>";
        } else {
          _0x1c640d.innerHTML = _0x24b766.tasks.map(_0x16f032 => {
            let _0x3d3a7b = "<span class=\"badge badge-running\">Đang chạy</span>";
            if (_0x16f032.status === "succeeded") {
              _0x3d3a7b = "<span class=\"badge badge-ok\">Thành công</span>";
            }
            if (_0x16f032.status === "failed") {
              _0x3d3a7b = `<span class="badge badge-fail" title="${_0x44d7bf(_0x16f032.error)}">Lỗi</span>`;
            }
            const _0x5acf23 = _0x16f032.duration_ms ? `${(_0x16f032.duration_ms / 1000).toFixed(1)}s` : "—";
            return `
                <tr>
                  <td><code>${_0x44d7bf(_0x16f032.id)}</code></td>
                  <td><strong>${_0x44d7bf(_0x16f032.type)}</strong> · ${_0x44d7bf(_0x16f032.model)}</td>
                  <td title="${_0x44d7bf(_0x16f032.prompt)}">${_0x44d7bf(String(_0x16f032.prompt || "").slice(0, 70))}</td>
                  <td>${_0x3d3a7b}</td>
                  <td>${_0x5acf23}</td>
                </tr>`;
          }).join("");
        }
      }
      const _0x589b32 = _0x12b299("#engineLogsBox");
      if (_0x589b32) {
        _0x589b32.textContent = _0x24b766.logs.length ? _0x24b766.logs.map(_0x50ca9b => `[${_0x50ca9b.time}] [${_0x50ca9b.level.toUpperCase()}] ${_0x50ca9b.message}`).join("\n") : "Chưa có nhật ký hoạt động.";
      }
    } catch (_0x4ee683) {}
  }
  function _0x4ee108(_0x55bc97, _0x2d1e08, _0x4d3128) {
    const _0x327355 = _0x12b299("#mediaPreviewModal");
    const _0x3657fc = _0x12b299("#modalMediaBody");
    const _0x8addf2 = _0x12b299("#modalMediaTitle");
    const _0x839091 = _0x12b299("#modalDownloadBtn");
    if (!_0x327355 || !_0x3657fc) {
      return;
    }
    _0x8addf2.textContent = _0x4d3128 || "Xem trước Media";
    _0x839091.href = _0x55bc97;
    _0x839091.download = _0x4d3128 || "muse_media";
    if (_0x2d1e08 === "video" || _0x55bc97.endsWith(".mp4") || _0x55bc97.endsWith(".webm")) {
      _0x3657fc.innerHTML = `<video src="${_0x44d7bf(_0x55bc97)}" controls autoplay style="max-width:100%; max-height:72vh; border-radius:10px; background:#000"></video>`;
    } else {
      _0x3657fc.innerHTML = `<img src="${_0x44d7bf(_0x55bc97)}" style="max-width:100%; max-height:72vh; border-radius:10px" />`;
    }
    _0x327355.classList.remove("hidden");
  }
  function _0x436ced() {
    _0x38973a(".nav-item").forEach(_0x3715ef => {
      _0x3715ef.addEventListener("click", () => _0x3d8229(_0x3715ef.dataset.view));
    });
    _0x12b299("#zoomOutBtn")?.addEventListener("click", () => _0x3893f8(_0x24b766.zoom - 5));
    _0x12b299("#zoomInBtn")?.addEventListener("click", () => _0x3893f8(_0x24b766.zoom + 5));
    _0x12b299("#zoomValueText")?.addEventListener("click", () => {
      _0x3893f8(100);
      _0x1fb26a("Đã đặt lại tỉ lệ thu phóng 100%");
    });
    window.addEventListener("keydown", _0x154b9a => {
      if (_0x154b9a.ctrlKey || _0x154b9a.metaKey) {
        if (_0x154b9a.key === "=" || _0x154b9a.key === "+") {
          _0x154b9a.preventDefault();
          _0x3893f8(_0x24b766.zoom + 5);
        } else if (_0x154b9a.key === "-") {
          _0x154b9a.preventDefault();
          _0x3893f8(_0x24b766.zoom - 5);
        } else if (_0x154b9a.key === "0") {
          _0x154b9a.preventDefault();
          _0x3893f8(100);
        }
      }
    });
    window.addEventListener("wheel", _0x160e1e => {
      if (_0x160e1e.ctrlKey || _0x160e1e.metaKey) {
        _0x160e1e.preventDefault();
        _0x3893f8(_0x24b766.zoom + (_0x160e1e.deltaY < 0 ? 5 : -5));
      }
    }, {
      passive: false
    });
    _0x12b299("#copyEndpointBox")?.addEventListener("click", () => {
      const _0x304281 = _0x12b299("#sideBaseUrlText")?.textContent || "";
      navigator.clipboard.writeText(_0x304281);
      _0x1fb26a(`Đã sao chép Base URL: ${_0x304281}`);
    });
    _0x12b299("#btnToggleBulkDrawer")?.addEventListener("click", () => {
      _0x12b299("#bulkSetupDrawer")?.classList.toggle("hidden");
    });
    _0x12b299("#btnQuickAiPrompts")?.addEventListener("click", () => {
      _0x3d8229("chat");
      _0x12b299("#scriptTopicInput")?.focus();
    });
    _0x12b299("#bulkVideoPromptsInput")?.addEventListener("input", _0x45edc5 => {
      const _0x2cad81 = String(_0x45edc5.target.value || "");
      localStorage.setItem("emHung_fixed_video_prompt", _0x2cad81);
      const _0x17b0c4 = _0x2cad81.trim();
      if (!_0x17b0c4) {
        return;
      }
      for (const _0x7ef64a of _0x24b766.batchRows) {
        if (_0x7ef64a.status !== "running" && _0x7ef64a.status !== "done") {
          _0x7ef64a.prompt = _0x17b0c4;
          const _0x3629d9 = document.querySelector(`.row-prompt-input[data-id="${_0x7ef64a.id}"]`);
          if (_0x3629d9 && document.activeElement !== _0x3629d9) {
            _0x3629d9.value = _0x17b0c4;
          }
        }
      }
      _0x431b76();
    });
    _0x12b299("#btnResetDefaultPrompts")?.addEventListener("click", () => {
      if (_0x12b299("#bulkVideoPromptsInput")) {
        _0x12b299("#bulkVideoPromptsInput").value = _0x31e60d;
      }
      localStorage.setItem("emHung_fixed_video_prompt", _0x31e60d);
      _0x1b518e({
        preserveFinished: false
      });
      _0x1fb26a("↺ Đã khôi phục Prompt Tạo Video cố định mặc định!");
    });
    _0x12b299("#btnCreateStreamsFromPrompt")?.addEventListener("click", () => {
      _0x15bad9();
    });
    _0x12b299("#btnAddOneStream")?.addEventListener("click", () => {
      _0x4887a8();
    });
    const _0x48fa33 = () => {
      if (_0x24b766.batchRows.length > 0) {
        _0x1b518e({
          preserveFinished: true
        });
      }
    };
    _0x12b299("#bulkAspectSelect")?.addEventListener("change", _0x48fa33);
    _0x12b299("#bulkDurationSelect")?.addEventListener("change", _0x48fa33);
    _0x12b299("#bulkQualitySelect")?.addEventListener("change", _0x48fa33);
    _0x12b299("#bulkAccountSelect")?.addEventListener("change", _0x48fa33);
    const _0x5060fa = () => {
      _0x24b766.pendingProductTarget = "bulk";
      const _0x5c321b = _0x12b299("#hiddenProductImageInput");
      if (_0x5c321b) {
        _0x5c321b.multiple = true;
        _0x5c321b.click();
      }
    };
    _0x12b299("#btnUploadBulkProduct")?.addEventListener("click", _0x5060fa);
    _0x12b299("#btnUploadBulkProductTop")?.addEventListener("click", _0x5060fa);
    _0x12b299("#btnPromptUploadProducts")?.addEventListener("click", _0x5060fa);
    _0x12b299("#btnLoadAndRunBulk")?.addEventListener("click", async () => {
      if (_0x24b766.batchRows.length === 0) {
        _0x15bad9();
      } else {
        _0x1b518e({
          preserveFinished: true
        });
      }
      await _0x35c082();
    });
    _0x12b299("#btnUploadBulkCharacter")?.addEventListener("click", () => {
      _0x24b766.pendingCharacterTarget = "bulk";
      _0x12b299("#hiddenCharacterImageInput")?.click();
    });
    _0x12b299("#btnClearBulkCharacter")?.addEventListener("click", () => {
      _0x24b766.bulkCharacterImage = null;
      if (_0x12b299("#bulkCharacterPreviewBox")) {
        _0x12b299("#bulkCharacterPreviewBox").style.display = "none";
      }
      for (const _0x84c5e0 of _0x24b766.batchRows) {
        if (_0x84c5e0.status !== "running") {
          _0x84c5e0.characterImage = null;
        }
      }
      _0xf2b949();
      _0x22b479();
      _0x1fb26a("Đã bỏ ảnh nhân vật cố định.");
    });
    _0x12b299("#btnUploadScriptCharacter")?.addEventListener("click", () => {
      _0x24b766.pendingCharacterTarget = "script";
      _0x12b299("#hiddenCharacterImageInput")?.click();
    });
    _0x12b299("#btnClearScriptCharacter")?.addEventListener("click", () => {
      _0x24b766.scriptCharacterImage = null;
      if (_0x12b299("#scriptCharacterPreviewBox")) {
        _0x12b299("#scriptCharacterPreviewBox").style.display = "none";
      }
      _0x1fb26a("Đã bỏ ảnh nhân vật trong mục tạo kịch bản.");
    });
    _0x12b299("#hiddenCharacterImageInput")?.addEventListener("change", _0x266fb0 => {
      const _0x70ad20 = _0x266fb0.target.files?.[0];
      _0x266fb0.target.value = "";
      if (!_0x70ad20 || !_0x24b766.pendingCharacterTarget) {
        return;
      }
      const _0x4f7c46 = _0x24b766.pendingCharacterTarget;
      const _0x4ec48a = new FileReader();
      _0x4ec48a.onload = () => {
        const _0x5d8e57 = String(_0x4ec48a.result || "");
        const _0x529939 = _0x5d8e57.indexOf(",");
        const _0x3c90a5 = _0x529939 >= 0 ? _0x5d8e57.slice(_0x529939 + 1) : _0x5d8e57;
        const _0x5a1d29 = {
          name: _0x70ad20.name,
          mime: _0x70ad20.type || "image/png",
          dataUrl: _0x5d8e57,
          b64: _0x3c90a5,
          role: "character"
        };
        if (_0x4f7c46 === "bulk") {
          _0x24b766.bulkCharacterImage = _0x5a1d29;
          if (_0x12b299("#bulkCharacterThumb")) {
            _0x12b299("#bulkCharacterThumb").src = _0x5d8e57;
          }
          if (_0x12b299("#bulkCharacterName")) {
            _0x12b299("#bulkCharacterName").textContent = _0x70ad20.name;
          }
          if (_0x12b299("#bulkCharacterPreviewBox")) {
            _0x12b299("#bulkCharacterPreviewBox").style.display = "inline-flex";
          }
          for (const _0x2b556e of _0x24b766.batchRows) {
            if (_0x2b556e.status !== "running" && _0x2b556e.status !== "done") {
              _0x2b556e.characterImage = {
                ..._0x5a1d29
              };
            }
          }
          _0xf2b949();
          _0x22b479();
          _0x1fb26a(`👤 Đã gắn ảnh Nhân vật cố định [${_0x70ad20.name}] cho mọi Luồng Video!`);
        } else if (_0x4f7c46 === "script") {
          _0x24b766.scriptCharacterImage = _0x5a1d29;
          if (_0x12b299("#scriptCharacterThumb")) {
            _0x12b299("#scriptCharacterThumb").src = _0x5d8e57;
          }
          if (_0x12b299("#scriptCharacterName")) {
            _0x12b299("#scriptCharacterName").textContent = _0x70ad20.name;
          }
          if (_0x12b299("#scriptCharacterPreviewBox")) {
            _0x12b299("#scriptCharacterPreviewBox").style.display = "inline-flex";
          }
          _0x1fb26a(`Đã đính kèm ảnh Nhân vật [${_0x70ad20.name}] cho AI viết kịch bản & gắn vào bảng!`);
        } else {
          const _0x2fd43f = _0x24b766.batchRows.find(_0x33770b => _0x33770b.id === _0x4f7c46);
          if (_0x2fd43f) {
            _0x2fd43f.characterImage = _0x5a1d29;
            _0xf2b949();
            _0x22b479();
            _0x1fb26a(`Đã gắn ảnh Nhân vật [${_0x70ad20.name}] vào dòng!`);
          }
        }
      };
      _0x4ec48a.readAsDataURL(_0x70ad20);
    });
    const _0x5e49c2 = _0x3615a9 => Promise.all(_0x3615a9.filter(_0x112197 => _0x112197 && (!_0x112197.type || _0x112197.type.startsWith("image/"))).map(_0x3d9d69 => new Promise(_0x69f1ca => {
      const _0x2ea783 = new FileReader();
      _0x2ea783.onload = () => {
        const _0xaf91aa = String(_0x2ea783.result || "");
        const _0x2c713 = _0xaf91aa.indexOf(",");
        const _0x239cc0 = _0x2c713 >= 0 ? _0xaf91aa.slice(_0x2c713 + 1) : _0xaf91aa;
        _0x69f1ca({
          id: "prod_" + Math.random().toString(36).slice(2, 9),
          name: _0x3d9d69.name,
          mime: _0x3d9d69.type || "image/png",
          dataUrl: _0xaf91aa,
          b64: _0x239cc0,
          role: "product"
        });
      };
      _0x2ea783.readAsDataURL(_0x3d9d69);
    })));
    const _0x1dbcd9 = async _0x2d1ce7 => {
      const _0x1dcb48 = await _0x5e49c2(_0x2d1ce7);
      if (!_0x1dcb48.length) {
        return;
      }
      const _0x1367c2 = (_0x12b299("#bulkVideoPromptsInput")?.value || "").trim() || _0x31e60d;
      const _0x41bf85 = _0x12b299("#bulkAspectSelect")?.value || "9:16";
      const _0x355973 = _0x12b299("#bulkDurationSelect")?.value || "20s";
      const _0x288175 = _0x12b299("#bulkQualitySelect")?.value || "4K";
      const _0x3b224a = _0x12b299("#bulkAccountSelect")?.value || "";
      const _0x5f2436 = _0x24b766.accounts.find(_0x59f98f => _0x59f98f.id === _0x3b224a);
      const _0xd865c1 = _0x5f2436 ? _0x5f2436.name : "Tự động LRU";
      for (const _0x46d936 of _0x24b766.batchRows) {
        if (_0x46d936.status === "done") {
          _0x46d936.selected = false;
        }
      }
      for (const _0x39541c of _0x1dcb48) {
        const _0x3080d2 = _0x24b766.batchRows.length + 1;
        const _0x848497 = _0x39541c.id || `stream_sp_${Date.now()}_${_0x3080d2}`;
        const _0x41f7e6 = (_0x39541c.name || `SP ${_0x3080d2}`).replace(/\.[^.]+$/, "").slice(0, 18);
        _0x24b766.batchRows.push({
          id: _0x13250f(),
          selected: true,
          streamId: _0x848497,
          streamIndex: _0x3080d2,
          streamLabel: `Luồng SP #${_0x3080d2} (${_0x41f7e6})`,
          stepOrder: 1,
          mode: "video",
          prompt: _0x1367c2,
          aspectRatio: _0x41bf85,
          duration: _0x355973,
          quality: _0x288175,
          characterImage: _0x24b766.bulkCharacterImage ? {
            ..._0x24b766.bulkCharacterImage
          } : null,
          productImage: {
            ..._0x39541c,
            id: _0x848497
          },
          referenceImage: null,
          linkedImageRowId: "",
          accountId: _0x3b224a,
          accountName: _0xd865c1,
          status: "idle",
          mediaUrl: "",
          filename: "",
          error: ""
        });
      }
      _0x2b3722();
      _0x30ef98();
      _0xf2b949();
      _0x22b479();
      _0x1fb26a(`📦 Đã thêm ${_0x1dcb48.length} sản phẩm mới (Giữ nguyên toàn bộ luồng cũ · Tổng: ${_0x24b766.batchRows.length} Luồng)!`);
    };
    const _0x5138b6 = _0x12b299("#view-batch");
    if (_0x5138b6) {
      _0x5138b6.addEventListener("dragover", _0x1703b6 => {
        if (_0x1703b6.dataTransfer && Array.from(_0x1703b6.dataTransfer.types || []).includes("Files")) {
          _0x1703b6.preventDefault();
          _0x1703b6.dataTransfer.dropEffect = "copy";
        }
      });
      _0x5138b6.addEventListener("drop", async _0x3765e4 => {
        const _0x497b33 = Array.from(_0x3765e4.dataTransfer?.files || []).filter(_0x1df09a => _0x1df09a.type && _0x1df09a.type.startsWith("image/"));
        if (!_0x497b33.length) {
          return;
        }
        _0x3765e4.preventDefault();
        await _0x1dbcd9(_0x497b33);
      });
    }
    _0x12b299("#btnClearBulkProduct")?.addEventListener("click", () => {
      _0x24b766.bulkProductImages = [];
      _0x24b766.bulkProductImage = null;
      _0x24b766.batchRows = [];
      _0x30ef98();
      _0xf2b949();
      _0x22b479();
      _0x1fb26a("Đã xóa toàn bộ danh sách sản phẩm & luồng.");
    });
    _0x12b299("#bulkProductListBox")?.addEventListener("click", _0x19e1d3 => {
      const _0x2196ca = _0x19e1d3.target.closest("[data-remove-bulk-prod]");
      if (!_0x2196ca) {
        return;
      }
      const _0x3feb4e = _0x2196ca.dataset.removeBulkRow;
      if (_0x3feb4e) {
        _0x24b766.batchRows = _0x24b766.batchRows.filter(_0x9d878b => _0x9d878b.id !== _0x3feb4e);
      } else {
        const _0x1fa7f8 = Number(_0x2196ca.dataset.removeBulkProd);
        if (!Number.isNaN(_0x1fa7f8) && _0x24b766.bulkProductImages[_0x1fa7f8]) {
          const _0x14c327 = _0x24b766.bulkProductImages[_0x1fa7f8].id;
          _0x24b766.batchRows = _0x24b766.batchRows.filter(_0x229105 => _0x229105.streamId !== _0x14c327 && _0x229105.productImage?.id !== _0x14c327);
        }
      }
      _0x2b3722();
      _0x30ef98();
      _0xf2b949();
      _0x22b479();
    });
    _0x12b299("#btnUploadScriptProduct")?.addEventListener("click", () => {
      _0x24b766.pendingProductTarget = "script";
      const _0x1278fd = _0x12b299("#hiddenProductImageInput");
      if (_0x1278fd) {
        _0x1278fd.multiple = true;
        _0x1278fd.click();
      }
    });
    _0x12b299("#btnClearScriptProduct")?.addEventListener("click", () => {
      _0x24b766.scriptProductImages = [];
      _0x24b766.scriptProductImage = null;
      _0x30ef98();
      _0x1fb26a("Đã xóa toàn bộ sản phẩm trong mục tạo kịch bản.");
    });
    _0x12b299("#scriptProductListBox")?.addEventListener("click", _0x3888ab => {
      const _0x38d300 = _0x3888ab.target.closest("[data-remove-script-prod]");
      if (!_0x38d300) {
        return;
      }
      const _0x3f8e92 = Number(_0x38d300.dataset.removeScriptProd);
      if (!Number.isNaN(_0x3f8e92)) {
        _0x24b766.scriptProductImages.splice(_0x3f8e92, 1);
        _0x30ef98();
      }
    });
    _0x12b299("#hiddenProductImageInput")?.addEventListener("change", async _0x2ec08f => {
      const _0xcc4773 = Array.from(_0x2ec08f.target.files || []);
      _0x2ec08f.target.value = "";
      if (!_0xcc4773.length || !_0x24b766.pendingProductTarget) {
        return;
      }
      const _0x15e4f4 = _0x24b766.pendingProductTarget;
      if (_0x15e4f4 === "bulk") {
        await _0x1dbcd9(_0xcc4773);
      } else if (_0x15e4f4 === "script") {
        const _0xf7df39 = await _0x5e49c2(_0xcc4773);
        _0x24b766.scriptProductImages.push(..._0xf7df39);
        _0x30ef98();
        const _0x5fe393 = _0x24b766.scriptProductImages.length;
        _0x1fb26a(`📦 Đã đính kèm ${_0xf7df39.length} sản phẩm (Tổng: ${_0x5fe393} Luồng SP) cho AI viết kịch bản!`);
      } else {
        const _0x5c300c = await _0x5e49c2(_0xcc4773);
        const _0x336f8f = _0x24b766.batchRows.find(_0x23e46d => _0x23e46d.id === _0x15e4f4);
        if (_0x336f8f && _0x5c300c[0]) {
          _0x336f8f.productImage = _0x5c300c[0];
          _0x2b3722();
          _0x30ef98();
          _0xf2b949();
          _0x22b479();
          _0x1fb26a(`Đã gắn ảnh Sản phẩm [${_0x5c300c[0].name}] vào dòng!`);
        }
      }
    });
    _0x12b299("#selectAllBatch")?.addEventListener("change", _0x1deb31 => {
      const _0x5ad6fb = _0x1deb31.target.checked;
      _0x24b766.batchRows.forEach(_0x208c5a => {
        _0x208c5a.selected = _0x5ad6fb;
      });
      _0x22b479();
    });
    _0x12b299("#btnDeleteSelectedBatch")?.addEventListener("click", () => {
      const _0x5b02fa = _0x24b766.batchRows.length;
      _0x24b766.batchRows = _0x24b766.batchRows.filter(_0x43fae6 => !_0x43fae6.selected);
      _0x2b3722();
      _0x30ef98();
      _0xf2b949();
      _0x22b479();
      _0x1fb26a(`Đã xóa ${_0x5b02fa - _0x24b766.batchRows.length} mục đã chọn.`);
    });
    _0x12b299("#btnRunSelectedBatch")?.addEventListener("click", async () => {
      if (_0x24b766.batchRows.length === 0) {
        _0x15bad9();
      }
      await _0x35c082();
    });
    _0x12b299("#btnDownloadSelectedBatch")?.addEventListener("click", () => _0x520423());
    const _0x426614 = async () => {
      if (window.emHungDesktop && window.emHungDesktop.openMediaFolder) {
        await window.emHungDesktop.openMediaFolder();
      } else {
        _0x3d8229("media");
      }
    };
    _0x12b299("#btnOpenMediaFolder")?.addEventListener("click", _0x426614);
    _0x12b299("#btnOpenMediaFolderGallery")?.addEventListener("click", _0x426614);
    _0x12b299("#batchTableBody")?.addEventListener("input", _0x557f6d => {
      const _0x26e3a1 = _0x557f6d.target;
      const _0xfe01a2 = _0x26e3a1.dataset.id;
      const _0x3cc3ee = _0x24b766.batchRows.find(_0x4aaf4e => _0x4aaf4e.id === _0xfe01a2);
      if (!_0x3cc3ee) {
        return;
      }
      if (_0x26e3a1.classList.contains("row-prompt-input")) {
        _0x3cc3ee.prompt = _0x26e3a1.value;
        _0x431b76();
      }
    });
    _0x12b299("#batchTableBody")?.addEventListener("change", _0x3d1474 => {
      const _0x4b9252 = _0x3d1474.target;
      const _0x449357 = _0x4b9252.dataset.id;
      const _0x36cc99 = _0x24b766.batchRows.find(_0x5beea1 => _0x5beea1.id === _0x449357);
      if (!_0x36cc99) {
        return;
      }
      if (_0x4b9252.classList.contains("row-check")) {
        _0x36cc99.selected = _0x4b9252.checked;
        _0x22b479();
      } else if (_0x4b9252.classList.contains("row-mode-select")) {
        _0x36cc99.mode = _0x4b9252.value;
        _0x36cc99.stepOrder = _0x36cc99.mode === "image" ? 1 : 2;
        _0xf2b949();
        _0x22b479();
      } else if (_0x4b9252.classList.contains("row-aspect-select")) {
        _0x36cc99.aspectRatio = _0x4b9252.value;
        _0xf2b949();
      } else if (_0x4b9252.classList.contains("row-duration-select")) {
        _0x36cc99.duration = _0x4b9252.value;
        _0xf2b949();
      } else if (_0x4b9252.classList.contains("row-quality-select")) {
        _0x36cc99.quality = _0x4b9252.value;
        _0xf2b949();
      }
    });
    _0x12b299("#batchTableBody")?.addEventListener("click", _0x2fedd7 => {
      if (_0x2fedd7.target.closest("[data-empty-create-from-prompt]")) {
        _0x15bad9();
        return;
      }
      if (_0x2fedd7.target.closest("[data-empty-upload-products]")) {
        _0x5060fa();
        return;
      }
      const _0x22209e = _0x2fedd7.target.closest("[data-row-action]");
      if (!_0x22209e) {
        return;
      }
      const _0x25d61d = _0x22209e.dataset.rowAction;
      const _0xad442e = _0x22209e.dataset.id;
      const _0x3fb635 = _0x24b766.batchRows.find(_0x1f3090 => _0x1f3090.id === _0xad442e);
      if (!_0x3fb635) {
        return;
      }
      if (_0x25d61d === "run") {
        _0xcbe387(_0x3fb635);
      } else if (_0x25d61d === "delete") {
        _0x24b766.batchRows = _0x24b766.batchRows.filter(_0x5d79d1 => _0x5d79d1.id !== _0xad442e);
        _0x2b3722();
        _0x30ef98();
        _0xf2b949();
        _0x22b479();
      } else if (_0x25d61d === "upload-character") {
        _0x24b766.pendingCharacterTarget = _0xad442e;
        _0x12b299("#hiddenCharacterImageInput")?.click();
      } else if (_0x25d61d === "clear-character") {
        _0x3fb635.characterImage = null;
        _0xf2b949();
        _0x22b479();
      } else if (_0x25d61d === "preview-character" && _0x3fb635.characterImage?.dataUrl) {
        _0x4ee108(_0x3fb635.characterImage.dataUrl, "image", `Ảnh Nhân vật: ${_0x3fb635.characterImage.name || "Character"}`);
      } else if (_0x25d61d === "upload-product") {
        _0x24b766.pendingProductTarget = _0xad442e;
        const _0x546657 = _0x12b299("#hiddenProductImageInput");
        if (_0x546657) {
          _0x546657.multiple = false;
          _0x546657.click();
        }
      } else if (_0x25d61d === "clear-product") {
        _0x3fb635.productImage = null;
        _0x2b3722();
        _0x30ef98();
        _0xf2b949();
        _0x22b479();
      } else if (_0x25d61d === "preview-product" && _0x3fb635.productImage?.dataUrl) {
        _0x4ee108(_0x3fb635.productImage.dataUrl, "image", `Ảnh Sản phẩm: ${_0x3fb635.productImage.name || "Product"}`);
      } else if (_0x25d61d === "upload-ref") {
        _0x24b766.pendingImageRowId = _0xad442e;
        _0x12b299("#hiddenRowImageInput")?.click();
      } else if (_0x25d61d === "clear-ref") {
        _0x3fb635.referenceImage = null;
        _0x3fb635.linkedImageRowId = "";
        _0xf2b949();
        _0x22b479();
      } else if (_0x25d61d === "preview-ref" && _0x3fb635.referenceImage?.dataUrl) {
        _0x4ee108(_0x3fb635.referenceImage.dataUrl, "image", _0x3fb635.referenceImage.name || "Ảnh mẫu");
      } else if (_0x25d61d === "preview-media" && _0x3fb635.mediaUrl) {
        _0x4ee108(_0x3fb635.mediaUrl, _0x3fb635.mode, _0x3fb635.filename || "Kết quả Media");
      }
    });
    _0x12b299("#hiddenRowImageInput")?.addEventListener("change", _0x5c8359 => {
      const _0x386348 = _0x5c8359.target.files?.[0];
      _0x5c8359.target.value = "";
      if (!_0x386348 || !_0x24b766.pendingImageRowId) {
        return;
      }
      const _0x55ffba = _0x24b766.batchRows.find(_0x42ba8d => _0x42ba8d.id === _0x24b766.pendingImageRowId);
      if (!_0x55ffba) {
        return;
      }
      const _0x2e55aa = new FileReader();
      _0x2e55aa.onload = () => {
        const _0x507653 = String(_0x2e55aa.result || "");
        const _0x284c8b = _0x507653.indexOf(",");
        const _0x228102 = _0x284c8b >= 0 ? _0x507653.slice(_0x284c8b + 1) : _0x507653;
        _0x55ffba.referenceImage = {
          name: _0x386348.name,
          mime: _0x386348.type || "image/png",
          dataUrl: _0x507653,
          b64: _0x228102
        };
        _0xf2b949();
        _0x22b479();
        _0x1fb26a(`Đã gắn ảnh khung đầu [${_0x386348.name}] vào dòng!`);
      };
      _0x2e55aa.readAsDataURL(_0x386348);
    });
    const _0x5f0ec4 = async () => {
      try {
        _0x1fb26a("👁 Đang sắp xếp gọn & hiển thị các cửa sổ Chrome trên màn hình...");
        await _0x1a1665("/admin/chrome/show", {
          method: "POST"
        });
        _0x17d572(true);
        await _0x14e034();
        _0x1fb26a("👁 Đã xếp gọn và hiển thị các cửa sổ Chrome dạng lưới nhỏ!");
      } catch (_0x1832bb) {
        _0x1fb26a(`Lỗi hiện Chrome: ${_0x1832bb.message}`, true);
      }
    };
    const _0x2edcaf = async () => {
      try {
        await _0x1a1665("/admin/chrome/hide", {
          method: "POST"
        });
        _0x17d572(false);
        await _0x14e034();
        _0x1fb26a("🙈 Đã ẩn hoàn toàn cửa sổ Chrome khỏi màn hình (Vẫn chạy ngầm 100% tốc độ)!");
      } catch (_0x3b61b2) {
        _0x1fb26a(`Lỗi ẩn Chrome: ${_0x3b61b2.message}`, true);
      }
    };
    _0x12b299("#btnShowChromeWindow")?.addEventListener("click", _0x5f0ec4);
    _0x12b299("#btnSideShowChrome")?.addEventListener("click", _0x5f0ec4);
    _0x12b299("#btnHideChromeWindow")?.addEventListener("click", _0x2edcaf);
    _0x12b299("#btnSideHideChrome")?.addEventListener("click", _0x2edcaf);
    _0x12b299("#btnAddAccountManual")?.addEventListener("click", async () => {
      const _0xf66fa1 = _0x12b299("#accNameInput")?.value.trim() || "";
      const _0x5d8315 = _0x12b299("#accCookieInput")?.value.trim() || "";
      if (!_0x5d8315) {
        _0x1fb26a("Vui lòng dán dữ liệu Cookie Muse.ai!", true);
        return;
      }
      const _0x4f8890 = _0x12b299("#btnAddAccountManual");
      if (_0x4f8890) {
        _0x4f8890.disabled = true;
        _0x4f8890.textContent = "⏳ Đang lưu & mở Chrome check LIVE/DIE...";
      }
      try {
        const _0x23ef92 = await _0x1a1665("/admin/accounts", {
          method: "POST",
          body: {
            name: _0xf66fa1,
            cookies: _0x5d8315,
            autoCheck: true
          }
        });
        _0x12b299("#accNameInput").value = "";
        _0x12b299("#accCookieInput").value = "";
        if (_0x23ef92.check && !_0x23ef92.check.ok) {
          _0x1fb26a(`🔴 Ních [${_0x23ef92.account.name}] báo DIE (Không dùng được): ${_0x23ef92.check.error}`, true);
        } else {
          _0x1fb26a(`🟢 Ních [${_0x23ef92.account.name}] đang LIVE (Dùng được)! (${_0x23ef92.account.cookie_count} cookies)`);
        }
        await _0x9d10a0();
        await _0x14e034();
      } catch (_0x3884b7) {
        _0x1fb26a(_0x3884b7.message, true);
      } finally {
        if (_0x4f8890) {
          _0x4f8890.disabled = false;
          _0x4f8890.textContent = "+ Lưu & Check LIVE/DIE ngay";
        }
      }
    });
    let _0x230269 = 0;
    const _0x1139cf = () => {
      const _0x235930 = _0x12b299("#btnBrowserLoginCookie");
      if (!_0x235930) {
        return;
      }
      if (_0x230269 > 0) {
        _0x235930.textContent = `🌐 + Mở thêm Chrome đăng nhập (Đang chờ ${_0x230269} cửa sổ...)`;
      } else {
        _0x235930.textContent = "🌐 + Mở Chrome đăng nhập Ních mới (Tự lấy Cookie)";
      }
    };
    _0x12b299("#btnBrowserLoginCookie")?.addEventListener("click", async () => {
      const _0x5db8cd = _0x12b299("#accNameInput")?.value.trim() || "";
      const _0x337ab3 = Math.max(1, Math.min(20, Number(_0x12b299("#multiLoginCountSelect")?.value || 1)));
      _0x1fb26a(_0x337ab3 > 1 ? `🌐 Đang mở ${_0x337ab3} cửa sổ Chrome độc lập (Profile riêng) để bạn đăng nhập ${_0x337ab3} ních Muse.ai cùng lúc!` : "🌐 Đang mở cửa sổ Chrome độc lập! Hãy đăng nhập tài khoản Muse.ai, tool sẽ tự bắt Cookie & thêm ních mới...");
      for (let _0x1e65b7 = 0; _0x1e65b7 < _0x337ab3; _0x1e65b7 += 1) {
        if (_0x1e65b7 > 0) {
          await new Promise(_0x5b573a => setTimeout(_0x5b573a, 700));
        }
        const _0x20f646 = _0x5db8cd && _0x337ab3 > 1 ? `${_0x5db8cd} #${_0x1e65b7 + 1}` : _0x5db8cd;
        _0x230269 += 1;
        _0x1139cf();
        _0x1a1665("/admin/accounts/browser-login", {
          method: "POST",
          body: {
            name: _0x20f646,
            forceNewProfile: true,
            slotOffset: _0x1e65b7,
            timeoutSec: 240
          }
        }).then(async _0x1b7dad => {
          _0x1fb26a(`🟢 Đã lưu [${_0x1b7dad.account.name}] LIVE (Profile :${_0x1b7dad.cdp_port || _0x1b7dad.account.cdp_port || 9225}) — ${_0x1b7dad.cookie_count} cookies!`);
          await _0x9d10a0();
          await _0x14e034();
        }).catch(_0xf05699 => {
          _0x1fb26a(`Lỗi lấy Cookie từ Chrome: ${_0xf05699.message}`, true);
        }).finally(() => {
          _0x230269 = Math.max(0, _0x230269 - 1);
          _0x1139cf();
        });
      }
    });
    _0x12b299("#btnRenewAllAccounts")?.addEventListener("click", async () => {
      const _0x31e3d5 = _0x12b299("#btnRenewAllAccounts");
      if (_0x31e3d5) {
        _0x31e3d5.disabled = true;
        _0x31e3d5.textContent = "⏳ Đang Check LIVE / DIE tất cả ních...";
      }
      _0x1fb26a("Đang mở Chrome kiểm tra LIVE / DIE và gia hạn 48h cho toàn bộ ních...");
      try {
        const _0x15b268 = await _0x1a1665("/admin/accounts/renew-all", {
          method: "POST"
        });
        const _0x14c14c = _0x15b268.results || [];
        const _0x8cfe1f = _0x14c14c.filter(_0x1800bf => _0x1800bf.ok).length;
        const _0x357345 = _0x14c14c.length - _0x8cfe1f;
        _0x1fb26a(`Kiểm tra hoàn tất: 🟢 ${_0x8cfe1f} ních LIVE · 🔴 ${_0x357345} ních DIE!`, _0x357345 > 0 && _0x8cfe1f === 0);
        await _0x9d10a0();
        await _0x14e034();
      } catch (_0xe0ee2) {
        _0x1fb26a(_0xe0ee2.message, true);
      } finally {
        if (_0x31e3d5) {
          _0x31e3d5.disabled = false;
          _0x31e3d5.textContent = "🔍 Check LIVE / DIE tất cả ních (+48h)";
        }
      }
    });
    _0x12b299("#accountsTableBody")?.addEventListener("click", async _0x23a308 => {
      const _0x487e18 = _0x23a308.target.closest("[data-acc-action]");
      if (!_0x487e18) {
        return;
      }
      const _0x4d9202 = _0x487e18.dataset.accAction;
      const _0x1887b6 = _0x487e18.dataset.id;
      try {
        if (_0x4d9202 === "delete") {
          await _0x1a1665(`/admin/accounts/${_0x1887b6}`, {
            method: "DELETE"
          });
          _0x1fb26a("Đã xóa ních.");
        } else if (_0x4d9202 === "toggle") {
          await _0x1a1665(`/admin/accounts/${_0x1887b6}/toggle`, {
            method: "POST"
          });
        } else if (_0x4d9202 === "open-chrome") {
          _0x487e18.disabled = true;
          _0x487e18.textContent = "⏳ Đang mở...";
          _0x1fb26a("🌐 Đang mở cửa sổ Chrome riêng của ních này...");
          const _0x1c8f19 = await _0x1a1665(`/admin/accounts/${_0x1887b6}/open-chrome`, {
            method: "POST"
          });
          if (_0x1c8f19.ok) {
            _0x1fb26a(`🟢 Đã mở & đồng bộ [${_0x1c8f19.account?.name || _0x1887b6}] LIVE trên Chrome (:${_0x1c8f19.cdp_port || 9225})!`);
          }
        } else if (_0x4d9202 === "renew") {
          _0x487e18.disabled = true;
          _0x487e18.textContent = "⏳ Check...";
          const _0x41e378 = await _0x1a1665(`/admin/accounts/${_0x1887b6}/renew`, {
            method: "POST"
          });
          if (_0x41e378.ok) {
            _0x1fb26a(`🟢 Ních LIVE (Dùng được)! VM: ${_0x41e378.vm_state || "RUNNING"}, hạn Cookie: ${_0x41e378.expires_in_hours || 48}h`);
          } else {
            _0x1fb26a(`🔴 Ních DIE (Không dùng được): ${_0x41e378.error}`, true);
          }
        } else if (_0x4d9202 === "quota") {
          _0x487e18.disabled = true;
          _0x487e18.textContent = "⏳...";
          const _0x551f4e = await _0x1a1665(`/admin/accounts/${_0x1887b6}/quota`, {
            method: "POST"
          });
          if (_0x551f4e.ok) {
            _0x1fb26a(`Quota đã dùng: ${_0x551f4e.quota.used_percent}`);
          } else {
            _0x1fb26a(`Lỗi kiểm tra Quota: ${_0x551f4e.error}`, true);
          }
        }
        await _0x9d10a0();
        await _0x14e034();
      } catch (_0x46a382) {
        _0x1fb26a(_0x46a382.message, true);
        await _0x9d10a0();
      }
    });
    const _0x4cefd1 = async () => {
      const _0x4e2978 = _0x12b299("#chatPromptInput");
      const _0x278585 = _0x12b299("#chatMessagesBox");
      const _0x4bfb59 = _0x4e2978?.value.trim() || "";
      if (!_0x4bfb59 || !_0x278585) {
        return;
      }
      _0x4e2978.value = "";
      const _0x25fbd9 = document.createElement("div");
      _0x25fbd9.className = "chat-msg user";
      _0x25fbd9.textContent = _0x4bfb59;
      _0x278585.appendChild(_0x25fbd9);
      const _0x33a4d1 = document.createElement("div");
      _0x33a4d1.className = "chat-msg assistant";
      _0x33a4d1.textContent = "⏳ Muse-Spark đang suy nghĩ...";
      _0x278585.appendChild(_0x33a4d1);
      _0x278585.scrollTop = _0x278585.scrollHeight;
      const _0x2ac713 = _0x12b299("#chatModelSelect")?.value || "muse-spark";
      try {
        const _0x37d4f0 = await fetch("/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: _0x2ac713,
            messages: [{
              role: "user",
              content: _0x4bfb59
            }],
            stream: true
          })
        });
        if (!_0x37d4f0.ok) {
          const _0x5dfb92 = await _0x37d4f0.json().catch(() => ({}));
          throw new Error(_0x5dfb92.error?.message || `HTTP ${_0x37d4f0.status}`);
        }
        const _0x300534 = _0x37d4f0.body.getReader();
        const _0x51de2b = new TextDecoder("utf-8");
        let _0x3bb6c6 = "";
        _0x33a4d1.textContent = "";
        while (true) {
          const {
            done: _0x252a47,
            value: _0x59a772
          } = await _0x300534.read();
          if (_0x252a47) {
            break;
          }
          const _0x4140a2 = _0x51de2b.decode(_0x59a772, {
            stream: true
          });
          for (const _0x59b699 of _0x4140a2.split("\n")) {
            if (_0x59b699.startsWith("data: ") && _0x59b699 !== "data: [DONE]") {
              try {
                const _0x9abaa3 = JSON.parse(_0x59b699.slice(6));
                const _0x1c881a = _0x9abaa3.choices?.[0]?.delta?.content || "";
                if (_0x1c881a) {
                  _0x3bb6c6 += _0x1c881a;
                  _0x33a4d1.textContent = _0x3bb6c6;
                  _0x278585.scrollTop = _0x278585.scrollHeight;
                }
              } catch (_0x1e50af) {}
            }
          }
        }
        if (!_0x3bb6c6) {
          _0x33a4d1.textContent = "(Không có nội dung trả về)";
        }
      } catch (_0x2954ed) {
        _0x33a4d1.textContent = `❌ Lỗi: ${_0x2954ed.message}`;
      }
    };
    _0x12b299("#btnSendChat")?.addEventListener("click", _0x4cefd1);
    _0x12b299("#chatPromptInput")?.addEventListener("keydown", _0x42b5ad => {
      if (_0x42b5ad.key === "Enter") {
        _0x4cefd1();
      }
    });
    _0x12b299("#btnClearChat")?.addEventListener("click", () => {
      const _0x48092c = _0x12b299("#chatMessagesBox");
      if (_0x48092c) {
        _0x48092c.innerHTML = "";
      }
    });
    _0x12b299("#scriptProviderSelect")?.addEventListener("change", _0x293442 => {
      const _0x4f1f6e = _0x293442.target.value === "gemini";
      if (_0x12b299("#geminiKeyConfigBox")) {
        _0x12b299("#geminiKeyConfigBox").style.display = _0x4f1f6e ? "block" : "none";
      }
      if (_0x12b299("#scriptGeminiModelSelect")) {
        _0x12b299("#scriptGeminiModelSelect").disabled = !_0x4f1f6e;
      }
    });
    _0x12b299("#btnTestGeminiKey")?.addEventListener("click", async () => {
      const _0x362577 = _0x12b299("#scriptGeminiKeyInput")?.value.trim() || "";
      const _0xc2e421 = _0x12b299("#scriptGeminiModelSelect")?.value || "gemini-2.5-flash";
      if (!_0x362577) {
        _0x1fb26a("Vui lòng nhập Google Gemini API Key (AIzaSy...)!", true);
        return;
      }
      const _0x4e6233 = _0x12b299("#btnTestGeminiKey");
      if (_0x4e6233) {
        _0x4e6233.disabled = true;
        _0x4e6233.textContent = "⏳ Đang kiểm tra...";
      }
      try {
        const _0x780874 = await _0x1a1665("/admin/ai/test-gemini", {
          method: "POST",
          body: {
            apiKey: _0x362577,
            model: _0xc2e421
          }
        });
        if (_0x12b299("#setGeminiApiKey")) {
          _0x12b299("#setGeminiApiKey").value = _0x362577;
        }
        _0x1fb26a(`🟢 Gemini API Key hoạt động tốt (${_0x780874.model})! Đã lưu tự động.`);
      } catch (_0x1c297c) {
        _0x1fb26a(`🔴 Lỗi Gemini API Key: ${_0x1c297c.message}`, true);
      } finally {
        if (_0x4e6233) {
          _0x4e6233.disabled = false;
          _0x4e6233.textContent = "🧪 Lưu & Test Key";
        }
      }
    });
    _0x12b299("#btnGenerateScriptPrompts")?.addEventListener("click", async () => {
      const _0x91926a = _0x12b299("#scriptTopicInput")?.value.trim() || "";
      if (!_0x91926a) {
        _0x1fb26a("Vui lòng nhập chủ đề kịch bản!", true);
        return;
      }
      const _0x27b189 = _0x12b299("#scriptProviderSelect")?.value || "gemini";
      const _0x2edb4c = _0x12b299("#scriptGeminiKeyInput")?.value.trim() || _0x12b299("#setGeminiApiKey")?.value.trim() || "";
      const _0x26fce7 = _0x12b299("#scriptGeminiModelSelect")?.value || "gemini-2.5-flash";
      const _0x3701d3 = Number(_0x12b299("#scriptCountSelect")?.value || 3);
      const _0x3c453c = "video";
      const _0x44fd45 = _0x12b299("#scriptDurationSelect")?.value || "20s";
      const _0x4f8468 = _0x12b299("#scriptQualitySelect")?.value || "4K";
      if (_0x27b189 === "gemini" && !_0x2edb4c) {
        _0x1fb26a("Vui lòng dán Google Gemini API Key vào ô phía trên (hoặc đổi sang nguồn Muse-Spark)!", true);
        _0x12b299("#scriptGeminiKeyInput")?.focus();
        return;
      }
      const _0x3fa6ab = _0x12b299("#btnGenerateScriptPrompts");
      const _0xe10aeb = _0x12b299("#scriptResultOutput");
      if (_0x3fa6ab) {
        _0x3fa6ab.disabled = true;
        _0x3fa6ab.textContent = _0x27b189 === "gemini" ? `⏳ Gemini (${_0x26fce7}) đang phân tích & viết kịch bản Video...` : "⏳ Muse-Spark đang viết kịch bản Video...";
      }
      try {
        const _0x40b212 = _0x24b766.scriptProductImages.length > 0 ? _0x24b766.scriptProductImages : _0x24b766.bulkProductImages;
        const _0x5e03ff = await _0x1a1665("/admin/ai/generate-script", {
          method: "POST",
          body: {
            provider: _0x27b189,
            apiKey: _0x2edb4c,
            model: _0x26fce7,
            topic: _0x91926a,
            count: _0x3701d3,
            mode: _0x3c453c,
            duration: _0x44fd45,
            quality: _0x4f8468,
            characterImage: _0x24b766.scriptCharacterImage ? {
              b64: _0x24b766.scriptCharacterImage.b64,
              mime: _0x24b766.scriptCharacterImage.mime,
              name: _0x24b766.scriptCharacterImage.name
            } : null,
            productImages: _0x40b212.map(_0x198916 => ({
              b64: _0x198916.b64,
              mime: _0x198916.mime,
              name: _0x198916.name
            }))
          }
        });
        if (_0xe10aeb) {
          _0xe10aeb.value = Array.isArray(_0x5e03ff.prompts) ? _0x5e03ff.prompts.join("\n") : _0x5e03ff.text || "";
        }
        const _0x49ef6c = Array.isArray(_0x5e03ff.videoPrompts) && _0x5e03ff.videoPrompts.length ? _0x5e03ff.videoPrompts : Array.isArray(_0x5e03ff.prompts) ? _0x5e03ff.prompts : [];
        if (_0x49ef6c.length && _0x12b299("#bulkVideoPromptsInput")) {
          const _0x27b546 = _0x49ef6c.join(" ");
          _0x12b299("#bulkVideoPromptsInput").value = _0x27b546;
          localStorage.setItem("emHung_fixed_video_prompt", _0x27b546);
        }
        if (_0x2edb4c && _0x12b299("#setGeminiApiKey")) {
          _0x12b299("#setGeminiApiKey").value = _0x2edb4c;
        }
        _0x1fb26a(`✨ Đã tạo xong kịch bản Video bằng ${_0x5e03ff.provider === "gemini" ? `Google Gemini (${_0x5e03ff.model})` : "Muse-Spark"} và tự nạp vào Prompt Video Cố Định!`);
      } catch (_0x3bf46b) {
        _0x1fb26a(`Lỗi tạo kịch bản AI: ${_0x3bf46b.message}`, true);
      } finally {
        if (_0x3fa6ab) {
          _0x3fa6ab.disabled = false;
          _0x3fa6ab.textContent = "✨ Tạo kịch bản Video bằng AI (Gemini / Muse-Spark)";
        }
      }
    });
    const _0x30935d = () => {
      const _0x21125b = String(_0x12b299("#scriptResultOutput")?.value || "").split("\n").map(_0x4f6c72 => _0x4f6c72.replace(/^\[(IMAGE|ANH|ẢNH|VIDEO|VID)\]\s*:?\s*/i, "").trim()).filter(Boolean);
      if (!_0x21125b.length) {
        _0x1fb26a("Chưa có nội dung Prompt Video nào để đẩy sang bảng!", true);
        return false;
      }
      const _0x14da2e = _0x12b299("#scriptDurationSelect")?.value || "20s";
      const _0x4725d0 = _0x12b299("#scriptQualitySelect")?.value || "4K";
      if (_0x12b299("#bulkVideoPromptsInput")) {
        const _0x5ceff8 = _0x21125b.join(" ");
        _0x12b299("#bulkVideoPromptsInput").value = _0x5ceff8;
        localStorage.setItem("emHung_fixed_video_prompt", _0x5ceff8);
      }
      if (_0x12b299("#bulkDurationSelect")) {
        _0x12b299("#bulkDurationSelect").value = _0x14da2e;
      }
      if (_0x12b299("#bulkQualitySelect")) {
        _0x12b299("#bulkQualitySelect").value = _0x4725d0;
      }
      if (_0x24b766.scriptCharacterImage) {
        _0x24b766.bulkCharacterImage = {
          ..._0x24b766.scriptCharacterImage
        };
        if (_0x12b299("#bulkCharacterThumb")) {
          _0x12b299("#bulkCharacterThumb").src = _0x24b766.bulkCharacterImage.dataUrl;
        }
        if (_0x12b299("#bulkCharacterName")) {
          _0x12b299("#bulkCharacterName").textContent = _0x24b766.bulkCharacterImage.name;
        }
        if (_0x12b299("#bulkCharacterPreviewBox")) {
          _0x12b299("#bulkCharacterPreviewBox").style.display = "inline-flex";
        }
      }
      if (_0x24b766.scriptProductImages.length > 0) {
        const _0x31e2fe = (_0x12b299("#bulkVideoPromptsInput")?.value || "").trim() || _0x31e60d;
        const _0x608ffd = _0x12b299("#bulkAspectSelect")?.value || "9:16";
        const _0x399a9f = _0x12b299("#bulkAccountSelect")?.value || "";
        const _0x2f1e6c = _0x24b766.accounts.find(_0x4d8e99 => _0x4d8e99.id === _0x399a9f);
        const _0x1c40f5 = _0x2f1e6c ? _0x2f1e6c.name : "Tự động LRU";
        for (const _0x1ee8de of _0x24b766.batchRows) {
          if (_0x1ee8de.status === "done") {
            _0x1ee8de.selected = false;
          }
        }
        for (const _0x541300 of _0x24b766.scriptProductImages) {
          const _0x5a2e3b = _0x24b766.batchRows.length + 1;
          const _0x3ff47c = _0x541300.id || `stream_sp_${Date.now()}_${_0x5a2e3b}`;
          const _0x15b617 = (_0x541300.name || `SP ${_0x5a2e3b}`).replace(/\.[^.]+$/, "").slice(0, 18);
          _0x24b766.batchRows.push({
            id: _0x13250f(),
            selected: true,
            streamId: _0x3ff47c,
            streamIndex: _0x5a2e3b,
            streamLabel: `Luồng SP #${_0x5a2e3b} (${_0x15b617})`,
            stepOrder: 1,
            mode: "video",
            prompt: _0x31e2fe,
            aspectRatio: _0x608ffd,
            duration: _0x14da2e,
            quality: _0x4725d0,
            characterImage: _0x24b766.bulkCharacterImage ? {
              ..._0x24b766.bulkCharacterImage
            } : null,
            productImage: {
              ..._0x541300,
              id: _0x3ff47c
            },
            referenceImage: null,
            linkedImageRowId: "",
            accountId: _0x399a9f,
            accountName: _0x1c40f5,
            status: "idle",
            mediaUrl: "",
            filename: "",
            error: ""
          });
        }
      }
      _0x1b518e({
        preserveFinished: true
      });
      if (_0x24b766.batchRows.length === 0) {
        _0x15bad9(1);
      }
      _0x3d8229("batch");
      const _0x22ea72 = _0x24b766.batchRows.length;
      _0x1fb26a(`📥 Đã cập nhật Prompt Video & sẵn sàng ${_0x22ea72} Luồng tạo Video!`);
      return _0x22ea72 > 0;
    };
    _0x12b299("#btnPushScriptToBatch")?.addEventListener("click", () => {
      _0x30935d();
    });
    _0x12b299("#btnPushAndRunScriptBatch")?.addEventListener("click", async () => {
      const _0x1e9309 = _0x30935d();
      if (_0x1e9309) {
        await _0x35c082();
      }
    });
    _0x12b299("#mediaFilterSelect")?.addEventListener("change", () => _0x422755());
    _0x12b299("#btnRefreshMedia")?.addEventListener("click", () => _0x18bace());
    _0x12b299("#mediaGalleryGrid")?.addEventListener("click", async _0x12529b => {
      const _0x1c93b0 = _0x12529b.target.closest("[data-media-preview]");
      if (_0x1c93b0) {
        _0x4ee108(_0x1c93b0.dataset.mediaPreview, _0x1c93b0.dataset.mediaType, _0x1c93b0.dataset.mediaName);
        return;
      }
      const _0x5b75cd = _0x12529b.target.closest("[data-media-delete]");
      if (_0x5b75cd) {
        const _0x1051d7 = _0x5b75cd.dataset.mediaDelete;
        await _0x1a1665(`/admin/media/${encodeURIComponent(_0x1051d7)}`, {
          method: "DELETE"
        });
        _0x1fb26a(`Đã xóa ${_0x1051d7}`);
        _0x18bace();
        _0x14e034();
      }
    });
    _0x12b299("#btnRefreshTasks")?.addEventListener("click", () => _0x278a10());
    _0x12b299("#btnClearTasks")?.addEventListener("click", async () => {
      await _0x1a1665("/admin/tasks", {
        method: "DELETE"
      });
      _0x1fb26a("Đã xóa lịch sử tiến trình.");
      _0x278a10();
      _0x14e034();
    });
    _0x12b299("#btnCopyBaseUrl")?.addEventListener("click", () => {
      navigator.clipboard.writeText(_0x12b299("#apiBaseUrlInput")?.value || "");
      _0x1fb26a("Đã sao chép OpenAI Base URL!");
    });
    _0x12b299("#btnCopyApiKey")?.addEventListener("click", () => {
      navigator.clipboard.writeText(_0x12b299("#apiKeyInput")?.value || "");
      _0x1fb26a("Đã sao chép API Key!");
    });
    _0x12b299("#btnRotateApiKey")?.addEventListener("click", async () => {
      const _0x48ab01 = await _0x1a1665("/admin/apikey/rotate", {
        method: "POST"
      });
      if (_0x12b299("#apiKeyInput")) {
        _0x12b299("#apiKeyInput").value = _0x48ab01.api_key;
      }
      await _0x14e034();
      _0x1fb26a("Đã tạo API Key mới!");
    });
    _0x12b299("#btnSaveSettings")?.addEventListener("click", async () => {
      const _0x9ce699 = _0x12b299("#setGeminiApiKey")?.value.trim() || _0x12b299("#scriptGeminiKeyInput")?.value.trim() || "";
      await _0x1a1665("/admin/settings", {
        method: "POST",
        body: {
          maxConcurrency: Math.min(20, Math.max(1, Number(_0x12b299("#setMaxConcurrency")?.value || 5))),
          keepaliveIntervalMinutes: Number(_0x12b299("#setKeepaliveMin")?.value || 360),
          genTimeout: Number(_0x12b299("#setGenTimeout")?.value || 180),
          videoTimeout: Number(_0x12b299("#setVideoTimeout")?.value || 600),
          geminiApiKey: _0x9ce699,
          geminiModel: _0x12b299("#scriptGeminiModelSelect")?.value || "gemini-2.5-flash"
        }
      });
      if (_0x9ce699 && _0x12b299("#scriptGeminiKeyInput")) {
        _0x12b299("#scriptGeminiKeyInput").value = _0x9ce699;
      }
      _0x1fb26a("Đã lưu cấu hình hệ thống & Gemini API Key!");
      _0x14e034();
    });
    _0x12b299("#modalCloseBtn")?.addEventListener("click", () => {
      _0x12b299("#mediaPreviewModal")?.classList.add("hidden");
      if (_0x12b299("#modalMediaBody")) {
        _0x12b299("#modalMediaBody").innerHTML = "";
      }
    });
    _0x12b299("#mediaPreviewModal")?.addEventListener("click", _0x27bd85 => {
      if (_0x27bd85.target.id === "mediaPreviewModal") {
        _0x12b299("#mediaPreviewModal")?.classList.add("hidden");
        if (_0x12b299("#modalMediaBody")) {
          _0x12b299("#modalMediaBody").innerHTML = "";
        }
      }
    });
    const _0x166d8c = () => {
      try {
        localStorage.setItem("gumballzai_custom_presets", JSON.stringify(_0x24b766.customPresets || []));
      } catch (_0xaa1e4e) {}
    };
    const _0xa4230b = _0x19c2a3 => {
      const _0x2e5ceb = String(_0x19c2a3 || "").trim();
      if (!_0x2e5ceb) {
        return;
      }
      if (_0x12b299("#bulkVideoPromptsInput")) {
        _0x12b299("#bulkVideoPromptsInput").value = _0x2e5ceb;
      }
      localStorage.setItem("emHung_fixed_video_prompt", _0x2e5ceb);
      for (const _0x8e9409 of _0x24b766.batchRows) {
        if (_0x8e9409.status !== "running" && _0x8e9409.status !== "done") {
          _0x8e9409.prompt = _0x2e5ceb;
        }
      }
      _0xf2b949();
      _0x22b479();
      _0x1fb26a("✨ Đã áp dụng mẫu Prompt vào bảng sản xuất!");
    };
    const _0x17a697 = () => {
      const _0x270928 = _0x12b299("#quickPresetChipsBar");
      if (!_0x270928) {
        return;
      }
      const _0x59338b = _0x4681ab.slice(0, 4);
      const _0x1aa4d2 = (_0x24b766.customPresets || []).slice(0, 4);
      const _0x4d1e38 = [..._0x59338b.map(_0x3b1cff => ({
        ..._0x3b1cff,
        isCustom: false
      })), ..._0x1aa4d2.map(_0x1eae50 => ({
        ..._0x1eae50,
        isCustom: true
      }))];
      _0x270928.innerHTML = _0x4d1e38.map(_0x24dece => `<button type="button" class="preset-chip-btn${_0x24dece.isCustom ? " saved" : ""}" data-apply-preset-id="${_0x44d7bf(_0x24dece.id)}" title="${_0x44d7bf(_0x24dece.prompt)}">${_0x44d7bf(_0x24dece.title)}</button>`).join("");
    };
    const _0xf19cf6 = () => {
      const _0x2bd6e8 = _0x12b299("#presetLibraryGrid");
      if (!_0x2bd6e8) {
        return;
      }
      const _0x46592e = [...(_0x24b766.customPresets || []).map(_0x495805 => ({
        ..._0x495805,
        isCustom: true
      })), ..._0x4681ab.map(_0x3427c2 => ({
        ..._0x3427c2,
        isCustom: false
      }))];
      _0x2bd6e8.innerHTML = _0x46592e.map(_0x3d3cb9 => `
          <div class="preset-card">
            <div class="preset-card-title">
              <span>${_0x44d7bf(_0x3d3cb9.title)}</span>
              ${_0x3d3cb9.isCustom ? `<button type="button" class="btn btn-danger btn-sm" style="padding:1px 6px; font-size:10px" data-delete-preset-id="${_0x44d7bf(_0x3d3cb9.id)}" title="Xóa mẫu đã lưu">🗑</button>` : "<span class=\"badge badge-ok\" style=\"font-size:9.5px\">Mặc định</span>"}
            </div>
            <div class="preset-card-text" title="${_0x44d7bf(_0x3d3cb9.prompt)}">${_0x44d7bf(_0x3d3cb9.prompt)}</div>
            <div style="display:flex; gap:6px; margin-top:auto; padding-top:4px">
              <button type="button" class="btn btn-soft btn-sm" style="flex:1" data-modal-apply-preset="${_0x44d7bf(_0x3d3cb9.id)}">📥 Áp dụng</button>
              <button type="button" class="btn btn-primary btn-sm" style="flex:1" data-modal-spawn-preset="${_0x44d7bf(_0x3d3cb9.id)}">➕ Tạo 3 luồng</button>
            </div>
          </div>`).join("");
    };
    const _0x3fa5a0 = _0x58dd9c => [...(_0x24b766.customPresets || []), ..._0x4681ab].find(_0x5732d0 => _0x5732d0.id === _0x58dd9c);
    _0x17a697();
    _0x12b299("#quickPresetChipsBar")?.addEventListener("click", _0x3ab32d => {
      const _0x159f74 = _0x3ab32d.target.closest("[data-apply-preset-id]");
      if (!_0x159f74) {
        return;
      }
      const _0x2c4a6f = _0x3fa5a0(_0x159f74.getAttribute("data-apply-preset-id"));
      if (_0x2c4a6f) {
        _0xa4230b(_0x2c4a6f.prompt);
      }
    });
    _0x12b299("#btnSaveCustomPreset")?.addEventListener("click", () => {
      const _0xaf9202 = _0x2ebf7e();
      if (!_0xaf9202 || _0xaf9202.length < 6) {
        _0x1fb26a("Vui lòng nhập nội dung Prompt trước khi lưu mẫu!", true);
        return;
      }
      const _0x3aa1f1 = `⭐ ${_0xaf9202.replace(/^Khung hình[^.]*\.\s*/i, "").slice(0, 22).trim()}...`;
      const _0x4fd656 = `custom_${Date.now()}`;
      _0x24b766.customPresets.unshift({
        id: _0x4fd656,
        title: _0x3aa1f1,
        prompt: _0xaf9202
      });
      _0x166d8c();
      _0x17a697();
      _0x1fb26a("⭐ Đã lưu Prompt vào Kho mẫu cá nhân!");
    });
    const _0xd32cc0 = () => _0x12b299("#presetLibraryModal")?.classList.add("hidden");
    _0x12b299("#btnOpenPresetModal")?.addEventListener("click", () => {
      _0xf19cf6();
      _0x12b299("#presetLibraryModal")?.classList.remove("hidden");
    });
    _0x12b299("#presetModalCloseBtn")?.addEventListener("click", _0xd32cc0);
    _0x12b299("#presetLibraryModal")?.addEventListener("click", _0x2da6ed => {
      if (_0x2da6ed.target.id === "presetLibraryModal") {
        _0xd32cc0();
      }
    });
    _0x12b299("#presetLibraryGrid")?.addEventListener("click", _0x5dab11 => {
      const _0x372dc9 = _0x5dab11.target.closest("[data-modal-apply-preset]");
      if (_0x372dc9) {
        const _0x5cddb7 = _0x3fa5a0(_0x372dc9.getAttribute("data-modal-apply-preset"));
        if (_0x5cddb7) {
          _0xa4230b(_0x5cddb7.prompt);
          _0xd32cc0();
        }
        return;
      }
      const _0x4dc315 = _0x5dab11.target.closest("[data-modal-spawn-preset]");
      if (_0x4dc315) {
        const _0x454942 = _0x3fa5a0(_0x4dc315.getAttribute("data-modal-spawn-preset"));
        if (_0x454942) {
          _0xa4230b(_0x454942.prompt);
          _0x15bad9(3);
          _0xd32cc0();
        }
        return;
      }
      const _0xd51506 = _0x5dab11.target.closest("[data-delete-preset-id]");
      if (_0xd51506) {
        const _0x10d34b = _0xd51506.getAttribute("data-delete-preset-id");
        _0x24b766.customPresets = (_0x24b766.customPresets || []).filter(_0x3fd29e => _0x3fd29e.id !== _0x10d34b);
        _0x166d8c();
        _0x17a697();
        _0xf19cf6();
        _0x1fb26a("Đã xóa mẫu Prompt cá nhân.");
      }
    });
    const _0x1c1292 = () => {
      const _0x3b04c8 = _0x12b299("#bulkPasteTextarea")?.value || "";
      const _0x2c6e52 = _0x3b04c8.split(/\r?\n/).map(_0x4da186 => _0x4da186.trim()).filter(_0x551162 => _0x551162.length > 0);
      if (_0x12b299("#bulkPasteLineCount")) {
        _0x12b299("#bulkPasteLineCount").textContent = String(_0x2c6e52.length);
      }
      return _0x2c6e52;
    };
    const _0x5df49c = () => _0x12b299("#bulkPasteModal")?.classList.add("hidden");
    _0x12b299("#btnOpenBulkPasteModal")?.addEventListener("click", () => {
      _0x1c1292();
      _0x12b299("#bulkPasteModal")?.classList.remove("hidden");
      _0x12b299("#bulkPasteTextarea")?.focus();
    });
    _0x12b299("#bulkPasteCloseBtn")?.addEventListener("click", _0x5df49c);
    _0x12b299("#btnBulkPasteCancel")?.addEventListener("click", _0x5df49c);
    _0x12b299("#bulkPasteModal")?.addEventListener("click", _0x401d18 => {
      if (_0x401d18.target.id === "bulkPasteModal") {
        _0x5df49c();
      }
    });
    _0x12b299("#bulkPasteTextarea")?.addEventListener("input", _0x1c1292);
    _0x12b299("#btnImportPromptTxtFile")?.addEventListener("click", () => {
      _0x12b299("#hiddenPromptFileInput")?.click();
    });
    _0x12b299("#hiddenPromptFileInput")?.addEventListener("change", _0x451206 => {
      const _0x4ed072 = _0x451206.target.files?.[0];
      _0x451206.target.value = "";
      if (!_0x4ed072) {
        return;
      }
      const _0x3f4abc = new FileReader();
      _0x3f4abc.onload = () => {
        if (_0x12b299("#bulkPasteTextarea")) {
          _0x12b299("#bulkPasteTextarea").value = String(_0x3f4abc.result || "");
          const _0x54702f = _0x1c1292().length;
          _0x1fb26a(`📄 Đã tải ${_0x54702f} dòng Prompt từ file [${_0x4ed072.name}]!`);
        }
      };
      _0x3f4abc.readAsText(_0x4ed072, "utf-8");
    });
    _0x12b299("#btnBulkPasteApply")?.addEventListener("click", () => {
      const _0x2ca401 = _0x1c1292();
      if (!_0x2ca401.length) {
        _0x1fb26a("Vui lòng nhập hoặc tải lên ít nhất 1 dòng Prompt!", true);
        return;
      }
      const _0x3116af = Boolean(_0x12b299("#bulkPasteReplaceIdle")?.checked);
      if (_0x3116af) {
        _0x24b766.batchRows = _0x24b766.batchRows.filter(_0x2a6a12 => _0x2a6a12.status === "running" || _0x2a6a12.status === "done");
      }
      const _0x3d9b90 = _0x12b299("#bulkAspectSelect")?.value || "9:16";
      const _0x4f6658 = _0x12b299("#bulkDurationSelect")?.value || "20s";
      const _0x5c9123 = _0x12b299("#bulkQualitySelect")?.value || "4K";
      const _0xff269c = _0x12b299("#bulkAccountSelect")?.value || "";
      const _0x2ee461 = _0x24b766.bulkCharacterImage;
      _0x2ca401.forEach(_0x1fe410 => {
        const _0x5030ee = _0x24b766.batchRows.length + 1;
        const _0x1f8ec6 = _0x13250f();
        _0x24b766.batchRows.push({
          id: _0x1f8ec6,
          selected: true,
          mode: "video",
          stepOrder: 1,
          streamIndex: _0x5030ee,
          streamId: `stream_vid_${_0x5030ee}_${_0x1f8ec6}`,
          streamLabel: `Luồng Video #${_0x5030ee}`,
          prompt: _0x1fe410,
          aspectRatio: _0x3d9b90,
          duration: _0x4f6658,
          quality: _0x5c9123,
          characterImage: _0x2ee461 ? {
            ..._0x2ee461
          } : null,
          productImage: null,
          referenceImage: null,
          accountId: _0xff269c,
          accountName: "",
          status: "idle",
          error: "",
          mediaUrl: "",
          filename: ""
        });
      });
      _0xf2b949();
      _0x22b479();
      _0x5df49c();
      _0x1fb26a(`🚀 Đã tạo ${_0x2ca401.length} Luồng Video từ danh sách Prompt!`);
    });
    _0x12b299("#batchStatusFilterGroup")?.addEventListener("click", _0x449ef9 => {
      const _0x36e943 = _0x449ef9.target.closest("[data-filter]");
      if (!_0x36e943) {
        return;
      }
      _0x24b766.batchFilterStatus = _0x36e943.getAttribute("data-filter") || "all";
      _0x38973a("#batchStatusFilterGroup .filter-pill").forEach(_0x53f915 => _0x53f915.classList.toggle("active", _0x53f915 === _0x36e943));
      _0x22b479();
    });
    _0x12b299("#batchSearchInput")?.addEventListener("input", _0x1cbc6a => {
      _0x24b766.batchSearchQuery = _0x1cbc6a.target.value || "";
      _0x22b479();
    });
    _0x12b299("#btnSelectPendingAndError")?.addEventListener("click", () => {
      let _0x35d07a = 0;
      for (const _0x495531 of _0x24b766.batchRows) {
        const _0x383998 = _0x495531.status !== "done";
        _0x495531.selected = _0x383998;
        if (_0x383998) {
          _0x35d07a += 1;
        }
      }
      _0xf2b949();
      _0x22b479();
      _0x1fb26a(`☑ Đã chọn ${_0x35d07a} luồng Chờ chạy / Lỗi!`);
    });
    _0x12b299("#btnRetryErrorRows")?.addEventListener("click", async () => {
      const _0x58a4e2 = _0x24b766.batchRows.filter(_0x35cdeb => _0x35cdeb.status === "error");
      if (!_0x58a4e2.length) {
        _0x1fb26a("Không có luồng nào đang bị lỗi!", false);
        return;
      }
      for (const _0x17c515 of _0x24b766.batchRows) {
        _0x17c515.selected = _0x17c515.status === "error";
      }
      _0xf2b949();
      _0x22b479();
      await _0x35c082();
    });
    _0x12b299("#btnDuplicateSelectedRows")?.addEventListener("click", () => {
      const _0x35408a = _0x24b766.batchRows.filter(_0x4b0e45 => _0x4b0e45.selected);
      if (!_0x35408a.length) {
        _0x1fb26a("Hãy tích chọn ít nhất 1 luồng để nhân bản!", true);
        return;
      }
      _0x35408a.forEach(_0x4a7c69 => {
        const _0x13de50 = _0x24b766.batchRows.length + 1;
        const _0x226a4d = _0x13250f();
        _0x24b766.batchRows.push({
          ..._0x4a7c69,
          id: _0x226a4d,
          selected: true,
          streamIndex: _0x13de50,
          streamId: `stream_vid_${_0x13de50}_${_0x226a4d}`,
          streamLabel: _0x4a7c69.productImage?.name ? `SP (${_0x4a7c69.productImage.name.slice(0, 9)}) #${_0x13de50}` : `Luồng Video #${_0x13de50}`,
          status: "idle",
          error: "",
          mediaUrl: "",
          filename: "",
          progressPct: 0,
          progressText: ""
        });
      });
      _0xf2b949();
      _0x22b479();
      _0x1fb26a(`📑 Đã nhân bản thêm ${_0x35408a.length} Luồng Video mới!`);
    });
    _0x12b299("#mediaSearchInput")?.addEventListener("input", _0x1d0612 => {
      _0x24b766.mediaSearchQuery = _0x1d0612.target.value || "";
      _0x422755();
    });
    _0x12b299("#btnExportAllMedia")?.addEventListener("click", async () => {
      const _0x43fb24 = _0x535a30();
      if (!_0x43fb24.length) {
        _0x1fb26a("Không có file Media nào để xuất!", true);
        return;
      }
      const _0x4452bb = window.gumballzDesktop || window.emHungDesktop;
      if (_0x4452bb && _0x4452bb.chooseDownloadFolder && _0x4452bb.exportMediaFiles) {
        const _0x23a165 = await _0x4452bb.chooseDownloadFolder();
        if (_0x23a165.canceled || !_0x23a165.folderPath) {
          return;
        }
        const _0x5b5c33 = await _0x4452bb.exportMediaFiles({
          filenames: _0x43fb24.map(_0x1e88b2 => _0x1e88b2.name),
          targetDir: _0x23a165.folderPath
        });
        if (_0x5b5c33.ok) {
          _0x1fb26a(`⬇ Đã xuất thành công ${_0x5b5c33.copied} file vào thư mục: ${_0x23a165.folderPath}`);
        }
        return;
      }
      for (const _0x126cbf of _0x43fb24) {
        const _0x43d4a5 = document.createElement("a");
        _0x43d4a5.href = _0x126cbf.url;
        _0x43d4a5.download = _0x126cbf.name;
        document.body.appendChild(_0x43d4a5);
        _0x43d4a5.click();
        _0x43d4a5.remove();
      }
      _0x1fb26a(`Đang tải xuống ${_0x43fb24.length} file...`);
    });
    const _0x2199bd = async _0x38783a => {
      if (!_0x38783a) {
        return;
      }
      const _0x3d0fe0 = window.gumballzDesktop || window.emHungDesktop;
      try {
        if (_0x3d0fe0 && typeof _0x3d0fe0.openExternal === "function") {
          await _0x3d0fe0.openExternal(_0x38783a);
        } else {
          window.open(_0x38783a, "_blank", "noopener,noreferrer");
        }
      } catch (_0x38840c) {
        window.open(_0x38783a, "_blank", "noopener,noreferrer");
      }
    };
    document.addEventListener("click", _0xa9fecb => {
      const _0x589b51 = _0xa9fecb.target.closest("[data-external-url]");
      if (_0x589b51) {
        _0xa9fecb.preventDefault();
        _0x2199bd(_0x589b51.getAttribute("data-external-url"));
        return;
      }
      const _0x24b806 = _0xa9fecb.target.closest("[data-copy-text]");
      if (_0x24b806) {
        _0xa9fecb.preventDefault();
        const _0x1a6388 = _0x24b806.getAttribute("data-copy-text") || "";
        if (_0x1a6388) {
          navigator.clipboard.writeText(_0x1a6388).catch(() => {});
          if (_0x1a6388 === "0388205003") {
            _0x1fb26a("Đã sao chép số tài khoản / điện thoại: 0388205003!");
          } else if (_0x1a6388.startsWith("https://zalo.me/")) {
            _0x1fb26a("Đã sao chép liên hệ Zalo Admin!");
          } else {
            _0x1fb26a(`📋 Đã sao chép: ${_0x1a6388}`);
          }
        }
      }
    });
    const _0x2c4512 = () => {
      _0x12b299("#welcomeCoffeeModal")?.classList.remove("hidden");
    };
    const _0x397656 = () => {
      _0x12b299("#welcomeCoffeeModal")?.classList.add("hidden");
    };
    _0x12b299("#btnOpenWelcomeCoffeeModal")?.addEventListener("click", _0x2c4512);
    _0x12b299("#btnShowQrModalTop")?.addEventListener("click", _0x2c4512);
    _0x12b299("#btnOpenDonateModalFromView")?.addEventListener("click", _0x2c4512);
    _0x12b299("#sideCoffeeCard")?.addEventListener("click", () => {
      _0x3d8229("donate");
    });
    const _0x3033ea = () => {
      _0x4ee108("https://img.vietqr.io/image/OCB-0388205003-payos.svg?addInfo=GumbalLZ+AI+TOOL&accountName=NGUYEN+QUOC+HUNG", "image", "Ủng hộ GumballZ AI tùy tâm — OCB 0388205003 · NGUYEN QUOC HUNG");
    };
    _0x12b299("#btnZoomDonateQr")?.addEventListener("click", _0x3033ea);
    _0x12b299("#donateQrImg")?.addEventListener("click", _0x3033ea);
    _0x12b299("#welcomeDonateQrImg")?.addEventListener("click", _0x3033ea);
    _0x12b299("#welcomeModalCloseBtn")?.addEventListener("click", _0x397656);
    _0x12b299("#btnWelcomeStartTool")?.addEventListener("click", _0x397656);
    _0x12b299("#btnWelcomeGoDonate")?.addEventListener("click", () => {
      _0x397656();
      _0x3d8229("donate");
    });
    _0x12b299("#welcomeCoffeeModal")?.addEventListener("click", _0x39f7ce => {
      if (_0x39f7ce.target.id === "welcomeCoffeeModal") {
        _0x397656();
      }
    });
    _0x12b299("#copyMachineIdSidebar")?.addEventListener("click", () => {
      const _0x170aef = _0x12b299("#sideMachineIdText")?.textContent || "";
      if (_0x170aef) {
        navigator.clipboard.writeText(_0x170aef).catch(() => {});
        _0x1fb26a(`🔑 Đã sao chép Mã Máy: ${_0x170aef}`);
      }
    });
  }
  async function _0x3b42e9() {
    const _0x265efb = window.gumballzDesktop || window.emHungDesktop;
    if (!_0x265efb || typeof _0x265efb.getLicenseInfo !== "function") {
      return;
    }
    try {
      const _0x283eeb = await _0x265efb.getLicenseInfo();
      if (_0x12b299("#sideMachineIdText")) {
        _0x12b299("#sideMachineIdText").textContent = _0x283eeb.machineId || "—";
      }
      if (_0x12b299("#sideLicensePlan")) {
        if (!_0x283eeb.valid) {
          _0x12b299("#sideLicensePlan").textContent = "Chưa kích hoạt";
        } else if (!_0x283eeb.expiresAt || _0x283eeb.expiresAt === 0) {
          _0x12b299("#sideLicensePlan").textContent = "Vĩnh viễn ✓";
        } else {
          const _0x18fecb = Math.max(0, Math.ceil((_0x283eeb.expiresAt - Date.now()) / 86400000));
          _0x12b299("#sideLicensePlan").textContent = `Còn ${_0x18fecb} ngày`;
        }
      }
    } catch (_0x23909a) {}
  }
  function _0x18bd2b(_0x580eba) {
    const _0x5a44e8 = new Date(Number(_0x580eba || Date.now() + 600000));
    const _0x3e5fb6 = _0x1122e5 => String(_0x1122e5).padStart(2, "0");
    return `${_0x5a44e8.getFullYear()}-${_0x3e5fb6(_0x5a44e8.getMonth() + 1)}-${_0x3e5fb6(_0x5a44e8.getDate())}T${_0x3e5fb6(_0x5a44e8.getHours())}:${_0x3e5fb6(_0x5a44e8.getMinutes())}`;
  }
  function _0x428e83() {
    const _0x117ba9 = _0x12b299("#ttScheduleModeSelect")?.value || "tiktok_native";
    const _0x576be5 = _0x117ba9 === "now" ? "now" : "tiktok_native";
    const _0x290e71 = Math.max(5, Number(_0x12b299("#ttIntervalMinInput")?.value || 60));
    const _0x28a2e8 = _0x12b299("#ttMuteOriginalCheck")?.checked !== false;
    const _0x4f1e1b = _0x12b299("#ttAddMusicCheck")?.checked !== false;
    const _0x1d4962 = _0x12b299("#ttStartAtInput")?.value;
    const _0x3ad95a = _0x1d4962 ? new Date(_0x1d4962).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    }) : "+25p";
    const _0x277076 = [_0x28a2e8 ? "🔇 Tắt gốc" : "", _0x4f1e1b ? "🎵 Nhạc đề xuất" : ""].filter(Boolean).join(" + ");
    const _0xd2a9c0 = _0x12b299("#ttScheduleHelpText");
    if (_0xd2a9c0) {
      if (_0x576be5 === "now") {
        _0xd2a9c0.innerHTML = "⚡ <strong>Đăng ngay:</strong> Video sẽ được đăng công khai ngay khi chạy lệnh.";
      } else {
        _0xd2a9c0.innerHTML = `📅 Lên lịch trực tiếp trên <strong>TikTok Studio</strong> (bắt đầu ${_0x44d7bf(_0x3ad95a)}, cách ${_0x290e71}p). Đưa vào Hàng đợi để bạn <strong>Kiểm tra đúng SP Showcase</strong> trước rồi mới bấm <strong>Lên lịch tất cả</strong>.`;
      }
    }
    const _0x3759bd = _0x12b299("#batchTiktokScheduleHint");
    if (_0x3759bd) {
      const _0x689aa4 = _0x576be5 === "now" ? "⚡ Đăng NGAY" : `📅 Lịch TikTok (cách ${_0x290e71}p · Chờ kiểm tra SP)`;
      _0x3759bd.textContent = `${_0x689aa4}${_0x277076 ? ` · ${_0x277076}` : ""}`;
    }
  }
  function _0x1458e3(_0x1bc51b = "affiliate", {
    sync = true,
    notify = false
  } = {}) {
    _0x24b766.tiktok.accountMode = _0x1bc51b === "no_cart" ? "no_cart" : "affiliate";
    const _0x43ee63 = _0x24b766.tiktok.accountMode === "no_cart";
    const _0x21d14b = _0x12b299("#btnTtModeAffiliate");
    const _0x2451a6 = _0x12b299("#btnTtModeNoCart");
    const _0x1b756d = _0x12b299("#ttAffiliateSection");
    const _0x57306e = _0x12b299("#ttNoCartSection");
    const _0x5bddc5 = _0x12b299("#ttAttachProductCheck");
    const _0x372b64 = _0x12b299("#ttHashtagsInput");
    if (_0x21d14b) {
      _0x21d14b.classList.toggle("active", !_0x43ee63);
    }
    if (_0x2451a6) {
      _0x2451a6.classList.toggle("active", _0x43ee63);
    }
    if (_0x1b756d) {
      _0x1b756d.style.display = _0x43ee63 ? "none" : "flex";
    }
    if (_0x57306e) {
      _0x57306e.style.display = _0x43ee63 ? "flex" : "none";
    }
    if (_0x5bddc5) {
      _0x5bddc5.checked = !_0x43ee63;
    }
    if (_0x43ee63) {
      if (_0x372b64 && (_0x372b64.value.includes("#tiktokshop") || !_0x372b64.value.trim())) {
        _0x372b64.value = "#xuhuong #fyp #viral #trending #dailyvlog";
      }
      if (notify) {
        _0x1fb26a("🎬 Đã bật chế độ Kênh Chưa Mở Giỏ Hàng: Tự động bỏ qua gắn sản phẩm Showcase, giữ nguyên Tắt tiếng gốc & Dùng nhạc đề xuất TikTok random!");
      }
    } else {
      if (_0x372b64 && (!_0x372b64.value.includes("#tiktokshop") || !_0x372b64.value.trim())) {
        _0x372b64.value = "#xuhuong #tiktokshop #review #sanphamhot";
      }
      if (notify) {
        _0x1fb26a("🛒 Đã chuyển sang chế độ Kênh Có Giỏ Hàng (Showcase Affiliate)!");
      }
    }
    if (sync) {
      _0x570411();
    }
  }
  function _0x570411() {
    const _0x3851f0 = _0x12b299("#ttStartAtInput")?.value;
    const _0x5db351 = _0x3851f0 ? new Date(_0x3851f0).getTime() : 0;
    const _0x1f3cae = _0x24b766.tiktok.accountMode === "no_cart";
    const _0x50a9f1 = {
      tiktokAccountMode: _0x24b766.tiktok.accountMode || "affiliate",
      tiktokAutoPush: Boolean(_0x12b299("#ttAutoPushToggle")?.checked),
      tiktokAttachProduct: _0x1f3cae ? false : Boolean(_0x12b299("#ttAttachProductCheck")?.checked),
      tiktokMuteOriginalSound: Boolean(_0x12b299("#ttMuteOriginalCheck")?.checked),
      tiktokAddRecommendedMusic: Boolean(_0x12b299("#ttAddMusicCheck")?.checked),
      tiktokProductKeyword: String(_0x12b299("#ttProductKeywordInput")?.value || "").trim(),
      tiktokProductDisplayName: String(_0x12b299("#ttProductDisplayInput")?.value || "").trim().slice(0, 30),
      tiktokTone: _0x12b299("#ttToneSelect")?.value || "review_bestseller",
      tiktokDefaultHashtags: String(_0x12b299("#ttHashtagsInput")?.value || "").trim(),
      tiktokAutoGenerateCaption: Boolean(_0x12b299("#ttAutoAiCheck")?.checked),
      tiktokScheduleMode: _0x12b299("#ttScheduleModeSelect")?.value === "now" ? "now" : "tiktok_native",
      tiktokStartAt: Number.isFinite(_0x5db351) ? _0x5db351 : 0,
      tiktokIntervalMin: Math.max(5, Number(_0x12b299("#ttIntervalMinInput")?.value || 60)),
      tiktokDefaultAccountId: _0x12b299("#ttAccountSelect")?.value || ""
    };
    _0x428e83();
    _0x1a1665("/admin/settings", {
      method: "POST",
      body: JSON.stringify(_0x50a9f1)
    }).catch(() => {});
  }
  function _0x501c58(_0x15102b = {}) {
    if (!_0x24b766.tiktok.loadedOnce) {
      const _0x22e99a = _0x15102b.tiktokAutoPush !== false;
      if (_0x12b299("#ttAutoPushToggle")) {
        _0x12b299("#ttAutoPushToggle").checked = _0x22e99a;
      }
      if (_0x12b299("#batchAutoTiktokToggle")) {
        _0x12b299("#batchAutoTiktokToggle").checked = _0x22e99a;
      }
      const _0x390342 = _0x15102b.tiktokAccountMode || (_0x15102b.tiktokAttachProduct === false ? "no_cart" : "affiliate");
      _0x1458e3(_0x390342, {
        sync: false
      });
    }
    if (_0x12b299("#ttAttachProductCheck") && !_0x24b766.tiktok.loadedOnce) {
      _0x12b299("#ttAttachProductCheck").checked = _0x15102b.tiktokAttachProduct !== false;
    }
    if (_0x12b299("#ttMuteOriginalCheck") && !_0x24b766.tiktok.loadedOnce) {
      _0x12b299("#ttMuteOriginalCheck").checked = _0x15102b.tiktokMuteOriginalSound !== false;
    }
    if (_0x12b299("#ttAddMusicCheck") && !_0x24b766.tiktok.loadedOnce) {
      _0x12b299("#ttAddMusicCheck").checked = _0x15102b.tiktokAddRecommendedMusic !== false;
    }
    if (!_0x24b766.tiktok.loadedOnce) {
      if (_0x12b299("#ttProductKeywordInput")) {
        _0x12b299("#ttProductKeywordInput").value = _0x15102b.tiktokProductKeyword || "";
      }
      if (_0x12b299("#batchTiktokProductInput") && _0x15102b.tiktokProductKeyword) {
        _0x12b299("#batchTiktokProductInput").value = _0x15102b.tiktokProductKeyword;
      }
    }
    if (_0x12b299("#ttProductDisplayInput") && !_0x24b766.tiktok.loadedOnce) {
      _0x12b299("#ttProductDisplayInput").value = _0x15102b.tiktokProductDisplayName || "";
    }
    if (_0x12b299("#ttToneSelect") && !_0x24b766.tiktok.loadedOnce && _0x15102b.tiktokTone) {
      _0x12b299("#ttToneSelect").value = _0x15102b.tiktokTone;
    }
    if (_0x12b299("#ttHashtagsInput") && !_0x24b766.tiktok.loadedOnce && _0x15102b.tiktokDefaultHashtags) {
      _0x12b299("#ttHashtagsInput").value = _0x15102b.tiktokDefaultHashtags;
    }
    if (_0x12b299("#ttAutoAiCheck") && !_0x24b766.tiktok.loadedOnce) {
      _0x12b299("#ttAutoAiCheck").checked = _0x15102b.tiktokAutoGenerateCaption !== false;
    }
    if (_0x12b299("#ttScheduleModeSelect") && !_0x24b766.tiktok.loadedOnce) {
      _0x12b299("#ttScheduleModeSelect").value = _0x15102b.tiktokScheduleMode === "now" ? "now" : "tiktok_native";
    }
    if (_0x12b299("#ttIntervalMinInput") && !_0x24b766.tiktok.loadedOnce && _0x15102b.tiktokIntervalMin) {
      _0x12b299("#ttIntervalMinInput").value = String(_0x15102b.tiktokIntervalMin);
    }
    if (_0x12b299("#ttStartAtInput") && !_0x12b299("#ttStartAtInput").value) {
      const _0x337c64 = Number(_0x15102b.tiktokStartAt || 0);
      const _0x25c712 = _0x337c64 > Date.now() + 60000 ? _0x337c64 : Date.now() + 1500000;
      _0x12b299("#ttStartAtInput").value = _0x18bd2b(_0x25c712);
    }
    _0x428e83();
    _0x24b766.tiktok.loadedOnce = true;
  }
  function _0x57d4c8(_0x451cb0 = "") {
    const _0x4d110c = String(_0x451cb0 || "").toLowerCase();
    if (!_0x4d110c) {
      return "";
    }
    if (/\/login/.test(_0x4d110c)) {
      return "Cần đăng nhập";
    }
    if (/\/tiktokstudio\/upload/.test(_0x4d110c)) {
      return "Trang Upload Studio";
    }
    if (/\/tiktokstudio\/content/.test(_0x4d110c)) {
      return "Quản lý Video";
    }
    if (/\/tiktokstudio/.test(_0x4d110c)) {
      return "TikTok Studio";
    }
    if (/tiktok\.com/.test(_0x4d110c)) {
      return "TikTok Web";
    }
    return "";
  }
  function _0x403bb8() {
    const _0x49c789 = _0x12b299("#ttAccountSelect");
    const _0x34fda9 = _0x12b299("#ttChannelsList");
    const _0x9c9909 = _0x12b299("#ttChannelCountBadge");
    const _0x1a192f = _0x24b766.tiktok.accounts || [];
    const _0x47987b = _0x24b766.tiktok.chromeRuntime || {};
    const _0x1121a2 = _0x1a192f.filter(_0x170274 => _0x170274.status === "live").length;
    if (_0x9c9909) {
      _0x9c9909.textContent = `${_0x1121a2} LIVE / ${_0x1a192f.length} kênh`;
    }
    const _0x564d2a = _0x49c789?.value || _0x24b766.status?.settings?.tiktokDefaultAccountId || "";
    if (_0x49c789) {
      if (!_0x1a192f.length) {
        _0x49c789.innerHTML = "<option value=\"\">-- Bấm \"+ Kênh mới\" để đăng nhập TikTok --</option>";
      } else {
        _0x49c789.innerHTML = _0x1a192f.map(_0x59a82b => {
          const _0x33bedd = _0x47987b[_0x59a82b.id] || {};
          const _0x121f2f = _0x59a82b.status === "live" ? "🟢 LIVE" : "🟡 Cần ĐN";
          const _0x36d947 = _0x33bedd.chromeRunning ? _0x33bedd.chromeVisible ? " [🖥 Hiện]" : " [🙈 Ẩn]" : "";
          const _0x9c590e = _0x59a82b.accountMode === "no_cart";
          const _0x419057 = _0x9c590e ? " [🎬Chưa giỏ]" : " [🛒Giỏ]";
          const _0xa569ad = _0x59a82b.cdp_port ? ` :${_0x59a82b.cdp_port}` : "";
          return `<option value="${_0x44d7bf(_0x59a82b.id)}">${_0x121f2f} · ${_0x44d7bf(_0x59a82b.name)}${_0x419057}${_0x44d7bf(_0xa569ad)}${_0x36d947}</option>`;
        }).join("");
        if (_0x564d2a && _0x1a192f.some(_0x47a22a => _0x47a22a.id === _0x564d2a)) {
          _0x49c789.value = _0x564d2a;
        }
      }
    }
    if (_0x34fda9) {
      if (!_0x1a192f.length) {
        _0x34fda9.innerHTML = "<div style=\"font-size:11px; color:var(--muted); padding:6px; text-align:center\">Bấm <strong>🌐 + Kênh mới</strong> để thêm kênh TikTok đầu tiên (mỗi kênh dùng 1 Chrome riêng).</div>";
      } else {
        const _0x4a6df1 = _0x49c789?.value || "";
        _0x34fda9.innerHTML = _0x1a192f.map(_0x366f19 => {
          const _0x222f7d = _0x47987b[_0x366f19.id] || {};
          const _0x26c21d = _0x366f19.status === "live" ? "🟢" : "🟡";
          const _0x3f080c = _0x366f19.id === _0x4a6df1 ? "active-channel" : "";
          const _0x115342 = _0x222f7d.chromeRunning ? _0x222f7d.chromeVisible ? "<span class=\"tt-vis-tag is-vis\">🖥 Đang HIỆN</span>" : "<span class=\"tt-vis-tag is-hid\">🙈 Đang ẨN</span>" : "<span class=\"tt-vis-tag\">⚪ Tab tắt</span>";
          const _0x43fd6c = _0x222f7d.chromeRunning ? _0x57d4c8(_0x222f7d.activeUrl) : "";
          const _0x597f48 = _0x366f19.status === "live" ? `${_0x366f19.handle ? `${_0x366f19.handle} · ` : ""}Cổng :${_0x366f19.cdp_port || "?"}${_0x43fd6c ? ` · ${_0x43fd6c}` : ""} · Đã đăng: ${_0x366f19.total_posted || 0}` : `${_0x222f7d.needLoginOnPage ? "Đang chờ đăng nhập · " : ""}Cổng :${_0x366f19.cdp_port || "?"}${_0x43fd6c ? ` · ${_0x43fd6c}` : ""}`;
          const _0x588263 = _0x366f19.last_error ? `<div class="tt-channel-sub" style="color:var(--danger); font-weight:700" title="${_0x44d7bf(_0x366f19.last_error)}">⚠ ${_0x44d7bf(_0x366f19.last_error)}</div>` : "";
          const _0x2d651a = _0x222f7d.chromeRunning && _0x222f7d.chromeVisible ? "🙈 Ẩn" : "👁 Hiện";
          const _0x3bee2f = _0x222f7d.chromeRunning && _0x222f7d.chromeVisible ? "Ẩn riêng tab truy cập TikTok kênh này chạy ngầm" : "Hiện / mở tab truy cập TikTok của kênh này lên màn hình";
          const _0x45ab06 = _0x366f19.accountMode === "no_cart";
          const _0x1f9933 = _0x45ab06 ? `<span class="tt-mode-badge no-cart" data-tt-ch-toggle-mode="${_0x44d7bf(_0x366f19.id)}" title="Bấm để đổi sang Kênh có giỏ hàng">🎬 Chưa giỏ</span>` : `<span class="tt-mode-badge affiliate" data-tt-ch-toggle-mode="${_0x44d7bf(_0x366f19.id)}" title="Bấm để đổi sang Kênh chưa mở giỏ">🛒 Giỏ hàng</span>`;
          return `
              <div class="tt-channel-row ${_0x3f080c}" data-id="${_0x44d7bf(_0x366f19.id)}">
                <div class="tt-channel-meta" data-tt-ch-select="${_0x44d7bf(_0x366f19.id)}" title="Bấm để chọn kênh này">
                  <div class="tt-channel-name" style="display:flex; align-items:center; gap:5px">
                    <span>${_0x26c21d} ${_0x44d7bf(_0x366f19.name)}</span>
                    ${_0x1f9933}
                  </div>
                  <div class="tt-channel-sub">${_0x115342} ${_0x44d7bf(_0x597f48)}</div>
                  ${_0x588263}
                </div>
                <div class="tt-channel-actions">
                  <button type="button" class="tt-mini-btn" data-tt-ch-toggle-vis="${_0x44d7bf(_0x366f19.id)}" title="${_0x44d7bf(_0x3bee2f)}" style="font-weight:700">${_0x2d651a}</button>
                  <button type="button" class="tt-mini-btn" data-tt-ch-open="${_0x44d7bf(_0x366f19.id)}" title="Mở Chrome riêng của kênh này để đăng nhập">🌐</button>
                  <button type="button" class="tt-mini-btn" data-tt-ch-check="${_0x44d7bf(_0x366f19.id)}" title="Kiểm tra &amp; Tự lấy tên kênh thật">🔍</button>
                  <button type="button" class="tt-mini-btn" data-tt-ch-rename="${_0x44d7bf(_0x366f19.id)}" title="Đổi tên kênh">✏</button>
                  <button type="button" class="tt-mini-btn" data-tt-ch-del="${_0x44d7bf(_0x366f19.id)}" title="Xóa kênh này" style="color:var(--danger)">🗑</button>
                </div>
              </div>
            `;
        }).join("");
      }
    }
  }
  function _0x15f4e1() {
    const _0x1170dc = (_0x24b766.tiktok.mediaVideos || []).map(_0x4a8ae4 => ({
      key: `media:${_0x4a8ae4.name}`,
      filename: _0x4a8ae4.name,
      mediaUrl: _0x4a8ae4.url,
      videoPath: "",
      sizeKb: Math.round((_0x4a8ae4.size || 0) / 1024),
      source: "Render"
    }));
    const _0x165f3e = (_0x24b766.tiktok.localFiles || []).map(_0x1c985d => ({
      key: `local:${_0x1c985d.path}`,
      filename: _0x1c985d.name,
      mediaUrl: "",
      videoPath: _0x1c985d.path,
      sizeKb: 0,
      source: "Ngoài"
    }));
    return [..._0x165f3e, ..._0x1170dc];
  }
  function _0x48f30c() {
    const _0x5dea91 = _0x12b299("#ttMediaChecklist");
    if (!_0x5dea91) {
      return;
    }
    const _0x3f8e3e = _0x15f4e1();
    const _0x1f15be = _0x12b299("#ttMediaCountInfo");
    const _0x49f1ed = _0x3f8e3e.filter(_0x204202 => _0x24b766.tiktok.selectedVideoKeys.has(_0x204202.key)).length;
    if (_0x1f15be) {
      _0x1f15be.textContent = `${_0x3f8e3e.length} video (${_0x49f1ed} đã chọn)`;
    }
    if (!_0x3f8e3e.length) {
      _0x5dea91.innerHTML = "<div style=\"font-size:11.5px; color:var(--muted); padding:10px; text-align:center\">Chưa có Video .mp4 trong Thư viện Media — hãy render video ở Xưởng Video hoặc bấm \"📁 Ngoài\".</div>";
      return;
    }
    _0x5dea91.innerHTML = _0x3f8e3e.map(_0x353afa => {
      const _0x161237 = _0x24b766.tiktok.selectedVideoKeys.has(_0x353afa.key) ? "checked" : "";
      const _0x958eae = _0x353afa.sizeKb ? `${(_0x353afa.sizeKb / 1024).toFixed(1)} MB` : _0x353afa.source;
      return `
          <div class="tt-media-item-row" title="${_0x44d7bf(_0x353afa.filename)}">
            <label class="tt-media-item">
              <input type="checkbox" class="tt-media-chk" data-key="${_0x44d7bf(_0x353afa.key)}" ${_0x161237} />
              <span class="tt-media-name">🎬 ${_0x44d7bf(_0x353afa.filename)}</span>
              <span class="badge badge-idle" style="font-size:10px; padding:1px 5px">${_0x44d7bf(_0x958eae)}</span>
            </label>
            <button type="button" class="tt-mini-btn tt-del-single-media" data-key="${_0x44d7bf(_0x353afa.key)}" data-name="${_0x44d7bf(_0x353afa.filename)}" title="Xóa video này khỏi Media" style="color:var(--danger); padding:1px 5px">🗑</button>
          </div>
        `;
    }).join("");
  }
  function _0x5c4b16() {
    const _0x5a7da8 = _0x12b299("#tiktokQueueTableBody");
    if (!_0x5a7da8) {
      return;
    }
    const _0x30e11e = _0x24b766.tiktok.queue || [];
    const _0x4c4826 = _0x24b766.tiktok.filterStatus || "all";
    const _0x3cdf3f = String(_0x24b766.tiktok.searchQuery || "").trim().toLowerCase();
    const _0x389d04 = _0x30e11e.filter(_0x44d964 => ["pending", "scheduled"].includes(_0x44d964.status)).length;
    const _0x42d853 = _0x30e11e.filter(_0x1153a5 => _0x1153a5.status === "posted").length;
    const _0x57a9bd = _0x30e11e.filter(_0x2cfce0 => ["failed", "need_captcha_or_login"].includes(_0x2cfce0.status)).length;
    if (_0x12b299("#navBadgeTiktok")) {
      _0x12b299("#navBadgeTiktok").textContent = String(_0x389d04);
    }
    if (_0x12b299("#ttStatTotal")) {
      _0x12b299("#ttStatTotal").textContent = String(_0x30e11e.length);
    }
    if (_0x12b299("#ttStatScheduled")) {
      _0x12b299("#ttStatScheduled").textContent = String(_0x389d04);
    }
    if (_0x12b299("#ttStatPosted")) {
      _0x12b299("#ttStatPosted").textContent = String(_0x42d853);
    }
    if (_0x12b299("#ttStatFailed")) {
      _0x12b299("#ttStatFailed").textContent = String(_0x57a9bd);
    }
    const _0xbd950e = _0x12b299("#btnToggleTtScheduler");
    if (_0xbd950e) {
      const _0xb0636e = _0x24b766.tiktok.schedulerEnabled !== false;
      _0xbd950e.textContent = _0xb0636e ? "⏰ Lịch tự động: ĐANG BẬT" : "⏸ Lịch tự động: ĐANG TẠM DỪNG";
      _0xbd950e.classList.toggle("btn-soft", _0xb0636e);
      _0xbd950e.classList.toggle("btn-warn", !_0xb0636e);
    }
    const _0x424d66 = _0x30e11e.filter(_0x2626d9 => {
      if (_0x4c4826 === "scheduled" && !["pending", "scheduled"].includes(_0x2626d9.status)) {
        return false;
      }
      if (_0x4c4826 === "uploading" && _0x2626d9.status !== "uploading") {
        return false;
      }
      if (_0x4c4826 === "posted" && _0x2626d9.status !== "posted") {
        return false;
      }
      if (_0x4c4826 === "failed" && !["failed", "need_captcha_or_login"].includes(_0x2626d9.status)) {
        return false;
      }
      if (_0x3cdf3f) {
        const _0x1727ee = `${_0x2626d9.filename} ${_0x2626d9.caption} ${_0x2626d9.productKeyword} ${_0x2626d9.productDisplayName}`.toLowerCase();
        if (!_0x1727ee.includes(_0x3cdf3f)) {
          return false;
        }
      }
      return true;
    });
    if (!_0x424d66.length) {
      _0x5a7da8.innerHTML = "<tr><td colspan=\"8\" style=\"text-align:center; padding:34px; color:var(--muted)\">Chưa có bài đăng nào trong Hàng đợi TikTok. Chọn video ở bước 2 bên trái rồi bấm \"📥 ĐƯA VÀO HÀNG ĐỢI CHỜ KIỂM TRA\"!</td></tr>";
      return;
    }
    const _0x897e72 = _0x24b766.tiktok.accounts || [];
    const _0x41a4e4 = document.activeElement;
    if (_0x41a4e4 && _0x5a7da8.contains(_0x41a4e4) && ["TEXTAREA", "INPUT", "SELECT"].includes(_0x41a4e4.tagName)) {
      return;
    }
    const _0x34f1e8 = _0x12b299("#ttAccountSelect")?.value || _0x897e72[0]?.id || "";
    const _0x13ec7e = _0x24b766.tiktok.showcaseCatalogByAccount || {};
    _0x5a7da8.innerHTML = [..._0x424d66].reverse().map((_0x247384, _0x257659) => {
      const _0x9f1461 = _0x24b766.tiktok.selectedJobIds.has(_0x247384.id) ? "checked" : "";
      let _0x2af483 = "<span class=\"badge badge-idle\">⏳ Chờ kiểm/lịch</span>";
      if (_0x247384.status === "uploading") {
        _0x2af483 = `<span class="badge badge-running">🔄 ${_0x247384.progress || 0}%</span>`;
      } else if (_0x247384.status === "posted") {
        _0x2af483 = "<span class=\"badge badge-ok\">✅ Đã lên lịch/đăng</span>";
      } else if (_0x247384.status === "need_captcha_or_login") {
        _0x2af483 = "<span class=\"badge badge-err\">🛡 Xác minh Chrome</span>";
      } else if (_0x247384.status === "failed") {
        _0x2af483 = "<span class=\"badge badge-err\">❌ Lỗi</span>";
      }
      const _0x40e02a = _0x247384.accountId || _0x34f1e8;
      const _0x42f7e1 = ["<option value=\"\">Tự chọn kênh đầu</option>", ..._0x897e72.map(_0x23adec => `<option value="${_0x44d7bf(_0x23adec.id)}" ${_0x247384.accountId === _0x23adec.id ? "selected" : ""}>${_0x44d7bf(_0x23adec.name)}</option>`)].join("");
      const _0x584a7d = _0x247384.scheduledAt ? _0x18bd2b(_0x247384.scheduledAt) : "";
      const _0x212c45 = _0x247384.scheduleType === "now" ? "now" : "tiktok_native";
      const _0x905902 = _0x13ec7e[_0x40e02a] || _0x13ec7e.default || null;
      const _0x352a96 = Array.isArray(_0x905902?.items) ? _0x905902.items.filter(_0xba9983 => _0xba9983.inStock !== false) : [];
      let _0x27a901 = "";
      if (_0x247384.attachProduct === false) {
        _0x27a901 = "<div style=\"font-size:10.5px; color:var(--muted)\">Đã tắt gắn giỏ hàng</div>";
      } else if (_0x247384.matchStatus === "matched" || _0x247384.matchStatus === "manual") {
        const _0x3f3de4 = _0x247384.matchedProductImg ? `<img src="${_0x44d7bf(_0x247384.matchedProductImg)}" style="width:32px;height:32px;object-fit:cover;border-radius:5px;border:1px solid rgba(34,197,94,0.4);flex-shrink:0" onerror="this.style.display='none'" />` : "";
        const _0x5e7da2 = _0x247384.matchStatus === "manual" ? "📌 Chọn từ Showcase" : `✅ Khớp Showcase ${_0x247384.matchConfidence || 95}%`;
        _0x27a901 = `
            <div style="display:flex; gap:6px; align-items:center; padding:4px 6px; border-radius:6px; background:var(--success-soft); border:1px solid rgba(34,197,94,0.35)" title="${_0x44d7bf(_0x247384.matchReason || _0x247384.matchedProductName || "")}">
              ${_0x3f3de4}
              <div style="min-width:0; flex:1">
                <div style="font-size:10px; font-weight:800; color:var(--success)">${_0x5e7da2}</div>
                <div style="font-size:10.5px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis">${_0x44d7bf(_0x247384.matchedProductName || _0x247384.productDisplayName || _0x247384.matchedProductId)}</div>
                <div style="font-size:9.5px; color:var(--muted); font-family:monospace">ID: ${_0x44d7bf(_0x247384.matchedProductId || _0x247384.productId || "")}</div>
              </div>
            </div>`;
      } else if (_0x247384.matchStatus === "mismatch" || _0x247384.matchStatus === "error") {
        _0x27a901 = `
            <div style="padding:4px 6px; border-radius:6px; background:var(--danger-soft); border:1px solid rgba(226,76,75,0.4); font-size:10px; color:var(--danger); font-weight:700; line-height:1.3" title="${_0x44d7bf(_0x247384.matchReason || "")}">
              ⚠ ${_0x44d7bf((_0x247384.matchReason || "Chưa khớp sản phẩm nào trong Showcase").slice(0, 95))}
            </div>`;
      } else {
        _0x27a901 = "<div style=\"padding:3px 6px; border-radius:5px; background:var(--accent-soft); font-size:10px; color:var(--accent-strong); font-weight:700\">⏳ Chờ bấm \"🔍 Kiểm tra đúng SP Showcase\"</div>";
      }
      const _0x3120e7 = _0x352a96.length > 0 && _0x247384.attachProduct !== false ? `<select class="select tt-row-showcase-pick" data-id="${_0x44d7bf(_0x247384.id)}" style="padding:2px 4px; font-size:10px" title="Đổi nhanh đúng SP từ Showcase đã quét">
                <option value="">-- Chọn SP từ Showcase (${_0x352a96.length}) --</option>
                ${_0x352a96.map(_0x3e331e => `<option value="${_0x44d7bf(_0x3e331e.id)}" ${(_0x247384.matchedProductId || _0x247384.productId) === _0x3e331e.id ? "selected" : ""}>${_0x44d7bf(_0x3e331e.name.slice(0, 42))} [${_0x44d7bf(_0x3e331e.id.slice(-6))}]</option>`).join("")}
              </select>` : "";
      return `
          <tr data-tt-id="${_0x44d7bf(_0x247384.id)}" class="${_0x9f1461 ? "row-selected" : ""}">
            <td><input type="checkbox" class="tt-job-check" data-id="${_0x44d7bf(_0x247384.id)}" ${_0x9f1461} /></td>
            <td><strong>${_0x257659 + 1}</strong></td>
            <td>
              <div style="display:flex; gap:6px; align-items:flex-start">
                <img src="/admin/tiktok/job-image/${encodeURIComponent(_0x247384.id)}?t=${_0x247384.updatedAt || 1}" style="width:38px;height:38px;object-fit:cover;border-radius:6px;border:1px solid var(--line);flex-shrink:0;background:var(--bg-soft)" onerror="this.style.display='none'" title="Ảnh SP gốc / khung hình từ video" />
                <div style="min-width:0; flex:1">
                  <div style="font-weight:700; font-size:11px; word-break:break-word">🎬 ${_0x44d7bf(_0x247384.filename || "video.mp4")}</div>
                  <div style="font-size:10px; color:${_0x247384.productImagePath ? "var(--success)" : "var(--muted)"}; font-weight:700; margin-top:2px">
                    ${_0x247384.productImagePath ? "🖼 Có ảnh SP đối chiếu" : "🎞 Tự trích khung hình"}
                  </div>
                </div>
              </div>
              <select class="select tt-row-account" data-id="${_0x44d7bf(_0x247384.id)}" style="margin-top:4px; padding:2px 4px; font-size:10.5px">
                ${_0x42f7e1}
              </select>
            </td>
            <td>
              <textarea class="tt-cell-caption tt-row-caption" data-id="${_0x44d7bf(_0x247384.id)}" placeholder="Nhập tiêu đề, mô tả & #hashtag hoặc bấm ✨ để AI tự viết...">${_0x44d7bf(_0x247384.caption || "")}</textarea>
            </td>
            <td>
              ${_0x247384.attachProduct === false ? `
                <div style="display:flex; flex-direction:column; gap:4px">
                  <label style="display:flex; align-items:center; gap:5px; font-size:11px; font-weight:700; cursor:pointer" title="Bấm để bật lại gắn giỏ hàng cho video này">
                    <input type="checkbox" class="tt-row-attach" data-id="${_0x44d7bf(_0x247384.id)}" />
                    <span style="color:var(--muted)">🛒 Bật Giỏ hàng</span>
                  </label>
                  <div class="tt-no-cart-cell">
                    <div style="font-size:11px; font-weight:800; color:#286fa5; display:flex; align-items:center; gap:4px">
                      <span>🎬</span><span>Chưa mở giỏ hàng</span>
                    </div>
                    <div style="font-size:9.5px; color:var(--muted); margin-top:2px">
                      Không gắn SP · Chỉ đăng video &amp; kéo tương tác
                    </div>
                    <div style="display:flex; gap:6px; margin-top:4px; font-size:9.5px; font-weight:700">
                      <span style="color:${_0x247384.muteOriginalSound !== false ? "var(--success)" : "var(--muted)"}">
                        ${_0x247384.muteOriginalSound !== false ? "🔇 Tắt tiếng gốc" : "🔊 Giữ tiếng gốc"}
                      </span>
                      <span style="color:${_0x247384.addRecommendedMusic !== false ? "#8b5cf6" : "var(--muted)"}">
                        ${_0x247384.addRecommendedMusic !== false ? "🎵 Nhạc ĐX random" : "🚫 Không nhạc"}
                      </span>
                    </div>
                  </div>
                </div>
              ` : `
                <div style="display:flex; flex-direction:column; gap:4px">
                  <label style="display:flex; align-items:center; gap:5px; font-size:11px; font-weight:700; cursor:pointer" title="Bỏ chọn nếu kênh chưa mở giỏ hàng">
                    <input type="checkbox" class="tt-row-attach" data-id="${_0x44d7bf(_0x247384.id)}" checked />
                    <span>🛒 Gắn Giỏ hàng (Showcase)</span>
                  </label>
                  ${_0x27a901}
                  ${_0x3120e7}
                  <input type="text" class="input tt-row-prod-kw" data-id="${_0x44d7bf(_0x247384.id)}" value="${_0x44d7bf(_0x247384.productKeyword || "")}" placeholder="Link / ID SP thủ công..." style="padding:3px 6px; font-size:10.5px" />
                  <input type="text" class="input tt-row-prod-name" data-id="${_0x44d7bf(_0x247384.id)}" maxlength="30" value="${_0x44d7bf(_0x247384.productDisplayName || "")}" placeholder="Tên giỏ hàng ≤30ch..." style="padding:3px 6px; font-size:10.5px" />
                </div>
              `}
            </td>
            <td>
              <div style="display:flex; flex-direction:column; gap:4px">
                <select class="select tt-row-sched-mode" data-id="${_0x44d7bf(_0x247384.id)}" style="padding:2px 4px; font-size:10.5px">
                  <option value="tiktok_native" ${_0x212c45 === "tiktok_native" ? "selected" : ""}>📅 Lịch TikTok</option>
                  <option value="now" ${_0x212c45 === "now" ? "selected" : ""}>⚡ Đăng ngay</option>
                </select>
                <input type="datetime-local" class="input tt-row-sched-at" data-id="${_0x44d7bf(_0x247384.id)}" value="${_0x44d7bf(_0x584a7d)}" style="padding:2px 4px; font-size:10.5px" />
                <div style="display:flex; gap:6px; font-size:10px; font-weight:700">
                  <label style="display:inline-flex; align-items:center; gap:3px; cursor:pointer" title="Tắt âm thanh gốc của video">
                    <input type="checkbox" class="tt-row-mute" data-id="${_0x44d7bf(_0x247384.id)}" ${_0x247384.muteOriginalSound !== false ? "checked" : ""} /> 🔇Gốc
                  </label>
                  <label style="display:inline-flex; align-items:center; gap:3px; cursor:pointer" title="Thêm nhạc đề xuất của TikTok">
                    <input type="checkbox" class="tt-row-music" data-id="${_0x44d7bf(_0x247384.id)}" ${_0x247384.addRecommendedMusic !== false ? "checked" : ""} /> 🎵NhạcĐX
                  </label>
                </div>
              </div>
            </td>
            <td>
              ${_0x2af483}
              <div style="font-size:10.5px; color:var(--muted); margin-top:3px; word-break:break-word">${_0x44d7bf(_0x247384.progressText || _0x247384.error || "")}</div>
            </td>
            <td class="sticky-action-col">
              <div style="display:flex; gap:3px">
                <button class="btn btn-primary btn-sm tt-btn-run" data-id="${_0x44d7bf(_0x247384.id)}" title="Đưa bài này lên Lịch TikTok Studio ngay" style="padding:4px 6px">▶</button>
                <button class="btn btn-soft btn-sm tt-btn-ai" data-id="${_0x44d7bf(_0x247384.id)}" title="Dùng AI viết lại Tiêu đề & Hashtag" style="padding:4px 6px">✨</button>
                <button class="btn btn-danger btn-sm tt-btn-del" data-id="${_0x44d7bf(_0x247384.id)}" title="Xóa bài này" style="padding:4px 6px">🗑</button>
              </div>
            </td>
          </tr>
        `;
    }).join("");
  }
  function _0x5d7821() {
    const _0x2f4d2b = _0x24b766.tiktok.showTiktokChromeWindow !== false;
    const _0x98a998 = _0x24b766.tiktok.chromeSummary || {};
    const _0x21fd5a = Number(_0x98a998.totalOpen || 0);
    const _0x1a1434 = Number(_0x98a998.visibleCount || 0);
    const _0x49d8d4 = Number(_0x98a998.hiddenCount || 0);
    const _0x482912 = _0x24b766.tiktok.chromeRuntime || {};
    const _0x54f219 = _0x24b766.tiktok.accounts || [];
    const _0x108093 = _0x12b299("#ttAccountSelect")?.value || _0x54f219[0]?.id || "";
    const _0x847151 = _0x54f219.find(_0x10746e => _0x10746e.id === _0x108093) || null;
    const _0x553dad = _0x847151 ? _0x482912[_0x847151.id] || {} : {};
    const _0x4815a2 = _0x12b299("#btnTtShowChrome");
    const _0x11aa4e = _0x12b299("#btnTtHideChrome");
    const _0x54b226 = _0x12b299("#ttChromeConnPill");
    const _0x30c512 = _0x12b299("#ttConnectionBanner");
    const _0x542eab = _0x12b299("#ttConnectionBannerText");
    const _0x5665c4 = _0x12b299("#btnTtQuickToggleTab");
    const _0x3d8f43 = _0x12b299("#sideTiktokConnBadge");
    const _0x3929b3 = _0x12b299("#btnSideToggleTiktokChrome");
    if (_0x4815a2) {
      _0x4815a2.textContent = _0x1a1434 > 0 ? `👁 Tab TikTok: HIỆN (${_0x1a1434})` : "👁 Hiện Tab TikTok";
      _0x4815a2.classList.toggle("btn-primary", _0x1a1434 > 0 || _0x21fd5a === 0 && _0x2f4d2b);
      _0x4815a2.classList.toggle("btn-soft", !(_0x1a1434 > 0) && (_0x21fd5a !== 0 || !_0x2f4d2b));
    }
    if (_0x11aa4e) {
      _0x11aa4e.textContent = _0x49d8d4 > 0 || !_0x2f4d2b ? `🙈 Đang ẨN (${_0x49d8d4 || _0x21fd5a})` : "🙈 Ẩn Tab TikTok";
      _0x11aa4e.classList.toggle("btn-warn", _0x49d8d4 > 0 || !_0x2f4d2b);
    }
    if (_0x54b226) {
      if (_0x21fd5a === 0) {
        _0x54b226.textContent = "⚪ Tab TT: Chưa mở";
        _0x54b226.style.background = "";
        _0x54b226.style.color = "";
      } else if (_0x1a1434 > 0) {
        _0x54b226.textContent = `🟢 Tab TT: Đang HIỆN (${_0x1a1434})`;
        _0x54b226.style.background = "var(--success-soft)";
        _0x54b226.style.color = "var(--success)";
      } else {
        _0x54b226.textContent = `🙈 Tab TT: Đang ẨN (${_0x49d8d4})`;
        _0x54b226.style.background = "var(--accent-soft)";
        _0x54b226.style.color = "var(--accent-deep)";
      }
    }
    if (_0x30c512 && _0x542eab && _0x5665c4) {
      _0x30c512.classList.remove("is-open-visible", "is-open-hidden", "is-error");
      if (!_0x847151) {
        _0x542eab.textContent = "⚪ Chưa có kênh TikTok nào — bấm \"👁 Hiện Tab TikTok\" hoặc \"🌐 + Kênh mới\" để kết nối.";
        _0x5665c4.textContent = "🌐 Mở Tab TikTok";
      } else if (_0x847151.last_error && _0x847151.status !== "live") {
        _0x30c512.classList.add("is-error");
        _0x542eab.textContent = `⚠ ${_0x847151.name}: ${_0x847151.last_error}`;
        _0x5665c4.textContent = _0x553dad.chromeRunning && _0x553dad.chromeVisible ? "🙈 Ẩn Tab" : "👁 Hiện Tab";
      } else if (_0x553dad.chromeRunning) {
        const _0xff111c = _0x57d4c8(_0x553dad.activeUrl) || "TikTok Studio";
        if (_0x553dad.chromeVisible) {
          _0x30c512.classList.add("is-open-visible");
          _0x542eab.textContent = `🟢 Đang kết nối (${_0x847151.name} · :${_0x847151.cdp_port}) — Tab đang HIỆN [${_0xff111c}]`;
          _0x5665c4.textContent = "🙈 Ẩn Tab này";
        } else {
          _0x30c512.classList.add("is-open-hidden");
          _0x542eab.textContent = `🙈 Đang kết nối ngầm (${_0x847151.name} · :${_0x847151.cdp_port}) — Tab đang ẨN [${_0xff111c}]`;
          _0x5665c4.textContent = "👁 Hiện Tab xem";
        }
      } else {
        _0x542eab.textContent = `${_0x847151.status === "live" ? "🟢 Đã lưu ĐN" : "🟡 Cần ĐN"} (${_0x847151.name}) · Tab Chrome hiện đang ĐÓNG.`;
        _0x5665c4.textContent = "👁 Mở & Hiện Tab";
      }
    }
    if (_0x3d8f43 && _0x3929b3) {
      if (_0x21fd5a === 0) {
        _0x3d8f43.textContent = "🎵 Tab TT: 👁 Mở";
        _0x3929b3.style.background = "rgba(172, 207, 218,0.16)";
        _0x3929b3.style.color = "#ffffff";
      } else if (_0x1a1434 > 0) {
        _0x3d8f43.textContent = `🎵 Tab TT: 🙈 Ẩn (${_0x1a1434})`;
        _0x3929b3.style.background = "rgba(34,197,94,0.22)";
        _0x3929b3.style.color = "#bbf7d0";
      } else {
        _0x3d8f43.textContent = `🎵 Tab TT: 👁 Hiện (${_0x49d8d4})`;
        _0x3929b3.style.background = "rgba(172, 207, 218,0.22)";
        _0x3929b3.style.color = "#ffffff";
      }
    }
  }
  async function _0x328f58() {
    try {
      const _0x1d7fbd = await _0x1a1665("/admin/tiktok/state");
      if (!_0x1d7fbd || !_0x1d7fbd.ok) {
        return;
      }
      _0x24b766.tiktok.accounts = _0x1d7fbd.accounts || [];
      _0x24b766.tiktok.queue = _0x1d7fbd.queue || [];
      _0x24b766.tiktok.mediaVideos = _0x1d7fbd.mediaVideos || [];
      _0x24b766.tiktok.schedulerEnabled = _0x1d7fbd.schedulerEnabled !== false;
      _0x24b766.tiktok.showTiktokChromeWindow = _0x1d7fbd.showTiktokChromeWindow !== false;
      _0x24b766.tiktok.chromeRuntime = _0x1d7fbd.chromeRuntime || {};
      _0x24b766.tiktok.chromeSummary = _0x1d7fbd.tiktokChromeSummary || {
        totalOpen: 0,
        visibleCount: 0,
        hiddenCount: 0,
        anyNeedLogin: false
      };
      _0x24b766.tiktok.showcaseCatalogByAccount = _0x1d7fbd.showcaseCatalogByAccount || {};
      _0x501c58(_0x1d7fbd.settings || {});
      _0x403bb8();
      _0x5d7821();
      _0x48f30c();
      _0x5c4b16();
    } catch (_0x135c2f) {}
  }
  function _0x100ed6(_0x4250dc = []) {
    if (!_0x4250dc.length) {
      _0x1fb26a("Chưa có Video .mp4 nào hoàn tất để đẩy sang TikTok!", true);
      return;
    }
    for (const _0x4dce34 of _0x4250dc) {
      if (_0x4dce34.filename) {
        _0x24b766.tiktok.selectedVideoKeys.add(`media:${_0x4dce34.filename}`);
      }
    }
    _0x3d8229("tiktok");
    _0x328f58();
    _0x1fb26a(`🎵 Đã chọn sẵn ${_0x4250dc.length} Video trong mục Đăng TikTok — bấm "📥 ĐƯA VÀO HÀNG ĐỢI CHỜ KIỂM TRA" để kiểm tra SP rồi Lên lịch!`);
  }
  function _0x55d7ce() {
    const _0x279811 = ["ttAutoPushToggle", "ttAttachProductCheck", "ttMuteOriginalCheck", "ttAddMusicCheck", "ttProductKeywordInput", "ttProductDisplayInput", "ttToneSelect", "ttHashtagsInput", "ttAutoAiCheck", "ttScheduleModeSelect", "ttStartAtInput", "ttIntervalMinInput", "ttAccountSelect"];
    for (const _0x622a1a of _0x279811) {
      _0x12b299(`#${_0x622a1a}`)?.addEventListener("change", () => {
        if (_0x622a1a === "ttAutoPushToggle" && _0x12b299("#batchAutoTiktokToggle")) {
          _0x12b299("#batchAutoTiktokToggle").checked = Boolean(_0x12b299("#ttAutoPushToggle").checked);
        }
        if (_0x622a1a === "ttProductKeywordInput" && _0x12b299("#batchTiktokProductInput")) {
          _0x12b299("#batchTiktokProductInput").value = _0x12b299("#ttProductKeywordInput").value || "";
        }
        _0x570411();
      });
    }
    _0x12b299("#batchAutoTiktokToggle")?.addEventListener("change", _0x988d33 => {
      if (_0x12b299("#ttAutoPushToggle")) {
        _0x12b299("#ttAutoPushToggle").checked = Boolean(_0x988d33.target.checked);
      }
      _0x570411();
      _0x1fb26a(_0x988d33.target.checked ? "🤖 Đã BẬT: Video render xong sẽ TỰ ĐỘNG viết AI & vào Hàng đợi chờ bạn kiểm tra SP trước khi lên lịch TikTok!" : "⏸ Đã tắt tự đẩy TikTok sau render.");
    });
    _0x12b299("#batchTiktokProductInput")?.addEventListener("change", _0x53f5fd => {
      if (_0x12b299("#ttProductKeywordInput")) {
        _0x12b299("#ttProductKeywordInput").value = _0x53f5fd.target.value || "";
      }
      _0x570411();
    });
    _0x12b299("#btnPushBatchToTiktok")?.addEventListener("click", () => {
      const _0x4fa004 = _0x24b766.batchRows.filter(_0x385375 => (_0x385375.selected || _0x385375.status === "done") && _0x385375.status === "done" && _0x385375.filename && /\.(mp4|webm|mov)$/i.test(_0x385375.filename));
      _0x100ed6(_0x4fa004);
    });
    _0x12b299("#btnPushMediaToTiktok")?.addEventListener("click", () => {
      const _0x422b66 = _0x535a30().filter(_0x11cc35 => _0x11cc35.type === "video");
      _0x100ed6(_0x422b66);
    });
    _0x12b299("#btnTtLoginBrowser")?.addEventListener("click", async () => {
      try {
        const _0x4bd8dc = await _0x1a1665("/admin/tiktok/accounts/browser-login", {
          method: "POST",
          body: JSON.stringify({})
        });
        _0x1fb26a(`🌐 Đã mở Chrome profile riêng cho "${_0x4bd8dc.account?.name}"! Đăng nhập xong app sẽ TỰ ĐỘNG nhận diện tên kênh.`);
        await _0x328f58();
        if (_0x4bd8dc.account?.id && _0x12b299("#ttAccountSelect")) {
          _0x12b299("#ttAccountSelect").value = _0x4bd8dc.account.id;
          _0x403bb8();
        }
      } catch (_0xca71) {
        _0x1fb26a(_0xca71.message, true);
      }
    });
    _0x12b299("#btnTtCheckAccount")?.addEventListener("click", async () => {
      const _0x13bc83 = _0x12b299("#ttAccountSelect")?.value;
      if (!_0x13bc83) {
        _0x1fb26a("Hãy bấm '+ Kênh mới' để tạo/đăng nhập kênh TikTok trước!", true);
        return;
      }
      try {
        _0x1fb26a("⏳ Đang kiểm tra & nhận diện tên kênh TikTok...");
        const _0x15a593 = await _0x1a1665("/admin/tiktok/accounts/check", {
          method: "POST",
          body: JSON.stringify({
            accountId: _0x13bc83
          })
        });
        await _0x328f58();
        if (_0x15a593.account?.status === "live") {
          _0x1fb26a(`✅ Đã nhận diện kênh LIVE: ${_0x15a593.account.name}!`);
        } else {
          _0x1fb26a("⚠ Kênh chưa đăng nhập TikTok — bấm nút 🌐 trên kênh để mở Chrome đăng nhập!", true);
        }
      } catch (_0x46baa8) {
        _0x1fb26a(_0x46baa8.message, true);
      }
    });
    _0x12b299("#btnTtCheckAll")?.addEventListener("click", async () => {
      try {
        _0x1fb26a("⏳ Đang kiểm tra tất cả các kênh TikTok & đồng bộ tên kênh...");
        const _0x1a1c75 = await _0x1a1665("/admin/tiktok/accounts/check-all", {
          method: "POST",
          body: "{}"
        });
        await _0x328f58();
        _0x1fb26a(`✅ Đã kiểm tra xong ${_0x1a1c75.checked || 0} kênh TikTok!`);
      } catch (_0x1b8c1c) {
        _0x1fb26a(_0x1b8c1c.message, true);
      }
    });
    _0x12b299("#btnTtModeAffiliate")?.addEventListener("click", () => {
      _0x1458e3("affiliate", {
        sync: true,
        notify: true
      });
    });
    _0x12b299("#btnTtModeNoCart")?.addEventListener("click", () => {
      _0x1458e3("no_cart", {
        sync: true,
        notify: true
      });
    });
    _0x12b299("#ttAccountSelect")?.addEventListener("change", () => {
      const _0x268ff1 = _0x12b299("#ttAccountSelect").value;
      const _0x5e7d94 = (_0x24b766.tiktok.accounts || []).find(_0x2a3df2 => _0x2a3df2.id === _0x268ff1);
      if (_0x5e7d94 && _0x5e7d94.accountMode) {
        _0x1458e3(_0x5e7d94.accountMode, {
          sync: true
        });
      }
      _0x403bb8();
      _0x5d7821();
    });
    _0x12b299("#ttChannelsList")?.addEventListener("click", async _0x3e43a8 => {
      const _0x4e2514 = _0x3e43a8.target.closest("[data-tt-ch-toggle-mode]");
      if (_0x4e2514) {
        const _0x5bcb60 = _0x4e2514.getAttribute("data-tt-ch-toggle-mode");
        try {
          const _0x1eb79d = await _0x1a1665(`/admin/tiktok/accounts/${encodeURIComponent(_0x5bcb60)}/toggle-mode`, {
            method: "POST"
          });
          if (_0x12b299("#ttAccountSelect")?.value === _0x5bcb60) {
            _0x1458e3(_0x1eb79d.accountMode, {
              sync: false,
              notify: true
            });
          } else {
            _0x1fb26a(_0x1eb79d.accountMode === "no_cart" ? "🎬 Đã đổi sang Kênh Chưa Mở Giỏ Hàng" : "🛒 Đã đổi sang Kênh Có Giỏ Hàng");
          }
          await _0x328f58();
        } catch (_0xd7bcb1) {
          _0x1fb26a(_0xd7bcb1.message, true);
        }
        return;
      }
      const _0x4d6eb1 = _0x3e43a8.target.closest("[data-tt-ch-select]");
      if (_0x4d6eb1) {
        const _0x232aa7 = _0x4d6eb1.getAttribute("data-tt-ch-select");
        if (_0x12b299("#ttAccountSelect")) {
          _0x12b299("#ttAccountSelect").value = _0x232aa7;
        }
        const _0x21a6d6 = (_0x24b766.tiktok.accounts || []).find(_0x3bbfbb => _0x3bbfbb.id === _0x232aa7);
        if (_0x21a6d6 && _0x21a6d6.accountMode) {
          _0x1458e3(_0x21a6d6.accountMode, {
            sync: false
          });
        }
        _0x570411();
        _0x403bb8();
        _0x5d7821();
        return;
      }
      const _0x35fff1 = _0x3e43a8.target.closest("[data-tt-ch-toggle-vis]");
      if (_0x35fff1) {
        const _0x524380 = _0x35fff1.getAttribute("data-tt-ch-toggle-vis");
        try {
          const _0x182828 = await _0x1a1665("/admin/tiktok/chrome/toggle", {
            method: "POST",
            body: JSON.stringify({
              accountId: _0x524380
            })
          });
          await _0x328f58();
          _0x1fb26a(_0x182828.visible ? "👁 Đã mở/hiện Tab Chrome TikTok của kênh này lên màn hình!" : "🙈 Đã ẩn riêng Tab Chrome của kênh này chạy ngầm!");
        } catch (_0x250f17) {
          _0x1fb26a(_0x250f17.message, true);
        }
        return;
      }
      const _0x3864a1 = _0x3e43a8.target.closest("[data-tt-ch-open]");
      if (_0x3864a1) {
        const _0x36cb0f = _0x3864a1.getAttribute("data-tt-ch-open");
        try {
          const _0x27f1f1 = await _0x1a1665("/admin/tiktok/accounts/browser-login", {
            method: "POST",
            body: JSON.stringify({
              accountId: _0x36cb0f
            })
          });
          _0x1fb26a(`🌐 Đã mở Chrome riêng của "${_0x27f1f1.account?.name}" — đăng nhập xong app sẽ tự nhận tên kênh!`);
          await _0x328f58();
        } catch (_0x5c248e) {
          _0x1fb26a(_0x5c248e.message, true);
        }
        return;
      }
      const _0x3b40af = _0x3e43a8.target.closest("[data-tt-ch-check]");
      if (_0x3b40af) {
        const _0x570a95 = _0x3b40af.getAttribute("data-tt-ch-check");
        try {
          _0x1fb26a("⏳ Đang kiểm tra & lấy tên kênh TikTok thật...");
          const _0x2ae489 = await _0x1a1665("/admin/tiktok/accounts/check", {
            method: "POST",
            body: JSON.stringify({
              accountId: _0x570a95
            })
          });
          await _0x328f58();
          if (_0x2ae489.account?.status === "live") {
            _0x1fb26a(`✅ Kênh LIVE: ${_0x2ae489.account.name}`);
          } else {
            _0x1fb26a(`🟡 Kênh "${_0x2ae489.account?.name}" chưa đăng nhập — hãy bấm 🌐 hoặc 👁 Hiện Tab để đăng nhập.`, true);
          }
        } catch (_0x225d2e) {
          _0x1fb26a(_0x225d2e.message, true);
        }
        return;
      }
      const _0x2a38d5 = _0x3e43a8.target.closest("[data-tt-ch-rename]");
      if (_0x2a38d5) {
        const _0x2c0565 = _0x2a38d5.getAttribute("data-tt-ch-rename");
        const _0x3e87a2 = (_0x24b766.tiktok.accounts || []).find(_0x173b18 => _0x173b18.id === _0x2c0565);
        const _0x1d135d = window.prompt("Nhập tên mới cho kênh TikTok:", _0x3e87a2?.name || "");
        if (_0x1d135d && _0x1d135d.trim()) {
          await _0x1a1665(`/admin/tiktok/accounts/${encodeURIComponent(_0x2c0565)}`, {
            method: "PUT",
            body: JSON.stringify({
              name: _0x1d135d.trim()
            })
          }).catch(() => {});
          await _0x328f58();
          _0x1fb26a(`✏ Đã đổi tên kênh thành "${_0x1d135d.trim()}"`);
        }
        return;
      }
      const _0x83f43b = _0x3e43a8.target.closest("[data-tt-ch-del]");
      if (_0x83f43b) {
        const _0x4a7092 = _0x83f43b.getAttribute("data-tt-ch-del");
        await _0x1a1665(`/admin/tiktok/accounts/${encodeURIComponent(_0x4a7092)}`, {
          method: "DELETE"
        }).catch(() => {});
        await _0x328f58();
        _0x1fb26a("🗑 Đã xóa kênh TikTok khỏi danh sách.");
      }
    });
    _0x12b299("#btnTtShowChrome")?.addEventListener("click", async () => {
      try {
        _0x1fb26a("⏳ Đang mở / hiện Tab truy cập TikTok...");
        await _0x1a1665("/admin/tiktok/chrome/show", {
          method: "POST",
          body: JSON.stringify({
            openIfClosed: true
          })
        });
        _0x24b766.tiktok.showTiktokChromeWindow = true;
        await _0x328f58();
        _0x1fb26a("👁 Đã hiện Tab truy cập TikTok lên màn hình!");
      } catch (_0x19ca4c) {
        _0x1fb26a(_0x19ca4c.message, true);
      }
    });
    _0x12b299("#btnTtHideChrome")?.addEventListener("click", async () => {
      try {
        await _0x1a1665("/admin/tiktok/chrome/hide", {
          method: "POST",
          body: "{}"
        });
        _0x24b766.tiktok.showTiktokChromeWindow = false;
        await _0x328f58();
        _0x1fb26a("🙈 Đã ẩn toàn bộ tab Chrome TikTok — app vẫn đăng & lên lịch ngầm 100%!");
      } catch (_0x1ba9c5) {
        _0x1fb26a(_0x1ba9c5.message, true);
      }
    });
    const _0x572787 = async (_0x300865 = "") => {
      try {
        const _0x281907 = await _0x1a1665("/admin/tiktok/chrome/toggle", {
          method: "POST",
          body: JSON.stringify(_0x300865 ? {
            accountId: _0x300865
          } : {})
        });
        await _0x328f58();
        _0x1fb26a(_0x281907.visible ? "👁 Đã Hiện Tab truy cập TikTok lên màn hình!" : "🙈 Đã Ẩn Tab truy cập TikTok chạy ngầm (giữ 100% tiến trình)!");
      } catch (_0x4f5735) {
        _0x1fb26a(_0x4f5735.message, true);
      }
    };
    _0x12b299("#btnTtQuickToggleTab")?.addEventListener("click", () => {
      const _0x84fec4 = _0x12b299("#ttAccountSelect")?.value || "";
      _0x572787(_0x84fec4);
    });
    _0x12b299("#btnSideToggleTiktokChrome")?.addEventListener("click", () => {
      _0x572787("");
    });
    _0x12b299("#btnTtRefreshMedia")?.addEventListener("click", _0x328f58);
    _0x12b299("#btnTtSelectAllMedia")?.addEventListener("click", () => {
      const _0x459f55 = _0x15f4e1();
      const _0x847298 = _0x459f55.length > 0 && _0x459f55.every(_0x5a9ef9 => _0x24b766.tiktok.selectedVideoKeys.has(_0x5a9ef9.key));
      if (_0x847298) {
        _0x24b766.tiktok.selectedVideoKeys.clear();
      } else {
        _0x459f55.forEach(_0x4d63a5 => _0x24b766.tiktok.selectedVideoKeys.add(_0x4d63a5.key));
      }
      _0x48f30c();
    });
    _0x12b299("#btnTtChooseLocalFiles")?.addEventListener("click", async () => {
      const _0x4f580f = window.gumballzDesktop || window.emHungDesktop;
      if (_0x4f580f && typeof _0x4f580f.chooseVideoFiles === "function") {
        const _0x13daf1 = await _0x4f580f.chooseVideoFiles();
        if (!_0x13daf1.canceled && Array.isArray(_0x13daf1.filePaths)) {
          for (const _0x1f199a of _0x13daf1.filePaths) {
            const _0x54cd60 = _0x1f199a.split(/[\\/]/).pop();
            if (!_0x24b766.tiktok.localFiles.some(_0x53add4 => _0x53add4.path === _0x1f199a)) {
              _0x24b766.tiktok.localFiles.push({
                path: _0x1f199a,
                name: _0x54cd60
              });
            }
            _0x24b766.tiktok.selectedVideoKeys.add(`local:${_0x1f199a}`);
          }
          _0x48f30c();
        }
      } else {
        _0x12b299("#hiddenTiktokVideoInput")?.click();
      }
    });
    _0x12b299("#hiddenTiktokVideoInput")?.addEventListener("change", _0x22d31d => {
      const _0x57474d = Array.from(_0x22d31d.target.files || []);
      for (const _0x33f69e of _0x57474d) {
        if (_0x33f69e.path) {
          if (!_0x24b766.tiktok.localFiles.some(_0x36eb5c => _0x36eb5c.path === _0x33f69e.path)) {
            _0x24b766.tiktok.localFiles.push({
              path: _0x33f69e.path,
              name: _0x33f69e.name
            });
          }
          _0x24b766.tiktok.selectedVideoKeys.add(`local:${_0x33f69e.path}`);
        }
      }
      _0x22d31d.target.value = "";
      _0x48f30c();
    });
    _0x12b299("#ttMediaChecklist")?.addEventListener("change", _0x55fa0d => {
      const _0x312a6d = _0x55fa0d.target.closest(".tt-media-chk");
      if (!_0x312a6d) {
        return;
      }
      const _0x385286 = _0x312a6d.getAttribute("data-key");
      if (_0x312a6d.checked) {
        _0x24b766.tiktok.selectedVideoKeys.add(_0x385286);
      } else {
        _0x24b766.tiktok.selectedVideoKeys.delete(_0x385286);
      }
      const _0x17a1dc = _0x15f4e1();
      const _0x4c0020 = _0x12b299("#ttMediaCountInfo");
      if (_0x4c0020) {
        const _0x192200 = _0x17a1dc.filter(_0x3839c3 => _0x24b766.tiktok.selectedVideoKeys.has(_0x3839c3.key)).length;
        _0x4c0020.textContent = `${_0x17a1dc.length} video (${_0x192200} đã chọn)`;
      }
    });
    _0x12b299("#btnTtExpandMediaList")?.addEventListener("click", () => {
      const _0x552264 = _0x12b299("#ttMediaChecklist");
      const _0x54c044 = _0x12b299("#btnTtExpandMediaList");
      if (!_0x552264 || !_0x54c044) {
        return;
      }
      const _0x521736 = _0x552264.classList.toggle("is-expanded");
      if (_0x521736) {
        _0x54c044.textContent = "⤡ Thu gọn";
        _0x54c044.title = "Thu nhỏ lại độ cao danh sách";
      } else {
        _0x54c044.textContent = "⤢ Kéo dài";
        _0x54c044.title = "Mở rộng danh sách video để xem nhiều hơn";
      }
    });
    _0x12b299("#btnTtDeleteSelectedMedia")?.addEventListener("click", async () => {
      const _0xa22f4 = _0x15f4e1();
      const _0x3ebe37 = _0xa22f4.filter(_0x3b7f0a => _0x24b766.tiktok.selectedVideoKeys.has(_0x3b7f0a.key));
      if (!_0x3ebe37.length) {
        _0x1fb26a("Vui lòng tích chọn ít nhất 1 video để xóa!", true);
        return;
      }
      const _0x4965a5 = _0x3ebe37.filter(_0x525ad4 => _0x525ad4.key.startsWith("media:"));
      const _0xd7298b = _0x3ebe37.filter(_0x5b2d64 => _0x5b2d64.key.startsWith("local:"));
      const _0x34145c = _0x4965a5.length > 0 ? `Bạn có chắc muốn XÓA ${_0x3ebe37.length} video đã chọn không?

- ${_0x4965a5.length} video trong Thư viện Media sẽ bị XÓA FILE vĩnh viễn trên máy để giải phóng dung lượng.
- ${_0xd7298b.length} video ngoài sẽ bỏ khỏi danh sách.

Hành động này không thể hoàn tác!` : `Bỏ ${_0xd7298b.length} video ngoài đã chọn khỏi danh sách?`;
      if (!confirm(_0x34145c)) {
        return;
      }
      try {
        if (_0x4965a5.length > 0) {
          const _0x78b684 = _0x4965a5.map(_0x43af71 => _0x43af71.filename);
          const _0x2c114d = await _0x1a1665("/admin/media/delete-batch", {
            method: "POST",
            body: JSON.stringify({
              names: _0x78b684
            })
          });
          _0x1fb26a(`🗑 Đã xóa vĩnh viễn ${_0x2c114d.deletedCount || _0x78b684.length} file video trong Media!`);
        }
        for (const _0x41d38f of _0xd7298b) {
          _0x24b766.tiktok.localFiles = _0x24b766.tiktok.localFiles.filter(_0x559d0d => `local:${_0x559d0d.path}` !== _0x41d38f.key);
        }
        for (const _0x1bed48 of _0x3ebe37) {
          _0x24b766.tiktok.selectedVideoKeys.delete(_0x1bed48.key);
        }
        await _0x328f58();
        if (typeof _0x18bace === "function") {
          _0x18bace();
        }
        if (typeof _0x14e034 === "function") {
          _0x14e034();
        }
      } catch (_0x2f3944) {
        _0x1fb26a(`Lỗi khi xóa video: ${_0x2f3944.message}`, true);
      }
    });
    _0x12b299("#ttMediaChecklist")?.addEventListener("click", async _0x544f1b => {
      const _0xf7aa8a = _0x544f1b.target.closest(".tt-del-single-media");
      if (!_0xf7aa8a) {
        return;
      }
      _0x544f1b.preventDefault();
      _0x544f1b.stopPropagation();
      const _0x5cd33f = _0xf7aa8a.getAttribute("data-key");
      const _0x17e649 = _0xf7aa8a.getAttribute("data-name") || "video";
      if (!_0x5cd33f) {
        return;
      }
      if (_0x5cd33f.startsWith("local:")) {
        const _0x3639ec = _0x5cd33f.slice(6);
        _0x24b766.tiktok.localFiles = _0x24b766.tiktok.localFiles.filter(_0x4352ae => _0x4352ae.path !== _0x3639ec);
        _0x24b766.tiktok.selectedVideoKeys.delete(_0x5cd33f);
        _0x48f30c();
        _0x1fb26a(`Đã bỏ ${_0x17e649} khỏi danh sách`);
        return;
      }
      if (!confirm(`Xác nhận XÓA VĨNH VIỄN file video "${_0x17e649}" khỏi Thư viện Media để giải phóng dung lượng máy?`)) {
        return;
      }
      try {
        await _0x1a1665(`/admin/media/${encodeURIComponent(_0x17e649)}`, {
          method: "DELETE"
        });
        _0x24b766.tiktok.selectedVideoKeys.delete(_0x5cd33f);
        _0x1fb26a(`🗑 Đã xóa video: ${_0x17e649}`);
        await _0x328f58();
        if (typeof _0x18bace === "function") {
          _0x18bace();
        }
        if (typeof _0x14e034 === "function") {
          _0x14e034();
        }
      } catch (_0x22356b) {
        _0x1fb26a(`Lỗi khi xóa ${_0x17e649}: ${_0x22356b.message}`, true);
      }
    });
    _0x12b299("#btnTtPreviewAi")?.addEventListener("click", async () => {
      try {
        _0x1fb26a("✨ Đang nhờ AI viết mẫu Tiêu đề & Hashtag...");
        const _0x2c1b75 = _0x15f4e1().find(_0x1c4505 => _0x24b766.tiktok.selectedVideoKeys.has(_0x1c4505.key));
        const _0x4f0032 = await _0x1a1665("/admin/tiktok/generate-caption", {
          method: "POST",
          body: JSON.stringify({
            title: _0x2c1b75?.filename || "Video Review Sản Phẩm",
            productKeyword: _0x12b299("#ttProductKeywordInput")?.value || "",
            tone: _0x12b299("#ttToneSelect")?.value || "review_bestseller",
            defaultHashtags: _0x12b299("#ttHashtagsInput")?.value || ""
          })
        });
        _0x1fb26a(`✅ Mẫu AI (${_0x4f0032.provider}): ${_0x4f0032.title}`, false);
        alert(`✨ MẪU AI ĐÃ TẠO (${_0x4f0032.provider}):

🛒 Tên Giỏ hàng (≤30ch): ${_0x4f0032.cartTitle || "—"}

${_0x4f0032.fullText}`);
      } catch (_0x4aad1a) {
        _0x1fb26a(_0x4aad1a.message, true);
      }
    });
    _0x12b299("#btnTtEnqueueVideos")?.addEventListener("click", async () => {
      const _0x1533d1 = _0x15f4e1();
      const _0x36e21e = _0x1533d1.filter(_0x590567 => _0x24b766.tiktok.selectedVideoKeys.has(_0x590567.key));
      if (!_0x36e21e.length) {
        _0x1fb26a("Vui lòng tích chọn ít nhất 1 Video ở Bước 2 để đưa vào hàng đợi!", true);
        return;
      }
      _0x570411();
      const _0x50b4b0 = _0x12b299("#ttScheduleModeSelect")?.value === "now" ? "now" : "tiktok_native";
      const _0x4b7465 = _0x12b299("#ttStartAtInput")?.value;
      const _0x38c0ec = _0x4b7465 ? new Date(_0x4b7465).getTime() : Date.now() + 1500000;
      const _0x599f4f = Math.max(5, Number(_0x12b299("#ttIntervalMinInput")?.value || 60));
      try {
        _0x1fb26a(`⏳ Đang đưa ${_0x36e21e.length} video vào Hàng đợi & AI viết Tiêu đề/Hashtag...`);
        const _0x1c6734 = await _0x1a1665("/admin/tiktok/queue", {
          method: "POST",
          body: JSON.stringify({
            items: _0x36e21e.map(_0x20512f => ({
              filename: _0x20512f.filename,
              mediaUrl: _0x20512f.mediaUrl,
              videoPath: _0x20512f.videoPath,
              title: _0x20512f.filename.replace(/\.[^.]+$/, "")
            })),
            accountId: _0x12b299("#ttAccountSelect")?.value || "",
            accountMode: _0x24b766.tiktok.accountMode || "affiliate",
            attachProduct: _0x24b766.tiktok.accountMode === "no_cart" ? false : Boolean(_0x12b299("#ttAttachProductCheck")?.checked),
            muteOriginalSound: Boolean(_0x12b299("#ttMuteOriginalCheck")?.checked),
            addRecommendedMusic: Boolean(_0x12b299("#ttAddMusicCheck")?.checked),
            productKeyword: _0x24b766.tiktok.accountMode === "no_cart" ? "" : _0x12b299("#ttProductKeywordInput")?.value || "",
            productDisplayName: _0x24b766.tiktok.accountMode === "no_cart" ? "" : _0x12b299("#ttProductDisplayInput")?.value || "",
            hashtags: _0x12b299("#ttHashtagsInput")?.value || "",
            tone: _0x12b299("#ttToneSelect")?.value || "review_bestseller",
            autoWriteAi: Boolean(_0x12b299("#ttAutoAiCheck")?.checked),
            generateCaptionsNow: Boolean(_0x12b299("#ttAutoAiCheck")?.checked),
            scheduleType: _0x50b4b0,
            startAt: _0x38c0ec,
            intervalMin: _0x599f4f,
            runImmediately: _0x50b4b0 === "now"
          })
        });
        for (const _0x59d9d9 of _0x1c6734.jobs || []) {
          _0x24b766.tiktok.selectedJobIds.add(_0x59d9d9.id);
        }
        _0x24b766.tiktok.selectedVideoKeys.clear();
        await _0x328f58();
        _0x1fb26a(_0x50b4b0 === "now" ? `🚀 Đã đẩy & bắt đầu đăng ngay ${_0x36e21e.length} video lên TikTok!` : _0x24b766.tiktok.accountMode === "no_cart" ? `📥 Đã đưa ${_0x36e21e.length} video vào Hàng đợi (chế độ Chưa mở giỏ hàng)! Bấm "📅 LÊN LỊCH TẤT CẢ LÊN TIKTOK" để lên lịch.` : `📥 Đã đưa ${_0x36e21e.length} video vào Hàng đợi (chưa đăng)! Bấm "🔍 Kiểm tra đúng SP Showcase" rồi bấm "📅 LÊN LỊCH TẤT CẢ LÊN TIKTOK".`);
      } catch (_0x349abf) {
        _0x1fb26a(_0x349abf.message, true);
      }
    });
    _0x12b299("#btnToggleTtScheduler")?.addEventListener("click", async () => {
      try {
        const _0x3aa4d6 = await _0x1a1665("/admin/tiktok/scheduler/toggle", {
          method: "POST",
          body: "{}"
        });
        _0x24b766.tiktok.schedulerEnabled = _0x3aa4d6.schedulerEnabled;
        _0x5c4b16();
        _0x1fb26a(_0x3aa4d6.schedulerEnabled ? "⏰ Đã BẬT lịch tự động đăng TikTok nền!" : "⏸ Đã TẠM DỪNG lịch tự động đăng TikTok!");
      } catch (_0x1df033) {
        _0x1fb26a(_0x1df033.message, true);
      }
    });
    _0x12b299("#btnTtClearFinished")?.addEventListener("click", async () => {
      try {
        await _0x1a1665("/admin/tiktok/queue/clear", {
          method: "POST",
          body: JSON.stringify({
            mode: "finished"
          })
        });
        await _0x328f58();
        _0x1fb26a("🗑 Đã dọn các bài Đã đăng / Lỗi khỏi bảng!");
      } catch (_0x3ad5f9) {
        _0x1fb26a(_0x3ad5f9.message, true);
      }
    });
    _0x12b299("#ttStatusFilterGroup")?.addEventListener("click", _0x468130 => {
      const _0x374a03 = _0x468130.target.closest(".filter-pill");
      if (!_0x374a03) {
        return;
      }
      _0x38973a("#ttStatusFilterGroup .filter-pill").forEach(_0x1ca8bc => _0x1ca8bc.classList.remove("active"));
      _0x374a03.classList.add("active");
      _0x24b766.tiktok.filterStatus = _0x374a03.dataset.filter || "all";
      _0x5c4b16();
    });
    _0x12b299("#ttQueueSearchInput")?.addEventListener("input", _0x58590b => {
      _0x24b766.tiktok.searchQuery = _0x58590b.target.value || "";
      _0x5c4b16();
    });
    _0x12b299("#ttSelectAll")?.addEventListener("change", _0x51e429 => {
      const _0x4fa1ca = _0x51e429.target.checked;
      (_0x24b766.tiktok.queue || []).forEach(_0x36acab => {
        if (_0x4fa1ca) {
          _0x24b766.tiktok.selectedJobIds.add(_0x36acab.id);
        } else {
          _0x24b766.tiktok.selectedJobIds.delete(_0x36acab.id);
        }
      });
      _0x5c4b16();
    });
    _0x12b299("#btnTtSelectPending")?.addEventListener("click", () => {
      _0x24b766.tiktok.selectedJobIds.clear();
      (_0x24b766.tiktok.queue || []).filter(_0x5c4df8 => ["pending", "scheduled", "failed", "need_captcha_or_login"].includes(_0x5c4df8.status)).forEach(_0x3d3409 => _0x24b766.tiktok.selectedJobIds.add(_0x3d3409.id));
      _0x5c4b16();
    });
    _0x12b299("#btnTtAiWriteSelected")?.addEventListener("click", async () => {
      const _0x4b0ff6 = Array.from(_0x24b766.tiktok.selectedJobIds);
      const _0x3a855e = (_0x24b766.tiktok.queue || []).filter(_0x306442 => _0x4b0ff6.includes(_0x306442.id));
      if (!_0x3a855e.length) {
        _0x1fb26a("Hãy tích chọn ít nhất 1 dòng trong bảng TikTok!", true);
        return;
      }
      try {
        _0x1fb26a(`✨ AI đang viết lại Tiêu đề & Hashtag cho ${_0x3a855e.length} video...`);
        await _0x1a1665("/admin/tiktok/generate-caption", {
          method: "POST",
          body: JSON.stringify({
            items: _0x3a855e.map(_0x1d48b8 => ({
              jobId: _0x1d48b8.id,
              title: _0x1d48b8.title || _0x1d48b8.filename,
              promptHint: _0x1d48b8.promptHint,
              productKeyword: _0x1d48b8.attachProduct !== false ? _0x1d48b8.productKeyword : "",
              attachProduct: _0x1d48b8.attachProduct !== false,
              tone: _0x12b299("#ttToneSelect")?.value || _0x1d48b8.tone || "review_bestseller",
              defaultHashtags: _0x12b299("#ttHashtagsInput")?.value || _0x1d48b8.hashtags
            }))
          })
        });
        await _0x328f58();
        _0x1fb26a(`✅ Đã viết xong Tiêu đề & Hashtag cho ${_0x3a855e.length} bài!`);
      } catch (_0x138ad8) {
        _0x1fb26a(_0x138ad8.message, true);
      }
    });
    _0x12b299("#btnTtVerifyProducts")?.addEventListener("click", async () => {
      const _0x48572e = Array.from(_0x24b766.tiktok.selectedJobIds).filter(_0x41a951 => (_0x24b766.tiktok.queue || []).some(_0x3b7d1a => _0x3b7d1a.id === _0x41a951 && _0x3b7d1a.status !== "posted" && _0x3b7d1a.status !== "uploading"));
      const _0x3baf74 = _0x48572e.length ? _0x48572e : (_0x24b766.tiktok.queue || []).filter(_0x4ab256 => ["pending", "scheduled", "failed", "need_captcha_or_login"].includes(_0x4ab256.status)).map(_0xc31614 => _0xc31614.id);
      if (!_0x3baf74.length) {
        _0x1fb26a("Không có video nào đang chờ kiểm tra trong Hàng đợi!", true);
        return;
      }
      const _0x55dd2c = _0x12b299("#btnTtVerifyProducts");
      const _0x339a72 = _0x55dd2c ? _0x55dd2c.textContent : "";
      if (_0x55dd2c) {
        _0x55dd2c.disabled = true;
        _0x55dd2c.textContent = "⏳ Đang quét Showcase & Đối chiếu ảnh...";
      }
      try {
        _0x1fb26a(`🔍 Đang tải Showcase thật & đối chiếu hình ảnh cho ${_0x3baf74.length} video (chưa đăng bài)...`);
        const _0xa1566b = await _0x1a1665("/admin/tiktok/queue/verify-products", {
          method: "POST",
          body: JSON.stringify({
            jobIds: _0x3baf74,
            accountId: _0x12b299("#ttAccountSelect")?.value || "",
            forceRefresh: true
          })
        });
        await _0x328f58();
        if (_0xa1566b.restrictionMsg) {
          _0x1fb26a(_0xa1566b.restrictionMsg, true);
          alert(_0xa1566b.restrictionMsg);
        } else if (_0xa1566b.infoMsg) {
          _0x1fb26a(`🎬 ${_0xa1566b.infoMsg}`);
        } else {
          const _0x22ac62 = (_0xa1566b.results || []).filter(_0x52c246 => _0x52c246.matchStatus === "matched").length;
          const _0x3c1dfa = (_0xa1566b.results || []).filter(_0xe344e3 => _0xe344e3.matchStatus === "mismatch").length;
          const _0x7fc73c = (_0xa1566b.results || []).filter(_0x1d57d4 => _0x1d57d4.matchStatus === "no_cart").length;
          if (_0x3c1dfa > 0) {
            _0x1fb26a(`🔍 Đã kiểm tra xong ${_0x3baf74.length} video (${_0x22ac62} khớp Showcase, ${_0x3c1dfa} chưa khớp — xem cột Giỏ hàng để chỉnh trước khi lên lịch!).`, true);
          } else if (_0x7fc73c === _0x3baf74.length) {
            _0x1fb26a(`🎬 Tất cả ${_0x3baf74.length} video ở chế độ "Chưa mở giỏ hàng" đã sẵn sàng — Bấm "📅 LÊN LỊCH TẤT CẢ LÊN TIKTOK" để đăng!`);
          } else {
            _0x1fb26a(`✅ Tuyệt vời! Cả ${_0x22ac62}/${_0x3baf74.length} video đều KHỚP ĐÚNG sản phẩm Showcase — Bấm "📅 LÊN LỊCH TẤT CẢ LÊN TIKTOK" để đăng!`);
          }
        }
      } catch (_0x43109) {
        _0x1fb26a(_0x43109.message, true);
      } finally {
        if (_0x55dd2c) {
          _0x55dd2c.disabled = false;
          _0x55dd2c.textContent = _0x339a72;
        }
      }
    });
    _0x12b299("#btnTtScheduleAll")?.addEventListener("click", async () => {
      const _0x5cc464 = (_0x24b766.tiktok.queue || []).filter(_0x174917 => ["pending", "scheduled", "failed", "need_captcha_or_login"].includes(_0x174917.status));
      if (!_0x5cc464.length) {
        _0x1fb26a("Không có video nào đang chờ để lên lịch lên TikTok!", true);
        return;
      }
      const _0xbb3d18 = _0x5cc464.filter(_0x2cc12b => _0x2cc12b.attachProduct !== false && ["mismatch", "error"].includes(_0x2cc12b.matchStatus));
      if (_0xbb3d18.length > 0) {
        const _0x3d3097 = window.confirm(`⚠ Có ${_0xbb3d18.length}/${_0x5cc464.length} video đang CHƯA KHỚP Showcase hoặc Showcase bị hạn chế:
${_0xbb3d18.slice(0, 5).map(_0x41a8fa => `- ${_0x41a8fa.filename}: ${_0x41a8fa.matchReason || "Chưa khớp SP"}`).join("\n")}

Bạn có muốn tiếp tục gửi Lên lịch tất cả (những bài lệch SP vẫn sẽ bị bảo vệ/báo lỗi lúc gắn giỏ)?
Bấm Cancel để chỉnh lại hoặc bỏ chọn trước.`);
        if (!_0x3d3097) {
          return;
        }
      }
      try {
        _0x570411();
        const _0x821fc5 = _0x5cc464.map(_0x285386 => _0x285386.id);
        await _0x1a1665("/admin/tiktok/queue/run", {
          method: "POST",
          body: JSON.stringify({
            jobIds: _0x821fc5
          })
        });
        await _0x328f58();
        _0x1fb26a(`📅 Đã phát lệnh LÊN LỊCH TẤT CẢ (${_0x821fc5.length} video) trực tiếp lên TikTok Studio (tuần tự giãn cách)!`);
      } catch (_0x107c03) {
        _0x1fb26a(_0x107c03.message, true);
      }
    });
    _0x12b299("#btnTtRunSelected")?.addEventListener("click", async () => {
      const _0x18f21b = Array.from(_0x24b766.tiktok.selectedJobIds).filter(_0x51c87d => (_0x24b766.tiktok.queue || []).some(_0x4a5781 => _0x4a5781.id === _0x51c87d));
      if (!_0x18f21b.length) {
        _0x1fb26a("Hãy tích chọn ít nhất 1 dòng trong bảng để lên lịch/đăng!", true);
        return;
      }
      try {
        await _0x1a1665("/admin/tiktok/queue/run", {
          method: "POST",
          body: JSON.stringify({
            jobIds: _0x18f21b
          })
        });
        await _0x328f58();
        _0x1fb26a(`🚀 Đã phát lệnh đẩy ${_0x18f21b.length} dòng đã chọn lên TikTok Studio!`);
      } catch (_0x2a2b5d) {
        _0x1fb26a(_0x2a2b5d.message, true);
      }
    });
    _0x12b299("#btnTtDeleteSelected")?.addEventListener("click", async () => {
      const _0x384a27 = Array.from(_0x24b766.tiktok.selectedJobIds);
      if (!_0x384a27.length) {
        return;
      }
      for (const _0x1f875a of _0x384a27) {
        await _0x1a1665(`/admin/tiktok/queue/${encodeURIComponent(_0x1f875a)}`, {
          method: "DELETE"
        }).catch(() => {});
        _0x24b766.tiktok.selectedJobIds.delete(_0x1f875a);
      }
      await _0x328f58();
      _0x1fb26a(`🗑 Đã xóa ${_0x384a27.length} dòng khỏi hàng đợi TikTok.`);
    });
    _0x12b299("#tiktokQueueTableBody")?.addEventListener("change", async _0x5f0e0a => {
      const _0x22a996 = _0x5f0e0a.target;
      const _0x233450 = _0x22a996.getAttribute("data-id");
      if (!_0x233450) {
        return;
      }
      if (_0x22a996.classList.contains("tt-job-check")) {
        if (_0x22a996.checked) {
          _0x24b766.tiktok.selectedJobIds.add(_0x233450);
        } else {
          _0x24b766.tiktok.selectedJobIds.delete(_0x233450);
        }
        return;
      }
      const _0x5112d2 = {};
      if (_0x22a996.classList.contains("tt-row-account")) {
        _0x5112d2.accountId = _0x22a996.value;
      } else if (_0x22a996.classList.contains("tt-row-caption")) {
        _0x5112d2.caption = _0x22a996.value;
      } else if (_0x22a996.classList.contains("tt-row-attach")) {
        const _0x546306 = Boolean(_0x22a996.checked);
        _0x5112d2.attachProduct = _0x546306;
        if (!_0x546306) {
          _0x5112d2.matchStatus = "no_cart";
          _0x5112d2.matchConfidence = 100;
          _0x5112d2.matchReason = "Chế độ nick chưa mở giỏ hàng";
          _0x5112d2.progressText = "Sẵn sàng lên lịch (Không gắn giỏ hàng)";
        } else {
          _0x5112d2.matchStatus = "unchecked";
          _0x5112d2.matchConfidence = 0;
          _0x5112d2.matchReason = "";
          _0x5112d2.progressText = "Chờ kiểm tra SP Showcase";
        }
      } else if (_0x22a996.classList.contains("tt-row-mute")) {
        _0x5112d2.muteOriginalSound = Boolean(_0x22a996.checked);
      } else if (_0x22a996.classList.contains("tt-row-music")) {
        _0x5112d2.addRecommendedMusic = Boolean(_0x22a996.checked);
      } else if (_0x22a996.classList.contains("tt-row-showcase-pick")) {
        const _0x5ef0a0 = String(_0x22a996.value || "").trim();
        if (_0x5ef0a0) {
          const _0x561e8e = (_0x24b766.tiktok.queue || []).find(_0x14779d => _0x14779d.id === _0x233450);
          const _0x2c6b28 = _0x561e8e?.accountId || _0x12b299("#ttAccountSelect")?.value || "default";
          const _0x485402 = _0x24b766.tiktok.showcaseCatalogByAccount?.[_0x2c6b28] || _0x24b766.tiktok.showcaseCatalogByAccount?.default;
          const _0x22c66a = (_0x485402?.items || []).find(_0xced30d => _0xced30d.id === _0x5ef0a0);
          _0x5112d2.productId = _0x5ef0a0;
          _0x5112d2.matchedProductId = _0x5ef0a0;
          _0x5112d2.matchedProductName = _0x22c66a ? _0x22c66a.name : "";
          _0x5112d2.matchedProductImg = _0x22c66a ? _0x22c66a.imgSrc || "" : "";
          _0x5112d2.matchStatus = "manual";
          _0x5112d2.matchConfidence = 100;
          _0x5112d2.matchReason = "Đã chọn trực tiếp từ Showcase";
          _0x5112d2.productKeyword = "";
          if (_0x22c66a && !_0x561e8e?.customCartName) {
            _0x5112d2.productDisplayName = _0x22c66a.name.slice(0, 30);
          }
          _0x5112d2.progressText = `📌 Đã chọn SP Showcase: ${(_0x22c66a?.name || _0x5ef0a0).slice(0, 40)}`;
        }
      } else if (_0x22a996.classList.contains("tt-row-prod-kw")) {
        _0x5112d2.productKeyword = _0x22a996.value.trim();
        _0x5112d2.matchStatus = "unchecked";
      } else if (_0x22a996.classList.contains("tt-row-prod-name")) {
        _0x5112d2.productDisplayName = _0x22a996.value.trim().slice(0, 30);
        _0x5112d2.customCartName = Boolean(_0x5112d2.productDisplayName);
      } else if (_0x22a996.classList.contains("tt-row-sched-mode")) {
        _0x5112d2.scheduleType = _0x22a996.value === "now" ? "now" : "tiktok_native";
      } else if (_0x22a996.classList.contains("tt-row-sched-at") && _0x22a996.value) {
        _0x5112d2.scheduledAt = new Date(_0x22a996.value).getTime();
      }
      if (Object.keys(_0x5112d2).length) {
        await _0x1a1665(`/admin/tiktok/queue/${encodeURIComponent(_0x233450)}`, {
          method: "PUT",
          body: JSON.stringify(_0x5112d2)
        }).catch(() => {});
        if (_0x22a996.classList.contains("tt-row-showcase-pick") || _0x22a996.classList.contains("tt-row-account") || _0x22a996.classList.contains("tt-row-attach")) {
          await _0x328f58();
        }
      }
    });
    _0x12b299("#tiktokQueueTableBody")?.addEventListener("click", async _0x31c5e2 => {
      const _0x5086a1 = _0x31c5e2.target.closest("button");
      if (!_0x5086a1) {
        return;
      }
      const _0x318f03 = _0x5086a1.getAttribute("data-id");
      if (!_0x318f03) {
        return;
      }
      const _0x3b42e8 = (_0x24b766.tiktok.queue || []).find(_0x58aaeb => _0x58aaeb.id === _0x318f03);
      if (_0x5086a1.classList.contains("tt-btn-run")) {
        try {
          await _0x1a1665("/admin/tiktok/queue/run", {
            method: "POST",
            body: JSON.stringify({
              jobId: _0x318f03
            })
          });
          await _0x328f58();
          _0x1fb26a(`🚀 Đang tiến hành đăng video [${_0x3b42e8?.filename || ""}] lên TikTok!`);
        } catch (_0x4ba5b6) {
          _0x1fb26a(_0x4ba5b6.message, true);
        }
      } else if (_0x5086a1.classList.contains("tt-btn-ai")) {
        if (!_0x3b42e8) {
          return;
        }
        try {
          _0x1fb26a("✨ AI đang viết Tiêu đề & Hashtag...");
          await _0x1a1665("/admin/tiktok/generate-caption", {
            method: "POST",
            body: JSON.stringify({
              jobId: _0x3b42e8.id,
              title: _0x3b42e8.title || _0x3b42e8.filename,
              promptHint: _0x3b42e8.promptHint,
              productKeyword: _0x3b42e8.productKeyword,
              tone: _0x12b299("#ttToneSelect")?.value || _0x3b42e8.tone || "review_bestseller",
              defaultHashtags: _0x12b299("#ttHashtagsInput")?.value || _0x3b42e8.hashtags
            })
          });
          await _0x328f58();
          _0x1fb26a("✅ Đã cập nhật Tiêu đề & Hashtag bằng AI!");
        } catch (_0x13649f) {
          _0x1fb26a(_0x13649f.message, true);
        }
      } else if (_0x5086a1.classList.contains("tt-btn-del")) {
        await _0x1a1665(`/admin/tiktok/queue/${encodeURIComponent(_0x318f03)}`, {
          method: "DELETE"
        }).catch(() => {});
        _0x24b766.tiktok.selectedJobIds.delete(_0x318f03);
        await _0x328f58();
      }
    });
  }
  async function _0x5b0953() {
    _0x38973a("textarea, input[type='text']").forEach(_0x4fc810 => {
      _0x4fc810.setAttribute("spellcheck", "false");
    });
    _0x10727c();
    _0x1843a4(_0x24b766.theme);
    _0x3893f8(_0x24b766.zoom);
    _0x436ced();
    _0x55d7ce();
    _0x12b299("#welcomeCoffeeModal")?.classList.remove("hidden");
    await Promise.all([_0x14e034(), _0x9d10a0(), _0x285971(), _0x3b42e9(), _0x328f58()]);
    setInterval(() => {
      _0x14e034();
      const _0x440010 = _0x12b299("#view-tiktok")?.classList.contains("active");
      const _0x661d51 = (_0x24b766.tiktok.queue || []).some(_0x3ed4f6 => ["uploading", "scheduled"].includes(_0x3ed4f6.status));
      const _0x87e901 = (_0x24b766.tiktok.chromeSummary?.totalOpen || 0) > 0;
      if (_0x440010 || _0x661d51 || _0x87e901) {
        _0x328f58();
      }
    }, 2500);
  }
  document.addEventListener("DOMContentLoaded", _0x5b0953);
})();
