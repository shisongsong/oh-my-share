export const SEO_SPEC_VERSION = '2026-12-08';

const RULES_EN = [
  'Use one complete single-file HTML document. Keep the visible content and the metadata honest and consistent.',
  'Set <html lang="…"> to the page language using a BCP 47 tag such as en, zh-CN or ja.',
  'Use one unique <title> of about 30–60 characters. Lead with the page topic; do not stuff keywords or repeat the brand.',
  'Add one <meta name="description"> of about 120–160 characters that describes what the page actually contains.',
  'Use exactly one <h1>, then a logical <h2>/<h3> hierarchy. Do not use headings only for visual size.',
  'Add Open Graph and Twitter Card tags: og:title, og:description, og:type, og:url, og:image, twitter:card, twitter:title, twitter:description, twitter:image.',
  'Use {{PUBLIC_URL}} for canonical, og:url and JSON-LD url. After publishing, replace it with the final public URL. Do not point canonical at /view/ or invent a URL.',
  'Add JSON-LD with @type CreativeWork or Article. It must match the visible page: name, headline, description, url, inLanguage, author/publisher and datePublished when known. Do not add fake ratings, reviews, prices, authors or organizations.',
  'Every meaningful image needs descriptive alt text; use absolute HTTPS URLs for images that should render after upload.',
  'Do not use hidden text, cloaking, doorway pages, keyword stuffing, fake structured data, auto-redirects or misleading titles.',
  'For gallery publishing, fill the upload metadata as well: title (30–60 chars), description (120–160 chars) and 3–8 relevant tags. The gallery page uses those fields for its own canonical page, while the uploaded HTML keeps its own head tags.',
];

const RULES_ZH = [
  '输出一个完整的单文件 HTML，页面可见内容与元数据必须真实一致。',
  '用 <html lang="…"> 标明页面语言，例如 en、zh-CN、ja。',
  '使用一个唯一的 <title>，约 30–60 个字符；先写页面主题，不要堆关键词或重复品牌名。',
  '添加一个 <meta name="description">，约 120–160 个字符，准确描述页面内容。',
  '页面只保留一个 <h1>，并使用有逻辑的 <h2>/<h3> 层级；不要为了字号而滥用标题。',
  '补齐 Open Graph 与 Twitter Card：og:title、og:description、og:type、og:url、og:image、twitter:card、twitter:title、twitter:description、twitter:image。',
  'canonical、og:url 和 JSON-LD 的 url 先使用 {{PUBLIC_URL}} 占位；发布后替换为最终公开链接。不要把 canonical 指向 /view/，也不要编造 URL。',
  '添加 CreativeWork 或 Article 的 JSON-LD，内容必须与可见页面一致：name、headline、description、url、inLanguage，已知时再写 author/publisher 和 datePublished。不要伪造评分、评论、价格、作者或组织。',
  '有意义的图片必须有描述性 alt；上传后仍要能显示的图片请使用绝对 HTTPS 地址。',
  '禁止隐藏文字、伪装内容、门页、关键词堆砌、虚假结构化数据、自动跳转和误导性标题。',
  '发布到广场时同时填写上传元数据：title（30–60 字符）、description（120–160 字符）和 3–8 个相关标签。广场页会用这些字段生成自己的规范页，上传的 HTML 保留自己的 head 标签。',
];

