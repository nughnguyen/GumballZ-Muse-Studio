"use strict";

const {
  app,
  BrowserWindow,
  ipcMain,
  shell,
  dialog
} = require("electron");
const path = require("path");
const fs = require("fs");
const APP_REPOSITORY = "nughnguyen/GumballZ-Muse-Studio";
const {
  MuseServer
} = require("../src/server");
const {
  getMachineId,
  checkSavedLicense,
  activateAndSaveLicense,
  clearSavedLicense
} = require("../src/license");
let mainWindow = null;
let activationWindow = null;
let museServer = null;
const DATA_DIR_NAME = "gumballz-museai-data";
const LEGACY_DATA_DIR_NAME = "gumballz-muse-data";
function ensurePortableDataDir(rootPath) {
  const dataPath = path.join(rootPath, DATA_DIR_NAME);
  const legacyPath = path.join(rootPath, LEGACY_DATA_DIR_NAME);
  if (!fs.existsSync(dataPath) && fs.existsSync(legacyPath)) {
    try {
      fs.renameSync(legacyPath, dataPath);
    } catch (_migrationError) {}
  }
  fs.mkdirSync(dataPath, { recursive: true });
  return dataPath;
}
function resolveDataDir() {
  const sourceDataDir = path.resolve(__dirname, "..", "data");
  try {
    if (!app.isPackaged) {
      fs.mkdirSync(sourceDataDir, { recursive: true });
      return sourceDataDir;
    }
  } catch (_error) {}

  const portableRoot = process.env.PORTABLE_EXECUTABLE_DIR;
  if (portableRoot) {
    try {
      return ensurePortableDataDir(portableRoot);
    } catch (_error) {}
  }

  try {
    const executableDir = path.dirname(process.execPath);
    const portableRootDir = path.resolve(executableDir, "..");
    const newDataPath = path.join(portableRootDir, DATA_DIR_NAME);
    const oldDataPath = path.join(portableRootDir, LEGACY_DATA_DIR_NAME);
    if (fs.existsSync(newDataPath) || fs.existsSync(oldDataPath) || path.basename(executableDir).toLowerCase().includes("unpacked")) {
      return ensurePortableDataDir(portableRootDir);
    }
  } catch (_error) {}

  const userDataPath = path.join(app.getPath("userData"), "data");
  fs.mkdirSync(userDataPath, { recursive: true });
  return userDataPath;
}
async function createActivationWindow() {
  if (activationWindow && !activationWindow.isDestroyed()) {
    activationWindow.focus();
    return;
  }
  const _0x2cc57a = process.argv.includes("--smoke-test");
  activationWindow = new BrowserWindow({
    width: 580,
    height: 840,
    resizable: false,
    show: !_0x2cc57a,
    title: "Kích hoạt bản quyền — GumballZ AI Studio",
    backgroundColor: "#f5f8fa",
    icon: path.join(__dirname, "assets", process.platform === "win32" ? "icon.ico" : "icon.png"),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  await activationWindow.loadFile(path.join(__dirname, "activation.html"));
  if (_0x2cc57a) {
    setTimeout(async () => {
      try {
        const _0x2e9b60 = await activationWindow.webContents.executeJavaScript("document.title");
        const _0x50f5a8 = await activationWindow.webContents.executeJavaScript("document.querySelector('#machineIdText')?.textContent || ''");
        console.log(JSON.stringify({
          smoke: "activation",
          title: _0x2e9b60,
          machineId: _0x50f5a8
        }));
      } catch (_0x170926) {
        console.error("Smoke test error:", _0x170926);
        process.exit(1);
      }
      app.quit();
    }, 1200);
  }
  activationWindow.on("closed", () => {
    activationWindow = null;
    if (!mainWindow && process.platform !== "darwin") {
      app.quit();
    }
  });
}
async function createMainWindow() {
  const _0x35157e = resolveDataDir();
  const _0x5583bd = checkSavedLicense(_0x35157e);
  if (!_0x5583bd.valid) {
    await createActivationWindow();
    return;
  }
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.focus();
    return;
  }
  if (!museServer) {
    museServer = new MuseServer({
      rootDir: path.resolve(__dirname, ".."),
      dataDir: _0x35157e,
      port: Number(process.env.MUSE_PORT || 18638)
    });
  }
  const _0x5aa9b0 = await museServer.start();
  const _0x3d4b53 = process.argv.includes("--smoke-test");
  mainWindow = new BrowserWindow({
    width: 1520,
    height: 930,
    minWidth: 1120,
    minHeight: 700,
    show: !_0x3d4b53,
    title: "GumballZ AI Studio",
    backgroundColor: "#1f1404",
    icon: path.join(__dirname, "assets", process.platform === "win32" ? "icon.ico" : "icon.png"),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  mainWindow.webContents.setWindowOpenHandler(({
    url: _0xede3a2
  }) => {
    if (_0xede3a2 && /^https?:\/\//i.test(_0xede3a2) && !_0xede3a2.includes("127.0.0.1")) {
      shell.openExternal(_0xede3a2).catch(() => {});
      return {
        action: "deny"
      };
    }
    return {
      action: "allow"
    };
  });
  await mainWindow.loadURL(_0x5aa9b0);
  if (_0x3d4b53) {
    setTimeout(async () => {
      try {
        const _0x5a7d9a = await mainWindow.webContents.executeJavaScript("document.title");
        const _0x2da3d4 = await mainWindow.webContents.executeJavaScript("Boolean(document.querySelector('#batchTableBody'))");
        console.log(JSON.stringify({
          smoke: "ok",
          title: _0x5a7d9a,
          hasTable: _0x2da3d4,
          baseUrl: _0x5aa9b0
        }));
      } catch (_0x17a1cc) {
        console.error("Smoke test error:", _0x17a1cc);
        process.exit(1);
      }
      await museServer.stop();
      app.quit();
    }, 1500);
  }
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}
async function launchWithLicenseGate() {
  const _0x4f31a2 = resolveDataDir();
  const _0x2b7af8 = checkSavedLicense(_0x4f31a2);
  if (_0x2b7af8.valid) {
    await createMainWindow();
  } else {
    await createActivationWindow();
  }
}
async function checkForAppUpdate() {
  if (!app.isPackaged || process.argv.includes("--smoke-test")) return;
  try {
    const response = await fetch(`https://api.github.com/repos/${APP_REPOSITORY}/releases/latest`, {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "GumballZ-AI-Studio" },
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) return;
    const release = await response.json();
    const latestVersion = String(release.tag_name || "").replace(/^v/i, "");
    const currentVersion = app.getVersion();
    const toParts = value => value.split(".").map(part => Number.parseInt(part, 10));
    const latest = toParts(latestVersion);
    const current = toParts(currentVersion);
    if (!latest.length || latest.some(part => !Number.isFinite(part))) return;
    const isNewer = latest.some((part, index) => part > (current[index] || 0) && latest.slice(0, index).every((n, i) => n === (current[i] || 0)));
    if (!isNewer) return;
    const result = await dialog.showMessageBox({
      type: "info",
      title: "Có phiên bản mới",
      message: `GumballZ AI Studio ${latestVersion} đã sẵn sàng.`,
      detail: `Phiên bản hiện tại: ${currentVersion}\nBạn có muốn mở trang tải bản cập nhật không?`,
      buttons: ["Tải bản mới", "Để sau"],
      defaultId: 0,
      cancelId: 1
    });
    if (result.response === 0) await shell.openExternal(`https://github.com/${APP_REPOSITORY}/releases/latest`);
  } catch (error) {
    console.warn("Could not check for GumballZ AI Studio updates:", error.message);
  }
}
ipcMain.handle("gumballzai:get-machine-id", async () => {
  const _0xe8322e = resolveDataDir();
  const _0x4582cb = checkSavedLicense(_0xe8322e);
  return {
    machineId: getMachineId(),
    platform: process.platform,
    valid: _0x4582cb.valid,
    reason: _0x4582cb.reason || ""
  };
});
ipcMain.handle("gumballzai:get-license-info", async () => {
  const _0x45465c = resolveDataDir();
  return checkSavedLicense(_0x45465c);
});
ipcMain.handle("gumballzai:activate-license", async (_0x618986, _0x5b5108) => {
  const _0x82a75a = resolveDataDir();
  const _0x7383eb = activateAndSaveLicense(_0x82a75a, _0x5b5108);
  if (_0x7383eb.valid) {
    setTimeout(async () => {
      try {
        await createMainWindow();
        if (activationWindow && !activationWindow.isDestroyed()) {
          activationWindow.close();
        }
      } catch (_0x2e532c) {
        console.error("Failed to transition after activation:", _0x2e532c);
      }
    }, 650);
  }
  return _0x7383eb;
});
ipcMain.handle("gumballzai:purchase-license", async () => {
  const siteUrl = String(process.env.GUMBALLZ_WEBSITE_URL || "https://gumballzhub.vercel.app").replace(/\/+$/, "");
  const response = await fetch(`${siteUrl}/api/app-licenses/orders`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ productId: "gumballz-ai-studio", machineId: getMachineId() }),
    signal: AbortSignal.timeout(20000)
  });
  const order = await response.json().catch(() => null);
  if (!response.ok || !order?.success || !order.id || !order.activationToken || !order.paymentUrl) {
    throw new Error(order?.error || "Could not create the app license order.");
  }
  const checkout = new URL(order.paymentUrl, siteUrl);
  if (checkout.origin !== new URL(siteUrl).origin) throw new Error("Checkout URL does not match the configured GumballZ site.");
  await shell.openExternal(checkout.toString());
  const deadline = Date.now() + 10 * 60 * 1000;
  while (Date.now() < deadline) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    const statusResponse = await fetch(`${siteUrl}/api/app-licenses/status?id=${encodeURIComponent(order.id)}`, {
      headers: { "x-activation-token": order.activationToken },
      cache: "no-store",
      signal: AbortSignal.timeout(15000)
    });
    const status = await statusResponse.json().catch(() => null);
    if (!statusResponse.ok) throw new Error(status?.error || "Could not check the payment status.");
    if (status?.status === "success" && typeof status.key === "string") {
      const result = activateAndSaveLicense(resolveDataDir(), status.key);
      if (!result.valid) throw new Error(result.reason || "Key tá»« mÃ¡y chá»§ khÃ´ng há»£p lá»‡.");
      await createMainWindow();
      if (activationWindow && !activationWindow.isDestroyed()) activationWindow.close();
      return { valid: true };
    }
    if (status?.status === "late_payment" || status?.status === "failed") throw new Error("This order expired or failed. Check the transfer and create a new order.");
  }
  throw new Error("Payment is not confirmed yet. If you transferred already, wait for the webhook and reopen the app.");
});
ipcMain.handle("gumballzai:clear-license", async () => {
  const _0x3107b0 = resolveDataDir();
  clearSavedLicense(_0x3107b0);
  return {
    ok: true
  };
});
const handleOpenMediaFolder = async () => {
  if (museServer && museServer.store && museServer.store.mediaDir) {
    await shell.openPath(museServer.store.mediaDir);
    return {
      ok: true,
      path: museServer.store.mediaDir
    };
  }
  return {
    ok: false
  };
};
const handleOpenExternal = async (_0x1d32f7, _0x1cdc39) => {
  if (_0x1cdc39 && typeof _0x1cdc39 === "string") {
    await shell.openExternal(_0x1cdc39);
    return {
      ok: true
    };
  }
  return {
    ok: false
  };
};
const handleChooseDownloadFolder = async () => {
  const _0x1bd343 = await dialog.showOpenDialog(mainWindow, {
    title: "Chọn thư mục lưu Video / Ảnh hàng loạt",
    properties: ["openDirectory", "createDirectory"]
  });
  if (_0x1bd343.canceled || !_0x1bd343.filePaths.length) {
    return {
      canceled: true
    };
  }
  return {
    canceled: false,
    folderPath: _0x1bd343.filePaths[0]
  };
};
const handleExportMediaFiles = async (_0xe6546e, {
  filenames = [],
  targetDir = ""
}) => {
  const _0x29163f = targetDir || app.getPath("downloads");
  if (!museServer || !_0x29163f) {
    return {
      ok: false,
      error: "Thiếu thư mục đích"
    };
  }
  let _0x4e2988 = 0;
  for (const _0x16f7ea of filenames) {
    const _0x2eccd8 = path.basename(_0x16f7ea);
    const _0xccfda0 = path.join(museServer.store.mediaDir, _0x2eccd8);
    const _0x25a0b6 = path.join(_0x29163f, _0x2eccd8);
    if (fs.existsSync(_0xccfda0)) {
      fs.copyFileSync(_0xccfda0, _0x25a0b6);
      _0x4e2988 += 1;
    }
  }
  if (targetDir) {
    await shell.openPath(targetDir);
  }
  return {
    ok: true,
    copied: _0x4e2988,
    targetDir: _0x29163f
  };
};
const handleChooseVideoFiles = async () => {
  const _0x40e0b1 = await dialog.showOpenDialog(mainWindow, {
    title: "Chọn file Video (.mp4 / .mov / .webm) để đăng TikTok",
    properties: ["openFile", "multiSelections"],
    filters: [{
      name: "Video Files",
      extensions: ["mp4", "mov", "webm", "mkv"]
    }]
  });
  if (_0x40e0b1.canceled || !_0x40e0b1.filePaths.length) {
    return {
      canceled: true,
      filePaths: []
    };
  }
  return {
    canceled: false,
    filePaths: _0x40e0b1.filePaths
  };
};
ipcMain.handle("gumballzai:open-media-folder", handleOpenMediaFolder);
ipcMain.handle("gumballzai:open-external", handleOpenExternal);
ipcMain.handle("gumballzai:choose-download-folder", handleChooseDownloadFolder);
ipcMain.handle("gumballzai:choose-video-files", handleChooseVideoFiles);
ipcMain.handle("gumballzai:export-media-files", handleExportMediaFiles);
ipcMain.handle("emHung:open-media-folder", handleOpenMediaFolder);
ipcMain.handle("emHung:open-external", handleOpenExternal);
ipcMain.handle("emHung:choose-download-folder", handleChooseDownloadFolder);
ipcMain.handle("emHung:export-media-files", handleExportMediaFiles);
app.whenReady().then(() => {
  checkForAppUpdate();
  if (process.platform === "darwin" && app.dock && typeof app.dock.setIcon === "function") {
    try {
      app.dock.setIcon(path.join(__dirname, "assets", "icon.png"));
    } catch (_0x145b89) {}
  }
  launchWithLicenseGate().catch(_0x2dbf10 => {
    console.error("Failed to launch GumballZ AI Studio:", _0x2dbf10);
    app.quit();
  });
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      launchWithLicenseGate().catch(() => {});
    }
  });
});
app.on("before-quit", async () => {
  if (museServer) {
    await museServer.stop();
  }
});
app.on("window-all-closed", async () => {
  if (process.platform !== "darwin") {
    if (museServer) {
      await museServer.stop();
    }
    app.quit();
  }
});
