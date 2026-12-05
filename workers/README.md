# XiaoMao Clash · 订阅中转 Worker

把生成器输出的静态 YAML 变成一个**真正的订阅地址**，一次性解决三件事：

| 能力 | 原理 |
|---|---|
| ✅ 「同步」按钮 | 配置以订阅 URL 方式加入客户端，而不是本地文件导入 |
| ✅ 节点自动更新 | 配置 body 内带 `proxy-providers`，客户端运行时拉取机场订阅 |
| ✅ 流量 / 到期显示 | Worker 透传机场订阅的 `subscription-userinfo` 响应头 |

> 为什么本地导入的文件没有「同步」、看不到流量？
> 因为「同步」由**配置是本地文件还是订阅 URL** 决定；流量数字来自机场订阅接口返回的
> `upload / download / total / expire` 响应头，根本不在 YAML 里。静态托管（GitHub raw/Gist）
> 只能解锁同步，但响应头是 GitHub 的，流量依然不显示——这就是需要这层中转的原因。

---

## 一、部署（约 3 分钟）

```bash
# 1. 安装 wrangler 并登录
npm i -g wrangler
wrangler login

cd workers

# 2. 创建 KV 命名空间（用于存放配置），把返回的 id 填进 wrangler.toml
wrangler kv namespace create CONFIGS
wrangler kv namespace create CONFIGS --preview

# 3. 设置管理令牌（写入配置时需要，避免任何人篡改你的订阅）
wrangler secret put ADMIN_TOKEN

# 4. 部署
wrangler deploy
```

部署成功后得到一个地址，例如：`https://xiaomao-clash-sub.<你的账号>.workers.dev`

---

## 二、写入配置

在页面生成器里选「在线更新」模式生成配置，然后准备一个 JSON：

```json
{
  "yaml": "<把生成的完整 YAML 原文粘贴到这里，注意转义换行>",
  "subUrl": "https://43.129.78.33:5000/api/v1/client/subscribe?token=xxx",
  "ua": "clash-verge/v1.7.7"
}
```

- `yaml`：生成器输出的完整配置（内含 `proxy-providers`）
- `subUrl`：机场订阅地址——**只用于取流量响应头**，Worker 不会把它暴露给客户端
- `ua`：拉机场订阅用的 User-Agent，需与生成配置里的 provider UA 一致

用脚本写入（推荐，避免手工转义）：

```bash
# config.json 内容如上
curl -X POST "https://xiaomao-clash-sub.<账号>.workers.dev/admin/mytemplate" \
  -H "Content-Type: application/json" \
  -H "X-Admin-Token: <你设置的 ADMIN_TOKEN>" \
  --data-binary @config.json
```

也可以用任意 HTTP 工具（PowerShell / JS fetch / Postman）发同样的 POST 请求。

---

## 三、在客户端添加

把下面这个地址当作**订阅链接**添加进 Clash Verge / FLClash / Mihomo Party：

```
https://xiaomao-clash-sub.<账号>.workers.dev/mytemplate
```

添加后：

- 配置列表里会出现「同步」按钮，点一下即重新拉取最新配置；
- 流量 / 到期信息会正常显示（来自机场响应头透传）；
- 节点由配置里的 `proxy-providers` 自动更新，机场增删节点无需重新生成配置。

---

## 四、接口一览

| 方法 | 路径 | 说明 |
|---|---|---|
| `GET` | `/<key>` | 读取配置并返回 YAML（带机场流量头），作为订阅地址 |
| `GET` | `/<key>?raw=1` | 仅取 YAML，不拉机场头（调试用） |
| `HEAD` | `/<key>` | 健康检查 |
| `POST` | `/admin/<key>` | 写入配置，需 `X-Admin-Token` |
| `DELETE` | `/admin/<key>` | 删除配置，需 `X-Admin-Token` |
| `GET` | `/` | 服务说明 |

`key` 是你在 URL 路径最后一段自定义的名字，可以为不同设备 / 不同模板建多个 key。

---

## 五、注意事项

1. **ADMIN_TOKEN 务必设置**。未设置时管理接口开放，任何人都可覆盖你的配置。
2. `wrangler.toml` 里的 KV `id` 必须替换成你自己的，占位符无法部署。
3. 机场订阅地址只存在 KV 里，配置 body 里的 `proxy-providers` 直连机场拉节点；
   如果机场对 UA 敏感，确保 `ua` 与页面生成配置时填的 provider UA 一致。
4. 免费额度足够个人使用：每日 10 万次 Worker 请求、KV 读取 10 万次。
5. 修改 `subscription.js` 后重新 `wrangler deploy` 即可，配置数据仍在 KV 不受影响。
