/**
 * Google AI Studio 简体中文汉化扩展自动化测试
 * 使用 Node.js 内置 assert 与轻量级 DOM Mock 验证词典完整性、安全隔离边界及可逆性。
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const dict = require(path.join(ROOT, 'src', 'dict.js'));
const engine = require(path.join(ROOT, 'src', 'translator.js'));

/** 构建轻量级 DOM Mock */
function createMockDom() {
  class MockNode {
    constructor(nodeType) {
      this.nodeType = nodeType;
      this.parentElement = null;
      this.childNodes = [];
      this.isConnected = true;
      this.ownerDocument = null;
    }
    appendChild(child) {
      if (this.nodeType === 1) {
        child.parentElement = this;
      }
      child.ownerDocument = this.ownerDocument || (this.nodeType === 9 ? this : null);
      this.childNodes.push(child);
      return child;
    }
  }

  class MockText extends MockNode {
    constructor(text) {
      super(3);
      this.nodeValue = text;
    }
  }

  class MockElement extends MockNode {
    constructor(tagName, attrs = {}) {
      super(1);
      this.tagName = tagName.toUpperCase();
      this.attrs = new Map();
      this.className = attrs.className || '';
      for (const [k, v] of Object.entries(attrs)) {
        if (k !== 'className') {
          this.attrs.set(k, String(v));
        }
      }
    }
    hasAttribute(name) {
      return this.attrs.has(name);
    }
    getAttribute(name) {
      return this.attrs.has(name) ? this.attrs.get(name) : null;
    }
    setAttribute(name, value) {
      this.attrs.set(name, String(value));
    }
  }

  const doc = {
    nodeType: 9,
    body: new MockElement('BODY')
  };
  doc.body.ownerDocument = doc;

  return { doc, MockElement, MockText };
}

