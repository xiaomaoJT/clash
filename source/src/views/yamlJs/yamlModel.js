/**
 * XiaoMao Clash 配置模型（XMC@4.0 双模式）
 *
 * 两种生成模式：
 *  - static 静态快照：节点展开进 proxies，前端做重命名/加国旗/地区分组（老用法）
 *  - online 在线更新：节点由 proxy-providers 运行时拉取，重命名/分组迁移到 override/filter
 *
 * 顶层保持「订阅为底稿 + 自定义策略」结构：dns/hosts/experimental 等沿用订阅值。
 */

// 信息占位节点（剩余流量 / 套餐到期 / 过滤线路等），不参与地区分组与自动测速
export const INFO_NODE_RE =
  /(剩余|流量|套餐|到期|重置|过期|时间|过滤|线路|Bandwidth|Expire|Traffic|expire|traffic)/i;

// 地区策略定义：static 模式用 key 取节点数组，online 模式用 filter 匹配 provider
export const REGION_DEFS = [
  {
    strategy: "香港策略",
    flag: "🇭🇰",
    key: "hk_node",
    accent: "hk",
    filter: "(香港|HK|HongKong|🇭🇰)",
    exclude: "(剩余|流量|套餐|到期)",
  },
  {
    strategy: "台湾策略",
    flag: "🇨🇳",
    key: "tw_node",
    accent: "tw",
    filter: "(台湾|Taiwan|TW|🇨🇳.*台)",
    exclude: "(剩余|流量|套餐|到期)",
  },
  {
    strategy: "新加坡策略",
    flag: "🇸🇬",
    key: "sg_node",
    accent: "sg",
    filter: "(新加坡|SG|Singapore|🇸🇬)",
    exclude: "(剩余|流量|套餐|到期)",
  },
  {
    strategy: "美国策略",
    flag: "🇺🇸",
    key: "us_node",
    accent: "us",
    filter: "(美国|US|UnitedStates|洛杉矶|🇺🇸)",
    exclude: "(剩余|流量|套餐|到期)",
  },
  {
    strategy: "日本策略",
    flag: "🇯🇵",
    key: "jp_node",
    accent: "jp",
    filter: "(日本|JP|Japan|🇯🇵)",
    exclude: "(剩余|流量|套餐|到期)",
  },
  {
    strategy: "英国策略",
    flag: "🇬🇧",
    key: "uk_node",
    accent: "uk",
    filter: "(英国|UK|UnitedKingdom|伦敦|🇬🇧)",
    exclude: "(剩余|流量|套餐|到期)",
  },
  {
    strategy: "韩国策略",
    flag: "🇰🇷",
    key: "kr_node",
    accent: "kr",
    filter: "(韩国|KR|Korea|首尔|🇰🇷)",
    exclude: "(剩余|流量|套餐|到期)",
  },
  {
    strategy: "大陆策略",
    flag: "🇨🇳",
    key: "cn_node",
    accent: "cn",
    filter: "(大陆|国内|CN|China|🇨🇳)",
    exclude: "(剩余|流量|套餐|到期)",
  },
  {
    strategy: "其他策略",
    flag: "🏁",
    key: "other_node",
    accent: "other",
    // 其他 = 排除已知地区 + 信息节点
    filter: "",
    exclude:
      "(剩余|流量|套餐|到期|香港|HK|台湾|Taiwan|新加坡|SG|美国|US|日本|JP|英国|UK|韩国|KR|大陆|国内|CN)",
  },
];

