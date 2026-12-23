/**
 * Google AI Studio 简体中文汉化词典
 * 说明：
 * 1. 仅收录界面导航、工具栏、运行设置、安全设置及常见提示词条，绝不修改官方品牌名与模型名。
 * 2. 同时挂载于 globalThis.AISTUDIO_ZH_DICT 与 CommonJS module.exports，便于浏览器与 Node 测试共用。
 */
(function (root) {
  'use strict';

  /** 精确匹配词典（支持折叠空白与换行后的二次查表） */
  const EXACT = {
    // 左侧导航栏
    'Explore': '探索',
    'Playground': '演练场',
    'History': '历史记录',
    'Build': '构建',
    'New app': '新建应用',
    'My apps': '我的应用',
    'Gallery': '应用广场',
    'Manage': '管理',
    'Dashboard': '控制台',
    'Documentation': '开发文档',
    'Skip to main content': '跳至主内容',

    // 左侧底栏与导航提示
    'Collapse navigation menu': '收起导航栏',
    'Expand navigation menu': '展开导航栏',
    "What's new": '更新动态',
    'Settings': '设置',
    'Get API key': '获取 API 密钥',
    'Search': '搜索',
    'Search (Ctrl /)': '搜索 (Ctrl /)',

    // 演练场顶栏与工具提示
    'Share prompt': '分享对话',
    'New chat': '新建对话',
    'View more actions': '更多操作',
    'Already in a new chat': '当前已是新对话',
    'Temporary chat': '临时对话',
    'Compare mode': '对比模式',
    'Show conversation without markdown formatting': '以纯文本显示对话（关闭 Markdown 渲染）',
    'Moves to Google Drive Trash (Permanently deleted after 30 days)': '移至 Google Drive 回收站（30 天后永久删除）',
    'You need to create and run a prompt in order to share it': '请先创建并运行一次提示词后再分享',

    // 零状态欢迎页
    'Ask, reason, and build. Start with a prompt or remix an app from the gallery.': '提问、推理与构建。输入提示词即可开始，或基于应用广场模板进行二创。',
    'Learn more': '了解更多',
    'Learn more about how Google uses cookies. Opens in a new tab.': '了解 Google 如何使用 Cookie（将在新标签页打开）。',
    'Prompts to try': '推荐尝试的提示词',
    'Finance Report & Explorer (Template)': '财务报告与数据分析器（模板）',
    'Narrated Storybook Maker (Template)': '有声绘本生成器（模板）',
    'Chat with your CSV (Template)': 'CSV 数据对话助手（模板）',

    // 底部输入区与按钮
    'Start typing a prompt to see what our models can do': '输入提示词，开始体验模型能力',
    'Enter a prompt': '输入提示词',
    'Drop files here': '拖放文件到此处',
    'Tools': '工具',
    'Run': '运行',
    'Stop': '停止',
    'Insert images, videos, audio, or files': '插入图片、视频、音频或文件',
    'No API key selected': '未选择 API 密钥',
    'Open tools menu': '打开工具菜单',
    'Scroll left': '向左滚动',
    'Scroll right': '向右滚动',
    'Speech to text': '语音输入',
    'Send prompt (Enter)\nNew line (Shift + Enter)\nAppend to prompt (Alt + Enter)': '发送提示词 (Enter)\n换行 (Shift + Enter)\n追加到提示词 (Alt + Enter)',
    'Submit: Ctrl + Enter\nNewline: Enter': '发送：Ctrl + Enter\n换行：Enter',
    'Submit: Enter\nNewline: Shift + Enter': '发送：Enter\n换行：Shift + Enter',

    // 右侧运行设置
    'Run settings': '运行设置',
    'Get code': '获取代码',
    'Get SDK code to chat with Gemini': '获取调用 Gemini 的 SDK 代码',
    'Reset default settings': '恢复默认设置',
    'Close run settings panel': '关闭运行设置面板',
    'Open run settings panel': '打开运行设置面板',
    'Model selection': '模型选择',
    'Frontier-level intelligence with fast end-to-end task completion across complex software engineering, analytical, and science workflows.': '前沿级智能模型，可在复杂软件工程、数据分析与科研工作流中快速完成端到端任务。',
    'System instructions': '系统指令',
    'Optional tone and style instructions for the model': '可选，用于设定模型的语气与风格指令',
    'Thinking level': '思考深度',
    'Thinking Level': '思考深度',
    'Set the thinking level': '设置思考深度',
    'Minimal': '极简',
    'Low': '低',
    'Medium': '中',
    'High': '高',
    'Max': '最高',
    'Optimizes for latency': '优先优化响应速度',
    'A balanced choice for general purpose use and solid quality': '兼顾通用场景与稳定质量的均衡选择',
    '(Recommended) Maximizes reasoning depth': '（推荐）最大化推理深度',
    'Even more reasoning depth for complex tasks': '面向极复杂任务的更深层推理',
    'Structured outputs': '结构化输出',
    'Generate structured outputs': '生成结构化输出',
    'Edit': '编辑',
    'Edit JSON schema': '编辑 JSON Schema',
    'Code execution': '代码执行',
    'Lets Gemini use code to solve complex tasks': '允许 Gemini 编写并运行代码解决复杂任务',
    'Function calling': '函数调用',
    'Edit function declarations': '编辑函数声明',
    'Lets you define functions that Gemini can call\n\n This tool is not compatible with the current active tools.': '允许定义可供 Gemini 调用的函数\n\n当前已启用的工具与此工具不兼容。',
    'Lets you define functions that Gemini can call': '允许定义可供 Gemini 调用的函数',
    'Grounding with Google Search': 'Google Search 联网检索',
    'Remove Grounding with Google Search': '移除 Google Search 联网检索',
    'Use Google Search': '启用 Google Search',
    'Source:': '来源：',
    'URL context': 'URL 网页上下文',
    'Browse the url context': '读取并理解网页 URL 内容',
    'Advanced settings': '高级设置',
    'Expand or collapse tools': '展开或收起工具',
    'Expand or collapse advanced settings': '展开或收起高级设置',

    // 高级设置与参数
    'Temperature': '温度 (Temperature)',
    'Output length': '输出长度上限',
    'Max output tokens': '最大输出 Token 数',
    'Top P': '核采样 (Top P)',
    'Top K': 'Top K 采样',
    'Stop sequence': '停止序列',
    'Add stop sequence': '添加停止序列',
    'Safety settings': '安全设置',
    'Edit safety settings': '编辑安全设置',
    'Media resolution': '媒体分辨率',
    'Default': '默认',
    'Thinking budget': '思考预算',
    'Set thinking budget': '设置思考预算',
    'Token count': 'Token 计数',

    // 安全设置
    'Run safety settings': '运行安全设置',
    'Harassment': '骚扰内容',
    'Hate speech': '仇恨言论',
    'Sexually explicit': '色情露骨',
    'Dangerous content': '危险内容',
    'Civic integrity': '公民诚信',
    'Block none': '不拦截',
    'Block few': '拦截较少',
    'Block some': '拦截部分',
    'Block most': '严格拦截',
    'Off': '关闭',
    'On': '开启',

    // Cookie 横幅、定价提示与通知偏好
    'Google AI Studio uses cookies from Google to deliver and enhance the quality of its services and to analyze traffic.': 'Google AI Studio 使用 Google 的 Cookie 来提供并改进服务质量及分析流量。',
    'OK, got it': '知道了',
    'Developer docs': '开发者文档',
    'API pricing per 1M tokens.\nUsage in AI Studio UI is free of charge when no API key is selected': '每百万 Token 的 API 定价。\n未选择 API 密钥时，在 AI Studio 网页界面中免费使用',
    'API pricing per 1M tokens. Audio tokens correspond to 25 tokens per second of audio.\nUsage in AI Studio UI is free of charge when no API key is selected': '每百万 Token 的 API 定价（每秒音频约合 25 个 Token）。\n未选择 API 密钥时，在 AI Studio 网页界面中免费使用',
    'API pricing per 1M tokens. Audio tokens correspond to 25 tokens per second of audio. Equivalent to $0.0368 per minute.\nUsage in AI Studio UI is free of charge when no API key is selected': '每百万 Token 的 API 定价（每秒音频约合 25 个 Token，约合每分钟 $0.0368）。\n未选择 API 密钥时，在 AI Studio 网页界面中免费使用',
    'API pricing per 1M tokens.': '每百万 Token 的 API 定价。',
    'Image output is priced at $30 per 1,000,000 tokens. Output images at 1K (1024x1024px) consume 1120 tokens and are equivalent to $0.034 per image. Output images at 2K (2048x2048px) consume 1680 tokens and are equivalent to $0.050 per image. Output images at 4K (4096x4096px) consume 3780 tokens and are equivalent to $0.113 per image.': '图像输出定价为每百万 Token $30。1K (1024×1024px) 消耗 1120 Token（约 $0.034/张）；2K (2048×2048px) 消耗 1680 Token（约 $0.050/张）；4K (4096×4096px) 消耗 3780 Token（约 $0.113/张）。',
    'Image output is priced at $120 per 1,000,000 tokens. Output images up to 1024x1024px consume 1120 tokens and are equivalent to $0.134 per image.': '图像输出定价为每百万 Token $120。最高 1024×1024px 图像消耗 1120 Token（约 $0.134/张）。',
    'Video and native audio output streams at 720p and 24 fps (240 tokens per frame, 5,760 tokens per second), equivalent to approximately $0.101 per second ($6.07 per 60-second minute, or up to ~$12.12 per 2-minute session). Intermediate Gemini-in-the-loop (GITL) orchestration tokens are absorbed and not billed.': '视频与原生音频输出流为 720p 24 fps（每帧 240 Token，每秒 5,760 Token），约合每秒 $0.101（每 60 秒约 $6.07，2 分钟会话上限约 $12.12）。中间环节的编排 Token 不单独计费。',
    'About $0.07 per second of 720p video (about $0.70 for a 10s clip, $1.04 for a 15s clip)': '720p 视频约每秒 $0.07（10 秒片段约 $0.70，15 秒片段约 $1.04）',
    'Enable Build notifications': '开启构建通知',
    'Disable Build notifications': '关闭构建通知',
    'Enable autocomplete suggestions while typing': '输入时开启自动补全建议',
    'Disable autocomplete suggestions': '关闭自动补全建议',

    // 常用弹窗、子页面与对话操作栏
    'Featured': '精选',
    'All': '全部',
    'Models': '模型',
    'Context window': '上下文窗口',
    'Knowledge cutoff': '知识截止时间',
    'Reset': '重置',
    'Save': '保存',
    'Saved': '已保存',
    'Saving...': '保存中...',
    'Cancel': '取消',
    'Close': '关闭',
    'Confirm': '确认',
    'Delete': '删除',
    'Rename': '重命名',
    'Duplicate': '创建副本',
    'Make a copy': '创建副本',
    'Copy': '复制',
    'Copied': '已复制',
    'Copy as markdown': '复制为 Markdown',
    'Share': '分享',
    'Download': '下载',
    'Export': '导出',
    'Import': '导入',
    'Refresh': '刷新',
    'Retry': '重试',
    'Rerun': '重新运行',
    'Rerun this turn': '重新运行本轮',
    'Branch from here': '从此处创建分支',
    'Good response': '回答很棒',
    'Bad response': '回答不佳',
    'Thoughts': '思考过程',
    'Thinking': '思考中',
    'Thinking...': '思考中...',
    'Expand to view model thoughts': '展开查看模型思考过程',
    'Theme': '主题',
    'Light': '浅色',
    'Dark': '深色',
    'System': '跟随系统',
    'Keyboard shortcuts': '快捷键',
    'Send feedback': '发送反馈',
    'Terms of service': '服务条款',
    'Privacy policy': '隐私政策',
    'My Library': '我的资料库',
    'Name': '名称',
    'Description': '描述',
    'Type': '类型',
    'Updated': '更新时间',
    'Last modified': '最后修改',
    'Actions': '操作',
    'Open in Drive': '在 Google Drive 中打开',
    'API keys': 'API 密钥',
    'Create API key': '创建 API 密钥',
    'Usage & Billing': '用量与计费',
    'Usage': '用量',
    'Billing': '计费',
    'Rate limits': '速率限制',
    'Logs': '日志',
    'Projects': '项目',
    'Free tier': '免费版',
    'Paid tier': '付费版',
    'Preview': '预览',
    'Code': '代码',
    'Deploy': '部署',
    'Remix': '二创模板',
    'Fullscreen': '全屏',
    'Console': '控制台',
    'View code': '查看代码',
    'Apply': '应用',
    'Done': '完成',
    'Back': '返回',
    'Next': '下一步',
    'Previous': '上一步',
    'Search models': '搜索模型',
    'Search prompts': '搜索历史记录',
    'No results found': '未找到匹配结果',
    'Loading...': '加载中...',
    'Sign out': '退出登录',
    'Add': '添加',
    'Remove': '移除',
    'Clear': '清空',
    'Select all': '全选',

    // Google Drive 保存弹窗与对话页界面词条
    'Save your conversations in Google Drive (Recommended)': '将对话保存到 Google Drive（推荐）',
    'Saving in Drive makes it easy to keep your work safe in one place, and easily find past conversations.': '保存到 Google Drive 可将你的记录安全集中存放，方便随时找回历史对话。',
    'Cancel and use Temporary chat': '取消并使用临时对话',
    'Enable Google Drive': '启用 Google Drive',
    'User': '用户',
    'Model': '模型',
    'Thought': '思考过程',
    'Google AI models': 'Google AI 模型',
    'may make mistakes, so double-check outputs.': '可能会出错，请仔细核对输出内容。',
    'Use Arrow Up, Arrow Down, Home, and End to move between turns, Enter to jump to one, and Escape to return to the chat.': '使用方向键上下、Home 和 End 键在对话轮次间切换，按 Enter 跳转，按 Esc 返回对话。',
    'Response ready.': '回复已就绪。',
    'More options': '更多选项',
    'Edit title and description': '编辑标题和描述',
    'Save the prompt before sharing it': '分享前请先保存对话',
    'Enable URL Context': '启用 URL 网页上下文',
    'You provided URL(s), but the URL Context tool is required to access their content. Please enable the URL Context tool and try your request again.': '你提供了网页链接，但需要启用“URL 网页上下文”工具才能读取其中的内容。请先启用该工具后重试。',
    'Display of Search Suggestions is required when using Grounding with Google Search.': '使用 Google Search 联网检索时，按要求需展示搜索建议。',
    'Dismiss': '关闭'
  };

  /** 首页示例提示词（受 translateSamples 开关控制） */
  const SAMPLE_PROMPTS = {
    'Why blue neon signs are not actually neon': '为什么蓝色霓虹灯里装的其实不是氖气',
    "Tour the world's great vintage neon signs": '探索世界各地经典的复古霓虹灯招牌',
    'Spot what goes wrong when apps handle money': '排查应用程序处理金额时容易踩哪些坑',
    'Simulate a phantom traffic jam in JavaScript': '用 JavaScript 模拟“幽灵堵车”现象'
  };

  /** 已知工具名称白名单，用于 Remove <Tool> 正则安全匹配，避免误伤用户附件名称 */
  const KNOWN_TOOL_NAMES = [
    'Grounding with Google Search',
    'Code execution',
    'Function calling',
    'Structured outputs',
    'URL context'
  ];

  /** 动态正则匹配规则 */
  const REGEX = [
    {
      pattern: /^Build with (.+)$/,
      replace: (_, model) => `使用 ${model} 开始构建`
    },
    {
      pattern: /^Remove (.+)$/,
      replace: (_, target) => {
        if (KNOWN_TOOL_NAMES.includes(target) && EXACT[target]) {
          return `移除 ${EXACT[target]}`;
        }
        return null;
      }
    },
    {
      pattern: /^(.+?)\s*\(Template\)$/,
      replace: (full, name) => {
        if (EXACT[full]) return EXACT[full];
        const inner = EXACT[name] || name;
        return `${inner}（模板）`;
      }
    },
    {
      pattern: /^Thought for (\d+(?:\.\d+)?)\s*seconds?$/i,
      replace: (_, sec) => `已思考 ${sec} 秒`
    },
    {
      pattern: /^Thinking for (\d+(?:\.\d+)?)\s*s$/i,
      replace: (_, sec) => `思考中（${sec} 秒）`
    },
    {
      pattern: /^Search\s*\((.+)\)$/,
      replace: (_, shortcut) => `搜索 (${shortcut})`
    },
    {
      pattern: /^Show (\d+) more$/i,
      replace: (_, count) => `展开其余 ${count} 项`
    },
    {
      pattern: /^(\d+) selected$/i,
      replace: (_, count) => `已选 ${count} 项`
    },
    {
      pattern: /^(\d+)\s+seconds?\s+ago$/i,
      replace: (_, n) => `${n} 秒前`
    },
    {
      pattern: /^(\d+)\s+minutes?\s+ago$/i,
      replace: (_, n) => `${n} 分钟前`
    },
    {
      pattern: /^(\d+)\s+hours?\s+ago$/i,
      replace: (_, n) => `${n} 小时前`
    },
    {
      pattern: /^(\d+)\s+days?\s+ago$/i,
      replace: (_, n) => `${n} 天前`
    },
    {
      pattern: /^(\d+)\s+weeks?\s+ago$/i,
      replace: (_, n) => `${n} 周前`
    },
    {
      pattern: /^(\d+)\s+months?\s+ago$/i,
      replace: (_, n) => `${n} 个月前`
    },
    {
      pattern: /^(\d+)\s+years?\s+ago$/i,
      replace: (_, n) => `${n} 年前`
    }
  ];

  const DICT = { EXACT, SAMPLE_PROMPTS, REGEX };

  root.AISTUDIO_ZH_DICT = DICT;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = DICT;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
