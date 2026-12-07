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

### 3. 设置管理令牌（必须）

管理接口 `POST /admin/<key>` 和 `DELETE /admin/<key>` 用来写入 / 删除配置。Worker 采用 **fail-closed** 策略：**未设置 `ADMIN_TOKEN` 时所有写操作一律返回 401**，不会再对公网开放。要写入配置必须先设置令牌，并在请求里带 `X-Admin-Token` 头。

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
| `headers` | 可选。预先抓取好的机场响应头（至少含 `subscription-userinfo`）。有它时 Worker 不再从 Cloudflare 去拉机场 |

> 注意：节点更新靠 YAML 里的 `proxy-providers.url` 直连机场，所以机场地址仍会出现在配置正文里；
> Worker 藏起来的是「取流量头」用的那个 `subUrl`。

### 3. 裸 IP 订阅：先在本地抓流量头

机场订阅如果是 `https://IP:端口/...` 这种裸 IP 形式，Cloudflare Workers 去拉会被机场侧拒绝
（典型报错 `403 error code: 1003 - Direct IP access not allowed`），这时 Worker 拿不到流量头。
解决方式是在**你自己的电脑**上抓取响应头，写进 `config.json` 的 `headers` 字段：

```bash
node fetch-headers.js
```

脚本会读取同目录 `config.json` 里的 `subUrl` / `ua`，用本机 curl 请求一次，把
`subscription-userinfo`、`profile-update-interval` 等头写回 `config.json`，并打印用量摘要（不打印 token）。
之后照第三节 POST 即可。Worker 看到 `headers.subscription-userinfo` 就会直接下发，不再访问机场。

> 流量数字只在重新运行脚本并重新 POST 时刷新；节点列表仍由客户端按 `proxy-providers` 自动更新，
> 两者互不影响。机场返回空 `expire=`（永不过期）时，脚本和 Worker 都会补成 `expire=0`。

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

写接口已关闭，不带令牌的 POST / DELETE 都会返回 **401**，需要先执行 `wrangler secret put ADMIN_TOKEN` 设置令牌再写入。访问 Worker 根地址可看到 `adminProtected: false` 和对应的提示。

成功返回：

```json
{ "ok": true, "key": "mytemplate", "updatedAt": "2026-12-05T08:00:00.000Z" }
```

> Windows 上务必用 **`curl.exe`**。PowerShell 里的 `curl` 是 `Invoke-WebRequest` 的别名，
> `-H` 不会按预期发送 `X-Admin-Token`，会报 `未授权：X-Admin-Token 不匹配`。
> CMD 里写 `curl` 一般没问题，但统一写 `curl.exe` 更稳。

执行 `wrangler secret delete ADMIN_TOKEN` 会**关闭写接口**（此后 POST / DELETE 返回 401），不是恢复开放；想重新启用，执行 `wrangler secret put ADMIN_TOKEN` 设置新值即可。访问 Worker 根地址可以看到 `adminProtected` 当前是 `true` 还是 `false`。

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

> 给**已有 key** 补字段（例如 `headers`）时，也用第三节的 `POST /admin/<key>` 覆盖，
> 不建议用 `wrangler kv key put`：CLI 写入后读取端可能有延迟，管理接口写入即时生效。
> wrangler 4 查看 KV 必须加 `--remote`，否则会读到空列表。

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
| 流量不显示 | 机场 `subUrl` 没填、UA 不一致，或机场/WAF 拒绝 Cloudflare 出口 IP | 确认 `config.json` 里 `subUrl` 正确、`ua` 与页面一致；若 Worker 内部拉订阅返回 403（如 Cloudflare 1003 禁止直接 IP 访问），需换成机场的域名订阅地址 |
| 到期日期空白但流量正常 | 机场返回 `expire=` 空值（永不过期套餐常见） | 属正常现象；Worker 会自动补成 `expire=0`，不会编造到期时间 |

---

## 八、注意事项