// 9 个规则集：gh 为 "用户/仓库@分支/路径" 形式，可拼接 CDN 或 raw 直链
export const RULE_SETS = [
  {
    name: "ShuntCorrection",
    behavior: "classical",
    gh: "xiaomaoJT/QxScript@main/filter/ShuntCorrection.yaml",
    label: "规则修正(ShuntCorrection)",
    defaultTarget: "DIRECT",
  },
  {
    name: "Direct",
    behavior: "domain",
    gh: "Loyalsoldier/clash-rules@release/direct.txt",
    label: "直连(Direct)",
    defaultTarget: "DIRECT",
  },
  {
    name: "AdvertisingLite",
    behavior: "domain",
    gh: "blackmatrix7/ios_rule_script@master/rule/Clash/AdvertisingLite/AdvertisingLite_Classical.yaml",
    label: "广告拦截(AdvertisingLite)",
    defaultTarget: "REJECT",
  },
  {
    name: "Hijacking",
    behavior: "domain",
    gh: "blackmatrix7/ios_rule_script@master/rule/Clash/Hijacking/Hijacking.yaml",
    label: "防劫持(Hijacking)",
    defaultTarget: "REJECT",
  },
  {
    name: "Privacy",
    behavior: "domain",
    gh: "blackmatrix7/ios_rule_script@master/rule/Clash/Privacy/Privacy_Classical.yaml",
    label: "隐私防护(Privacy)",
    defaultTarget: "REJECT",
  },
  {
    name: "GitHub",
    behavior: "domain",
    gh: "blackmatrix7/ios_rule_script@master/rule/Clash/GitHub/GitHub.yaml",
    label: "GitHub服务(GitHub)",
    defaultTarget: "🦉S.GitHub服务",
  },
  {
    name: "Google",
    behavior: "domain",
    gh: "blackmatrix7/ios_rule_script@master/rule/Clash/Google/Google.yaml",
    label: "谷歌服务(Google)",
    defaultTarget: "🌈S.谷歌服务",
  },
  {
    name: "Streaming",
    behavior: "domain",
    gh: "blackmatrix7/ios_rule_script@master/rule/Clash/GlobalMedia/GlobalMedia_Classical.yaml",
    label: "国外流媒体(Streaming)",
    defaultTarget: "🌏S.全球策略",
  },
  {
    name: "Global",
    behavior: "domain",
    gh: "blackmatrix7/ios_rule_script@master/rule/Clash/Global/Global_Classical.yaml",
    label: "国外网络服务(Global)",
    defaultTarget: "🌏S.全球策略",
  },
];

// 策略组类型（页面可选 + 生成器消费）
export const GROUP_TYPES = [
  { type: "select", label: "手动选择", hint: "用户自行点选" },
  { type: "url-test", label: "自动测速", hint: "选最低延迟" },
  { type: "fallback", label: "故障转移", hint: "主节点失效切备用" },
  { type: "load-balance", label: "负载均衡", hint: "多节点轮询" },
];
// 注：relay（链式代理）已被新版 Mihomo / Clash Verge 内核移除，
// 链式转发请改用节点级 dialer-proxy，不再生成 relay 类型的策略组。

// ===== 功能型策略组（节点级）：按内核能力独立于地区分组 =====
// 注：手动选择不再单列——内置「🎲S.手动选择」已覆盖，避免重复
// 注：自动选择也不再单列——内置「🏳️‍🌈U.全部节点」已是全节点 url-test（延迟最低），避免重复
export const FUNCTION_GROUPS = [
  { key: "fallback", strategy: "故障转移", flag: "🛟", tag: "F", type: "fallback", hint: "主节点失效切备用" },
  { key: "balance", strategy: "负载均衡", flag: "⚖️", tag: "B", type: "load-balance", hint: "多节点轮询" },
];

// ===== 特殊用途策略组（规则级）：配合规则集分流 =====
export const PURPOSE_GROUPS = [
  { key: "media", strategy: "流媒体", flag: "🎬", hint: "Netflix / Disney / YouTube" },
  { key: "ai", strategy: "AI服务", flag: "🤖", hint: "ChatGPT / Claude / Gemini" },
  { key: "download", strategy: "下载加速", flag: "⬇️", hint: "大流量下载" },
  { key: "telegram", strategy: "电报", flag: "✈️", hint: "Telegram" },
  { key: "game", strategy: "游戏", flag: "🎮", hint: "游戏加速" },
];

// ===== 页面展示 / 默认排序统一采用这份顺序 =====
// XMC@4.15：功能组 → 地区组 → 用途组；与订阅里节点的实际先后无关
export const STRATEGY_ORDER = [
  ...FUNCTION_GROUPS.map((g) => g.strategy),
  "香港策略",
  "日本策略",
  "台湾策略",
  "新加坡策略",
  "美国策略",
  "英国策略",
  "韩国策略",
  "大陆策略",
  "其他策略",
  ...["下载加速", "流媒体", "AI服务", "电报", "游戏"],
];

