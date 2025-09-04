Castra PRTRD V1.1（聚焦回流/站内分析，移动端适配，supabase-dev ref: mpvlqbfjgqjrcrkoexhx）

目标：跑通 X/Pinterest/Reddit 图文分发，建立双层指标
1 回流：外链点击/到站（Bitly+GA4+平台API）
2 站内：落地页行为/转化（GA4 或兜底事件）

核心用例：导入话题→生成文案/图像→适配→分发(Share Page)→发布记录→回流采集→站内分析→仪表盘复盘

设计：

Project 必须有落地目标（外部URL或托管LinkHub）

分析模式：用户GA4优先，缺省用系统内置分析

无落地目标禁止生成 Pack

Share Page：复制文案/图片/短链/跳转→填 post_url

UTM 规则：utm_source 平台 / utm_medium social / utm_campaign 项目 / utm_content pack

Bitly 生成短链，支持自定义域

GA4：外部站点用户自装；LinkHub 自动注入 Measurement ID（无则系统ID）

事件：回流 bitly_clicks ga4_sessions；站内 page_view session_start cta_click conversion；平台层拉取 X/Reddit/Pinterest 指标

仪表盘：7/14/28d，显示回流趋势、平台表现、文案/模板胜率、站内转化；维度=平台 项目 模板 文案 Pack

平台适配：

X ≤250字/4图/外链可选

Pinterest 标题100 描述500 图2:3 强外链

Reddit 支持 text/link，部分禁外链
输出 Pack=caption hashtags assets short_url html_preview violations

数据模型：projects ideas bundles assets packs metrics_daily；GA4/Bitly 配置挂 projects；RLS 基于 org_id

技术实施：

前端 Next.js+Vercel+Supabase+Recharts+shadcn/ui

后端 Vercel Route Handlers+Cron：
ingest/url 抓元信息
factory/generate 调 LLM/GI
adapter/build 校验+Pack+Bitly
share/[packId] 渲染Share Page
metrics/bitly_sync+platform_sync 定时同步
metrics/ga4_collect 转发事件

GA4：外部URL仅UTM/短链；LinkHub 注入ID

Bitly：项目级token，短链生成在Pack阶段，cron同步

权限：前端 anon key+RLS；后端 service_role

仪表盘实现：优先 ga4_sessions，次 bitly_clicks；显示双线，排序按14天 sessions

排期7天：D1 schema+配置；D2 ingest+Ideas；D3 图像+Bundles；D4 Adapter+短链；D5 Share Page+LinkHub；D6 指标同步；D7 仪表盘打通10条

关键决策：必须有落地目标；GA4优先，缺省系统；移动优先分发；能拉就拉平台指标；约束可热更；一期图文，视频二期

Castra 设计风格：品牌蓝紫渐变，灰辅色，绿强调；简约留白、圆角阴影、渐变动画；Hero 渐变背景+徽章；卡片统一；按钮主深灰，次outline；移动端优先响应式；动画统一

Supabase 开发规范修复：

不要在 API 跑 SQL，全部走迁移

本地→云 dev→prod 两套项目，CLI 生成 migration + db push

引入 org_members(org_id,user_id,role)，统一 RLS 判断；MVP 可用 organizations.owner_user_id 快速走

登录回调：若无 org_members，自动建 org+成员+默认 project

/api/projects 改基于 membership 查询

Storage: assets bucket，RLS 限 org

RLS 示例：
exists(select 1 from org_members m where m.org_id=row.org_id and m.user_id=auth.uid())

Vercel 后端：Next.js API 路由，文件加 export const runtime='nodejs' 保证能用 Node 库/env；Cron 配置 vercel.json 定时跑 metrics