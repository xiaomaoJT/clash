# xiaomao-clash

<div align="center">

**🇨🇳 [中文](#chinese) · 🇺🇸 [English](#english)**

</div>

<a id="chinese"></a>

## 中文

用于 XiaoMao_Clash 自定义配置生成。

**当前版本：XMC@4.13 · 交互修正版** · 更新于 2026 年 12 月 07 日

![XMC 更新概览与功能全景](./docs/update-overview.png)

> 静态快照 / 在线更新双模式 · Cloudflare Workers 订阅中转 · 节点过滤与规则补丁免脚本

---

##### 🎟 XiaoMao频道 · 群组

<div align="center">
<a href="https://t.me/xiaomaoJT" target="_blank">
<img src=https://img.shields.io/badge/Telegram-XiaoMao频道-blue alt=github style="margin-bottom: 5px;" />
</a>
<a href="https://t.me/hSuMjrQppKE5MWU9" target="_blank">
<img src=https://img.shields.io/badge/Telegram-XiaoMao%E7%BE%A4%E8%81%8A-red alt=github style="margin-bottom: 5px;" />
</a>
<a href="https://t.me/Xiao_MaoMao_bot" target="_blank">
<img src=https://img.shields.io/badge/Robot-XiaoMaoBot-orange alt=github style="margin-bottom: 5px;" />
</a>
<a href="https://github.com/xiaomaoJT/xiaomaoJT/blob/main/photo/qrcode.jpg?raw=true" target="_blank">
<img src=https://img.shields.io/badge/WeChat-小帽集团-green alt=github style="margin-bottom: 5px;" />
</a>
</div>

---

#### 线上体验地址：[xiaomao-clash](https://xiaomao-clash.pages.dev/)

> 访问量：站点托管在 **Cloudflare Pages 免费版**，静态资源请求与带宽**不限量**，可放心分享给他人，不会有流量费用或因访问量过大而停服。订阅地址与节点数据只在你的浏览器本地处理，不会上传到服务器。若访问异常，先关闭系统代理或换网络重试；也可直接下载本仓库，解压后用浏览器打开 `xiaomao-clash/index.html`（或将 `index.html` 拖至浏览器标签栏）——成品无需构建、无需安装 Node.js，支持本地离线访问；页面空白请换用 Chrome 等新版浏览器。

> 免费额度参考：静态请求 / 带宽不限量；每月 500 次构建（同时 1 个，单次 20 分钟）；每站最多 20,000 个文件、单文件 25 MiB；每账号 100 个项目、每项目 100 个自定义域名。XMC 只用静态托管，不跑 Pages Functions，因此不受 Workers 每日 10 万次请求的限制。

#### 🔒 分享边界（重要）

- ✅ **在线生成器地址可以放心分享**：`https://xiaomao-clash.pages.dev/` 是纯静态页面，订阅链接与配置只在浏览器本地处理，不会上传到服务器。
- ⚠️ **Worker 订阅地址不要公开发布**：它返回的 YAML 里含 `proxy-providers.url`（带机场订阅 token），拿到订阅地址的人即可提取并复用你的机场链接，可能触发限速或共享封禁。给朋友用请让对方填自己的机场订阅，不要把自己的订阅地址发到群里。
- ⚠️ **粘贴订阅链接时别信任第三方 CORS 代理**：纯静态页面解析订阅需自备 CORS 代理前缀，填了不明代理等于把订阅链接交给对方。推荐改用「上传配置文件」，或本地 `npm run serve` 走内置代理。
- 🔑 **token 一旦外泄**：立即去机场后台重置订阅链接；Worker 管理令牌用 `wrangler secret put ADMIN_TOKEN` 重设。未设置令牌时写接口已禁用（返回 401），这是刻意的安全默认值。

---

#### ✨ 为什么需要 XMC@4.2

早期生成的配置以「本地文件」导入客户端，于是**没有同步按钮、节点是静态快照、看不到流量与到期**——这不是三个 bug，而是一个根因：配置缺少「订阅身份」。

- 同步按钮由**配置加入客户端的方式**决定：订阅 URL 才有，本地文件没有；
- 流量数字来自机场订阅响应的 `subscription-userinfo` 头（upload / download / total / expire），**根本不在 YAML 里**；
- 静态托管到 GitHub raw/Gist 只能解锁同步，响应头是 GitHub 的，流量依然空白。

XMC@4.2 用「双模式 + Workers 中转」一次性解决：生成器产出带 `proxy-providers` 的配置，Worker 把它包装成真正的订阅地址，透传机场流量头。

---

#### 🚀 XMC@4.2 核心能力

| 能力 | 说明 |
|---|---|
| 🔁 **静态快照 / 在线更新双模式** | 静态模式保留老用法（节点展开、前端改名/分组）；在线模式节点由 `proxy-providers` 运行时拉取，机场增删节点自动同步，一次生成长期可用 |
| ☁️ **Cloudflare Workers 订阅中转** | 配置以订阅 URL 加入客户端 → 获得「同步」；Worker 透传 `subscription-userinfo` → 流量/到期正常显示。取流量头用的 `subUrl` 只存 KV，但 YAML 正文的 `proxy-providers.url` 仍指向机场订阅（含 token）并会下发给客户端，**订阅地址不可公开分享** |
| 🛠️ **策略组修复与补齐** | 修复「移除后无法加回」；支持 fallback 故障转移、load-balance 负载均衡、ssid 场景切换；测速地址/间隔/容差/超时可配置 |
| ⚡ **功能型策略组（步骤2可勾选）** | 故障转移(fallback)、负载均衡(load-balance)，独立于地区分组按内核能力处理节点（手动选择、自动选择分别由内置「🎲S.手动选择」「🏳️‍🌈U.全部节点」覆盖，不再重复）；链式转发请用节点级 `dialer-proxy`，新版内核已移除 relay 组 |
| 🎬 **特殊用途策略组（步骤2可勾选）** | 流媒体、AI服务、下载加速、电报、游戏，配合规则集目标绑定实现按用途分流 |
| 🎯 **规则集勾选 + 目标绑定** | 9 个规则集可单独启停，每条 `RULE-SET` 的落点策略组可下拉选择；CDN 前缀默认 `cdn.jsdmirror.com`，支持自定义。GitHub / Google 规则集与策略组均默认不启用，勾选对应规则集时自动恢复策略组 |
| 🧩 **自定义混合策略组（XMC@4.2 / 4.11 增强）** | 自由命名 + 选类型（手动/自动/故障转移/负载均衡），成员可混合「策略组 + 具体节点 + DIRECT/REJECT」，例如全部节点 + 香港策略 + 日本策略拼成一个新组；静态/在线双模式均支持。4.11 起自动型组会把成员策略组展开为组内全部节点，直接择优，无需先进策略组手动选节点 |
| 🔕 **在线更新可关闭自动拉取（XMC@4.2）** | provider 的 `interval` 可置 0，仅首次加载拉取，之后靠客户端手动更新 |
| 🗑️ **所有策略组可移除/恢复（XMC@4.2）** | 不再局限于 GitHub/谷歌组，任意策略组都能移除并从「已移除」区恢复；自动清理组内引用与规则目标，避免配置校验失败 |
| ⚙️ **高级网络配置** | 端口 / 允许局域网 / 模式 / 外部控制 / Secret、DNS nameserver 与 fake-ip-filter、TUN 与 Sniffer 均可覆盖；每项附带中文说明，label 不再换行 |
| 📝 **书写格式与链接解析** | 生成时可选 Clash / FLClash（行内 flow）格式；第一步支持粘贴订阅链接直接解析 |
| 🧩 **节点过滤与规则补丁（XMC@4.3）** | 不用写脚本：按节点名关键词/正则「仅保留 / 排除」，静态模式裁剪节点列表、在线模式并入 provider 过滤条件；自定义规则每行一条，可插入规则集前 / GEOIP 前 / MATCH 前 / 最前 / 最后 |
| 🖱️ **交互优化** | 策略组拖动排序（边缘自动滚动）+ 简略视图快速排序（点选交换 / ‹ › 微调）；步骤条可点可回退、亮色 UI、节点名自定义；4.4 统一控件规格；4.7 配置预览可视化查看节点 / 策略组 / 规则 / 来源，自动更新间隔显示小时换算；4.8 全球策略自动纳入全部策略组；4.9 移除与内置组重复的「自动选择」；4.10 移除新版内核已废弃的 relay 链式代理组；4.11 自动型自定义组展开成员策略组的全部节点；4.12 GitHub/Google 策略组默认进入「已移除」区，勾选对应规则集时自动恢复；4.13 地区组默认排序香港/日本置顶，「重新开始」彻底清空所有表单字段 |

---

#### ☁️ 订阅中转部署（可选，用于恢复同步与流量显示）

`workers/` 目录提供一个零依赖的 Cloudflare Worker：读取 KV 中的配置 YAML，拉取机场订阅并透传流量头，对客户端伪装成一个标准订阅源。详细步骤见 [`workers/README.md`](./workers/README.md)。

```bash
npm i -g wrangler && wrangler login
cd workers
wrangler kv namespace create CONFIGS          # 把 id 填进 wrangler.toml
wrangler secret put ADMIN_TOKEN               # 设置管理令牌
wrangler deploy
```

部署后把 `https://<你的worker>.workers.dev/<key>` 当作订阅地址加入客户端即可。

---

#### 🔧 源码与本地开发

源码集中在 `source/` 目录，与 `xiaomao-clash/`（成品）平级。想自行构建或二次开发，先进入 `source/`：

```bash
cd source

# 1. 安装依赖（首次或依赖变更时）
npm install

# 2. 本地开发预览（默认 http://localhost:5555）
npm run serve
#   · 打开后第一步即可粘贴「订阅链接」直接解析
#   · 订阅解析由 devServer 内置的 /sub-fetch 代理完成，需在本机 npm run serve 下使用

# 3. 构建静态站点（构建产物输出到仓库根目录的 xiaomao-clash/）
npm run build
```

> **直接下载使用**：不需要装 Node、不需要构建。下载 / 解压本仓库后，直接用浏览器打开 `xiaomao-clash/index.html`（或把该文件拖进浏览器标签页）即可离线使用。仅部署成品时只需上传 `xiaomao-clash/` 这一个文件夹。

> **关于订阅链接解析的说明**
> 机场订阅接口通常不返回跨域头（Access-Control-Allow-Origin），浏览器在「纯静态部署」场景下无法直接跨域拉取。
> - 本地开发：`npm run serve` 已内置 `/sub-fetch` 代理，可直接解析；
> - 纯静态部署：可在页面「高级设置」中填写自备的 CORS 代理前缀，或改用「上传配置文件」方式；
> - 想让配置获得订阅身份与流量显示：使用上节的 Workers 中转。

> Node 版本：`node-ipc` 已升级至 9.2.10（engines 支持到 Node 25），不再局限于 Node 19。

---

#### 📚 文档与模板

- [更新日志](./docs/UPDATE.md)
- [更新概览图](./docs/update-overview.png)
- [配置模板与说明](./yaml/)
- [Workers 部署文档](./workers/README.md)
- [使用许可（个人非商业）](./LICENSE)

---

#### 懒人配置：[🏖 **XiaoMao_Clash 配置 - 科学网**](https://raw.githubusercontent.com/xiaomaoJT/clash/main/yaml/Clash_XiaoMao.yaml)

#### 懒人配置：[🏖 **XiaoMao_Clash 配置 - 国内网**](https://raw.githubusercontent.com/xiaomaoJT/clash/main/yaml/Clash_Cdn_XiaoMao.yaml)

---

#### 成品 xiaomao-clash：下载后直接用浏览器打开，无需构建 / 无需联网

`xiaomao-clash/` 是已打包好的静态站点。把整个仓库下载解压后，双击 `xiaomao-clash/index.html`（或将 `index.html` 拖入浏览器标签页）即可使用，纯本地离线打开，无需安装 Node.js、无需执行任何命令。

- 服务器：把 `xiaomao-clash/` 整个文件夹上传到任意静态空间，访问 `xxxx/xiaomao-clash/index.html`
- 本地：`file:///xxxxx/xiaomao-clash/index.html`
- 需要改源码时：`cd source && npm install && npm run build`，产物会重新生成到根目录的 `xiaomao-clash/`

---

#### 有问题请于此仓库提交 Issues。

---

##### 🎟 Github Stats

<div align="left">
<img src="https://github-readme-stats.vercel.app/api?username=xiaomaoJT&show_icons=true&count_private=true&hide_border=true" align="center" style="height:180px;" />
</div>

---

##### 🎟 Visitor Counter

<div align="left">
<img src="https://komarev.com/ghpvc/?username=xiaomaoJT&&style=flat-square" align="center" />
</div>

---

#### 🎟 ***声明***

- 此项目中仅用于学习研究，不保证其合法性、准确性、有效性，请根据情况自行判断，本人对此不承担任何保证责任。
- 由于此脚本仅用于学习研究，您必须在下载后 24 小时内将所有内容从您的计算机或手机或任何存储设备中完全删除，若违反规定引起任何事件本人对此均不负责。
- 请勿将此脚本用于任何商业或非法目的，若违反规定请自行对此负责。
- 此脚本涉及应用与本人无关，本人对因此引起的任何隐私泄漏或其他后果不承担任何责任。
- 本人对任何脚本引发的问题概不负责，包括但不限于由脚本错误引起的任何损失和损害。
- 如果任何单位或个人认为此脚本可能涉嫌侵犯其权利，应及时通知并提供身份证明，所有权证明，我将在收到认证文件确认后删除此脚本。
- 所有直接或间接使用、查看此脚本的人均应该仔细阅读此声明。本人保留随时更改或补充此声明的权利。一旦您使用或复制了此脚本，即视为您已接受此免责声明。

---
---

<a id="english"></a>

## English

<div align="center">

**🇨🇳 [中文](#chinese) · 🇺🇸 [English](#english)**

</div>

A config generator for XiaoMao_Clash.

**Current version: XMC@4.13 · UX Fixes Edition** · Updated 2026-12-07

![XMC update overview](./docs/update-overview.png)

> Static snapshot / online update dual modes · Cloudflare Workers subscription relay · Node filtering and rule patches without scripts

---

##### 🎟 XiaoMao Channel · Groups

<div align="center">
<a href="https://t.me/xiaomaoJT" target="_blank">
<img src=https://img.shields.io/badge/Telegram-XiaoMaoChannel-blue alt=github style="margin-bottom: 5px;" />
</a>
<a href="https://t.me/hSuMjrQppKE5MWU9" target="_blank">
<img src=https://img.shields.io/badge/Telegram-XiaoMaoChat-red alt=github style="margin-bottom: 5px;" />
</a>
<a href="https://t.me/Xiao_MaoMao_bot" target="_blank">
<img src=https://img.shields.io/badge/Robot-XiaoMaoBot-orange alt=github style="margin-bottom: 5px;" />
</a>
<a href="https://github.com/xiaomaoJT/xiaomaoJT/blob/main/photo/qrcode.jpg?raw=true" target="_blank">
<img src=https://img.shields.io/badge/WeChat-XiaoMaoGroup-green alt=github style="margin-bottom: 5px;" />
</a>
</div>

---

#### Live demo: [xiaomao-clash](https://xiaomao-clash.pages.dev/)

> Traffic: the site runs on **Cloudflare Pages Free**, where static requests and bandwidth are **unlimited** — share the link freely, with no bandwidth charges and no risk of going down from heavy traffic. Subscription URLs and node data are processed entirely in your browser and never uploaded. If the page fails to load, disable your system proxy or try another network; alternatively, download this repository and open `xiaomao-clash/index.html` in your browser (or drag the file into a browser tab). The prebuilt site needs no build step and no Node.js, and works fully offline. Use a modern browser such as Chrome — older kernels may show a blank page.

> Free-tier limits: unlimited static requests and bandwidth; 500 builds/month (1 concurrent, 20-minute timeout); up to 20,000 files per site and 25 MiB per file; 100 projects per account and 100 custom domains per project. XMC uses static hosting only — no Pages Functions — so the Workers quota of 100,000 requests/day does not apply.

#### 🔒 Sharing boundaries (important)

- ✅ **The generator URL is safe to share**: `https://xiaomao-clash.pages.dev/` is a purely static page; subscription links and configs are processed locally in the browser and never uploaded.
- ⚠️ **Do not publish the Worker subscription URL**: the YAML it returns contains `proxy-providers.url` with your airport subscription token. Anyone with the URL can extract and reuse your airport link, risking rate limits or account bans. Let friends use their own airport subscription instead.
- ⚠️ **Do not trust third-party CORS proxies** when pasting a subscription URL: the static page needs a CORS proxy prefix, and an unknown proxy sees your subscription link. Prefer "upload config file" or local `npm run serve`, which uses the built-in proxy.
- 🔑 **If a token leaks**: reset the subscription link in your airport panel immediately, and rotate the Worker admin token with `wrangler secret put ADMIN_TOKEN`. Without that token, write access is disabled (HTTP 401) by design.

---

#### ✨ Why XMC@4.2

Configs generated previously were imported as **local files**, so they had **no Sync button, static node snapshots, and no traffic/expiry display**. These are not three bugs — they share one root cause: the config lacked a **subscription identity**.

- The Sync button depends on **how a config is added**: only subscription URLs get it, local files do not;
- Traffic numbers come from the airport's `subscription-userinfo` response header (upload / download / total / expire) — **they are not in the YAML at all**;
- Static hosting (GitHub raw/Gist) only unlocks Sync; the headers belong to GitHub, so traffic stays blank.

XMC@4.2 solves all of it with **dual modes + a Workers relay**: the generator emits a config with `proxy-providers`, and the Worker wraps it as a real subscription URL while forwarding the airport's traffic headers.

---

#### 🚀 Key capabilities in XMC@4.2

| Feature | Details |
|---|---|
| 🔁 **Static / online dual modes** | Static keeps the original behavior (nodes expanded, renaming/grouping in the browser); online pulls nodes at runtime via `proxy-providers`, so airport node changes sync automatically — generate once, use long-term |
| ☁️ **Cloudflare Workers relay** | Add the config as a subscription URL → get the Sync button; the Worker forwards `subscription-userinfo` → traffic/expiry display normally. The header-fetching `subUrl` stays in KV only, but the YAML's `proxy-providers.url` still points at the airport subscription (with its token) and is delivered to clients — **never share the subscription URL publicly** |
| 🛠️ **Policy group fixes & additions** | Fixed the "removed group cannot be restored" bug; supports fallback, load-balance, and ssid groups; URL / interval / tolerance / timeout are configurable |
| ⚡ **Functional policy groups (selectable in step 2)** | Fallback and load-balance — independent of regions, using native kernel capabilities (manual selection and auto-select are already covered by the built-in 🎲S.Manual / 🏳️‍🌈U.All Nodes groups, no duplicates); for chaining use per-node `dialer-proxy`, since newer cores removed the relay group |
| 🎬 **Purpose-based policy groups (selectable in step 2)** | Streaming, AI services, download, Telegram, and gaming — work with rule-set target binding for purpose-based routing |
| 🎯 **Rule-set toggles + target binding** | 9 rule sets can be enabled individually, and each `RULE-SET` target group is selectable; CDN prefix defaults to `cdn.jsdmirror.com` and is customizable. Since 4.12, GitHub / Google rule sets and groups are off by default; enabling the matching rule set restores its group automatically |
| 🧩 **Custom mixed policy groups (XMC@4.2 / improved in 4.11)** | Name it + pick a type (select/url-test/fallback/load-balance), and mix members from existing groups, concrete nodes, DIRECT/REJECT — e.g. all nodes + HK + JP in one group; works in both static and online modes. Since 4.11, automatic types expand member groups into all their nodes, so the best node is picked directly without manually choosing inside each member group |
| 🔕 **Disable auto-refresh for online mode (XMC@4.2)** | Set provider `interval` to 0 to fetch only once on first load and update manually afterwards |
| 🗑️ **Remove/restore any policy group (XMC@4.2)** | No longer limited to GitHub/Google groups — remove any group and restore it from the "removed" area; dangling references and rule targets are cleaned automatically |
| ⚙️ **Advanced network options** | Port / LAN / mode / external controller / secret, DNS nameserver & fake-ip-filter, TUN and Sniffer are all overridable, each with a Chinese description and non-wrapping labels |
| 📝 **Output format & link parsing** | Choose Clash / FLClash (inline flow) at generation time; paste a subscription URL in step 1 for direct parsing |
| 🧩 **Node filter & rule patches (XMC@4.3)** | No scripting needed: keep/exclude nodes by keyword or regex — static mode trims the node list, online mode merges into provider filters; custom rules one per line, insertable before rule sets / GEOIP / MATCH / top / bottom |
| 🖱️ **UX improvements** | Policy group drag-and-drop ordering with edge auto-scroll plus a compact quick-sort row (tap two chips to swap / ‹ › nudge); clickable steps, light-theme UI; 4.4 unified controls; 4.7 visual preview shows nodes / groups / rules / sources and converts auto-update intervals to hours; 4.8 global strategy now includes every policy group; 4.9 removes the redundant auto-select group; 4.10 removes the deprecated relay group dropped by newer cores; 4.11 automatic custom groups expand member groups into all their nodes; 4.12 GitHub/Google groups are removed by default and restored when their rule set is enabled; 4.13 HK/JP region groups are pinned first and "Restart" now clears every form field |

---

#### ☁️ Optional relay deployment (restores Sync and traffic display)

The `workers/` folder provides a zero-dependency Cloudflare Worker: it reads the config YAML from KV, fetches the airport subscription and forwards its traffic headers, acting as a standard subscription source to clients. See [`workers/README.md`](./workers/README.md) for full steps.

```bash
npm i -g wrangler && wrangler login
cd workers
wrangler kv namespace create CONFIGS          # put the returned id into wrangler.toml
wrangler secret put ADMIN_TOKEN               # set an admin token
wrangler deploy
```

After deployment, add `https://<your-worker>.workers.dev/<key>` to your client as a subscription URL.

---

#### 🔧 Source & local development

Source code lives in `source/`, side by side with the prebuilt `xiaomao-clash/` folder. To build or customize it, enter `source/` first:

```bash
cd source

# 1. Install dependencies (first time or after dependency changes)
npm install

# 2. Local dev preview (default http://localhost:5555)
npm run serve
#   · paste a subscription URL in step 1 for direct parsing
#   · parsing uses the built-in /sub-fetch proxy, requires npm run serve

# 3. Build the static site (output goes to xiaomao-clash/ at the repo root)
npm run build
```

> **Ready to use out of the box**: no Node.js, no build step. Download/unzip the repository and open `xiaomao-clash/index.html` in your browser (or drag the file into a browser tab) — it works offline. To deploy, upload only the `xiaomao-clash/` folder.

> **About subscription URL parsing**
> Airport subscription endpoints usually omit CORS headers (Access-Control-Allow-Origin), so browsers cannot fetch them cross-origin in a purely static deployment.
> - Local dev: `npm run serve` includes a `/sub-fetch` proxy and works out of the box;
> - Static hosting: set your own CORS proxy prefix in "Advanced Settings", or use file upload instead;
> - To give a config a subscription identity and traffic display: use the Workers relay above.

> Node version: `node-ipc` upgraded to 9.2.10 (engines support Node 25), no longer limited to Node 19.

---

#### 📚 Docs & templates

- [Changelog](./docs/UPDATE.md)
- [Update overview](./docs/update-overview.png)
- [Config templates](./yaml/)
- [Workers deployment guide](./workers/README.md)
- [License (personal, non-commercial)](./LICENSE)

---

#### Quick configs: [🏖 **XiaoMao_Clash — global**](https://raw.githubusercontent.com/xiaomaoJT/clash/main/yaml/Clash_XiaoMao.yaml)

#### Quick configs: [🏖 **XiaoMao_Clash — domestic**](https://raw.githubusercontent.com/xiaomaoJT/clash/main/yaml/Clash_Cdn_XiaoMao.yaml)

---

#### Prebuilt `xiaomao-clash`: download and open it in a browser — no build, no network required

`xiaomao-clash/` is a prebuilt static site. After downloading the repository, double-click `xiaomao-clash/index.html` (or drag it into a browser tab) to use it entirely offline — Node.js and command-line tools are not needed.

- Server: upload the whole `xiaomao-clash/` folder to any static host, then visit `xxxx/xiaomao-clash/index.html`
- Local: `file:///xxxxx/xiaomao-clash/index.html`
- To modify the source: `cd source && npm install && npm run build` — the output is regenerated into `xiaomao-clash/` at the repo root

---

#### Report issues in this repository.

---

##### 🎟 Github Stats

<div align="left">
<img src="https://github-readme-stats.vercel.app/api?username=xiaomaoJT&show_icons=true&count_private=true&hide_border=true" align="center" style="height:180px;" />
</div>

---

##### 🎟 Visitor Counter

<div align="left">
<img src="https://komarev.com/ghpvc/?username=xiaomaoJT&&style=flat-square" align="center" />
</div>

---

#### 🎟 ***Disclaimer***

- This project is for learning and research only. No guarantee of legality, accuracy, or effectiveness is provided; judge for yourself. The author assumes no responsibility.
- As this script is for study and research only, you must completely delete all content from your computer, phone, or any storage device within 24 hours of downloading. The author is not liable for any incidents arising from violations.
- Do not use this script for commercial or illegal purposes; you are solely responsible for any consequences.
- Any applications involved are unrelated to the author, who is not liable for any privacy breaches or other outcomes caused by them.
- The author is not responsible for any problems caused by scripts, including but not limited to losses and damages arising from script errors.
- If any individual or organization believes this script infringes their rights, please notify promptly with identity proof and ownership evidence; the material will be removed after verification.
- All users who directly or indirectly use or view this script should read this disclaimer carefully. The author reserves the right to change or supplement it at any time. Using or copying this script constitutes acceptance of this disclaimer.
