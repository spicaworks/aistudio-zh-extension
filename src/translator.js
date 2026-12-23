/**
 * Google AI Studio 界面汉化核心引擎
 * 负责安全的 DOM 文本与属性翻译、图标与对话正文保护、可逆还原以及增量监听。
 */
(function (root) {
  'use strict';

  /** 绝对禁止触碰的标签名（全部大写） */
  const SKIP_TAGS = new Set([
    'SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'PATH',
    'CANVAS', 'IMG', 'VIDEO', 'AUDIO',
    'CODE', 'PRE', 'KBD', 'SAMP', 'MAT-ICON'
  ]);

  /** 对话正文、代码编辑器等受保护的自定义标签（全部大写） */
  const PROTECTED_TAGS = new Set([
    'MS-CMARK-NODE',
    'MS-TEXT-CHUNK',
    'MS-THOUGHT-CHUNK',
    'MS-CODE-BLOCK'
  ]);

  /** 需要跳过的图标字体类名特征 */
  const ICON_CLASS_RE = /(?:^|\s)(?:material-symbols[^\s]*|material-icons[^\s]*|google-symbols[^\s]*|mat-icon|g-icon|icon-font)(?:\s|$)/i;

  /** 需要跳过的受保护容器类名特征 */
  const PROTECTED_CLASS_RE = /(?:^|\s)(?:monaco-editor|cm-editor|CodeMirror|account-switcher-text)(?:\s|$)/;

  /** 图标字体 fontFamily 特征 */
  const ICON_FONT_RE = /Material Symbols|Material Icons|Google Symbols/i;

  /** 允许翻译的安全提示属性 */
  const TARGET_ATTRS = ['placeholder', 'aria-label', 'title'];

  /** 折叠多余空白与换行，用于二次精确查表 */
  function normalizeText(str) {
    return str
      .replace(/\r\n/g, '\n')
      .replace(/[ \t]+/g, ' ')
      .replace(/ *\n */g, '\n')
      .trim();
  }

  /**
   * 判断元素是否属于图标字体（Material Symbols / Google Symbols 等）
   * @param {Element} el
   * @returns {boolean}
   */
  function isIconElement(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = el.tagName ? el.tagName.toUpperCase() : '';
    if (tag === 'MAT-ICON' || tag === 'SVG' || tag === 'PATH') return true;
    const cls = typeof el.className === 'string' ? el.className : '';
    if (cls && ICON_CLASS_RE.test(cls)) return true;
    if (typeof root.getComputedStyle === 'function') {
      try {
        const font = root.getComputedStyle(el).fontFamily || '';
        if (ICON_FONT_RE.test(font)) return true;
      } catch (_) {
        // 忽略计算样式异常
      }
    }
    return false;
  }

  /**
   * 判断元素或其祖先是否位于受保护区域（对话正文、代码区、富文本编辑区、图标等）
   * @param {Element|null} el
   * @param {{ allowFormControlAttr?: boolean }} [opts]
   * @returns {boolean}
   */
  function shouldSkipElement(el, opts) {
    const allowFormControlAttr = Boolean(opts && opts.allowFormControlAttr);
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const tag = cur.tagName ? cur.tagName.toUpperCase() : '';
      if (SKIP_TAGS.has(tag) || PROTECTED_TAGS.has(tag)) {
        return true;
      }
      if (!allowFormControlAttr && (tag === 'TEXTAREA' || tag === 'INPUT')) {
        return true;
      }
      if (cur === el && isIconElement(cur)) {
        return true;
      }
      if (cur !== el) {
        const curCls = typeof cur.className === 'string' ? cur.className : '';
        if (curCls && ICON_CLASS_RE.test(curCls)) return true;
      }
      const cls = typeof cur.className === 'string' ? cur.className : '';
      if (cls && PROTECTED_CLASS_RE.test(cls)) {
        return true;
      }
      if (typeof cur.getAttribute === 'function') {
        const ce = cur.getAttribute('contenteditable');
        if (ce === 'true' || ce === '') {
          return true;
        }
        if (cur.hasAttribute && cur.hasAttribute('data-aistudio-zh-skip')) {
          return true;
        }
      }
      cur = cur.parentElement || null;
    }
    return false;
  }

  /**
   * 创建翻译器实例
   * @param {object} dict 词典对象 ({ EXACT, SAMPLE_PROMPTS, REGEX })
   * @param {object} [initialOptions] 初始配置
   */
  function createTranslator(dict, initialOptions) {
    const state = {
      enabled: initialOptions && typeof initialOptions.enabled === 'boolean' ? initialOptions.enabled : true,
      translateSamples: initialOptions && typeof initialOptions.translateSamples === 'boolean' ? initialOptions.translateSamples : true
    };

    /** @type {Map<Text, { orig: string, translated: string }>} */
    const trackedTexts = new Map();
    /** @type {Map<Element, Map<string, { orig: string, translated: string }>>} */
    const trackedAttrs = new Map();

    let observer = null;
    let rafId = null;
    const pendingRoots = new Set();

    /** 根据词典匹配单段非空文本，未命中返回 null */
    function lookup(core) {
      if (!core) return null;
      if (Object.prototype.hasOwnProperty.call(dict.EXACT, core)) {
        return dict.EXACT[core];
      }
      const norm = normalizeText(core);
      if (norm && norm !== core && Object.prototype.hasOwnProperty.call(dict.EXACT, norm)) {
        return dict.EXACT[norm];
      }
      if (state.translateSamples && dict.SAMPLE_PROMPTS) {
        if (Object.prototype.hasOwnProperty.call(dict.SAMPLE_PROMPTS, core)) {
          return dict.SAMPLE_PROMPTS[core];
        }
        if (norm && Object.prototype.hasOwnProperty.call(dict.SAMPLE_PROMPTS, norm)) {
          return dict.SAMPLE_PROMPTS[norm];
        }
      }
      if (Array.isArray(dict.REGEX)) {
        for (let i = 0; i < dict.REGEX.length; i++) {
          const rule = dict.REGEX[i];
          const m = core.match(rule.pattern);
          if (m) {
            const res = rule.replace(...m);
            if (typeof res === 'string' && res.length > 0) return res;
          }
          if (norm && norm !== core) {
            const mn = norm.match(rule.pattern);
            if (mn) {
              const res = rule.replace(...mn);
              if (typeof res === 'string' && res.length > 0) return res;
            }
          }
        }
      }
      return null;
    }

    /** 翻译字符串并保留首尾空白 */
    function translateWithWhitespace(raw) {
      if (!raw || typeof raw !== 'string') return null;
      const match = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!match || !match[2]) return null;
      const translatedCore = lookup(match[2]);
      if (!translatedCore) return null;
      return match[1] + translatedCore + match[3];
    }

    /** 处理单个文本节点 */
    function processTextNode(node) {
      if (!state.enabled || !node || node.nodeType !== 3) return;
      const parent = node.parentElement;
      if (!parent || shouldSkipElement(parent)) return;

      const current = node.nodeValue;
      const record = trackedTexts.get(node);
      if (record) {
        if (current === record.translated) {
          return;
        }
        // Angular 更新了文本内容，将新内容视为新的原始英文
        record.orig = current;
      }

      const translated = translateWithWhitespace(current);
      if (translated && translated !== current) {
        trackedTexts.set(node, { orig: current, translated });
        node.nodeValue = translated;
      } else if (record && current === record.orig) {
        trackedTexts.delete(node);
      }
    }

    /** 处理单个元素的提示属性 */
    function processElementAttrs(el) {
      if (!state.enabled || !el || el.nodeType !== 1) return;
      if (shouldSkipElement(el, { allowFormControlAttr: true })) return;

      let attrMap = trackedAttrs.get(el);
      for (let i = 0; i < TARGET_ATTRS.length; i++) {
        const attr = TARGET_ATTRS[i];
        if (typeof el.hasAttribute === 'function' && !el.hasAttribute(attr)) continue;
        const current = el.getAttribute(attr);
        if (!current) continue;

        const record = attrMap ? attrMap.get(attr) : null;
        if (record && current === record.translated) {
          continue;
        }

        const translated = translateWithWhitespace(current);
        if (translated && translated !== current) {
          if (!attrMap) {
            attrMap = new Map();
            trackedAttrs.set(el, attrMap);
          }
          attrMap.set(attr, { orig: current, translated });
          el.setAttribute(attr, translated);
        } else if (record) {
          // 若 Angular 更新了属性但新值无需翻译，移除旧追踪
          attrMap.delete(attr);
        }
      }
    }

    /** 清理已脱离文档的孤立节点引用 */
    function cleanupDisconnected() {
      for (const node of trackedTexts.keys()) {
        if (node.isConnected === false) {
          trackedTexts.delete(node);
        }
      }
      for (const el of trackedAttrs.keys()) {
        if (el.isConnected === false) {
          trackedAttrs.delete(el);
        }
      }
    }

    /** 扫描指定根节点及其子树 */
    function scanRoot(rootNode) {
      if (!state.enabled || !rootNode) return;
      const doc = rootNode.ownerDocument || (rootNode.nodeType === 9 ? rootNode : root.document);
      if (!doc) return;

      if (rootNode.nodeType === 3) {
        processTextNode(rootNode);
        return;
      }

      if (rootNode.nodeType === 1) {
        if (shouldSkipElement(rootNode, { allowFormControlAttr: true })) return;
        processElementAttrs(rootNode);
      }

      // 遍历元素属性
      if (typeof doc.createTreeWalker === 'function') {
        const elWalker = doc.createTreeWalker(rootNode, 1 /* NodeFilter.SHOW_ELEMENT */);
        let elNode;
        while ((elNode = elWalker.nextNode())) {
          processElementAttrs(elNode);
        }

        const textWalker = doc.createTreeWalker(rootNode, 4 /* NodeFilter.SHOW_TEXT */);
        let textNode;
        while ((textNode = textWalker.nextNode())) {
          processTextNode(textNode);
        }
      } else {
        // 兼容轻量级自定义 Mock DOM 递归遍历
        walkFallback(rootNode);
      }
    }

    function walkFallback(node) {
      if (!node) return;
      if (node.nodeType === 3) {
        processTextNode(node);
        return;
      }
      if (node.nodeType === 1) {
        if (shouldSkipElement(node, { allowFormControlAttr: true })) return;
        processElementAttrs(node);
      }
      const children = node.childNodes || [];
      for (let i = 0; i < children.length; i++) {
        walkFallback(children[i]);
      }
    }

    /** 扫描整页 */
    function scanAll(doc) {
      const targetDoc = doc || root.document;
      if (!targetDoc || !targetDoc.body) return;
      cleanupDisconnected();
      scanRoot(targetDoc.body);
    }

    /** 还原所有已汉化的文本节点和属性为原始英文 */
    function restoreAll() {
      for (const [node, record] of trackedTexts.entries()) {
        if (node.isConnected !== false && node.nodeValue === record.translated) {
          node.nodeValue = record.orig;
        }
      }
      trackedTexts.clear();

      for (const [el, attrMap] of trackedAttrs.entries()) {
        if (el.isConnected !== false) {
          for (const [attr, record] of attrMap.entries()) {
            if (el.getAttribute(attr) === record.translated) {
              el.setAttribute(attr, record.orig);
            }
          }
        }
      }
      trackedAttrs.clear();
    }

    function flushPending() {
      rafId = null;
      if (!state.enabled) {
        pendingRoots.clear();
        return;
      }
      const list = Array.from(pendingRoots);
      pendingRoots.clear();
      for (let i = 0; i < list.length; i++) {
        const target = list[i];
        if (target && target.isConnected !== false) {
          scanRoot(target);
        }
      }
      cleanupDisconnected();
    }

    function scheduleScan(node) {
      if (!node || !state.enabled) return;
      pendingRoots.add(node);
      if (rafId !== null) return;
      const schedule = typeof root.requestAnimationFrame === 'function'
        ? root.requestAnimationFrame.bind(root)
        : (fn) => setTimeout(fn, 16);
      rafId = schedule(flushPending);
    }

    /** 启动 MutationObserver 增量监听 */
    function observe(doc) {
      const targetDoc = doc || root.document;
      if (!targetDoc || !targetDoc.body || typeof root.MutationObserver !== 'function') return;
      if (observer) return;

      observer = new root.MutationObserver((mutations) => {
        if (!state.enabled) return;
        for (let i = 0; i < mutations.length; i++) {
          const m = mutations[i];
          if (m.type === 'characterData') {
            const parent = m.target && m.target.parentElement;
            if (parent && !shouldSkipElement(parent)) {
              scheduleScan(m.target);
            }
          } else if (m.type === 'attributes') {
            if (m.target && m.target.nodeType === 1 && !shouldSkipElement(m.target, { allowFormControlAttr: true })) {
              processElementAttrs(m.target);
            }
          } else if (m.type === 'childList') {
            if (m.target && m.target.nodeType === 1 && shouldSkipElement(m.target)) {
              continue;
            }
            for (let j = 0; j < m.addedNodes.length; j++) {
              const added = m.addedNodes[j];
              if (added.nodeType === 1 && shouldSkipElement(added, { allowFormControlAttr: true })) {
                continue;
              }
              scheduleScan(added);
            }
          }
        }
      });

      observer.observe(targetDoc.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: TARGET_ATTRS
      });
    }

    /** 停止监听 */
    function disconnect() {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      pendingRoots.clear();
    }

    /** 动态更新配置并立即生效 */
    function setOptions(nextOptions, doc) {
      const prevEnabled = state.enabled;
      const prevSamples = state.translateSamples;

      if (typeof nextOptions.enabled === 'boolean') {
        state.enabled = nextOptions.enabled;
      }
      if (typeof nextOptions.translateSamples === 'boolean') {
        state.translateSamples = nextOptions.translateSamples;
      }

      if (!state.enabled) {
        disconnect();
        restoreAll();
        return;
      }

      if (!prevEnabled || prevSamples !== state.translateSamples) {
        // 先还原旧翻译，再按新配置重扫，确保开关切换即时生效
        restoreAll();
        scanAll(doc);
        observe(doc);
      }
    }

    /** 获取当前汉化统计信息 */
    function getStats() {
      cleanupDisconnected();
      let attrCount = 0;
      for (const attrMap of trackedAttrs.values()) {
        attrCount += attrMap.size;
      }
      return {
        enabled: state.enabled,
        translateSamples: state.translateSamples,
        translatedTextCount: trackedTexts.size,
        translatedAttrCount: attrCount
      };
    }

    return {
      lookup,
      translateWithWhitespace,
      shouldSkipElement,
      isIconElement,
      scanRoot,
      scanAll,
      restoreAll,
      observe,
      disconnect,
      setOptions,
      getStats
    };
  }

  const API = {
    createTranslator,
    shouldSkipElement,
    isIconElement,
    normalizeText
  };

  root.AISTUDIO_ZH_TRANSLATOR = API;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
