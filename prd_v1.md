你说得对：**指标回流要分两层**——
1\)「**帖子外链引流 → 回到落地页**」的**回流分析**；
2\)「**SaaS 自身站点/托管落地页**」的**站内分析**。

下面给你**修正后的终版 PRTRD（聚焦回流/站内分析的设计）**，不写空话，直接把产品与技术方案讲清楚，换人也能落地。

---

# PRTRD（终版）— AI 内容流水线中台（聚焦回流&站内分析）

**版本**：V1.1
**目标**：在 Twitter / Pinterest / Reddit 上跑通**图文**内容的生成与分发，并以**双层指标系统**完成回流与站内分析：

* 外链点击与到站（回流）；
* 落地页行为与转化（站内）。

---

## 1. 覆盖范围与边界

* **平台（首批）**：Twitter(X)、Pinterest、Reddit（仅图文；视频二期）。
* **分发方式**：手动发布（通过「发布助手页 / Share Page」）。
* **指标来源**：

  * **回流层**：Bitly（短链点击）、GA4（会话/到站）、平台 API（展示/互动）。
  * **站内层**：GA4（落地页/自身网站行为）；可选内置事件采集（后备）。
* **合规**：默认用 oEmbed/OpenGraph/官方 API；不对外提供通用爬虫。

---

## 2. 核心用例（Use Cases）

1. **导入话题（URL/文本）** → 抓取标题/摘要/封面 → **Idea**
2. **生成内容** → 文案多版本 + 图像多尺寸 → **Bundle**
3. **平台适配** → 约束校验（字数/尺寸/外链） → **Channel Pack**
4. **分发（移动端）** → 打开 **Share Page**：一键复制 Caption、保存图片、复制短链、跳 App 发布
5. **发布记录** → 填 `post_url`（或平台 API 自动匹配）
6. **回流层采集**

   * 短链点击（Bitly）
   * 到站会话（GA4，落地页触发）
   * 平台公开指标（X/Reddit…）
7. **站内层分析**（落地页/自身网站）

   * 访问、停留、点击、订阅/下载/跳转等转化
8. **仪表盘复盘** → 按平台/模板/文案版本对比：点击、会话、互动、转化

---

## 3. 回流 & 站内分析：产品设计

### 3.1 项目级「落地目标」与「分析模式」

每个 **Project** 必须明确两件事：

* **落地目标（Landing Destination）**：

  * **外部 URL**（用户自己的站点/文章/活动页），或
  * **托管 LinkHub**（系统为该项目生成的引导页，带项目介绍、多链接、订阅入口）。
* **分析模式（Analytics Mode）**：

  * **“使用我的 GA4”**：用户提供 GA4 Measurement ID（必填）与 API Secret（可选，用于服务器端事件）。
  * **“使用系统内置分析”**（后备）：若用户没有 GA4，系统以轻量事件表记录页面浏览/按钮点击（精度低于 GA4，仅用于兜底）。

> 约束：没有“落地目标”，**禁止**生成可发布的 Pack（否则无法回流分析）。

### 3.2 Share Page（发布助手页）

* 对每个 **Channel Pack** 生成一个私有 Share Page（带短期签名/密码）：

  * 复制 Caption / Hashtags
  * 保存图片（逐张）
  * 复制**短链**（已带 UTM）
  * 一键跳转目标平台 App
  * “我已发布”→ 回填 `post_url`

### 3.3 UTM 与短链

* 生成规则：

  ```
  landing_url
   + ?utm_source=<platform>
   + &utm_medium=social
   + &utm_campaign=<project_slug>
   + &utm_content=<pack_id>
  ```
* 短链：Bitly API 生成 `short_url`；保存在 `packs.short_url`。
* 允许自定义 **tracking domain**（Bitly 里的自定义域），优先使用。

### 3.4 GA4 接入（两种着陆形态）