// 策略组标准命名：flag + tag + "." + 名称
export const extraGroupName = (def) => `${def.flag}${def.tag || "S"}.${def.strategy}`;

// 所有新增策略名（用于步骤2勾选校验：这些不依赖地区节点）
export const EXTRA_STRATEGIES = [
  ...FUNCTION_GROUPS.map((g) => g.strategy),
  ...PURPOSE_GROUPS.map((g) => g.strategy),
];

// 兜底基础配置（订阅缺少 dns 等字段时使用，字段会被订阅值覆盖）
export const DEFAULT_BASE = {
  "mixed-port": 7890,
  "allow-lan": true,
  "bind-address": "*",
  mode: "rule",
  "log-level": "info",
  "external-controller": "127.0.0.1:9090",
  dns: {
    enable: true,
    listen: "127.0.0.1:53",
    ipv6: false,
    "default-nameserver": ["223.5.5.5", "119.29.29.29"],
    "enhanced-mode": "fake-ip",
    "fake-ip-range": "28.0.0.1/8",
    "fake-ip-filter": [
      "+.lan",
      "+.cn",
      "+.10010.com",
      "+.chinaunicom.com",
      "*.alipay.com",
      "*.alipayobjects.com",
      "connect.rom.miui.com",
      "localhost.ptlogin2.qq.com",
      "+.stun.*.*",
      "+.stun.*.*.*",
      "+.stun.*.*.*.*",
      "+.stun.*.*.*.*.*",
      "*.n.n.srv.nintendo.net",
      "+.stun.playstation.net",
      "*.msftncsi.com",
      "*.msftconnecttest.com",
      "ntp.ntsc.ac.cn",
    ],
    nameserver: [
      "https://doh.pub/dns-query",
      "https://dns.alidns.com/dns-query",
    ],
    fallback: ["tls://8.8.4.4", "https://dns.twnic.tw/dns-query"],
    "fallback-filter": {
      geoip: true,
      "geoip-code": "CN",
      ipcidr: ["240.0.0.0/4", "0.0.0.0/32"],
    },
  },
};

/**
 * 以订阅为底稿构建基础配置：保留 dns/hosts/experimental/cfw-* 等，
 * 仅剔除节点 / 策略组 / 规则 / 规则源四段。
 * keepProviders=true 时保留订阅自带 proxy-providers（在线模式）。
 */
export const buildBaseConfig = (subDoc, keepProviders = false) => {
  const base = JSON.parse(JSON.stringify(DEFAULT_BASE));
  if (subDoc && typeof subDoc === "object") {
    const doc = JSON.parse(JSON.stringify(subDoc));
    delete doc.proxies;
    delete doc["proxy-groups"];
    delete doc.rules;
    delete doc["rule-providers"];
    if (!keepProviders) delete doc["proxy-providers"];
    Object.assign(base, doc);
  }
  base.mode = "rule";
  if (!base["log-level"]) base["log-level"] = "info";
  return base;
};

/**
 * 根据规则源类型生成 rule-providers。
 * mode: "jsdmirror"(默认) | "jsdelivr" | "github" | "custom"
 * enabled: 可选，规则集名称数组，用于页面勾选控制
 */
export const buildRuleProviders = (
  mode = "jsdmirror",
  customPrefix = "",
  enabled = null
) => {
  const providers = {};
  RULE_SETS.forEach((rs) => {
    if (Array.isArray(enabled) && enabled.indexOf(rs.name) === -1) return;
    let url = "";
    if (mode === "github") {
      const m = rs.gh.match(/^([^/]+)\/([^@]+)@([^/]+)\/(.+)$/);
      url = `https://raw.githubusercontent.com/${m[1]}/${m[2]}/${m[3]}/${m[4]}`;
    } else {
      let prefix = "https://cdn.jsdmirror.com";
      if (mode === "jsdelivr") prefix = "https://cdn.jsdelivr.net";
      if (mode === "custom" && customPrefix) {
        prefix = customPrefix.trim().replace(/\/+$/, "");
      }
      url = `${prefix}/gh/${rs.gh}`;
    }
    providers[rs.name] = {
      type: "http",
      behavior: rs.behavior,
      url,
      path: `./ruleset/${rs.name}.yaml`,
      interval: 216000,
    };
  });
  return providers;
};

