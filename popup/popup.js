/**
 * 扩展弹窗交互脚本
 * 负责同步开关状态、查询当前 Google AI Studio 页面统计数据以及触发手动重扫。
 */
(function () {
  'use strict';

  const DEFAULT_CONFIG = {
    enabled: true,
    translateSamples: true
  };

  const toggleEnabled = document.getElementById('toggleEnabled');
  const toggleSamples = document.getElementById('toggleSamples');
  const statusBadge = document.getElementById('statusBadge');
  const pageStatus = document.getElementById('pageStatus');
  const btnRescan = document.getElementById('btnRescan');

  const storageArea = (chrome && chrome.storage && (chrome.storage.sync || chrome.storage.local)) || null;
  let activeTabId = null;

  /** 更新顶部徽章显示 */
  function renderBadge(enabled) {
    if (enabled) {
      statusBadge.textContent = '已开启';
      statusBadge.className = 'badge badge-active';
    } else {
      statusBadge.textContent = '已暂停';
      statusBadge.className = 'badge badge-paused';
    }
  }

  /** 更新底部页面状态提示 */
  function renderPageStats(stats, connected) {
    if (!connected || !stats) {
      pageStatus.textContent = '打开 Google AI Studio 页面即可自动生效';
      btnRescan.disabled = true;
      return;
    }
    btnRescan.disabled = !stats.enabled;
    if (!stats.enabled) {
      pageStatus.textContent = '已切换为英文原版界面（可在上方随时重新开启）';
      return;
    }
    pageStatus.textContent = `当前页面已汉化 ${stats.translatedTextCount} 处文字、${stats.translatedAttrCount} 处提示`;
  }

  /** 向当前激活标签页发送消息 */
  function sendToActiveTab(message, callback) {
    if (!chrome || !chrome.tabs) {
      callback(null, false);
      return;
    }
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs && tabs[0];
      if (!tab || typeof tab.id !== 'number') {
        callback(null, false);
        return;
      }
      activeTabId = tab.id;
      chrome.tabs.sendMessage(tab.id, message, (resp) => {
        if (chrome.runtime && chrome.runtime.lastError) {
          callback(null, false);
          return;
        }
        callback(resp && resp.stats ? resp.stats : null, Boolean(resp && resp.ok));
      });
    });
  }

  /** 保存配置并同步通知当前页面 */
  function saveConfig(partial) {
    if (storageArea) {
      storageArea.set(partial);
    }
    if (activeTabId !== null) {
      chrome.tabs.sendMessage(activeTabId, { type: 'SET_CONFIG', config: partial }, (resp) => {
        if (chrome.runtime && chrome.runtime.lastError) {
          renderPageStats(null, false);
          return;
        }
        if (resp && resp.stats) {
          renderPageStats(resp.stats, true);
        }
      });
    }
  }

  /** 初始化读取配置 */
  if (storageArea) {
    storageArea.get(DEFAULT_CONFIG, (items) => {
      const enabled = typeof items.enabled === 'boolean' ? items.enabled : DEFAULT_CONFIG.enabled;
      const translateSamples = typeof items.translateSamples === 'boolean' ? items.translateSamples : DEFAULT_CONFIG.translateSamples;
      toggleEnabled.checked = enabled;
      toggleSamples.checked = translateSamples;
      renderBadge(enabled);
    });
  } else {
    renderBadge(true);
  }

  sendToActiveTab({ type: 'GET_STATUS' }, (stats, connected) => {
    renderPageStats(stats, connected);
  });

  toggleEnabled.addEventListener('change', () => {
    const enabled = toggleEnabled.checked;
    renderBadge(enabled);
    saveConfig({ enabled });
  });

  toggleSamples.addEventListener('change', () => {
    saveConfig({ translateSamples: toggleSamples.checked });
  });

  btnRescan.addEventListener('click', () => {
    if (activeTabId === null) return;
    btnRescan.disabled = true;
    btnRescan.textContent = '正在扫描...';
    chrome.tabs.sendMessage(activeTabId, { type: 'RESCAN' }, (resp) => {
      btnRescan.textContent = '立即重新扫描';
      if (chrome.runtime && chrome.runtime.lastError) {
        renderPageStats(null, false);
        return;
      }
      renderPageStats(resp && resp.stats ? resp.stats : null, Boolean(resp && resp.ok));
    });
  });
})();