1. **ADMIN_TOKEN 必须设置**。未设置时写接口关闭（401），这是刻意的安全默认值，避免公网任何人覆盖或删除你的配置。
2. `wrangler.toml` 里的 KV `id` / `preview_id` 必须换成你自己的，占位符无法部署。
3. `subUrl` 只存在 KV 里，用于取流量响应头；但节点更新靠 YAML 里的 `proxy-providers.url` 直连机场，机场订阅地址（含 token）会随 YAML 下发给客户端，**不要把订阅地址公开发布**。
4. 免费额度足够个人使用：每日 10 万次 Worker 请求、KV 读取 10 万次 / 写入 1,000 次 / 存储 1 GB。
5. 改 `subscription.js` 后重新 `wrangler deploy` 即可，KV 数据不受影响。
6. 不同 key 互不影响，可以给手机、电脑分别建一条订阅；但 `GET /<key>` 无鉴权，key 请用不易猜的长字符串。
7. 如果要把服务暴露给更多人，见第十一节的加固建议。

---

## 九、换电脑 / 换设备后如何接续

Worker 和 KV 都部署在 **Cloudflare 云端**，和本地电脑无关。换电脑**不需要迁移任何数据**，
只要让新电脑登录同一个 Cloudflare 账号、拿到同一份代码即可。

### 1. 新电脑装 wrangler 并登录同一个账号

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

`wrangler login` 会打开浏览器让你授权，**务必选原来那个 Cloudflare 账号**。
可用 `wrangler whoami` 确认当前登录的是哪个账号。

### 2. 拉取代码并核对 KV ID

从 GitHub 仓库拉取 `workers/` 目录后，打开 `wrangler.toml`。如果里面的 KV `id` 还是
占位符，用下面命令列出云端已有的 namespace，把对应 ID 填回去：

```bash
wrangler kv namespace list
```

> 这一步很关键：填错 ID 等于指向一个空 KV，客户端会读到 404。
> 只要 ID 和原来一致，之前 POST 进去的配置就都还在。

### 3. 确认已经连上云端（不用重新部署）

```bash
wrangler deployments list              # 能看到已有的 xiaomao-clash-sub 部署
wrangler kv key list --binding CONFIGS --remote # 能看到 xiaomaoflclash 等 key
```

上面两条能列出东西，说明新电脑已经接管了原来的 Worker。**代码没改就不需要重新
`wrangler deploy`**，KV 里的配置自动可见。

### 4. 关于 ADMIN_TOKEN

secret 存在云端 Worker 上，不跟本地走，所以换电脑**不用重新设置**。
`wrangler secret list` 能看到名字但看不到值；如果忘了原值，只能重设：

```bash
wrangler secret put ADMIN_TOKEN
```

重设后要用新值发起 POST / DELETE。

### 5. 客户端不用动

订阅地址 `https://xiaomao-clash-sub.<你的账号>.workers.dev/mytemplate` 不变。
以后只需要在新电脑重新生成 `config.json` 并 POST，客户端点「同步」即可。

---

## 十、删除与清理

按需选择，三种删除的作用范围完全不同：

### 1. 删除 KV 里的一条配置（最常用）

先列出所有 key，再删掉不要的：

```bash
wrangler kv key list --binding CONFIGS --remote
wrangler kv key delete mytemplate --binding CONFIGS --remote
```

也可以用管理接口删除（设置了 ADMIN_TOKEN 时要带 `X-Admin-Token` 头）。CMD：

```bat
curl.exe -X DELETE "https://xiaomao-clash-sub.<你的账号>.workers.dev/admin/mytemplate" -H "X-Admin-Token: xmc-admin-2026"
```

PowerShell：

```powershell
Invoke-RestMethod -Method Delete `
  -Uri "https://xiaomao-clash-sub.<你的账号>.workers.dev/admin/mytemplate" `
  -Headers @{ "X-Admin-Token" = "xmc-admin-2026" }
```

bash：

```bash
curl -X DELETE "https://xiaomao-clash-sub.<你的账号>.workers.dev/admin/mytemplate" \
  -H "X-Admin-Token: xmc-admin-2026"
```

没有设置 token 时直接去掉 `X-Admin-Token` 头，三套写法如下。CMD：

```bat
curl.exe -X DELETE "https://xiaomao-clash-sub.<你的账号>.workers.dev/admin/mytemplate"
```