* **外部 URL（用户站）**：

  * 用户在自己网站已接入 GA4。
  * 我们仅负责**UTM 标注**与**短链**；会话在用户站的 GA4 里产生。
  * 仪表盘读取**汇总指标**：通过 GA4 Measurement Protocol（需 API Secret）或用户手动授权读取；若无法读取，则只展示 Bitly 点击（回流层）与平台指标。

* **托管 LinkHub（系统页）**：

  * 我们在 LinkHub 页面**自动植入** GA4（使用用户提供的 Measurement ID；若没有则使用系统内置 ID 并在仪表盘做“仅系统口径”的标记）。
  * 事件与参数（见 3.5）。

> 结论：**不管用户是否有自己网站**，平台都能给出“回流层”（短链点击）与“站内层”（会话/转化）的可计算口径。
> 没有自己网站 → 用托管 LinkHub；
> 有网站但不接 GA4 → 仅回流层 + 平台指标；
> 有网站且接 GA4 → 两层都有。

### 3.5 事件与口径（统一定义）

* **回流层**

  * `bitly_clicks`：短链点击（可能包含机器人/预加载）
  * `ga4_sessions`：落地页会话（来自 GA4，真实性更高）

* **站内层（LinkHub 或外部 URL 上的 GA4）**

  * `page_view`（含 UTM 维度）
  * `session_start`
  * `cta_click`（按钮点击，如“下载/订阅/跳转”）
  * `conversion`（项目自定义转化事件，如 `subscribe`、`signup`、`purchase` 等）

* **平台层**（能拉就拉）

  * X：`impressions/likes/reposts/replies`
  * Reddit：`score/upvotes/comments`
  * Pinterest：`impressions/outbound_clicks/saves`（待审核开通）

### 3.6 仪表盘视图

* 时间维度：7/14/28 天
* 视图：

  * **回流趋势**：Bitly vs GA4 Sessions
  * **平台表现**：曝光/互动（按平台）
  * **模板/文案胜率**：按 `ga4_sessions`（优先）或 `bitly_clicks`（兜底）排序
  * **站内转化**：LinkHub/站点上的 `cta_click` / `conversion`（若无 GA4 则为空）
* 维度：平台、项目、模板、文案版本、Pack

---

## 4. 平台适配与分发

### 4.1 适配器（Adapter）

* 约束（入库，可热更新）：

  * Twitter：≤250 字符，最多 4 图，外链可选（可生成“无外链版”）。
  * Pinterest：标题 ≤100、描述 ≤500、图像 2:3、**强外链**。
  * Reddit：subreddit 选择；支持 text/link 两种；部分禁外链（UI 警告）。
* 输出：`Pack`（caption/hashtags/selected\_assets/short\_url/html\_preview/violations\[]）。
* 预览：HTML 卡片（在 Share Page 中渲染）。

### 4.2 分发（移动端优先）

* 不用 zip；**Share Page** 完成所有移动操作。
* 桌面端需要批量素材时再提供 zip 下载（次要路径）。

---

## 5. 数据模型（简化、含配置）

**projects**

* `id, name, persona_json, project_slug, landing_mode ('external'|'linkhub'), landing_base_url?, linkhub_slug?, analytics_mode ('user_ga4'|'system_builtin'), ga4_measurement_id?, ga4_api_secret?`

**ideas**

* `id, project_id, title, source_url, meta_json, status('new'|'generated'|'published')`

**bundles**

* `id, project_id, idea_id, status('draft'|'ready')`

**assets**

* `id, bundle_id, kind('copy'|'image'), variant_no, body, file_path?, meta_json`

  * `meta_json`：生成 prompt、模型、尺寸、hash 指纹

**packs**

* `id, bundle_id, platform_code, caption, hashtags[], selected_asset_ids[], landing_url, utm_json, short_url, post_url?, status('ready'|'published'), violations[]`

**metrics\_daily**

* `id, pack_id, date, impressions, likes, comments, shares, saves, follows, bitly_clicks, ga4_sessions, conversions?`

