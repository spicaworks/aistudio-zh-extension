简体中文 | [English](README.en.md)

# Google AI Studio 简体中文汉化扩展

![Manifest V3](https://img.shields.io/badge/Manifest-V3-2563eb)
![Offline Only](https://img.shields.io/badge/Network-Offline%20Only-16a34a)
![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-0f766e)
![License: MIT](https://img.shields.io/badge/License-MIT-f59e0b)

一款纯本地运行的 Chrome 浏览器扩展（Manifest V3），专为 `Google AI Studio` (`https://aistudio.google.com`) 打造。只精准汉化界面菜单、工具栏与运行设置，**绝不改动**你的对话内容、输入框和代码块。

## 核心特点
- **只翻界面，不碰内容**：完整保留对话记录、代码编辑器、图标与官方品牌名称（如 `Google AI Studio`、`Gemini 2.5 Pro`）。
- **独立窗口同样生效**：通过 Chrome 安装的应用窗口（PWA）也会自动显示中文。
- **一键切换中英文**：点击浏览器右上角扩展图标，即可随时在“中文界面 / 英文原版”间实时切换，无需重启。
- **纯离线零联网**：仅申请 `storage` 权限，不收集、不上传任何数据。

## 安装步骤（3 步完成）

1. 打开 Chrome 浏览器，在地址栏输入 `chrome://extensions/` 并按 `Enter` 回车。
2. 打开右上角的 **“开发者模式”** 开关。
3. 点击左上角的 **“加载已解压的扩展程序”**，选择克隆后的仓库文件夹（或 Releases 解压目录）即可完成安装。

安装完成后，刷新一下已经打开的 Google AI Studio 窗口即可看到中文界面。

## 运行单元测试

需要 Node.js 20+（零 npm 依赖）：

```bash
node tests/translator.test.js
```

## 构建发布包

使用 Python 3 纯标准库脚本生成精简分发包：

```bash
python scripts/package_release.py
```

脚本仅按白名单打包 `manifest.json`、`icons/`、`popup/`、`src/`，输出至 `dist/aistudio-zh-extension-v<version>.zip`，并自动执行包结构与敏感路径校验。

## 词条贡献指南

Google AI Studio 会不定期更新界面或增加新按钮。如需补充漏翻或修正译文：
1. 编辑 `src/dict.js`：
   - `EXACT`：精确匹配的界面菜单、按钮与设置文案（请勿覆盖官方品牌与模型名）；
   - `SAMPLE_PROMPTS`：首页示例提示词（可在弹窗中开关是否翻译）；
2. 运行 `node tests/translator.test.js`，确认所有断言与边界保护测试全部通过；
3. 在 `chrome://extensions/` 页面点击本扩展的“刷新”按钮即可生效。

## 常见问题

- **为什么有的按钮没翻译？**
  Google AI Studio 会不定期更新界面或增加新文案，欢迎按上面的贡献指南在 `src/dict.js` 中补充对应词条。
- **会翻译我的聊天内容或代码吗？**
  不会。扩展内置了对话正文、代码块、富文本编辑器与 Material 图标的隔离保护规则，确保聊天与代码输出原汁原味。

## 开源许可

本项目基于 [MIT License](LICENSE) 开源。