PowerShell：

```powershell
Invoke-RestMethod -Method Delete -Uri "https://xiaomao-clash-sub.<你的账号>.workers.dev/admin/mytemplate"
```

bash：

```bash
curl -X DELETE "https://xiaomao-clash-sub.<你的账号>.workers.dev/admin/mytemplate"
```

成功返回 `{ "ok": true, "deleted": "mytemplate" }`。

**验证是否删干净**（三种终端通用，浏览器直接打开也可以）：

```bat
curl.exe "https://xiaomao-clash-sub.<你的账号>.workers.dev/mytemplate?raw=1"
```

返回 404 或「配置不存在」即表示删除成功。删掉后客户端那条订阅也会失效，记得在客户端里同步删掉对应的订阅条目。

> 如果以后只是想换 key 名（比如从 `mytemplate` 换成 `phone`），不用先删旧的：直接 POST 到 `/admin/phone` 写入新配置，再把客户端订阅地址改成 `/phone` 即可。

### 2. 删除整个 Worker（订阅地址失效）

在 `workers/` 目录执行：

```bash
wrangler delete
```

执行后订阅地址立刻失效。注意这**不会删除 KV**，配置数据还在；
以后想恢复，重新 `wrangler deploy`，并在 `wrangler.toml` 里填回原 KV ID 即可。

### 3. 删除 KV namespace（清空所有配置，不可逆）

```bash
wrangler kv namespace list
wrangler kv namespace delete <上一步查到的 namespace ID>
```

⚠️ 这条命令会删掉该 namespace 下的**全部配置**，无法恢复。一般不需要用到。

### 4. 只删本地文件

直接删除本地的 `workers/` 文件夹即可，不影响云端任何东西。

---

## 十一、加固与自动化建议

### 1. 公开服务前的加固

当前 Worker 的**读取是无鉴权的**（任何知道 key 的人都能拿到 YAML，包括里面的机场订阅 token），**写入**需要 `ADMIN_TOKEN`。想进一步降低风险：

- **不要公开订阅地址**：这是最有效的一条。YAML 里的 `proxy-providers.url` 带机场 token，转发出去等于共享机场账号。
- **key 用长随机串**：例如 `xmc_8f3a91c2d7`，不要用 `phone`、`mytemplate` 这类容易猜的名字。
- **加 Cloudflare Rate Limiting**：在 Cloudflare 控制台选中该 Worker → 安全 / 速率限制规则，对 `/admin/*` 和订阅路径设置每 IP 每分钟上限，防止暴力猜 token 和刷量。
- **加 Cloudflare Access（可选）**：把 `/admin/*` 放进 Access 策略，只允许指定邮箱登录，即使令牌泄露也多一道门槛。
- **泄露后处理**：机场后台重置订阅链接 + `wrangler secret put ADMIN_TOKEN` 轮换管理令牌。

### 2. 定时刷新流量头（可选）

`fetch-headers.js` 抓到的 `subscription-userinfo` 是**快照**，只有重新运行脚本并重新 POST 才会更新。想让它每天自动刷新：

macOS / Linux（crontab，路径按实际改）：

```bash
30 8 * * * cd /path/to/clash/workers && node fetch-headers.js && curl -sS -X POST "https://xiaomao-clash-sub.<你的账号>.workers.dev/admin/<key>" -H "Content-Type: application/json" -H "X-Admin-Token: <你的令牌>" --data-binary @config.json
```

Windows（任务计划程序）：创建每天触发的基本任务，操作选「启动程序」，程序填 `cmd.exe`，参数填 `/c "cd /d D:\project\Demo\clash\workers && node fetch-headers.js && curl.exe -X POST ... --data-binary @config.json"`。

GitHub Actions：把机场订阅地址与管理令牌存进仓库 Secrets，在 workflow 里检出后运行脚本并 POST。注意 Secrets 一旦被写进 workflow 日志就无法撤回，公开仓库请谨慎 fork。

> 命令行里含管理令牌，别把 crontab / 任务计划截图贴到公开地方。刷新只影响流量数字，节点列表仍由客户端按 `proxy-providers` 自动更新。