> 说明：
>
> * `landing_mode` 决定用 `landing_base_url`（外部站点）还是 `linkhub_slug`（托管页）。
> * GA4/Bitly 配置挂在 `projects`（也可上移到 org 级别做默认值）。

---

## 6. 技术实施方案（不贴代码，给清单）

### 6.1 前端（Next.js, Vercel）

* 页面：Projects（配置落地/分析）、Ideas、Bundles、Packs、Share Page、Dashboard
* 状态：Supabase（anon key + RLS）
* 图表：Recharts（单图/单色），按上面口径展示
* UI: shadcn/ui

### 6.2 后端（Vercel Edge Functions）

* `/ingest/url`：oEmbed/OG 抓取
* `/factory/generate`：LLM 文案 + 图像（多尺寸）
* `/adapter/build`：约束校验 + Pack 生成 + HTML 预览
* `/share/<pack_id>`：Share Page 渲染（短期签名/密码）
* `/metrics/bitly_sync`：按 `short_url` 拉累计/增量点击
* `/metrics/platform_sync`：

  * X：付费 token 时启用
  * Reddit：免费
  * Pinterest：待审批
* `/metrics/ga4_collect`（可选）：接收 LinkHub 上的转化事件的服务器转发（需 API Secret）；或仅客户端上报
* `cron`：每日 1–4 次，bitly + 平台同步 + 物化视图刷新

### 6.3 GA4 集成方式

* **外部 URL**：用户在自己站点装 GA4；我们只负责 UTM/短链。若用户提供 API Secret，则服务器端可补发 Measurement Protocol 事件（如出站/跳转确认）。
* **LinkHub 托管页**：

  * 若 `analytics_mode = user_ga4`：注入用户的 Measurement ID。
  * 若 `system_builtin`：注入系统 ID（仪表盘标注“系统口径”）。
  * 事件命名与参数按 3.5 定义。

### 6.4 Bitly 集成

* 项目级存 `bitly_access_token` 与可选 `group_guid`/自定义域。
* 短链生成在 Pack 阶段完成；`metrics/bitly_sync` 负责拉点击。

### 6.5 权限与隔离（最小化）

* Auth：Google OAuth；默认单 org（你）
* RLS：所有表 `org_id` 限制；MVP 只有 `owner` 角色
* Service Role Key：仅 Edge Functions 使用；前端一律 anon key

---

## 7. 仪表盘口径与视图（开发指引）

* 指标优先级：`ga4_sessions` > `bitly_clicks`（显示两条线，明确口径差异）
* 平台层：若不可拉 API，视图隐藏对应条目
* 排序：默认按 `ga4_sessions` 排序（最近 14 天）
* 维度筛选：平台、项目、模板、文案、时间窗
* 物化视图：

  * `mv_sessions_by_pack (pack_id, date, ga4_sessions, bitly_clicks)`
  * `mv_platform_metrics_by_pack (pack_id, date, impressions, engagements)`
  * 每小时刷新，仪表盘查询只打 mv

---

## 8. 实施排期（7 天）

* **D1**：表/配置/RLS/Projects 配置面板（落地/分析/Bitly/平台 token）
* **D2**：ingest + Ideas；Factory 文案多版
* **D3**：图像多尺寸 + Bundles 视图
* **D4**：Adapter 约束 + Pack 预览 + 短链
* **D5**：Share Page（移动端）+ LinkHub（托管页，内置 GA 注入）
* **D6**：Bitly 同步 + Reddit 指标拉取 + （若有）X token 开关
* **D7**：仪表盘（回流/站内/平台三层）+ 跑通 10 条内容与回流

---

## 9. 关键产品决策（便于评审）

* **必须有落地目标**：无 URL 或 LinkHub 不允许发布 Pack。
* **双模式分析**：优先用用户 GA4；没 GA4 用系统口径（清晰标注）。
* **移动优先分发**：Share Page 代替 zip；桌面批量仅作备选。
* **平台指标“能拉就拉”**：权限不到位不阻断闭环（Bitly+GA4 足以复盘）。
* **约束存表可热更**：平台规则更新不改代码。
* **无视频的一期**：先把图文打穿，视频留二期。

