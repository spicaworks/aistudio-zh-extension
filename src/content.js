/**
 * Google AI Studio 内容脚本入口
 * 负责读取用户配置、启动汉化引擎，并响应扩展弹窗的即时控制指令。
 */
(function () {
  'use strict';

  const DEFAULT_CONFIG = {
    enabled: true,
    translateSamples: true
  };

  const dict = globalThis.AISTUDIO_ZH_DICT;
  const engine = globalThis.AISTUDIO_ZH_TRANSLATOR;
  if (!dict || !engine) return;

  const storageArea = (chrome && chrome.storage && (chrome.storage.sync || chrome.storage.local)) || null;
  let translator = null;

  /** 读取扩展存储配置 */
  function loadConfig(callback) {
    if (!storageArea) {
      callback({ ...DEFAULT_CONFIG });
      return;
    }
    storageArea.get(DEFAULT_CONFIG, (items) => {
      if (chrome.runtime && chrome.runtime.lastError) {
        callback({ ...DEFAULT_CONFIG });
        return;
      }
      callback({
        enabled: typeof items.enabled === 'boolean' ? items.enabled : DEFAULT_CONFIG.enabled,
        translateSamples: typeof items.translateSamples === 'boolean' ? items.translateSamples : DEFAULT_CONFIG.translateSamples
      });
    });
  }

  /** 初始化汉化 */
  loadConfig((cfg) => {
    translator = engine.createTranslator(dict, cfg);
    if (cfg.enabled) {
      translator.scanAll(document);
      translator.observe(document);
    }
  });

  /** 监听配置变化，支持多窗口/多标签页同步生效 */
  if (chrome && chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((changes) => {
      if (!translator) return;
      const next = {};
      if (changes.enabled) next.enabled = changes.enabled.newValue;
      if (changes.translateSamples) next.translateSamples = changes.translateSamples.newValue;
      if (Object.keys(next).length > 0) {
        translator.setOptions(next, document);
      }
    });
  }

  /** 响应 popup 弹窗消息 */
  if (chrome && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
      if (!msg || !translator) return false;

      if (msg.type === 'GET_STATUS') {
        sendResponse({ ok: true, stats: translator.getStats() });
        return false;
      }

      if (msg.type === 'SET_CONFIG' && msg.config) {
        translator.setOptions(msg.config, document);
        sendResponse({ ok: true, stats: translator.getStats() });
        return false;
      }

      if (msg.type === 'RESCAN') {
        translator.scanAll(document);
        sendResponse({ ok: true, stats: translator.getStats() });
        return false;
      }

      return false;
    });
  }
})();