/**
 * 构建静态模式固定策略组（全球/手动/全部置顶，GitHub/谷歌服务紧随）。
 */
export const buildFixedGroups = (regionNames, nodeNames, manualNames) => [
  {
    name: "🌏S.全球策略",
    type: "select",
    proxies: [
      "DIRECT",
      "🏳️‍🌈U.全部节点",
      ...regionNames,
      "🎲S.手动选择",
      "REJECT",
    ],
  },
  {
    name: "🎲S.手动选择",
    type: "select",
    proxies: ["DIRECT", ...manualNames, "REJECT"],
  },
  {
    name: "🏳️‍🌈U.全部节点",
    type: "url-test",
    proxies: [...nodeNames],
    url: "http://captive.apple.com/",
    interval: 216000,
  },
  {
    name: "🦉S.GitHub服务",
    type: "select",
    proxies: [
      ...regionNames,
      "DIRECT",
      "🌏S.全球策略",
      "🏳️‍🌈U.全部节点",
      "🎲S.手动选择",
      "REJECT",
    ],
  },
  {
    name: "🌈S.谷歌服务",
    type: "select",
    proxies: [
      "🌏S.全球策略",
      ...regionNames,
      "🏳️‍🌈U.全部节点",
      "🎲S.手动选择",
      "DIRECT",
      "REJECT",
    ],
  },
];

/**
 * 构建「功能型策略组」：故障转移 / 负载均衡。
 * 手动选择与自动选择均由固定组覆盖（🎲S.手动选择 / 🏳️‍🌈U.全部节点），此处不再重复生成。
 * static 模式：proxies 引用真实节点名；online 模式：use 引用 provider。
 * opts.selected 为选中的策略名数组，opts.groupTypes 可覆盖类型。
 */
export const buildFunctionGroups = (selected, opts = {}) => {
  const {
    nodeNames = [],
    online = false,
    healthUrl = "http://captive.apple.com/",
    interval = 216000,
    timeout = 5000,
    tolerance = 100,
    groupTypes = {},
  } = opts;
  const groups = [];
  FUNCTION_GROUPS.forEach((fg) => {
    if (selected.indexOf(fg.strategy) === -1) return;
    const type = groupTypes[fg.strategy] || fg.type;
    const g = {
      name: extraGroupName(fg),
      type,
      [online ? "use" : "proxies"]: online ? ["all"] : [...nodeNames],
    };
    if (type !== "select") {
      g.url = healthUrl;
      g.interval = interval;
      g.timeout = timeout;
      if (type === "url-test" || type === "fallback") g.tolerance = tolerance;
    }
    groups.push(g);
  });
  return groups;
};

/**
 * 构建「特殊用途策略组」：流媒体 / AI服务 / 下载 / 游戏 / 电报。
 * 这些是 select 组，候选为全部节点/地区组/全球策略/手动选择，配合规则集分流。
 */
export const buildPurposeGroups = (selected, opts = {}) => {
  const { online = false, regionNames = [], includeFunctions = [] } = opts;
  const candidates = [
    "🌏S.全球策略",
    ...regionNames,
    "🏳️‍🌈U.全部节点",
    "🎲S.手动选择",
    ...includeFunctions,
    "DIRECT",
    "REJECT",
  ];
  return PURPOSE_GROUPS.filter((pg) => selected.indexOf(pg.strategy) !== -1).map(
    (pg) => ({
      name: extraGroupName(pg),
      type: "select",
      [online ? "use" : "proxies"]: online ? ["all"] : candidates,
    })
  );
};

/**
 * 构建「自定义混合策略组」：用户自由命名 + 选类型 + 挑选成员。
 * 成员可混合：地区组名 / 功能组名 / 用途组名 / 具体节点名 / DIRECT / REJECT。
 * static 模式：成员直接写进 proxies；online 模式：非 provider 成员写进 proxies，
 * 若含节点级 provider（hk/tw/.../all）则用 use 引用，二者可并存。
 * groups: [{ name, type, members: [...], useProviders: [...] }]
 */
