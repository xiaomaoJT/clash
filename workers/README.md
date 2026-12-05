# XiaoMao Clash · 订阅中转 Worker

把 XMC 生成的静态 YAML 变成一个**真正的订阅地址**，一次性解决三件事：

| 能力 | 原理 |
|---|---|
| ✅ 「同步」按钮 | 配置以订阅 URL 方式加入客户端，而不是本地文件导入 |
| ✅ 节点自动更新 | 配置正文里带 `proxy-providers`，客户端运行时拉取机场订阅 |
| ✅ 流量 / 到期显示 | Worker 透传机场订阅的 `subscription-userinfo` 等响应头 |

> **为什么本地导入的文件没有「同步」、看不到流量？**
> 「同步」由配置是**本地文件**还是**订阅 URL** 决定；流量数字来自机场订阅接口返回的
> `upload / download / total / expire` 响应头，根本不在 YAML 里。
> 静态托管（GitHub raw / Gist）只能解锁「同步」，但响应头是 GitHub 的，流量依然不显示——
> 这就是需要这层中转的原因。

本文命令同时给出 **Windows CMD**、**Windows PowerShell** 和 **macOS / Linux bash** 三种写法，按你自己的终端选一段复制即可。

> ⚠️ **所有 `wrangler` 命令都必须在 `workers/` 目录执行，不要在 `source/` 目录执行。**
> 在 `source/` 里运行会把 Vue 项目误识别成静态站点，报 `Required Worker name missing`
> 或 `assets.directory ... source\dist does not exist`。

---

## 一、部署（约 3 分钟）

### 1. 安装并登录 wrangler

CMD：

```bat
cd /d D:\project\Demo\clash\workers
npm i -g wrangler
wrangler login
```

PowerShell：

```powershell
Set-Location D:\project\Demo\clash\workers
npm i -g wrangler
wrangler login
```

bash / macOS / Linux：

```bash
cd /path/to/clash/workers
npm i -g wrangler
wrangler login
```

### 2. 创建 KV 命名空间

三种终端命令本身一样，在 `workers/` 目录执行两次：

```bash
wrangler kv namespace create CONFIGS
wrangler kv namespace create CONFIGS --preview
```

会分别返回正式 ID 和预览 ID，把它们填进 `workers/wrangler.toml`：

```toml
[[kv_namespaces]]
binding = "CONFIGS"
id = "这里填正式 ID"
preview_id = "这里填预览 ID"
```

> 占位符 `请替换为你的 KV namespace ID` 不换掉会部署失败。

### 3. 设置管理令牌（可选，但强烈建议）

管理接口 `POST /admin/<key>` 和 `DELETE /admin/<key>` 用来写入 / 删除配置。设置令牌后，请求必须带 `X-Admin-Token` 头；不设置则任何人都可改动你的配置。

CMD / PowerShell / bash 命令相同：

```bash
wrangler secret put ADMIN_TOKEN
```

终端会提示输入令牌，输入时屏幕不显示字符是正常的，输完回车。

> 令牌只存在 Cloudflare 里，**不要写进 `wrangler.toml`**，也不要提交到仓库。

### 4. 部署

```bash
wrangler deploy
```

成功后会得到地址，例如：

```
https://xiaomao-clash-sub.<你的账号>.workers.dev
```

以后改了 `subscription.js`，重新 `wrangler deploy` 即可，**KV 里的配置数据不会丢**。

---

## 二、准备配置 JSON

### 1. 在 XMC 里生成配置

在页面里选**在线更新**模式，填好机场订阅地址和 User-Agent，生成配置并下载为 `XiaoMao_Clash.yaml`。

> 页面里的 provider UA 要和下面 `config.json` 的 `ua` 保持一致，否则机场可能按 UA 返回不同格式。

### 2. 生成 `config.json`

把下面命令里的两处占位改成你自己的值：

- `你的机场订阅地址`：机场给你的订阅链接
- `clash-verge/v1.7.7`：与 XMC 页面里填的 provider UA 一致

CMD（在 `workers` 目录，假设 YAML 也放在这里）：

