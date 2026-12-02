"use strict";

const { contextBridge, ipcRenderer, webFrame } = require("electron");

const desktopBridge = {
  isDesktop: true,
  openMediaFolder: () => ipcRenderer.invoke("gumballzai:open-media-folder"),
  openExternal: (url) => ipcRenderer.invoke("gumballzai:open-external", url),
  chooseDownloadFolder: () => ipcRenderer.invoke("gumballzai:choose-download-folder"),
  chooseVideoFiles: () => ipcRenderer.invoke("gumballzai:choose-video-files"),
  exportMediaFiles: (payload) => ipcRenderer.invoke("gumballzai:export-media-files", payload),
  getMachineId: () => ipcRenderer.invoke("gumballzai:get-machine-id"),
  activateLicense: (key) => ipcRenderer.invoke("gumballzai:activate-license", key),
  purchaseLicense: () => ipcRenderer.invoke("gumballzai:purchase-license"),
  getLicenseInfo: () => ipcRenderer.invoke("gumballzai:get-license-info"),
  clearLicense: () => ipcRenderer.invoke("gumballzai:clear-license"),
  setZoomFactor: (factor) => {
    const f = Math.min(1.5, Math.max(0.6, Number(factor) || 1));
    webFrame.setZoomFactor(f);
    return f;
  },
  getZoomFactor: () => webFrame.getZoomFactor(),
};

contextBridge.exposeInMainWorld("gumballzDesktop", desktopBridge);
contextBridge.exposeInMainWorld("emHungDesktop", desktopBridge);
