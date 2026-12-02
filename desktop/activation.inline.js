'use strict';

(async () => {
  const bridge = window.gumballzDesktop || window.emHungDesktop;
  const machineElement = document.getElementById('machineIdText');
  const keyInput = document.getElementById('licenseKeyInput');
  const statusBox = document.getElementById('statusMsgBox');
  const showStatus = (message, success = false) => {
    statusBox.textContent = message;
    statusBox.className = `status-msg ${success ? 'ok' : 'error'}`;
  };

  if (!bridge || typeof bridge.getMachineId !== 'function') {
    showStatus('Không thể kết nối với ứng dụng desktop.', false);
    return;
  }

  let machineId = '';
  try {
    const info = await bridge.getMachineId();
    machineId = info.machineId || '';
    machineElement.textContent = machineId || 'Không xác định';
    if (info.reason && info.reason !== 'Chưa kích hoạt bản quyền trên máy này.') {
      showStatus(info.reason, false);
    }
  } catch (error) {
    showStatus(`Không đọc được Mã Máy: ${error.message || error}`, false);
  }

  document.getElementById('btnCopyMachineId').addEventListener('click', async () => {
    if (!machineId) return;
    try {
      await navigator.clipboard.writeText(machineId);
      showStatus(`Đã sao chép Mã Máy: ${machineId}`, true);
    } catch {
      showStatus(`Mã Máy của bạn: ${machineId}`, true);
    }
  });

  document.getElementById('btnOpenZaloAdmin').addEventListener('click', async () => {
    if (typeof bridge.openExternal === 'function') {
      await bridge.openExternal('https://zalo.me/0388205003');
    }
  });

  document.getElementById('btnPasteKey').addEventListener('click', async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) keyInput.value = text.trim();
    } catch {
      keyInput.focus();
    }
  });

  document.getElementById('btnActivateNow').addEventListener('click', async () => {
    const licenseKey = String(keyInput.value || '').trim();
    if (!licenseKey) {
      showStatus('Vui lòng nhập hoặc dán Mã Kích Hoạt.', false);
      return;
    }
    try {
      const result = await bridge.activateLicense(licenseKey);
      if (result && result.valid) {
        showStatus('Kích hoạt thành công. Đang mở ứng dụng...', true);
      } else {
        showStatus((result && result.reason) || 'Mã kích hoạt không hợp lệ.', false);
      }
    } catch (error) {
      showStatus(`Kích hoạt thất bại: ${error.message || error}`, false);
    }
  });

  document.getElementById('btnBuyLicense').addEventListener('click', async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    showStatus('Opening checkout. Keep this app open; it will activate after payment is confirmed.', false);
    try {
      const result = await bridge.purchaseLicense();
      showStatus(result && result.valid ? 'Payment confirmed; app activated.' : 'Payment is not confirmed yet.', Boolean(result && result.valid));
    } catch (error) {
      showStatus(error.message || 'Could not create or confirm the payment order.', false);
    } finally {
      button.disabled = false;
    }
  });
})();
