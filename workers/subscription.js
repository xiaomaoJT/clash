/**
 * XiaoMao Clash · Cloudflare Workers 订阅中转服务
 *
 * 作用：把生成器输出的静态 YAML "包装"成一个真正的订阅源。
 *   - 客户端拿到的是本 Worker 的 URL（作为订阅地址添加），因此有「同步」按钮
 *   - 每次同步时 Worker 拉取机场订阅，透传 subscription-userinfo 响应头 → 流量/到期正常显示
 *   - 配置 body 里带 proxy-providers（指向机场订阅），节点由客户端运行时更新
 *
 * 存储：配置以 JSON 存在 KV（CONFIGS）里，key 即 URL 路径最后一段。
 *   { "yaml": "...", "subUrl": "...", "ua": "...", "headers": { ... } }
 *   headers 为可选：由本地脚本预先抓取机场响应头写入，Worker 优先直接下发，
 *   用于机场拒绝 Cloudflare 出口 IP（如裸 IP 订阅返回 1003）的情况。
 *
 * 路由：
 *   GET  /<key>            读取配置 → 返回 YAML（带机场流量头）
 *   GET  /<key>?raw=1      仅返回 YAML，不拉机场头（调试用）
 *   POST /admin/<key>      写入配置（需 X-Admin-Token 匹配 ADMIN_TOKEN）
 *   DELETE /admin/<key>    删除配置（同上鉴权）
 *   GET  /                 健康检查 / 使用说明
 */

const JSON_HEADERS = { "content-type": "application/json; charset=utf-8" };
const YAML_HEADERS = { "content-type": "text/yaml; charset=utf-8" };

// 需要透传给客户端的机场订阅响应头（流量显示/到期日期/更新间隔）
const PASS_HEADERS = [
  "subscription-userinfo",
  "subscription-userinfo-bytes",
  "profile-update-interval",
  "content-disposition",
  "x-surge-subscription-userinfo",
];

const DEFAULT_UA = "clash-verge/v1.7.7";

/**
 * 部分机场返回 `expire=` 空值，一些客户端会因此丢弃整条 subscription-userinfo，
 * 于是上传 / 下载 / 总量也一起看不到。这里把空的数值字段补 0，并补上缺失的 expire。
 */
function normalizeUserInfo(value) {
  if (!value) return value;
  let out = value.replace(
    /(^|;\s*)(upload|download|total|expire)\s*=\s*(?=;|$)/gi,
    (_m, sep, key) => `${sep}${key}=0`
  );
  if (!/(^|;)\s*expire\s*=/i.test(out)) out = `${out.trim()}; expire=0`;
  return out;
}

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: { ...JSON_HEADERS, ...extra },
  });
}

function text(body, status = 200, extra = {}) {
  return new Response(body, {
    status,
    headers: { ...YAML_HEADERS, ...extra },
  });
}

function authorized(request, env) {
  const token = env.ADMIN_TOKEN || "";
  // 安全基线：未配置管理令牌时一律拒绝写入，避免公网任何人覆盖 / 删除配置。
  // 需要写入时请先在 workers/ 目录执行 wrangler secret put ADMIN_TOKEN。
  if (!token) return false;
  return request.headers.get("X-Admin-Token") === token;
}

/** 拉取机场订阅，提取要透传的响应头 */
async function fetchSubHeaders(subUrl, ua) {
  if (!subUrl) return {};
  try {
    const res = await fetch(subUrl, {
      headers: { "User-Agent": ua || DEFAULT_UA },
      cf: { cacheTtl: 0 },
    });
    const out = {};
    PASS_HEADERS.forEach((h) => {
      const v = res.headers.get(h);
      if (v) out[h] = /user-?info/i.test(h) ? normalizeUserInfo(v) : v;
    });
    // 部分机场把流量信息放在自定义头，做一次兜底扫描
    if (!out["subscription-userinfo"]) {
      res.headers.forEach((v, k) => {
        if (/user-?info|bandwidth|traffic/i.test(k) && !out[k]) {
          out[k] = /user-?info/i.test(k) ? normalizeUserInfo(v) : v;
        }
      });
    }
    // 消费掉 body，避免连接泄漏
    try {
      await res.body?.cancel();
    } catch (e) {
      /* ignore */
    }
    return out;
  } catch (e) {
    return { "X-Sub-Fetch-Error": String(e && e.message ? e.message : e) };
  }
}

