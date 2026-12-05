#!/usr/bin/env node
/**
 * 本机抓取机场订阅的响应头，写回 config.json 的 headers 字段。
 *
 * 用途：机场订阅是裸 IP（https://IP:端口/...）时，Cloudflare Workers 访问会被
 * 机场侧拒绝（403 / error 1003）。改由本地 curl 请求 —— 本机网络通常能正常拿到
 * subscription-userinfo —— 再把头存进 KV，Worker 直接下发给客户端。
 *
 * 用法（在 workers/ 目录）：
 *   node fetch-headers.js [config.json 路径]
 * 可用环境变量覆盖：SUB_URL、UA
 */

const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const CONFIG_PATH = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(__dirname, "config.json");
const DEFAULT_UA = "clash-verge/v1.7.7";
const KEEP_HEADERS = [
  "subscription-userinfo",
  "subscription-userinfo-bytes",
  "profile-update-interval",
  "content-disposition",
  "x-surge-subscription-userinfo",
];

/** 与 subscription.js 保持一致：空的数值字段补 0，缺 expire 则追加 */
function normalizeUserInfo(value) {
  if (!value) return value;
  let out = value.replace(
    /(^|;\s*)(upload|download|total|expire)\s*=\s*(?=;|$)/gi,
    (_m, sep, key) => `${sep}${key}=0`
  );
  if (!/(^|;)\s*expire\s*=/i.test(out)) out = `${out.trim()}; expire=0`;
  return out;
}

function humanBytes(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "未知";
  return `${(v / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

function main() {
  if (!fs.existsSync(CONFIG_PATH)) {
    console.error(`找不到 ${CONFIG_PATH}，请先生成 config.json`);
    process.exit(1);
  }
  let cfg;
  try {
    cfg = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
  } catch (e) {
    console.error(`config.json 不是合法 JSON：${e.message}`);
    process.exit(1);
  }
  const subUrl = process.env.SUB_URL || cfg.subUrl;
  const ua = process.env.UA || cfg.ua || DEFAULT_UA;
  if (!subUrl) {
    console.error("config.json 缺少 subUrl，也没有设置 SUB_URL 环境变量");
    process.exit(1);
  }

  const curl = process.platform === "win32" ? "curl.exe" : "curl";
  const bodyFile = path.join(os.tmpdir(), `xmc-sub-body-${process.pid}.tmp`);
  let dump;
  try {
    dump = execFileSync(
      curl,
      ["-sS", "--max-time", "25", "-D", "-", "-o", bodyFile, "-A", ua, subUrl],
      { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }
    );
  } catch (e) {
    console.error(`curl 请求失败：${String(e.stderr || e.message).trim()}`);
    process.exit(1);
  } finally {
    try {
      fs.unlinkSync(bodyFile);
    } catch (e) {
      /* ignore */
    }
  }

  const found = {};
  dump.split(/\r?\n/).forEach((line) => {
    const i = line.indexOf(":");
    if (i <= 0) return;
    const key = line.slice(0, i).trim().toLowerCase();
    const value = line.slice(i + 1).trim();
    if (!value) return;
    if (KEEP_HEADERS.indexOf(key) !== -1) {
      found[key] = found[key] ? `${found[key]}, ${value}` : value;
    }
  });

  if (!found["subscription-userinfo"]) {
    console.error("响应头里没有 subscription-userinfo；请确认 UA 与订阅地址是否正确");
    process.exit(1);
  }
  found["subscription-userinfo"] = normalizeUserInfo(found["subscription-userinfo"]);
  cfg.headers = found;
  cfg.headersUpdatedAt = new Date().toISOString();
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg));

  const ui = found["subscription-userinfo"];
  const pick = (name) => {
    const m = ui.match(new RegExp(`${name}=([^;]+)`));
    return m ? m[1].trim() : null;
  };
  const used = (Number(pick("upload")) || 0) + (Number(pick("download")) || 0);
  console.log(`已写入 ${CONFIG_PATH} 的 headers 字段`);
  console.log(`  subscription-userinfo: ${ui}`);
  console.log(`  已用 ${humanBytes(used)} / 总量 ${humanBytes(pick("total"))}`);
  console.log(`  expire=${pick("expire") === "0" ? "0（永不过期）" : pick("expire")}`);
  console.log("下一步：把 config.json POST 到 Worker，然后客户端点同步。");
}

main();
