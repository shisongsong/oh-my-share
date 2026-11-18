# 访问质量：有效 vs 无效

这张表回答一个问题：**这些请求里有多少是人？**

## 为什么要单独做

`site_visits` 里的「浏览量」只统计「不是爬虫、且返回 200 的 HTML」的请求，所以：

- 它不知道总量。被丢掉的请求（curl、python、无头浏览器、非搜索引擎的机器人）从来没被计数，也就无法算出「无效占比」。
- 它把「有浏览器头」当成真人。无头浏览器也会带 `Sec-Fetch-*`，所以这个信号会高估真人。

2026-11-18 的数据就是这个偏差：`site_visits` 显示 456 次浏览，而实际 HTML 请求是 1077 次，
其中形似浏览器的只有 247 次，真正跑了 JS 信标的只有 37 次。

## 四个桶

每个返回 200 的 HTML GET 请求，按下面顺序归入且只归入一个桶：

| kind | 判定 | 含义 |
|---|---|---|
| `selfcheck` | UA 命中 `OhMyShareSeoMonitor/(monitor\|audit\|validate)` | 我们自己的巡检脚本，**永远不算观众** |
| `crawler` | UA 命中爬虫/工具模式（googlebot、bingbot、curl、python-requests…） | 声明自己是机器人的 |
| `real` | `Sec-Fetch-Mode: navigate` **且** 有 `Accept-Language` | 形似真人浏览器 |
| `partial` | 只有其中一个浏览器头 | 待定，通常很小 |
| `scripted` | 以上都不满足 | 无头抓取 / 换了个 Chrome UA 的脚本 |

**无效访问 = scripted + crawler + selfcheck。**

`real` 仍然可能是无头浏览器伪装的，所以还要看第五个数：

| 指标 | 来源 | 为什么可信 |
|---|---|---|
| `reads`（阅读确认） | `page_renders`：页面内 JS 在标签页可见 5 秒或发生滚动后才发信标 | 纯 fetch 不会执行 JS，伪造成本最高 |

`阅读确认 / 有效访问` 就是「形似浏览器的请求里，有多大比例真的渲染了」。

## 数据从哪来、什么时候出

1. **请求时实时计数** → `traffic_flow(day, kind, count)`，每个 HTML GET 一次 upsert。
2. **每天 09:00 巡检**（`0 1 * * *`）把前一天定稿 → `traffic_daily(day, total, real, partial, scripted, crawler, selfcheck, reads, created_at)`，
   并算出近 7 天合计写进日志。
3. **看板** `/admin` →「访问质量」：近 7 天卡片 + 每日表格 + 昨天一行。今天还没定稿时读原始计数。
4. **命令行** `node scripts/seo-report.js --days 7` → 「Traffic quality」段，每日一行 + 合计 + 无效拆分。

## 历史数据的口径（重要）

`traffic_flow` 从 2026-11-18 起才有。更早的日子是用旧表回填的（`scripts/backfill-traffic-flow.sql`）：

```
real      = client_mix.client='browser'
partial   = client_mix.client='browser-partial'
scripted  = client_mix.client='unknown'
crawler   = bot_hits.bot != 'selfcheck'
selfcheck = bot_hits.bot = 'selfcheck'
```

**回填的「无效」是下限**：非搜索引擎的机器人（curl、python、自定义爬虫）当时根本没被计数，
所以历史日子的 total 偏小。2026-11-18 之后是全量精确计数。跨这条线比较时要注意口径变了。

## 怎么读这些数

- **有效占比 20% 左右是正常的**（历史中位数 21%）。这个站点的请求量主要来自爬虫和工具探测。
- **有效占比突然掉到 10% 以下**：多半是有人开始批量抓，或者某个工具在刷；看 `crawler` 和 `scripted` 谁涨了。
- **阅读确认 / 有效访问 掉下来**：说明「形似浏览器」的请求里机器人变多了。
- **selfcheck 涨**：我们自己在跑审计脚本，那天的「浏览」不要当成增长。
- 「浏览量」和「HTML 请求」差 2-4 倍是常态，不要用后者衡量 SEO 成效。