async function handleRead(request, env, key, url) {
  const raw = await env.CONFIGS.get(key, "text");
  if (!raw) {
    return json(
      {
        error: "配置不存在",
        key,
        hint: "先用 POST /admin/<key> 写入配置，或检查 URL 路径是否正确。",
      },
      404
    );
  }

  let cfg;
  try {
    cfg = JSON.parse(raw);
  } catch (e) {
    return json({ error: "KV 中的配置不是合法 JSON", key }, 500);
  }
  const yaml = typeof cfg === "string" ? cfg : cfg.yaml;
  if (!yaml) return json({ error: "配置缺少 yaml 字段", key }, 500);

  const isRaw = url.searchParams.get("raw") === "1";
  if (request.method === "HEAD") return new Response(null, { headers: YAML_HEADERS });

  // 优先用本地脚本预先抓好的响应头（机场拒绝 Cloudflare 出口时必需）；
  // 没有预存头时再尝试由 Worker 直接拉机场订阅；raw=1 时两者都跳过。
  let passHeaders = {};
  if (!isRaw) {
    const stored = cfg.headers && typeof cfg.headers === "object" ? cfg.headers : {};
    const ui = stored["subscription-userinfo"];
    if (ui) stored["subscription-userinfo"] = normalizeUserInfo(ui);
    passHeaders = ui
      ? stored
      : await fetchSubHeaders(cfg.subUrl, cfg.ua || DEFAULT_UA);
  }

  const headers = {
    ...YAML_HEADERS,
    ...passHeaders,
    "cache-control": "no-store",
    "x-xmc-mode": isRaw ? "raw" : "subscription",
  };
  if (!headers["content-disposition"]) {
    headers["content-disposition"] = `attachment; filename="XiaoMao_${key}.yaml"`;
  }
  return text(yaml, 200, headers);
}

async function handleAdmin(request, env, key) {
  if (!authorized(request, env)) {
    return json({ error: "未授权：X-Admin-Token 不匹配" }, 401);
  }
  const method = request.method;

  if (method === "DELETE") {
    await env.CONFIGS.delete(key);
    return json({ ok: true, deleted: key });
  }

  if (method === "POST") {
    let body;
    try {
      body = await request.json();
    } catch (e) {
      return json({ error: "请求体不是合法 JSON" }, 400);
    }
    const yaml = typeof body === "string" ? body : body.yaml;
    if (!yaml || typeof yaml !== "string") {
      return json({ error: "缺少 yaml 字段（字符串）" }, 400);
    }
    const record = {
      yaml,
      subUrl: body.subUrl || "",
      ua: body.ua || DEFAULT_UA,
      headers:
        body.headers && typeof body.headers === "object" ? body.headers : undefined,
      updatedAt: new Date().toISOString(),
    };
    await env.CONFIGS.put(key, JSON.stringify(record));
    return json({ ok: true, key, updatedAt: record.updatedAt });
  }

  return json({ error: "不支持的方法" }, 405);
}

function handleIndex(env) {
  return json({
    service: "XiaoMao Clash Subscription Relay",
    version: "1.0.0",
    usage: {
      read: "GET /<key>  —— 作为订阅地址填入客户端",
      raw: "GET /<key>?raw=1  —— 仅取 YAML 调试",
      write: "POST /admin/<key>  —— body: { yaml, subUrl, ua? }，需 X-Admin-Token",
      delete: "DELETE /admin/<key>",
    },
    adminProtected: Boolean(env.ADMIN_TOKEN),
    notice: env.ADMIN_TOKEN
      ? undefined
      : "ADMIN_TOKEN 未设置，POST / DELETE /admin/<key> 已禁用；请先用 wrangler secret put ADMIN_TOKEN 配置",
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/^\/+|\/+$/g, "");

    try {
      if (!path) return handleIndex(env);

      if (path.startsWith("admin/")) {
        const key = path.slice("admin/".length);
        if (!key) return json({ error: "缺少 key" }, 400);
        return handleAdmin(request, env, key);
      }

      // CORS 预检（浏览器管理页面可能用到）
      if (request.method === "OPTIONS") {
        return new Response(null, {
          headers: {
            "access-control-allow-origin": "*",
            "access-control-allow-methods": "GET,POST,DELETE,OPTIONS",
            "access-control-allow-headers": "Content-Type,X-Admin-Token",
          },
        });
      }

      return await handleRead(request, env, path, url);
    } catch (e) {
      return json({ error: "Worker 内部错误", detail: String(e && e.message) }, 500);
    }
  },
};