export const buildCustomGroups = (groups = [], opts = {}) => {
  const {
    healthUrl = "http://captive.apple.com/",
    interval = 216000,
    timeout = 5000,
    tolerance = 100,
  } = opts;
  if (!Array.isArray(groups)) return [];
  return groups
    .filter((g) => g && g.name && Array.isArray(g.members) && g.members.length)
    .map((g) => {
      const type = g.type || "select";
      const out = {
        name: g.name,
        type,
        proxies: [...g.members],
      };
      if (Array.isArray(g.useProviders) && g.useProviders.length) {
        out.use = [...g.useProviders];
      }
      if (type !== "select") {
        out.url = healthUrl;
        out.interval = interval;
        out.timeout = timeout;
        if (type === "url-test" || type === "fallback") out.tolerance = tolerance;
      }
      return out;
    });
};

/**
 * XMC@4.11：自动型自定义组展开「成员策略组」。
 *
 * Mihomo / Clash 的 url-test / fallback / load-balance 若直接引用另一个策略组，
 * 只会测该组「当前选中的节点」，不会遍历组里的全部节点。
 * 因此把成员中的策略组递归展开成具体节点 / provider 引用，
 * 让「香港策略 + 日本策略」真正覆盖两地所有节点，无需先手动进组选节点。
 * select 类型保持原样（手动组引用策略组是有意义的）。
 *
 * allGroups: 已完成 concat 的全部策略组；customNames: 自定义组名列表。
 * 返回新数组，不修改入参。
 */
export const expandAutoCustomGroups = (allGroups = [], customNames = []) => {
  if (!Array.isArray(allGroups) || !customNames.length) return allGroups;
  const list = JSON.parse(JSON.stringify(allGroups));
  const byName = new Map();
  list.forEach((g) => {
    if (g && g.name) byName.set(g.name, g);
  });
  const AUTO_TYPES = ["url-test", "fallback", "load-balance"];
  const customSet = new Set(customNames);

  // 展开一个成员名：策略组 → 递归取它的 proxies / use；节点名或 DIRECT/REJECT 原样保留
  const collect = (name, seen) => {
    if (!byName.has(name)) return { proxies: [name], use: [] };
    if (seen.has(name)) return { proxies: [], use: [] }; // 防环形引用
    const nextSeen = new Set(seen);
    nextSeen.add(name);
    const group = byName.get(name);
    const proxies = [];
    const use = [];
    (Array.isArray(group.proxies) ? group.proxies : []).forEach((n) => {
      const r = collect(n, nextSeen);
      r.proxies.forEach((x) => proxies.push(x));
      r.use.forEach((x) => use.push(x));
    });
    (Array.isArray(group.use) ? group.use : []).forEach((x) => use.push(x));
    return { proxies, use };
  };

  list.forEach((g) => {
    if (!g || !customSet.has(g.name) || AUTO_TYPES.indexOf(g.type) === -1) return;
    const proxies = [];
    const use = [];
    (Array.isArray(g.proxies) ? g.proxies : []).forEach((n) => {
      const r = collect(n, new Set([g.name]));
      r.proxies.forEach((x) => proxies.push(x));
      r.use.forEach((x) => use.push(x));
    });
    (Array.isArray(g.use) ? g.use : []).forEach((x) => use.push(x));
    g.proxies = [...new Set(proxies)];
    g.use = [...new Set(use)];
    if (!g.proxies.length) delete g.proxies;
    if (!g.use.length) delete g.use;
  });
  return list;
};

/**
 * XMC@4.8：补全「🌏S.全球策略」成员，纳入其余全部策略组（功能/用途/自定义/地区等）。
 * 同时移除其他组里对全球策略的反向引用，避免 A → B → A 循环引用。
 * 返回新的数组，不修改入参。
 */