---

这版把\*\*你关心的“我们自己的 SaaS 怎么接 GA / 是否提供落地页 / 指标到底回到哪里”\*\*完整拆清楚：

* 有网站：用你的 GA4；
* 没网站：用我们托管的 LinkHub（也能用你的 GA4）；
* 无 GA4：用系统口径兜底（但会标注）。
  **回流层**靠 Bitly+UTM+GA4，**站内层**靠落地页的 GA4 事件；仪表盘把三层指标并列展示、明确口径差异。

页面总览
  
  - Ideas: 三栏导入卡片（URL / Text / Image）+ 想法卡片列表 + “配置并生成”面板。
  - Bundles: 展示每个想法生成的内容包（文案/图片资产）+ “生成渠道包”与“前往发布”。
  - Publish: 发布助手，按项目/平台/状态过滤 Packs，复制短链与文案，记录发布链接。
  - Dashboard: 渐变背景+卡片式分析视图（趋势、平台、内容表现），后续接通真实数据。
  - Settings: 项目级配置（落地/GA4/Bitly）与“生成策略（项目默认）”。
  
  导入与想法（Ideas）
  
  - 导入入口（统一卡片样式、统一 padding）:
      - URL: 调用 /api/ingest/url 抓取 oEmbed/OG 基础信息（title/description/image/provider/icon/embed_html）。
      - Text: 调用 /api/ingest/text，存储原文摘要为 meta.summary（不生成内容）。
      - Image: 调用 /api/ingest/image，存储图片 URL 与可选说明。
  - 想法卡片: 封面图、标题、摘要/描述（2–3 行）、域名/提供方/作者、所属项目、创建时间。
  - 生成前置: 点击“配置并生成”打开面板，设定文案版本数、语气、附加提示、图片尺寸；可勾选“自动创建渠道包（选择平台）”。
  
  生成与内容包（Bundles）
  
  - 生成 API：/api/factory/generate 使用项目默认策略（persona_json：tone/copy_versions/extra_prompt/image_sizes），可被面板参数覆盖；写入 bundles.org_id 与资产。
  - 内容包页面：展示 copy/image 资产；支持本地编辑/保存；按钮“生成渠道包”调用 /api/adapter/build。
  
  发布助手（Publish）
  
  - 列表展示 Packs（含短链、状态、平台徽标）；支持复制短链/文案、打开分享页、标记已发布（填写 post_url）。
  - 过滤器：项目、平台、状态、搜索。
  
  数据分析（Dashboard）
  
  - 目标：显示 7/14/28 天回流趋势（优先 GA4 sessions，兜底 bitly_clicks）、平台表现、内容模板胜率、站内转化。
  - 当前：样式与布局已统一，后端指标将通过定时任务接入。
  
  项目配置（Settings）
  
  - 基础：落地目标（外部 URL 或 LinkHub）、分析模式（优先 GA4，缺省系统）、Bitly（token/自定义域）。
  - 生成策略（项目默认）：语气、文案版本数、附加提示、默认图片尺寸、默认平台，存于 persona_json。
  
  动线与约束
  
  - 动线：导入想法 → 管理 Bundles → 生成 Packs（发布助手） → 数据分析复盘。
  - 约束：无落地目标禁止生成 Pack；UTM 规则固定；平台规则（字数/外链/比例）在构建阶段校验并返回跳过原因。
  
  技术要点
  
  - 路由处理：Next.js Route Handlers（Node runtime），路径别名 @/*。
  - 安全与多租户：所有写入包含 org_id；前端 anon key + RLS，服务端 service_role。
  - UTM 与短链：Pack 阶段生成 UTM，随后用项目 Bitly token 生成短链（可用自定义域）。
  - UI 统一：Castra 渐变背景、圆角卡片、软阴影、统一按钮与间距，移动端优先。