function runTests() {
  let passed = 0;
  function test(name, fn) {
    fn();
    passed += 1;
    console.log(`PASS: ${name}`);
  }

  // 1. manifest.json 与声明文件存在性检查
  test('manifest.json 合法且声明的所有图标与脚本文件均存在', () => {
    const manifestPath = path.join(ROOT, 'manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    assert.strictEqual(manifest.manifest_version, 3);
    assert.ok(manifest.action && manifest.action.default_popup);
    assert.ok(fs.existsSync(path.join(ROOT, manifest.action.default_popup)));

    for (const iconRel of Object.values(manifest.icons)) {
      const iconPath = path.join(ROOT, iconRel);
      assert.ok(fs.existsSync(iconPath), `缺少图标文件: ${iconRel}`);
      assert.ok(fs.statSync(iconPath).size > 0, `图标文件为空: ${iconRel}`);
    }
    for (const cs of manifest.content_scripts) {
      for (const jsRel of cs.js) {
        assert.ok(fs.existsSync(path.join(ROOT, jsRel)), `缺少脚本文件: ${jsRel}`);
      }
    }
  });

  // 2. 词典完整性检查
  test('词典无空译文且保留核心官方品牌名', () => {
    for (const [k, v] of Object.entries(dict.EXACT)) {
      assert.strictEqual(typeof v, 'string');
      assert.ok(v.trim().length > 0, `词条 "${k}" 译文为空`);
    }
    for (const [k, v] of Object.entries(dict.SAMPLE_PROMPTS)) {
      assert.strictEqual(typeof v, 'string');
      assert.ok(v.trim().length > 0, `示例词条 "${k}" 译文为空`);
    }
    assert.strictEqual(dict.EXACT['Google AI Studio'], undefined);
    assert.strictEqual(dict.EXACT['Gemini 2.5 Pro'], undefined);
  });

  // 3. 基础文本、空白保留、多行提示与正则翻译
  test('准确翻译菜单文本、多行 tooltip 与动态正则模板', () => {
    const { doc, MockElement, MockText } = createMockDom();
    const t = engine.createTranslator(dict, { enabled: true, translateSamples: true });

    const navItem = new MockElement('SPAN');
    const navText = new MockText('  Playground\n');
    navItem.appendChild(navText);

    const h3 = new MockElement('H3');
    const h3Text = new MockText('Build with Gemini 2.5 Pro');
    h3.appendChild(h3Text);

    const btn = new MockElement('BUTTON', {
      'aria-label': 'Collapse navigation menu',
      'title': 'Send prompt (Enter)\nNew line (Shift + Enter)\nAppend to prompt (Alt + Enter)'
    });

    const thought = new MockElement('SPAN');
    const thoughtText = new MockText('Thought for 12.5 seconds');
    thought.appendChild(thoughtText);

    doc.body.appendChild(navItem);
    doc.body.appendChild(h3);
    doc.body.appendChild(btn);
    doc.body.appendChild(thought);

    t.scanAll(doc);

    assert.strictEqual(navText.nodeValue, '  演练场\n');
    assert.strictEqual(h3Text.nodeValue, '使用 Gemini 2.5 Pro 开始构建');
    assert.strictEqual(btn.getAttribute('aria-label'), '收起导航栏');
    assert.strictEqual(
      btn.getAttribute('title'),
      '发送提示词 (Enter)\n换行 (Shift + Enter)\n追加到提示词 (Alt + Enter)'
    );
    assert.strictEqual(thoughtText.nodeValue, '已思考 12.5 秒');
  });

  // 4. 安全隔离边界检查
  test('严格保护 Material 图标、对话正文、代码块、富文本与输入框正文', () => {
    const { doc, MockElement, MockText } = createMockDom();
    const t = engine.createTranslator(dict, { enabled: true, translateSamples: true });

    const icon = new MockElement('SPAN', { className: 'material-symbols-outlined notranslate' });
    const iconText = new MockText('history');
    icon.appendChild(iconText);

    const matIcon = new MockElement('MAT-ICON');
    const matIconText = new MockText('settings');
    matIcon.appendChild(matIconText);

    const cmark = new MockElement('MS-CMARK-NODE');
    const cmarkText = new MockText('Run settings');
    cmark.appendChild(cmarkText);

    const code = new MockElement('CODE');
    const codeText = new MockText('Code execution');
    code.appendChild(codeText);

    const editable = new MockElement('DIV', { contenteditable: 'true' });
    const editableText = new MockText('Playground');
    editable.appendChild(editableText);

    const textarea = new MockElement('TEXTAREA', {
      placeholder: 'Start typing a prompt to see what our models can do',
      'aria-label': 'Enter a prompt'
    });
    const textareaVal = new MockText('Playground');
    textarea.appendChild(textareaVal);

    const accountText = new MockElement('SPAN', { className: 'account-switcher-text' });
    const accountEmail = new MockText('Tools');
    accountText.appendChild(accountEmail);

    doc.body.appendChild(icon);
    doc.body.appendChild(matIcon);
    doc.body.appendChild(cmark);
    doc.body.appendChild(code);
    doc.body.appendChild(editable);
    doc.body.appendChild(textarea);
    doc.body.appendChild(accountText);

    t.scanAll(doc);

    assert.strictEqual(iconText.nodeValue, 'history');
    assert.strictEqual(matIconText.nodeValue, 'settings');
    assert.strictEqual(cmarkText.nodeValue, 'Run settings');
    assert.strictEqual(codeText.nodeValue, 'Code execution');
    assert.strictEqual(editableText.nodeValue, 'Playground');
    assert.strictEqual(textareaVal.nodeValue, 'Playground');
    assert.strictEqual(accountEmail.nodeValue, 'Tools');
    // 输入框提示属性应当被正常翻译
    assert.strictEqual(textarea.getAttribute('placeholder'), '输入提示词，开始体验模型能力');
    assert.strictEqual(textarea.getAttribute('aria-label'), '输入提示词');
  });

  // 5. 可逆性与动态开关测试
  test('支持无刷新还原英文、关闭示例提示词以及 Angular 改写后的重新汉化', () => {
    const { doc, MockElement, MockText } = createMockDom();
    const t = engine.createTranslator(dict, { enabled: true, translateSamples: true });

    const sampleEl = new MockElement('SPAN');
    const sampleText = new MockText('Why blue neon signs are not actually neon');
    sampleEl.appendChild(sampleText);

    const btn = new MockElement('BUTTON', { 'aria-label': 'New chat' });
    const btnText = new MockText('Run');
    btn.appendChild(btnText);

    doc.body.appendChild(sampleEl);
    doc.body.appendChild(btn);

    t.scanAll(doc);
    assert.strictEqual(sampleText.nodeValue, '为什么蓝色霓虹灯里装的其实不是氖气');
    assert.strictEqual(btnText.nodeValue, '运行');
    assert.strictEqual(btn.getAttribute('aria-label'), '新建对话');

    // 关闭示例提示词开关
    t.setOptions({ translateSamples: false }, doc);
    assert.strictEqual(sampleText.nodeValue, 'Why blue neon signs are not actually neon');
    assert.strictEqual(btnText.nodeValue, '运行');

    // 关闭总开关 -> 全部还原
    t.setOptions({ enabled: false }, doc);
    assert.strictEqual(btnText.nodeValue, 'Run');
    assert.strictEqual(btn.getAttribute('aria-label'), 'New chat');

    // 重新开启总开关并模拟 Angular 改写节点文本
    t.setOptions({ enabled: true, translateSamples: true }, doc);
    assert.strictEqual(btnText.nodeValue, '运行');
    btnText.nodeValue = 'Stop';
    t.scanAll(doc);
    assert.strictEqual(btnText.nodeValue, '停止');

    const stats = t.getStats();
    assert.strictEqual(stats.translatedTextCount, 2);
    assert.strictEqual(stats.translatedAttrCount, 1);
  });

  console.log(`\n全部测试通过：共 ${passed} 项。`);
}

runTests();
