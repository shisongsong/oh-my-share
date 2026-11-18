# 内容安全与下架

给运营用的操作手册，配合 `/admin` 的「安全与下架」区块。

## 什么时候会出事

本站是匿名可上传的 HTML 托管，所以有人会传钓鱼页。两次真实事件：

| 时间 | 内容 | 形态 | 发现方式 |
|---|---|---|---|
| 2026-11-14 | `36fd3c703d`「EX \| exinc.co」 | 仿冒域名注册商，假 DigiCert 徽章，密码表单提交到 `exinc.co` | Google Search Console「欺骗性网页」告警 |
| 2026-11-18 | `41861a7713`「ATTACHED DOC(2).html」 | 仿 Adobe PDF 在线查看器，收集邮箱/密码/手机号，用 EmailJS 外发、`l2.io` 取 IP | 同上 |

两次都是 **GSC 先发现**。第二次更说明问题：有用户在上传后 1.6 小时就举报了，
但当时的规则是「3 个不同举报人才下架」，所以页面又活了将近一天，直到 Google 报警。

## 现在有四道防线

1. **上传时扫描（最重要）**
   所有 HTML 入口都过同一套规则：网页粘贴、`.html` 文件上传、MCP `upload`、
   文件夹上传（`/s/`，含 MCP `upload_site`）。
   命中就存成 451（下架状态），上传者仍看到「成功」——不给他调试规则的机会。
   文件：`src/moderation.js`。

2. **举报即复核**
   举报原因选「钓鱼 / 仿冒 / 诈骗」时，服务端会立刻重读该页内容再扫一次：
   扫到就**马上**下架并告警，不用等第二个举报人。
   同一页第二个钓鱼举报也会直接下架（扫描不出但人眼确认的情况）。

3. **每小时扫描**
   `0 * * * *` 重新扫最近 3 小时的上传（最多 60 个），专门兜住
   「规则是今天才加的、页面是昨天传的」这类漏网，粒度从一天缩到一小时。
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