function promptFor(origin, lang) {
  const rules = lang === 'zh' ? RULES_ZH : RULES_EN;
  if (lang === 'zh') {
    return `你是负责为 Oh My Share 作品广场准备页面的 SEO 编辑。请只输出一个完整、可直接保存的 HTML 文件，并严格按以下规范处理页面 SEO。

页面主题：{{PAGE_TOPIC}}
目标语言：{{LANG}}
最终公开地址：{{PUBLIC_URL}}
这是发布到 ${origin}/gallery 的单文件作品。

必须满足：
${rules.map((rule, index) => `${index + 1}. ${rule}`).join('\n')}

发布前请检查：
- title 和 description 是否与页面实际内容一致；
- canonical、og:url 和 JSON-LD 的 url 是否使用 {{PUBLIC_URL}} 占位，而不是 /view/ 链接；
- 是否只有一个 H1，标题层级是否连续；
- 图片是否有 alt，外链资源是否使用绝对 HTTPS 地址；
- 是否没有隐藏文字、关键词堆砌、伪造作者或虚假结构化数据；
- 是否把 title、description、tags 填进上传表单，或通过 API/MCP 上传时一并传入。
只输出 HTML，不要输出解释。`;
  }
  return `You are the SEO editor preparing one page for the Oh My Share public gallery. Return only one complete, ready-to-save HTML document that follows this specification exactly.

Page topic: {{PAGE_TOPIC}}
Language: {{LANG}}
Final public URL: {{PUBLIC_URL}}
This is a single-file work published to ${origin}/gallery.

Requirements:
${rules.map((rule, index) => `${index + 1}. ${rule}`).join('\n')}

Before publishing, verify:
- title and description match the visible content;
- canonical, og:url and JSON-LD url use {{PUBLIC_URL}}, never a /view/ URL;
- exactly one H1 and a logical heading hierarchy;
- images have alt text and external assets use absolute HTTPS URLs;
- no hidden text, keyword stuffing, fake authors or fake structured data;
- title, description and tags are filled in the upload form or passed with the API/MCP upload.
Return the HTML only, without commentary.`;
}

export function buildSeoSpec(origin = 'https://openanthropic.com', lang = 'en') {
  const zh = lang === 'zh';
  const rules = zh ? RULES_ZH : RULES_EN;
  return `# Oh My Share Gallery SEO Spec

Version: ${SEO_SPEC_VERSION}
Canonical spec: ${origin}/seo-spec
Agent prompt: ${origin}/api/seo-spec
Machine-readable: ${origin}/api/seo-spec

## Scope

${zh
  ? '这个规范用于用户准备发布到作品广场的 HTML。平台不会自动改写用户内容；平台负责引导、保留标签和提供规范。'
  : 'This spec is for HTML works published to the public gallery. The platform does not rewrite user content; it guides agents, preserves their tags and provides this spec.'}

## What the platform controls

${zh
  ? '- `/gallery/<id>` 是作品的可索引规范页，使用上传字段 title、description、tags 生成页面级元数据和结构化数据。\n- `/view/<id>` 是受沙箱保护的直接查看页，带 noindex。不要把它当作 canonical。\n- 上传 HTML 的 `<head>` 标签会保留；不要与广场页的 canonical 或 robots 冲突。'
  : '- `/gallery/<id>` is the indexable canonical page and uses the upload title, description and tags for its metadata and structured data.\n- `/view/<id>` is the sandboxed direct-view page and is noindex. Do not use it as canonical.\n- The uploaded HTML keeps its own <head> tags. Do not conflict with the gallery canonical or robots.'}

## Required rules

${rules.map((rule, index) => `${index + 1}. ${rule}`).join('\n')}

## Upload metadata

${zh
  ? '- title：30–60 字符，页面主题，不堆关键词。\n- description：120–160 字符，说明页面是什么、能做什么。\n- tags：3–8 个相关标签，使用逗号分隔。'
  : '- title: 30–60 characters, page topic, no keyword stuffing.\n- description: 120–160 characters explaining what the page is and does.\n- tags: 3–8 relevant comma-separated tags.'}

## Agent prompt

${zh
  ? '调用 `get_seo_spec`（MCP）或 GET /api/seo-spec 获取完整提示词。复制给用户自己的 Agent，按规范生成 HTML 后再发布。'
  : 'Call `get_seo_spec` (MCP) or GET /api/seo-spec for the full prompt. Give it to the user’s agent, generate the HTML to spec, then publish.'}

## Prompt template

${promptFor(origin, zh ? 'zh' : 'en')}
`;
}

export function buildSeoPrompt(origin = 'https://openanthropic.com', lang = 'en') {
  return promptFor(origin, lang === 'zh' ? 'zh' : 'en');
}
