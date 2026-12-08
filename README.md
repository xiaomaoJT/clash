# xiaomao-clash

<div align="center">

**🇨🇳 [中文](#chinese) · 🇺🇸 [English](#english)**

</div>

<a id="chinese"></a>

## 中文

XiaoMao_Clash 自定义配置生成器。

**当前版本：XMC@4.15 · 交互优化版** · 更新于 2026 年 12 月 08 日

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

#### 线上体验：[xiaomao-clash](https://xiaomao-clash.pages.dev/)

> **纯静态体验站**：配置生成、节点改名 / 分组等全部在浏览器本地完成，**数据不上传、不留存，完整本地化，不会泄漏**。静态页面受跨域限制，**订阅链接解析用不了**，要用该功能请本地起服务。静态请求与带宽不限量，可放心分享。
>
> ⚠️ Worker 订阅地址不要公开发布：YAML 内含机场订阅 token，泄露请立即去机场后台重置链接。

---

#### 🚀 快速开始

- **直接用**：下载仓库，浏览器打开 `xiaomao-clash/index.html`（无需 Node / 构建，可离线，建议 Chrome）。
- **解析订阅链接**：机场接口没有跨域头，静态页做不到。本地起服务：`cd source && npm install && npm run serve`，内置 `/sub-fetch` 代理，访问 `http://localhost:5555`。
- **自行构建**：`cd source && npm run build`，产物输出到仓库根目录 `xiaomao-clash/`。

---

#### ✨ 核心能力

| 能力 | 说明 |
|---|---|
| 🔁 **双模式** | 静态快照（前端改名 / 分组）与在线更新（`proxy-providers` 自动同步机场节点） |
| ☁️ **Workers 订阅中转** | 订阅地址带来「同步」按钮与流量显示；取流量头的 `subUrl` 只存 KV，但 YAML 里的 `proxy-providers.url` 含机场 token 并会下发 |
| 🎯 **策略组** | 地区 / 功能 / 用途 / 自定义混合组；任意组可移除恢复；自动型自定义组展开成员全部节点择优 |
| 🎬 **规则集** | 9 个规则集可启停、落点策略组可绑定、CDN 前缀可自定义；GitHub / Google 默认关闭，勾选规则集时自动恢复对应组 |
| 🧩 **节点过滤与规则补丁** | 按关键词 / 正则保留或排除节点；自定义规则可插入规则集前 / GEOIP 前 / MATCH 前 / 最前 / 最后 |
| ⚙️ **高级网络配置** | 端口 / 局域网 / 模式 / 外部控制 / Secret、DNS、TUN、Sniffer 均可覆盖 |
| 📝 **格式与解析** | 生成时可选 Clash / FLClash（行内 flow）格式；本地服务下支持粘贴订阅链接解析 |
| 🖱️ **交互** | 拖动排序 + 快速排序、步骤条回退、可视化预览、香港 / 日本默认置顶、「重新开始」彻底清空 |
| 📱 **移动端适配** | 手机 / 平板自动竖排布局，弹窗适配屏幕，桌面端外观不变 |

---

#### ☁️ 订阅中转（可选）

把配置变成真正的订阅地址，客户端才有「同步」按钮和流量显示。详细步骤见 [`workers/README.md`](./workers/README.md)。

```bash
cd workers
wrangler kv namespace create CONFIGS   # 把 id 填进 wrangler.toml
wrangler secret put ADMIN_TOKEN        # 必填，否则写接口关闭
wrangler deploy
```

部署后把 `https://<你的worker>.workers.dev/<key>` 当作订阅地址加入客户端。

---

#### 📚 文档与模板

- [更新日志](./docs/UPDATE.md) · [更新概览图](./docs/update-overview.png) · [配置模板](./yaml/)
- [Workers 部署文档](./workers/README.md) · [使用许可（个人非商业）](./LICENSE)

懒人配置：[🏖 科学网](https://raw.githubusercontent.com/xiaomaoJT/clash/main/yaml/Clash_XiaoMao.yaml) · [🏖 国内网](https://raw.githubusercontent.com/xiaomaoJT/clash/main/yaml/Clash_Cdn_XiaoMao.yaml)

有问题请提交 Issues。

---

#### 🎟 声明

- 仅用于学习研究，不保证合法性、准确性、有效性，请自行判断；下载后请在 24 小时内从设备中删除。
- 请勿用于商业或非法目的，后果自负。
- 按「原样」提供，作者不对任何损失、隐私泄漏或第三方应用后果负责。
- 如有权利争议请提供证明联系处理；使用即视为接受本声明，作者保留补充权利。

---
---

<a id="english"></a>

## English

XiaoMao_Clash custom config generator.

**Current version: XMC@4.15 · Interaction Refined Edition** · Updated 2026-12-08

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

> **Static demo only**: config generation, node renaming / grouping, etc. all run locally in your browser — **nothing is uploaded or stored, fully local, no data leakage**. Subscription URL parsing does not work on a static page (CORS); run a local server to use it. Static requests and bandwidth are unlimited, so share the link freely.
>
> ⚠️ Never publish the Worker subscription URL: its YAML contains your airport subscription token. Reset the link in your airport panel immediately if it leaks.

---

#### 🚀 Quick start

- **Use directly**: download the repo and open `xiaomao-clash/index.html` in your browser (no Node / build, works offline; Chrome recommended).
- **Parse a subscription URL**: impossible on a static page because airport endpoints lack CORS headers. Run locally: `cd source && npm install && npm run serve` (built-in `/sub-fetch` proxy at `http://localhost:5555`).
- **Build from source**: `cd source && npm run build` — output goes to `xiaomao-clash/` at the repo root.

---

#### ✨ Key capabilities

| Feature | Details |
|---|---|
| 🔁 **Dual modes** | Static snapshots (rename / group in-browser) and online updates (`proxy-providers` sync airport nodes automatically) |
| ☁️ **Workers relay** | A subscription URL gives you the Sync button and traffic display; the header-fetching `subUrl` stays in KV, but the YAML's `proxy-providers.url` contains the airport token and is delivered to clients |
| 🎯 **Policy groups** | Region / function / purpose / custom mixed groups; any group can be removed and restored; automatic custom groups expand member groups into all nodes and pick the best |
| 🎬 **Rule sets** | 9 toggleable rule sets, bindable targets, customizable CDN prefix; GitHub / Google are off by default and restored when their rule set is enabled |
| 🧩 **Node filters & rule patches** | Keep / exclude nodes by keyword or regex; insert custom rules before rule sets / GEOIP / MATCH / top / bottom |
| ⚙️ **Advanced network options** | Port / LAN / mode / external controller / secret, DNS, TUN and Sniffer are all overridable |
| 📝 **Format & parsing** | Choose Clash / FLClash (inline flow) output; paste a subscription URL for direct parsing when running locally |
| 🖱️ **UX** | Drag-and-drop + quick sort, clickable steps, visual preview, HK / JP pinned first, "Restart" clears every field |
| 📱 **Mobile-ready** | Auto-stacked layout on phones / tablets, dialogs fit the screen, desktop look unchanged |

---

#### ☁️ Optional subscription relay

Turn a config into a real subscription URL so clients get a Sync button and traffic display. Full steps: [`workers/README.md`](./workers/README.md).

```bash
cd workers
wrangler kv namespace create CONFIGS   # put the returned id into wrangler.toml
wrangler secret put ADMIN_TOKEN        # required; writes are disabled without it
wrangler deploy
```

Then add `https://<your-worker>.workers.dev/<key>` to your client as a subscription URL.

---

#### 📚 Docs & templates

- [Changelog](./docs/UPDATE.md) · [Update overview](./docs/update-overview.png) · [Config templates](./yaml/)
- [Workers deployment guide](./workers/README.md) · [License (personal, non-commercial)](./LICENSE)

Quick configs: [🏖 global](https://raw.githubusercontent.com/xiaomaoJT/clash/main/yaml/Clash_XiaoMao.yaml) · [🏖 domestic](https://raw.githubusercontent.com/xiaomaoJT/clash/main/yaml/Clash_Cdn_XiaoMao.yaml)

Report issues in this repository.

---

#### 🎟 Disclaimer

- For study and research only; no guarantee of legality, accuracy or effectiveness. Delete all downloaded content from your devices within 24 hours.
- Do not use for commercial or illegal purposes; you are solely responsible for any consequences.
- Provided "AS IS". The author is not liable for any losses, privacy breaches or consequences of third-party applications.
- Report rights concerns with proof; using this project means you accept this disclaimer, which the author may supplement.
