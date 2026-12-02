"use strict";

const path = require("path");
const {
  MuseServer
} = require("./server");
const {
  checkSavedLicense
} = require("./license");
async function main() {
  const _0x25c7c6 = path.resolve(__dirname, "..");
  const _0x2d4f54 = process.env.DATA_DIR || path.join(_0x25c7c6, "data");
  const _0x1c807e = checkSavedLicense(_0x2d4f54);
  if (!_0x1c807e.valid) {
    console.error(`[Bản quyền] Chưa kích hoạt trên máy này (${_0x1c807e.machineId}): ${_0x1c807e.reason}`);
    process.exit(2);
  }
  const _0x16e380 = Number(process.env.PORT || 18638);
  const _0x4269c6 = new MuseServer({
    rootDir: _0x25c7c6,
    dataDir: _0x2d4f54,
    port: _0x16e380
  });
  const _0x132ff9 = await _0x4269c6.start();
  console.log("=========================================================");
  console.log("  GUMBALLZ AI · Muse Studio Pro Server đã khởi động!");
  console.log(`  Giao diện quản trị: ${_0x132ff9}`);
  console.log(`  OpenAI Base URL   : ${_0x132ff9}/v1`);
  console.log(`  API Key           : ${_0x4269c6.store.settings.apiKey}`);
  console.log("=========================================================");
}
if (require.main === module) {
  main().catch(_0xab00a8 => {
    console.error("Lỗi khởi chạy server:", _0xab00a8);
    process.exit(1);
  });
}