```bat
node -e "const fs=require('fs');fs.writeFileSync('config.json',JSON.stringify({yaml:fs.readFileSync('XiaoMao_Clash.yaml','utf8'),subUrl:'你的机场订阅地址',ua:'clash-verge/v1.7.7'}))"
```

PowerShell：

```powershell
node -e "const fs=require('fs');fs.writeFileSync('config.json',JSON.stringify({yaml:fs.readFileSync('XiaoMao_Clash.yaml','utf8'),subUrl:'你的机场订阅地址',ua:'clash-verge/v1.7.7'}))"
```

bash / macOS / Linux：

```bash
node -e "const fs=require('fs');fs.writeFileSync('config.json',JSON.stringify({yaml:fs.readFileSync('XiaoMao_Clash.yaml','utf8'),subUrl:'你的机场订阅地址',ua:'clash-verge/v1.7.7'}))"
```

生成的文件结构如下（`yaml` 是一整个字符串，换行已自动转义，不要手工拼）：

```json
{
  "yaml": "mixed-port: 7890\nmode: rule\n...",
  "subUrl": "https://example.com/api/v1/client/subscribe?token=xxx",
  "ua": "clash-verge/v1.7.7"
}
```

字段说明：

| 字段 | 作用 |
|---|---|
| `yaml` | 生成器输出的完整配置正文，必须含 `proxy-providers` |
| `subUrl` | 只用于让 Worker 取流量响应头，不写进返回给客户端的 YAML |
| `ua` | 拉机场订阅时用的 User-Agent，缺省为 `clash-verge/v1.7.7` |

> 注意：节点更新靠 YAML 里的 `proxy-providers.url` 直连机场，所以机场地址仍会出现在配置正文里；
> Worker 藏起来的是「取流量头」用的那个 `subUrl`。

---

## 三、写入配置

`mytemplate` 是自定义 key，可以换成任意名字；不同设备 / 不同模板用不同 key 即可。

### 设置了 ADMIN_TOKEN 时

CMD（用 `set` 定义变量，引用要写成 `%TOKEN%`）：

```bat
set TOKEN=xmc-admin-2026
curl.exe -X POST "https://xiaomao-clash-sub.<你的账号>.workers.dev/admin/mytemplate" -H "Content-Type: application/json" -H "X-Admin-Token: %TOKEN%" --data-binary "@config.json"
```

PowerShell：

```powershell
$token = "xmc-admin-2026"
$body = Get-Content .\config.json -Raw
Invoke-RestMethod -Method Post `
  -Uri "https://xiaomao-clash-sub.<你的账号>.workers.dev/admin/mytemplate" `
  -Headers @{ "X-Admin-Token" = $token } `
  -ContentType "application/json" `
  -Body $body
```

bash / macOS / Linux：

```bash
curl -X POST "https://xiaomao-clash-sub.<你的账号>.workers.dev/admin/mytemplate" \
  -H "Content-Type: application/json" \
  -H "X-Admin-Token: xmc-admin-2026" \
  --data-binary @config.json
```

### 没有设置 ADMIN_TOKEN 时

去掉 `X-Admin-Token` 头即可。CMD：

```bat
curl.exe -X POST "https://xiaomao-clash-sub.<你的账号>.workers.dev/admin/mytemplate" -H "Content-Type: application/json" --data-binary "@config.json"
```

bash：

```bash
curl -X POST "https://xiaomao-clash-sub.<你的账号>.workers.dev/admin/mytemplate" \
  -H "Content-Type: application/json" \
  --data-binary @config.json
```

成功返回：

```json
{ "ok": true, "key": "mytemplate", "updatedAt": "2026-12-05T08:00:00.000Z" }
```

> Windows 上务必用 **`curl.exe`**。PowerShell 里的 `curl` 是 `Invoke-WebRequest` 的别名，
> `-H` 不会按预期发送 `X-Admin-Token`，会报 `未授权：X-Admin-Token 不匹配`。
> CMD 里写 `curl` 一般没问题，但统一写 `curl.exe` 更稳。

想撤销令牌保护，执行 `wrangler secret delete ADMIN_TOKEN`；想恢复，重新执行
`wrangler secret put ADMIN_TOKEN`。访问 Worker 根地址可以看到 `adminProtected` 当前是 `true` 还是 `false`。