export const completeGlobalGroup = (groups, opts = {}) => {
  const GLOBAL = "🌏S.全球策略";
  const { order = [] } = opts;
  if (!Array.isArray(groups)) return groups;
  const list = JSON.parse(JSON.stringify(groups));
  const global = list.find((g) => g && g.name === GLOBAL);
  if (!global) return list;
  const others = list.filter((g) => g && g.name !== GLOBAL && g.name);
  const names = others.map((g) => g.name);

  // 清掉其他组内指向全球策略的引用，防止循环
  others.forEach((g) => {
    ["proxies", "use"].forEach((k) => {
      if (Array.isArray(g[k]))
        g[k] = g[k].filter((n) => n !== GLOBAL);
    });
    if (Array.isArray(g.proxies) && !g.proxies.length && !g.use?.length)
      g.proxies = ["DIRECT"];
  });

  // 全球策略成员：DIRECT + 全部节点 + 其余所有组 + REJECT（去重）
  const base = ["DIRECT", "🏳️‍🌈U.全部节点"];
  const rank = (n) => {
    const i = order.indexOf(n);
    return i === -1 ? order.length + names.indexOf(n) : i;
  };
  const groupNames = names.slice().sort((a, b) => rank(a) - rank(b));
  global.proxies = Array.from(
    new Set(base.concat(groupNames, ["REJECT"]))
  );
  return list;
};

/**
 * 构建在线更新模式的 proxy-providers。
 * 每个地区一个 provider + 一个 all provider（供手动选择/全部节点使用）。
 * 重命名/加国旗迁移到 override，信息节点由 exclude-filter 排除。
 */
export const buildProxyProviders = (subUrl, opts = {}) => {
  if (!subUrl) return {};
  const {
    // XMC@4.15 默认留空：让客户端用自身 UA 拉取订阅。
    // 机场常按 UA 区分下发内容，写死 clash-verge UA 会让 FLClash 拉到
    // 另一套节点参数，表现为「原订阅能用、provider 节点全挂」。
    userAgent = "",
    interval = 3600,
    healthUrl = "http://captive.apple.com/",
    healthInterval = 600,
    nodeDel = "",
    nodeReplace = "",
    addFlag = true,
  } = opts;
  // UA 为空时完全不输出 header 段（用客户端默认 UA）；非空时才写。
  // 值用字符串数组，兼容要求 []string 的 Mihomo / FLClash 内核。
  const uaHeader = userAgent ? { header: { "User-Agent": [userAgent] } } : {};
  const providers = {};
  const makeOverride = (flag) => {
    const ov = {};
    if (addFlag && flag) ov["additional-prefix"] = flag + " ";
    // Mihomo / FLClash 的 override.proxy-name 是对象数组 [{pattern, target}]，
    // 不是扁平字符串数组；否则 Go 内核解析时会类型断言失败。
    const rules = [];
    if (nodeDel) rules.push({ pattern: nodeDel, target: "" });
    if (nodeReplace && nodeReplace.indexOf("=>") !== -1) {
      const [pattern, target] = nodeReplace.split("=>").map((s) => s.trim());
      if (pattern) rules.push({ pattern, target: target || "" });
    }
    if (rules.length) ov["proxy-name"] = rules;
    return ov;
  };
  REGION_DEFS.forEach((def) => {
    const p = {
      type: "http",
      url: subUrl,
      path: `./providers/${def.key}.yaml`,
      interval,
      ...uaHeader,
      "exclude-filter": def.exclude,
      "health-check": {
        enable: true,
        url: healthUrl,
        interval: healthInterval,
      },
      override: makeOverride(def.flag),
    };
    if (def.filter) p.filter = def.filter;
    providers[def.key] = p;
  });
  providers.all = {
    type: "http",
    url: subUrl,
    path: "./providers/all.yaml",
    interval,
    ...uaHeader,
    "exclude-filter":
      "(剩余|流量|套餐|到期|重置|过期|线路|Bandwidth|Expire|Traffic)",
    "health-check": {
      enable: true,
      url: healthUrl,
      interval: healthInterval,
    },
    override: makeOverride(""),
  };
  return providers;
};

/**
 * 在线模式策略组：地区组 use 对应 provider，select 组引用组名。
 * regionNames 为地区组名数组（如 ["🇭🇰U.香港策略"]）。
 * opts.regionTypes 可覆盖各地区组类型（fallback / load-balance 等）。
 */
