[简体中文](README.md) | English

# Google AI Studio Simplified Chinese Localization

![Manifest V3](https://img.shields.io/badge/Manifest-V3-2563eb)
![Offline Only](https://img.shields.io/badge/Network-Offline%20Only-16a34a)
![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-0f766e)
![License: MIT](https://img.shields.io/badge/License-MIT-f59e0b)

A lightweight, strictly offline Chrome extension (Manifest V3) that translates `Google AI Studio` (`https://aistudio.google.com`) menus, toolbars, tooltips, and run settings into Simplified Chinese — **without ever altering** your chat messages, prompts, code blocks, or brand names.

## Features

- **UI-only precision**: Leaves conversation content, code editors, Material icons, and official brand/model names (such as `Google AI Studio` and `Gemini 2.5 Pro`) completely untouched.
- **PWA-ready**: Works seamlessly inside Chrome-installed standalone Google AI Studio windows.
- **Instant language toggle**: Switch live between Simplified Chinese and original English from the extension popup with no reload needed.
- **100% offline & minimal permissions**: Requests only `storage` permission. Zero external requests, zero analytics, zero tracking.

## Installation (3 Steps)

1. Open `chrome://extensions/` in Chrome.
2. Turn on **Developer mode** in the top-right corner.
3. Click **Load unpacked** and select this repository root directory (or the extracted release archive).

Refresh any already-open Google AI Studio tab to apply the localization.

## Safety & Isolation Boundaries

Automated unit tests enforce strict isolation so the translator skips:
- Conversation body text and model responses
- Code blocks and rich-text editors
- Text inputs and prompt boxes
- Material icon ligature nodes
- Official product and model names

## Run Unit Tests

Requires Node.js 20+ (zero npm dependencies):

```bash
node tests/translator.test.js
```

## Build Release Zip

Uses Python 3 standard library only:

```bash
python scripts/package_release.py
```

Packages only the allowlisted runtime files (`manifest.json`, `icons/`, `popup/`, `src/`) into `dist/aistudio-zh-extension-v<version>.zip` and validates the archive contents.

## Contributing Translations

1. Add or update entries in `src/dict.js` (`EXACT` for UI labels, `SAMPLE_PROMPTS` for homepage examples).
2. Run `node tests/translator.test.js` to confirm all integrity and isolation tests pass.
3. Reload the unpacked extension from `chrome://extensions/` to verify in the browser.

## License

[MIT License](LICENSE)