---

## 四、在客户端添加订阅

把下面这个地址当**订阅链接**添加到 Clash Verge / FLClash / Mihomo Party：

```
https://xiaomao-clash-sub.<你的账号>.workers.dev/mytemplate
```

**注意：不能带 `/admin/`，也不能带 `?raw=1`。** 填成 `/admin/mytemplate` 会得到 405。

添加后：

- 配置列表里出现「同步」按钮，点一下即重新拉取最新配置；
- 流量 / 到期信息正常显示（Worker 透传机场响应头）；
- 节点由配置里的 `proxy-providers` 自动更新，机场增删节点无需重新生成配置。

---

## 五、以后更新配置

XMC 页面生成配置后**不会自动同步到 Worker**。每次改动都要：

1. 在 XMC 重新生成并下载 YAML；
2. 重新执行第二节的 Node 命令生成 `config.json`；
3. 重新执行第三节的 POST 覆盖同一个 key；
4. 客户端点「同步」。

调试时用 `GET /mytemplate?raw=1` 看 KV 里的真实内容（不拉机场流量头）。

---

## 六、接口一览

| 方法 | 路径 | 说明 |
|---|---|---|
| `GET` | `/` | 服务说明，含 `adminProtected` 状态 |
| `GET` | `/<key>` | 返回 YAML + 机场流量头，作为订阅地址 |
| `GET` | `/<key>?raw=1` | 仅返回 YAML，不拉机场头（调试用） |
| `HEAD` | `/<key>` | 健康检查 |
| `POST` | `/admin/<key>` | 写入配置，body 为 `{ yaml, subUrl, ua? }` |
| `DELETE` | `/admin/<key>` | 删除配置 |
| `OPTIONS` | 任意 | CORS 预检 |

`/admin/<key>` **只接受 POST / DELETE**，用浏览器 GET 打开会得到 `{"error":"不支持的方法"}`，这是正常的，管理接口不是用来「查看」的。

---

## 七、常见问题排查

| 现象 | 原因 | 解决 |
|---|---|---|
| `Required Worker name missing` | 在 `source/` 目录运行了 wrangler | 切到 `workers/` 目录 |
| `assets.directory ... source\dist does not exist` | wrangler 把 Vue 项目误识别成静态站点 | 同上；删掉 `source/` 下误生成的 `wrangler.toml` / `wrangler.json` |
| `未授权：X-Admin-Token 不匹配` | token 写错，或 PowerShell 里 `curl` 别名没发出头 | 用 `curl.exe`；或重新 `wrangler secret put ADMIN_TOKEN` |
| 客户端报 405 | 订阅地址填成了 `/admin/mytemplate` | 改成 `/mytemplate` |
| 浏览器打开 admin 地址显示「不支持的方法」 | 管理接口不支持 GET | 看配置去 `/mytemplate?raw=1` |
| POST 成功但内容还是旧的 | 没重新生成 `config.json`，或 key 不一致 | 检查 key 拼写；重新 POST 后用 `?raw=1` 验证 |
| 换过 KV ID 后配置丢失 | 新 Worker 指向了新 KV | 重新 POST 写入配置 |
| 客户端缓存旧配置 | 客户端自身缓存 | 删掉订阅重新添加，或地址后加 `?v=1` 测试 |
| 流量不显示 | 机场 `subUrl` 没填，或 UA 不一致 | 确认 `config.json` 里 `subUrl` 正确、`ua` 与页面一致 |

---

## 八、注意事项

1. **ADMIN_TOKEN 强烈建议设置**。未设置时管理接口开放，任何人都可覆盖或删除你的配置。
2. `wrangler.toml` 里的 KV `id` / `preview_id` 必须换成你自己的，占位符无法部署。
3. `subUrl` 只存在 KV 里，用于取流量响应头；节点更新靠 YAML 里的 `proxy-providers` 直连机场。
4. 免费额度足够个人使用：每日 10 万次 Worker 请求、KV 读取 10 万次。
5. 改 `subscription.js` 后重新 `wrangler deploy` 即可，KV 数据不受影响。
6. 不同 key 互不影响，可以给手机、电脑分别建一条订阅。