export const buildOnlineGroups = (regionNames, opts = {}) => {
  const {
    allUse = ["all"],
    healthUrl = "http://captive.apple.com/",
    interval = 216000,
    tolerance = 100,
    timeout = 5000,
    regionTypes = {},
  } = opts;
  const testGroup = (name, use, type = "url-test") => {
    const g = { name, type, use, url: healthUrl, interval, timeout };
    if (type === "url-test" || type === "fallback") g.tolerance = tolerance;
    return g;
  };
  const groups = [
    {
      name: "🌏S.全球策略",
      type: "select",
      proxies: [
        "DIRECT",
        "🏳️‍🌈U.全部节点",
        ...regionNames,
        "🎲S.手动选择",
        "REJECT",
      ],
    },
    { name: "🎲S.手动选择", type: "select", use: allUse },
    testGroup("🏳️‍🌈U.全部节点", allUse),
    {
      name: "🦉S.GitHub服务",
      type: "select",
      proxies: [
        ...regionNames,
        "DIRECT",
        "🌏S.全球策略",
        "🏳️‍🌈U.全部节点",
        "🎲S.手动选择",
        "REJECT",
      ],
    },
    {
      name: "🌈S.谷歌服务",
      type: "select",
      proxies: [
        "🌏S.全球策略",
        ...regionNames,
        "🏳️‍🌈U.全部节点",
        "🎲S.手动选择",
        "DIRECT",
        "REJECT",
      ],
    },
  ];
  const regionGroups = regionNames.map((gname) => {
    const def = REGION_DEFS.find((r) => gname.indexOf(r.flag + "U.") === 0);
    const key = def ? def.key : "all";
    return testGroup(gname, [key], regionTypes[gname] || "url-test");
  });
  return groups.concat(regionGroups);
};

/**
 * 构建规则：静态/在线通用，目标组可绑定。
 * targets: { RuleName: "策略组名" }，缺省用 RULE_SETS.defaultTarget。
 * enabled: 启用的规则集名称数组，缺省全部。
 */
export const buildRules = (opts = {}) => {
  const {
    targets = {},
    enabled = null,
    geoTarget = "DIRECT",
    finalTarget = "🌏S.全球策略",
    patches = [],
    patchPosition = "beforeMatch",
  } = opts;
  const lines = [];
  RULE_SETS.forEach((rs) => {
    if (Array.isArray(enabled) && enabled.indexOf(rs.name) === -1) return;
    lines.push(`RULE-SET,${rs.name},${targets[rs.name] || rs.defaultTarget}`);
  });
  lines.push(`GEOIP,CN,${geoTarget}`);
  lines.push(`MATCH,${finalTarget}`);
  return applyRulePatches(lines, patches, patchPosition);
};

/**
 * XMC@4.3 节点过滤：按关键词/正则保留或排除节点名。
 * rule: { mode: "include"|"exclude", keywords: "a|b", regex: false }
 * 返回 true 表示保留；无有效规则时全部保留。
 */
