# 内容安全与下架

给运营用的操作手册，配合 `/admin` 的「安全与下架」区块。

## 什么时候会出事

本站是匿名可上传的 HTML 托管，所以有人会传钓鱼页。三次真实事件：

| 时间 | 内容 | 形态 | 发现方式 |
|---|---|---|---|
| 2026-11-14 | `36fd3c703d`「EX \| exinc.co」 | 仿冒域名注册商，假 DigiCert 徽章，密码表单提交到 `exinc.co` | Google Search Console「欺骗性网页」告警 |
| 2026-11-18 | `41861a7713`「ATTACHED DOC(2).html」 | 仿 Adobe PDF 在线查看器，收集邮箱/密码/手机号，用 EmailJS 外发、`l2.io` 取 IP | 同上 |
| 2026-12-16 | `b3a9e7acc9`「go3ml.html」 | 无登录框的加载页：从外部 Vercel Blob 拉 PNG，提取 `STEGO_START` 段，base64 + gzip 解码后 `document.write` 钓鱼页 | GSC「欺骗性网页」告警；直接查 GSC 示例网址确认 |

两次都是 **GSC 先发现**。第二次更说明问题：有用户在上传后 1.6 小时就举报了，
但当时的规则是「3 个不同举报人才下架」，所以页面又活了将近一天，直到 Google 报警。

## 现在有四道防线

1. **上传时扫描（最重要）**
   所有 HTML 入口都过同一套规则：网页粘贴、`.html` 文件上传、MCP `upload`、
   文件夹上传（`/s/`，含 MCP `upload_site`）。
   高置信度命中（score ≥ 10：stego/blob 加载器、密码表单外发、EmailJS）立即存成 451
   并告警，上传者仍看到「成功」——不给他调试规则的机会；
   较弱命中（score 7–9，例如品牌词或单一可疑特征）进入 `/admin#pending` 待审核队列，
   由运营预览后决定下架，避免 `Microsoft YaHei` 字体这类误杀。
   文件：`src/moderation.js`、`src/moderation-ops.js`。

2. **举报进入审核队列**
   举报不会直接下架；运营在 `/admin` 预览后决定隐藏或忽略。人工下架写审计日志。

3. **每小时扫描**
   `0 * * * *` 重新扫最近 3 小时的上传（最多 60 个），专门兜住
   「规则是今天才加的、页面是昨天传的」这类漏网，粒度从一天缩到一小时。
   高置信度命中同样自动下架，其余进待审核队列；每次运行写 `sweep_run` 心跳。
   代码：`sweepRecentUploads()`（`src/handlers/monitor.js`）。

4. **人工兜底**
   `/admin` →「安全与下架」。这是运营自己处理的地方，不需要找开发。
   面板底部会显示「最近一次自动巡检」的时间和扫描结果，用来确认守夜任务是活的。

## 收到 GSC「欺骗性网页」后怎么做

1. 打开 <https://openanthropic.com/admin>（用管理员邮箱登录）。
2. 把 GSC 邮件里的链接**整条粘进**「安全与下架」输入框，例如
   `https://openanthropic.com/view/41861a7713`。`/s/<id>/`、`/gallery/<id>`、
   `/abuse?id=` 和纯 ID 都认。
3. 点「立即下架」。确认提示「已下架，全站现在返回 451」。
4. 回 Search Console →「安全问题」→ 申请审核。
5. 待审核期间不要恢复。

下架做的事：`/view/`、`/s/` 返回 451 + noindex；从广场、feed、sitemap 移除
（已发布过的会取消发布）；写一条 `moderation_log` 记录（谁、何时、为什么）。

## 告警推送（可选，需要一次性配置）

默认只有 `/admin` 红色横幅，不推送。要收到聊天推送，把机器人 webhook 存成 secret：

```bash
# 飞书群机器人（推荐）
npx wrangler secret put ALERT_WEBHOOK
# 粘贴 https://open.feishu.cn/open-apis/bot/v2/hook/xxxx

# 企业微信 / Slack 的 webhook 也认，按域名自动选格式
```

配好后这些时刻会推一条消息：上传扫描自动下架、钓鱼举报触发下架、每小时扫描命中。

## 误伤怎么恢复

自动下架是「先下架再复核」，所以可能误伤（比如一个演示页里有密码框 + 表单服务）。
在 `/admin` 的「已下架内容」表里能看到**原因**和**触发者**（`auto:scanner`、
`auto:hourly`、`report:phishing`、管理员邮箱），点「恢复」即可，日志会记一条 restore。

## 审计表

`moderation_log(file_id, action, actor, reason, created_at)`
- `action`: `auto_hide`（扫描）/ `hide`（人工或举报）/ `restore`
- `actor`: `auto:scanner` / `auto:hourly` / `report:phishing` / 管理员邮箱

排查「这个页面什么时候下架的、为什么」查这张表。

## GSC「欺骗性网页」直接处理流程

以后遇到 Google 标记不安全，不再靠扫描猜测，按这个顺序执行：

1. **直接查 GSC**：资源 `https://openanthropic.com/` → 安全问题 → 欺骗性网页，展开「示例网址」，记下 Sample URLs。该属性在 Chrome 登录态下可访问；本机 Chrome 直连超时，需要用可访问 Google 的代理。没有公开 API 时，用 AppleScript 读取当前页或执行页面 JS 取出 DOM/示例网址。
2. **立刻核对线上状态**：对每个示例网址抓 `/view/<id>`，并查 D1 `files` 的 `reported_at / published_at`；已 451 的说明是旧样本，仍 200 或仅被 Cloudflare 403 拦住的都要按新问题处理。
3. **先下架**：对仍可访问的页面立即执行下架（`/admin` 或 D1 更新 `reported_at` 并写 `moderation_log`），确认 D1 状态；Cloudflare 的 `Suspected Phishing` 拦截要等 Google 审核解除，worker 侧仍必须先返回 451。
4. **读样本找根因**：从 R2 读取原始 HTML，确认是哪种壳（密码表单外发 / EmailJS / blob dropper / 隐写加载器 / 其他），不要只修当前 URL。
5. **补规则并防复发**：在 `src/moderation.js` 加可解释规则和测试；高置信度壳（score ≥ 10）在上传和每小时巡检时自动下架，较弱命中才进待审核队列；提交、干净 worktree 测试、部署、推送都有记录。
6. **在 GSC 申请审核**：所有示例 URL 处理完并部署后，在「安全问题」点「申请审核」→ 勾选「所有问题都已修正」→ 写明移除内容与规则修复 → 提交，直到看到「已成功提交请求」。
7. **跟进**：审核通常 1–3 天；之后复查 GSC 与 Google Transparency Report，确认不再显示不安全。不要把爬虫/Cloudflare 拦截当作已修复。