export const buildNodeFilter = (rule = {}) => {
  const { mode = "exclude", keywords = "", regex = false } = rule || {};
  const raw = String(keywords || "").trim();
  if (!raw) return () => true;
  let match;
  if (regex) {
    let re;
    try {
      re = new RegExp(raw, "i");
    } catch (e) {
      return () => true; // 非法正则不拦截，避免生成不可用配置
    }
    match = (name) => re.test(name);
  } else {
    const keys = raw
      .split(/[|｜]/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (!keys.length) return () => true;
    match = (name) => {
      const lower = String(name).toLowerCase();
      return keys.some((k) => lower.indexOf(k) !== -1);
    };
  }
  return (name) => (mode === "include" ? match(name) : !match(name));
};

/** XMC@4.3 把节点过滤规则转成正则字符串（非法规则返回 null） */
export const nodeFilterRegex = (rule = {}) => {
  const { mode = "exclude", keywords = "", regex = false } = rule || {};
  const raw = String(keywords || "").trim();
  if (mode === "off" || !raw) return null;
  if (regex) {
    try {
      new RegExp(raw, "i");
    } catch (e) {
      return null;
    }
    return raw;
  }
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = raw
    .split(/[|｜]/)
    .map((s) => esc(s.trim()))
    .filter(Boolean);
  return parts.length ? parts.join("|") : null;
};

/** XMC@4.3 静态模式：过滤节点并清理所有策略组引用 */
export const applyStaticNodeFilter = (cfg, rule) => {
  const pattern = nodeFilterRegex(rule);
  if (!pattern) return cfg;
  const keep = buildNodeFilter(rule);
  if (Array.isArray(cfg.proxies))
    cfg.proxies = cfg.proxies.filter((p) => keep(p.name));
  const groupNames = new Set((cfg["proxy-groups"] || []).map((g) => g.name));
  (cfg["proxy-groups"] || []).forEach((g) => {
    ["proxies", "use"].forEach((k) => {
      if (Array.isArray(g[k]))
        g[k] = g[k].filter(
          (n) => groupNames.has(n) || n === "DIRECT" || n === "REJECT" || keep(n)
        );
    });
  });
  return cfg;
};

/** XMC@4.3 在线模式：把节点过滤并入 provider 的 exclude-filter / filter */
export const applyProviderNodeFilter = (providers, rule) => {
  const pattern = nodeFilterRegex(rule);
  if (!pattern) return providers;
  const mode = (rule && rule.mode) || "exclude";
  const out = JSON.parse(JSON.stringify(providers));
  Object.values(out).forEach((p) => {
    if (mode === "include") {
      // 包含模式只作用于无地区 filter 的 all provider，避免破坏地区分组语义
      if (p.filter === undefined) p.filter = pattern;
    } else {
      const base = p["exclude-filter"];
      p["exclude-filter"] = base ? `(${base}|${pattern})` : pattern;
    }
  });
  return out;
};

/**
 * XMC@4.3 规则补丁注入：把用户自定义规则行插到指定位置。
 * lines 为字符串数组（已去空行/注释）；position:
 *   top | beforeRules | beforeGeo | beforeMatch | bottom
 * 默认 beforeMatch（GEOIP 之后、MATCH 之前）。
 */
export const applyRulePatches = (rules, lines = [], position = "beforeMatch") => {
  const patches = (Array.isArray(lines) ? lines : [])
    .map((s) => String(s).trim())
    .filter((s) => s && !/^#/.test(s));
  if (!patches.length) return rules;
  const out = [...rules];
  const matchIdx = out.findIndex((l) => /^MATCH\s*,/i.test(l));
  const geoIdx = out.findIndex((l) => /^GEOIP\s*,/i.test(l));
  let at;
  switch (position) {
    case "top":
      at = 0;
      break;
    case "beforeRules":
      at = geoIdx > 0 ? 0 : out.length; // 规则集之前 = 开头
      break;
    case "beforeGeo":
      at = geoIdx > 0 ? geoIdx : out.length;
      break;
    case "bottom":
      at = out.length;
      break;
    case "beforeMatch":
    default:
      at = matchIdx > 0 ? matchIdx : out.length;
  }
  out.splice(at, 0, ...patches);
  return out;
};

/**
 * 高级配置覆盖：以订阅底稿为默认值，仅覆盖用户显式编辑过的字段。
 */
export const applyAdvanced = (base, adv = {}) => {
  const out = JSON.parse(JSON.stringify(base));
  const portFields = [
    "mixed-port",
    "port",
    "socks-port",
    "redir-port",
    "allow-lan",
    "bind-address",
    "mode",
    "log-level",
    "external-controller",
    "secret",
  ];
  portFields.forEach((k) => {
    if (adv[k] !== undefined && adv[k] !== "") out[k] = adv[k];
  });
  if (adv.dns && typeof adv.dns === "object") {
    const dns = Object.assign({}, out.dns || {});
    Object.entries(adv.dns).forEach(([k, v]) => {
      if (v === "" || v === undefined || v === null) return;
      if (
        (k === "nameserver" || k === "fallback" || k === "fake-ip-filter") &&
        typeof v === "string"
      ) {
        const arr = v
          .split(/[,，]/)
          .map((s) => s.trim())
          .filter(Boolean);
        if (arr.length) dns[k] = arr;
      } else {
        dns[k] = v;
      }
    });
    out.dns = dns;
  }
  ["tun", "sniffer", "experimental"].forEach((k) => {
    if (adv[k] && typeof adv[k] === "object") {
      const merged = Object.assign({}, out[k] || {}, adv[k]);
      // 仅含 enable:false 且原来没有该段时，不输出空段
      const keys = Object.keys(merged).filter((x) => x !== "enable");
      if (merged.enable || keys.length) out[k] = merged;
      else delete out[k];
    }
  });
  return out;
};
