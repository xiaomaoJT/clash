<template>
  <div
    class="container-content"
    v-loading="loading"
    element-loading-text="正在处理配置，请稍候…"
    element-loading-background="rgba(13, 17, 28, 0.85)"
  >
    <div class="page-hero">
      <div class="hero-main">
        <div class="hero-title">⚡ XiaoMao Clash Config</div>
        <div class="hero-sub">机场订阅解析 · 策略组自动生成 · 完全离线无泄漏</div>
        <div class="hero-badges">
          <span class="hero-badge">XMC@4.15</span>
          <span class="hero-badge">订阅为底稿</span>
          <span class="hero-badge">Clash / FLClash 双格式</span>
        </div>
      </div>
      <div class="hero-actions">
        <el-button class="hero-link" @click="tutorialDialogVisible = true">
          📖 使用教程
        </el-button>
        <el-button v-if="activeStep > 0" class="hero-link" @click="goBack">
          ↺ 重新开始
        </el-button>
      </div>
    </div>
    <el-alert
      v-if="activeStep == 0"
      :closable="false"
      title="① 粘贴机场订阅链接，或上传配置文件（.yaml）"
      type="warning"
      description="全程浏览器本地解析，不上传任何数据"
    ></el-alert>
    <el-alert
      v-if="activeStep == 1"
      :closable="false"
      title="② 选择要移除的节点与要启用的地区策略"
      type="warning"
      description="全程浏览器本地解析，不上传任何数据"
    ></el-alert>
    <el-alert
      v-if="activeStep == 2"
      :closable="false"
      title="③ 检查地区节点组（空策略会自动忽略）"
      type="warning"
      description="全程浏览器本地解析，不上传任何数据"
    ></el-alert>
    <el-alert
      v-if="activeStep == 3"
      :closable="false"
      title="④ 选择分流规则源与配置书写格式"
      type="warning"
      description="全程浏览器本地解析，不上传任何数据"
    ></el-alert>
    <el-alert
      v-if="activeStep == 4"
      :closable="false"
      title="⑤ 配置已生成，可复制或下载导入客户端"
      type="warning"
      description="全程浏览器本地解析，不上传任何数据"
    ></el-alert>
    <el-alert
      v-if="activeStep == 5"
      :closable="false"
      title="感谢使用 XiaoMao_Clash"
      type="warning"
      description="全程浏览器本地解析，不上传任何数据"
    ></el-alert>

    <div class="div-steps">
      <div
        v-for="(item, index) in stepList"
        :key="item"
        class="step-item"
        :class="{
          'is-active': activeStep == index,
          'is-done': activeStep > index,
          'is-visited': index <= maxStep,
        }"
        @click="goStep(index)"
      >
        <span class="step-dot">{{ activeStep > index ? "✓" : index + 1 }}</span>
        <span class="step-text">{{ item }}</span>
      </div>
    </div>

    <el-collapse-transition>
      <div v-show="activeStep == 0">
        <div class="content-input">
          <div class="sub-hero" v-if="sliderValue != 100">
            <div class="sub-hero-icon">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 3v10m0 0 3.5-3.5M12 13 8.5 9.5"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <path
                  d="M4 14.5V17a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-2.5"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                />
              </svg>
            </div>
            <div class="sub-hero-body">
              <div class="sub-hero-head">
                <span class="sub-hero-title">链接订阅</span>
                <span class="sub-hero-desc">粘贴订阅链接一键解析，无需下载文件</span>
                <span
                  class="sub-adv-toggle"
                  @click="showSubAdv = !showSubAdv"
                >
                  {{ showSubAdv ? "收起高级" : "高级" }}
                </span>
              </div>
              <div class="sub-hero-row">
                <div class="sub-input-wrap" :class="{ 'is-focus': subFocused }">
                  <svg class="sub-input-icon" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M10.5 13.5a4 4 0 0 0 5.66 0l3-3a4 4 0 1 0-5.66-5.66l-1.2 1.2M13.5 10.5a4 4 0 0 0-5.66 0l-3 3a4 4 0 1 0 5.66 5.66l1.2-1.2"
                      stroke="currentColor"
                      stroke-width="1.7"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                  <input
                    class="sub-input-native"
                    v-model="subUrl"
                    type="text"
                    spellcheck="false"
                    placeholder="https://xxx.com/api/v1/client/subscribe?token=…"
                    @focus="subFocused = true"
                    @blur="subFocused = false"
                    @keyup.enter="parseSubscription"
                  />
                  <button
                    class="sub-go"
                    :class="{ 'is-loading': subLoading }"
                    :disabled="subLoading"
                    @click="parseSubscription"
                  >
                    <span v-if="!subLoading">解析订阅</span>
                    <span v-else class="sub-go-spinner"></span>
                  </button>
                </div>
              </div>
              <div class="sub-adv" v-if="showSubAdv">
                <span class="sub-adv-label">CORS 代理前缀</span>
                <el-input
                  v-model="subProxyPrefix"
                  size="small"
                  placeholder="形如 https://your-proxy/?url= ；本地运行留空即可"
                />
              </div>
              <div class="sub-adv-tip" v-if="showSubAdv">
                本地运行（npm run serve）自动使用内置解析服务；纯静态部署到服务器时浏览器无法绕过订阅接口的跨域限制，可在上方填写自备的 CORS 代理前缀，或改用文件上传
              </div>
              <div class="sub-error" v-if="subError">{{ subError }}</div>
            </div>
          </div>
          <div class="sub-or" v-if="sliderValue != 100">
            <span>或</span>
          </div>
          <div class="input-div" v-if="sliderValue != 100">
            <span class="input-label">上传配置</span>
            <el-upload
              class="input-content input-upload"
              :class="{ 'is-uploading': uploadLoading }"
              action=""
              :on-change="handleUpload"
              :show-file-list="true"
              multiple
              accept=".yaml,.yam"
              :auto-upload="false"
              drag
            >
              <template v-if="uploadLoading">
                <div class="upload-loading">
                  <span class="upload-spinner"></span>
                  正在读取配置文件…
                </div>
              </template>
              <template v-else>
                <Upload class="el-icon-upload"></Upload>
                <div class="el-upload__text">
                  将文件拖到此处
                  <br />
                  或
                  <em>点击上传</em>
                </div>
              </template>
              <template #tip>
                <div class="el-upload__tip">
                  只支持上传 .yaml、.yam 文件，支持多份配置合并
                </div>
              </template>
            </el-upload>
          </div>
          <div class="input-div">
            <span class="input-label">源代码模式</span>
            <el-slider
              class="input-content mode-slider"
              v-model="sliderValue"
              :show-tooltip="false"
              :min="99"
              :max="100"
            ></el-slider>
          </div>
          <div class="input-div" v-if="sliderValue == 100">
            <span class="input-label">获取示例代码</span>
            <div class="input-content">
              <el-button type="primary" @click="resourceValue = templateYaml">
                获取示例
              </el-button>
              <el-button type="warning" @click="resourceValue = ''">
                清空示例
              </el-button>
            </div>
          </div>
          <div class="input-div">
            <span class="input-label">
              {{ sliderValue == 100 ? "填写配置代码" : "上传的配置" }}
            </span>
            <el-input
              class="input-content"
              type="textarea"
              :rows="16"
              :placeholder="
                sliderValue == 100
                  ? '配置代码必须且只能包含一个proxies参数'
                  : '请上传配置'
              "
              v-model="resourceValue"
            ></el-input>
          </div>
          <div class="input-button">
            <el-button type="primary" size="small" @click="goBack">
              重新开始
            </el-button>
            <el-button
              type="primary"
              size="small"
              :loading="parseLoading"
              :disabled="parseLoading"
              @click="conVerCode"
            >
              下一步：转换处理
            </el-button>
          </div>
        </div>
        <el-divider content-position="center" style="padding-bottom: 60px">
          XiaoMao
        </el-divider>
      </div>
    </el-collapse-transition>

    <el-collapse-transition>
      <div v-show="activeStep == 1">
        <div class="hint-line">
          💡 节点名支持「正则删除 → 国旗优化 → 正则替换」三步处理；重名节点会自动追加
          -2 / -3 后缀，若正则处理后出现重名将无法进入下一步。
        </div>
        <div class="content-input">
          <div class="input-div">
            <span class="input-label">格式化配置</span>
            <div class="input-content json-panel">
              <div class="json-panel-head">
                <span>订阅原始结构</span>
                <span class="json-panel-ops">
                  <span>共 {{ nodeList.length }} 个节点</span>
                  <button
                    class="panel-toggle"
                    @click="jsonPanelOpen = !jsonPanelOpen"
                  >
                    <span>{{ jsonPanelOpen ? "收起源码" : "展开源码" }}</span>
                    <span
                      class="panel-toggle-icon"
                      :class="{ 'is-open': jsonPanelOpen }"
                    >
                      ⌄
                    </span>
                  </button>
                </span>
              </div>
              <el-collapse-transition>
                <div v-show="jsonPanelOpen" class="json-panel-body">
                  <json-viewer
                    theme="my-awesome-json-theme"
                    :value="dealValue"
                    :copyable="{
                      copyText: '复制',
                      copiedText: '复制成功',
                      timeout: 2000,
                    }"
                    boxed
                    sort
                  />
                </div>
              </el-collapse-transition>
            </div>
          </div>

          <div class="input-div">
            <span class="input-label">需要移除的节点</span>
            <div class="input-content">
              <div class="chip-tools">
                <el-button size="small" @click="checkList = []">
                  保留全部
                </el-button>
                <el-button size="small" @click="checkList = [...nodeList]">
                  全部移除
                </el-button>
                <span class="chip-hint">
                  已选 {{ checkList.length }} / {{ nodeList.length }} 个
                </span>
              </div>
              <div class="chip-box">
                <span
                  v-for="item in nodeList"
                  :key="item"
                  class="chip"
                  :class="{ 'is-active': checkList.includes(item) }"
                  @click="toggleCheck('checkList', item)"
                >
                  {{ item }}
                </span>
              </div>
            </div>
          </div>
          <div class="input-div">
            <span class="input-label">节点名国旗优化</span>
            <el-row class="input-content" :gutter="10">
              <el-col :span="12">
                <el-switch
                  v-model="proxyNameFlag"
                  active-text="添加国旗"
                  inactive-text="移除国旗"
                ></el-switch>
              </el-col>
              <el-col :span="12">
                <el-switch
                  v-if="proxyNameFlag"
                  v-model="proxyNameArea"
                  :active-value="0"
                  :inactive-value="1"
                  active-text="国行国标"
                  inactive-text="外行鬼标"
                ></el-switch>
              </el-col>
            </el-row>
          </div>
          <div class="input-div">
            <span class="input-label">节点名正则删除</span>
            <el-row class="input-content" :gutter="10">
              <el-col :span="12">
                <el-input
                  v-model="proxyNameDel"
                  placeholder="输入需要删除的字，用英文`|`间隔"
                ></el-input>
              </el-col>
            </el-row>
          </div>
          <div class="input-div">
            <span class="input-label">节点名正则替换</span>
            <el-row class="input-content" :gutter="10">
              <el-col :span="12">
                <el-input
                  v-model="proxyNameReO"
                  placeholder="输入需要替换的字，用英文`|`间隔"
                ></el-input>
              </el-col>
              <el-col :span="12">
                <el-input
                  v-model="proxyNameReN"
                  placeholder="输入需要显示的字"
                ></el-input>
              </el-col>
            </el-row>
          </div>
          <div class="input-div">
            <span class="input-label">需要配置的策略</span>
            <div class="input-content">
              <div class="chip-tools">
                <el-button size="small" @click="checkProxyList = [...proxyList]">
                  全选
                </el-button>
                <el-button size="small" @click="checkProxyList = []">
                  清空
                </el-button>
                <span class="chip-hint">
                  已选 {{ checkProxyList.length }} / {{ proxyList.length }} 个，
                  地区策略无节点将自动忽略；功能/用途策略始终有效
                </span>
              </div>
              <div class="chip-box">
                <span
                  v-for="item in proxyList"
                  :key="item"
                  class="chip"
                  :class="{
                    'is-active': checkProxyList.includes(item),
                    'chip-function': FUNCTION_GROUPS.some(g => g.strategy === item),
                    'chip-purpose': PURPOSE_GROUPS.some(g => g.strategy === item),
                  }"
                  :title="(FUNCTION_GROUPS.concat(PURPOSE_GROUPS).find(g => g.strategy === item) || {}).hint || ''"
                  @click="toggleCheck('checkProxyList', item)"
                >
                  {{ item }}
                </span>
              </div>
            </div>
          </div>
          <div class="input-button">
            <el-button type="primary" size="small" @click="activeStep--">
              上一步
            </el-button>
            <el-button type="primary" size="small" @click="analysisCode">
              下一步：解析处理
            </el-button>
          </div>
          <el-divider content-position="center" style="padding-bottom: 60px">
            小帽集团
          </el-divider>
        </div>
      </div>
    </el-collapse-transition>

    <el-collapse-transition>
      <div v-show="activeStep == 2">
        <div class="content-input">
          <div class="strategy-intro">
            <div class="strategy-intro-head">
              <span class="strategy-intro-title">🧩 已启用策略概览</span>
              <span class="strategy-intro-note">
                功能型策略按内核能力处理节点；用途型策略配合规则集分流
              </span>
            </div>
            <div class="strategy-intro-groups">
              <div class="strategy-intro-block">
                <span class="sib-label">功能型</span>
                <span
                  class="sib-chip"
                  v-for="g in FUNCTION_GROUPS.filter(x => finishProxyList.includes(x.strategy))"
                  :key="'f-'+g.key"
                  :title="g.hint"
                >{{ g.flag }} {{ g.strategy }}</span>
                <span class="sib-empty" v-if="!FUNCTION_GROUPS.some(x => finishProxyList.includes(x.strategy))">未选择</span>
              </div>
              <div class="strategy-intro-block">
                <span class="sib-label">用途型</span>
                <span
                  class="sib-chip sib-purpose"
                  v-for="g in PURPOSE_GROUPS.filter(x => finishProxyList.includes(x.strategy))"
                  :key="'p-'+g.key"
                  :title="g.hint"
                >{{ g.flag }} {{ g.strategy }}</span>
                <span class="sib-empty" v-if="!PURPOSE_GROUPS.some(x => finishProxyList.includes(x.strategy))">未选择</span>
              </div>
            </div>
          </div>
          <el-row class="json-row">
            <el-col :span="12">
              <label>🏓️ 节点组源码</label>
              <json-viewer
                class="input-content"
                theme="my-awesome-json-theme"
                :value="dealValue_proxies"
                :copyable="{
                  copyText: '复制',
                  copiedText: '复制成功',
                  timeout: 2000,
                }"
                boxed
                sort
              />
            </el-col>

            <el-col :span="12">
              <label>⚽️ 全部节点组</label>
              <json-viewer
                class="input-content"
                theme="my-awesome-json-theme"
                :value="dealValue_proxies_name"
                :copyable="{
                  copyText: '复制',
                  copiedText: '复制成功',
                  timeout: 2000,
                }"
                boxed
                sort
              />
            </el-col>
            <el-col :span="12">
              <label>🏈 其他节点组</label>
              <json-viewer
                class="input-content"
                theme="my-awesome-json-theme"
                :value="other_node"
                :copyable="{
                  copyText: '复制',
                  copiedText: '复制成功',
                  timeout: 2000,
                }"
                boxed
                sort
              />
            </el-col>
            <el-col :span="12" v-if="checkProxyList.indexOf('香港策略') != -1">
              <label>🇭🇰 香港节点组</label>
              <json-viewer
                class="input-content"
                theme="my-awesome-json-theme"
                :value="hk_node"
                :copyable="{
                  copyText: '复制',
                  copiedText: '复制成功',
                  timeout: 2000,
                }"
                boxed
                sort
              />
            </el-col>
            <el-col :span="12" v-if="checkProxyList.indexOf('台湾策略') != -1">
              <label>🇨🇳 台湾节点组</label>
              <json-viewer
                class="input-content"
                theme="my-awesome-json-theme"
                :value="tw_node"
                :copyable="{
                  copyText: '复制',
                  copiedText: '复制成功',
                  timeout: 2000,
                }"
                boxed
                sort
              />
            </el-col>
            <el-col :span="12" v-if="checkProxyList.indexOf('日本策略') != -1">
              <label>🇯🇵 日本节点组</label>
              <json-viewer
                class="input-content"
                theme="my-awesome-json-theme"
                :value="jp_node"
                :copyable="{
                  copyText: '复制',
                  copiedText: '复制成功',
                  timeout: 2000,
                }"
                boxed
                sort
              />
            </el-col>
            <el-col
              :span="12"
              v-if="checkProxyList.indexOf('新加坡策略') != -1"
            >
              <label>🇸🇬 新加坡节点组</label>
              <json-viewer
                class="input-content"
                theme="my-awesome-json-theme"
                :value="sg_node"
                :copyable="{
                  copyText: '复制',
                  copiedText: '复制成功',
                  timeout: 2000,
                }"
                boxed
                sort
              />
            </el-col>
            <el-col :span="12" v-if="checkProxyList.indexOf('美国策略') != -1">
              <label>🇺🇸 美国节点组</label>
              <json-viewer
                class="input-content"
                theme="my-awesome-json-theme"
                :value="us_node"
                :copyable="{
                  copyText: '复制',
                  copiedText: '复制成功',
                  timeout: 2000,
                }"
                boxed
                sort
              />
            </el-col>
            <el-col :span="12" v-if="checkProxyList.indexOf('英国策略') != -1">
              <label>🇬🇧 英国节点组</label>
              <json-viewer
                class="input-content"
                theme="my-awesome-json-theme"
                :value="uk_node"
                :copyable="{
                  copyText: '复制',
                  copiedText: '复制成功',
                  timeout: 2000,
                }"
                boxed
                sort
              />
            </el-col>
            <el-col :span="12" v-if="checkProxyList.indexOf('韩国策略') != -1">
              <label>🇰🇷 韩国节点组</label>
              <json-viewer
                class="input-content"
                theme="my-awesome-json-theme"
                :value="kr_node"
                :copyable="{
                  copyText: '复制',
                  copiedText: '复制成功',
                  timeout: 2000,
                }"
                boxed
                sort
              />
            </el-col>
            <el-col :span="12" v-if="checkProxyList.indexOf('大陆策略') != -1">
              <label>🇨🇳 大陆节点组</label>
              <json-viewer
                class="input-content"
                theme="my-awesome-json-theme"
                :value="cn_node"
                :copyable="{
                  copyText: '复制',
                  copiedText: '复制成功',
                  timeout: 2000,
                }"
                boxed
                sort
              />
            </el-col>
          </el-row>

          <div class="input-button" style="margin-top: 20px">
            <el-button type="primary" size="small" @click="activeStep--">
              上一步
            </el-button>
            <el-button type="primary" size="small" @click="customDeal">
              下一步：配置自定义
            </el-button>
          </div>
        </div>
        <el-divider content-position="center" style="padding-bottom: 60px">
          XiaoMao
        </el-divider>
      </div>
    </el-collapse-transition>

    <el-collapse-transition>
      <div v-show="activeStep == 3">
        <div class="content-input">
          <!-- XMC@4.0 双模式开关 -->
          <el-card class="card-block mode-card">
            <div class="input-div">
              <span class="input-label">生成模式</span>
              <div class="input-content">
                <el-radio-group v-model="configMode" size="small" class="mode-group">
                  <el-radio-button value="static">静态快照</el-radio-button>
                  <el-radio-button value="online">在线更新</el-radio-button>
                </el-radio-group>
                <div class="mode-hint">
                  <template v-if="configMode === 'static'">
                    节点固化为列表，改名/国旗/地区分组在生成时完成。适合固定节点、离线使用。
                  </template>
                  <template v-else>
                    节点由订阅链接实时拉取（proxy-providers），机场增删节点自动同步，需填写订阅地址。
                  </template>
                </div>
                <div v-if="configMode === 'online'" class="mode-online">
                  <div class="online-row">
                    <span class="online-label">订阅地址</span>
                    <el-input
                      v-model="keptSubUrl"
                      size="small"
                      placeholder="https://...（第一步链接订阅解析后自动填入，可手动修改）"
                    />
                  </div>
                  <div class="online-grid">
                    <div class="online-row">
                      <span class="online-label">User-Agent</span>
                      <el-input v-model="providerUA" size="small" placeholder="留空＝用客户端自身 UA（推荐，兼容 FLClash）" />
                    </div>
                    <div class="online-row">
                      <span class="online-label">自动更新</span>
                      <div class="online-auto-wrap">
                        <el-switch v-model="providerNoAuto" size="small" active-text="关闭" inactive-text="开启" />
                        <template v-if="!providerNoAuto">
                          <el-input-number
                            v-model="providerInterval"
                            :min="300"
                            size="small"
                            controls-position="right"
                          />
                          <span class="online-hours">≈ {{ providerIntervalHours }}</span>
                        </template>
                        <span v-else class="online-noauto-tip">仅首次拉取，之后手动更新</span>
                      </div>
                    </div>
                    <div class="online-row">
                      <span class="online-label">测速地址</span>
                      <el-input v-model="healthUrl" size="small" />
                    </div>
                    <div class="online-row">
                      <span class="online-label">检测间隔(秒)</span>
                      <el-input-number v-model="healthInterval" :min="60" size="small" controls-position="right" />
                    </div>
                    <div class="online-row">
                      <span class="online-label">容差(ms)</span>
                      <el-input-number v-model="tolerance" :min="0" size="small" controls-position="right" />
                    </div>
                    <div class="online-row">
                      <span class="online-label">超时(ms)</span>
                      <el-input-number v-model="healthTimeout" :min="1000" size="small" controls-position="right" />
                    </div>
                  </div>
                  <div class="online-sync-tip">
                    客户端的「同步 / 流量 / 到期」来自订阅地址（需用 Workers 把配置托管成订阅），本地导入文件没有；在线更新只是让节点从机场实时拉取，与同步按钮无关，关闭自动更新后仍可在客户端手动更新。
                  </div>
                </div>
              </div>
            </div>
          </el-card>
          <el-card class="card-block">
            <div class="input-div">
              <span class="input-label">XMC默认分流</span>
              <div class="input-content">
                <div class="filter-source">
                  <el-radio-group v-model="tabFilterState" size="small">
                    <el-radio-button value="jsdmirror">
                      jsdmirror（默认）
                    </el-radio-button>
                    <el-radio-button value="jsdelivr">jsdelivr</el-radio-button>
                    <el-radio-button value="github">GitHub直连</el-radio-button>
                    <el-radio-button value="custom">自定义</el-radio-button>
                  </el-radio-group>
                  <el-input
                    class="custom-prefix"
                    v-if="tabFilterState == 'custom'"
                    v-model="cdnPrefixCustom"
                    placeholder="输入规则源前缀，如 https://fastly.jsdelivr.net ，将自动拼接 /gh/用户/仓库@分支/路径"
                    clearable
                  >
                    <template #prepend>前缀</template>
                  </el-input>
                </div>
                <div class="rule-grid">
                  <span
                    class="rule-chip"
                    v-for="rs in RULE_SETS"
                    :key="rs.name"
                    :class="{ 'is-off': enabledRules.indexOf(rs.name) === -1 }"
                    :title="enabledRules.indexOf(rs.name) === -1 ? '点击启用该规则集' : '点击停用该规则集'"
                    @click="toggleRule(rs.name)"
                  >
                    <span class="rule-check">{{ enabledRules.indexOf(rs.name) === -1 ? '＋' : '✓' }}</span>
                    {{ rs.label }}
                  </span>
                </div>
                <div class="rule-targets" v-if="enabledRules.length">
                  <div class="rule-target-row" v-for="rs in RULE_SETS.filter(r => enabledRules.includes(r.name))" :key="'t-'+rs.name">
                    <span class="rt-name">{{ rs.label }}</span>
                    <el-select
                      v-model="ruleTargets[rs.name]"
                      size="small"
                      :placeholder="rs.defaultTarget"
                      clearable
                      class="rt-select"
                    >
                      <el-option :label="rs.defaultTarget + '（默认）'" :value="rs.defaultTarget" />
                      <el-option v-for="g in groupOrder" :key="g" :label="g" :value="g" />
                      <el-option label="DIRECT" value="DIRECT" />
                      <el-option label="REJECT" value="REJECT" />
                    </el-select>
                  </div>
                </div>
              </div>
            </div>
          </el-card>
          <el-card class="card-block">
            <div class="input-div">
              <span class="input-label">自选策略</span>
              <div class="input-content">
                <div class="wall-head">
                  <span class="wall-count">
                    {{ regionCards.length }} 个地区策略
                  </span>
                  <span class="wall-note">
                    按地区自动测速，可在「策略组顺序」中调整先后
                  </span>
                </div>
                <div class="region-pills">
                  <span
                    class="region-pill"
                    v-for="card in regionCards"
                    :key="card.key"
                    :class="'accent-' + card.accent"
                  >
                    <span class="pill-flag">{{ card.flag }}</span>
                    {{ card.label }}策略
                  </span>
                </div>
              </div>
            </div>
          </el-card>
          <el-card class="card-block">
            <div class="input-div">
              <span class="input-label">策略组顺序</span>
              <div class="input-content group-order">
                <div class="order-tip">
                  <span class="order-tip-full">
                    按住左侧手柄拖动排序，列表顺序即客户端中的显示顺序；拖到上下边缘会自动滚动。
                    <b>url-test（自动测速）</b>可在带 <code>U.</code> 的地区组/功能组与自定义组中切换；顶层分流组固定为手动选择。
                  </span>
                  <span class="order-tip-short">
                    拖动左侧手柄调整顺序；带 <code>U.</code> 的组可切换自动测速。
                  </span>
                </div>
                <div
                  class="order-list"
                  :class="{ 'is-dragging': dragIndex !== -1 }"
                  @dragover.prevent="onListDragOver"
                >
                  <div
                    v-for="(item, index) in groupOrder"
                    :key="item"
                    class="order-row"
                    :class="{
                      'is-active': dragIndex === index,
                      'is-over': dragOverIndex === index && dragIndex !== index,
                    }"
                    draggable="true"
                    @dragstart="onDragStart(index, $event)"
                    @dragover.prevent="onDragOver(index)"
                    @dragenter.prevent="onDragOver(index)"
                    @drop.prevent="onDrop(index)"
                    @dragend="onDragEnd"
                  >
                    <span class="order-handle">
                      <svg viewBox="0 0 8 14" aria-hidden="true">
                        <circle cx="2" cy="2.5" r="1.2" fill="currentColor" />
                        <circle cx="6" cy="2.5" r="1.2" fill="currentColor" />
                        <circle cx="2" cy="7" r="1.2" fill="currentColor" />
                        <circle cx="6" cy="7" r="1.2" fill="currentColor" />
                        <circle cx="2" cy="11.5" r="1.2" fill="currentColor" />
                        <circle cx="6" cy="11.5" r="1.2" fill="currentColor" />
                      </svg>
                    </span>
                    <span class="order-index">{{ index + 1 }}</span>
                    <span class="order-name">{{ item }}</span>
                    <el-select
                      v-if="item.indexOf('U.') !== -1"
                      v-model="regionGroupTypes[item]"
                      size="small"
                      class="order-type"
                      placeholder="url-test"
                    >
                      <el-option
                        v-for="t in GROUP_TYPES.filter(t => t.type !== 'select')"
                        :key="t.type"
                        :label="t.label + ' · ' + t.type"
                        :value="t.type"
                      />
                    </el-select>
                    <span class="order-ops">
                      <button
                        class="order-del"
                        :title="'移除 ' + item + '（可从下方恢复）'"
                        @click="closeMaoProxy(item)"
                      >
                        移除
                      </button>
                    </span>
                  </div>
                </div>
                <div v-if="removedGroups.length" class="removed-groups">
                  <span class="removed-label">已移除（点击恢复）：</span>
                  <span
                    class="removed-chip"
                    v-for="g in removedGroups"
                    :key="g"
                    @click="restoreMaoProxy(g)"
                  >
                    <span class="removed-plus">＋</span>{{ g }}
                  </span>
                </div>
                <!-- XMC@4.7 简略视图：点两个标签交换，或用 ‹ › 微调，也能拖动 -->
                <div class="quick-order">
                  <div class="qo-title">
                    快速排序
                    <span>点两个标签交换位置 · ‹ › 微调一位 · 支持拖动</span>
                  </div>
                  <div class="qo-list">
                    <div
                      v-for="(item, index) in groupOrder"
                      :key="'qo-' + item"
                      class="qo-chip"
                      :class="{
                        'is-selected': quickSelected === index,
                        'is-active': dragIndex === index,
                        'is-over': dragOverIndex === index && dragIndex !== index,
                      }"
                      draggable="true"
                      @dragstart="onDragStart(index, $event)"
                      @dragover.prevent="onDragOver(index)"
                      @dragenter.prevent="onDragOver(index)"
                      @drop.prevent="onDrop(index)"
                      @dragend="onDragEnd"
                    >
                      <button
                        class="qo-arrow"
                        :disabled="index === 0"
                        title="上移一位"
                        @click.stop="quickMove(index, -1)"
                      >
                        ‹
                      </button>
                      <span class="qo-name" :title="item" @click="quickPick(index)">
                        <em>{{ index + 1 }}</em>{{ shortGroupName(item) }}
                      </span>
                      <button
                        class="qo-arrow"
                        :disabled="index === groupOrder.length - 1"
                        title="下移一位"
                        @click.stop="quickMove(index, 1)"
                      >
                        ›
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </el-card>
          <el-card class="card-block">
            <div class="input-div">
              <span class="input-label">节点名称自定义</span>
              <div class="input-content node-edit">
                <div
                  class="node-edit-row"
                  v-for="(item, index) in editNodes"
                  :key="index"
                >
                  <el-input
                    v-model="editNodes[index]"
                    placeholder="修改后自动同步分组引用"
                    @change="applyNodeRename(index)"
                  ></el-input>
                </div>
              </div>
            </div>
          </el-card>
          <!-- XMC@4.2 自定义混合策略组 -->
          <el-card class="card-block custom-group-card">
            <div class="input-div">
              <span class="input-label">自定义混合策略组</span>
              <div class="input-content">
                <div class="cg-hint">
                  自由组合「策略组 + 节点」生成一个新策略，例如把
                  <code>🏳️‍🌈U.全部节点</code> + <code>🇭🇰U.香港策略</code> + <code>🇯🇵U.日本策略</code>
                  拼成一个组。成员来自当前已启用的策略组与全部节点。<br />
                  选「自动测速 / 故障转移 / 负载均衡」时，填入的策略组会自动展开为组内<strong>全部节点</strong>，
                  直接从中择优，无需先进策略组手动选节点；「手动选择」则保留对策略组的引用。
                </div>
                <div
                  class="cg-item"
                  v-for="(g, gi) in customGroups"
                  :key="'cg-' + gi"
                >
                  <div class="cg-head">
                    <span class="cg-index">组 {{ gi + 1 }}</span>
                    <el-input
                      class="cg-name"
                      v-model="g.name"
                      size="small"
                      placeholder="新策略组名称，如 🎯我的优选"
                    />
                    <el-select v-model="g.type" size="small" class="cg-type">
                      <el-option
                        v-for="t in GROUP_TYPES"
                        :key="t.type"
                        :label="t.label + ' · ' + t.type"
                        :value="t.type"
                      />
                    </el-select>
                    <button class="cg-del" @click="removeCustomGroup(gi)">删除</button>
                  </div>
                  <el-select
                    v-model="g.members"
                    multiple
                    filterable
                    collapse-tags
                    size="small"
                    class="cg-members"
                    placeholder="选择成员：可混合策略组与节点"
                  >
                    <el-option
                      v-for="opt in customMemberOptions"
                      :key="opt"
                      :label="opt"
                      :value="opt"
                    />
                  </el-select>
                  <div class="cg-selected" v-if="g.members.length">
                    <span class="cg-selected-tag" v-for="m in g.members" :key="m">{{ m }}</span>
                  </div>
                </div>
                <div class="cg-actions">
                  <button class="cg-add" @click="addCustomGroup">＋ 添加一个策略组</button>
                  <span class="cg-count">{{ customGroups.length }} 个自定义组</span>
                </div>
              </div>
            </div>
          </el-card>
          <!-- P2 高级配置 -->
          <el-card class="card-block advanced-card">
            <div class="input-div">
              <span class="input-label">高级配置</span>
              <div class="input-content">
                <div class="advanced-toggle" @click="showAdvanced = !showAdvanced">
                  <span>{{ showAdvanced ? '▾ 收起' : '▸ 展开' }} 端口 / DNS / TUN / Sniffer（以订阅底稿为默认值）</span>
                </div>
                <div v-show="showAdvanced" class="advanced-body">
                  <div class="adv-grid">
                    <div class="adv-row">
                      <div class="adv-field"><span class="adv-label">HTTP混合端口</span><span class="adv-desc">客户端连接代理用的本地端口（HTTP/SOCKS 共用一个）</span></div>
                      <el-input-number v-model="advanced['mixed-port']" :min="1" :max="65535" size="small" controls-position="right" />
                    </div>
                    <div class="adv-row">
                      <div class="adv-field"><span class="adv-label">允许局域网</span><span class="adv-desc">开启后同一局域网其他设备也能连接此端口</span></div>
                      <el-switch v-model="advanced['allow-lan']" size="small" />
                    </div>
                    <div class="adv-row">
                      <div class="adv-field"><span class="adv-label">模式</span><span class="adv-desc">rule 按规则分流 / global 全部走代理 / direct 全部直连</span></div>
                      <el-select v-model="advanced.mode" size="small"><el-option label="rule" value="rule" /><el-option label="global" value="global" /><el-option label="direct" value="direct" /></el-select>
                    </div>
                    <div class="adv-row">
                      <div class="adv-field"><span class="adv-label">日志级别</span><span class="adv-desc">排障时调 debug，日常用 info 即可</span></div>
                      <el-select v-model="advanced['log-level']" size="small"><el-option v-for="l in ['debug','info','warning','error','silent']" :key="l" :label="l" :value="l" /></el-select>
                    </div>
                    <div class="adv-row">
                      <div class="adv-field"><span class="adv-label">外部控制</span><span class="adv-desc">内核控制面板/API 的监听地址，如 127.0.0.1:9090</span></div>
                      <el-input v-model="advanced['external-controller']" size="small" />
                    </div>
                    <div class="adv-row">
                      <div class="adv-field"><span class="adv-label">Secret</span><span class="adv-desc">访问外部控制接口的密码，留空则不校验</span></div>
                      <el-input v-model="advanced.secret" size="small" placeholder="留空则不设置" />
                    </div>
                    <div class="adv-row">
                      <div class="adv-field"><span class="adv-label">DNS 服务器</span><span class="adv-desc">域名解析用的 DNS，逗号分隔；留空沿用订阅底稿</span></div>
                      <el-input v-model="advanced.dns.nameserver" size="small" placeholder="如 223.5.5.5, 119.29.29.29" />
                    </div>
                    <div class="adv-row">
                      <div class="adv-field"><span class="adv-label">Fake-IP 过滤</span><span class="adv-desc">这些域名返回真实 IP 而非伪造 IP，逗号分隔</span></div>
                      <el-input v-model="advanced.dns['fake-ip-filter']" size="small" placeholder="如 *.local, +.msn.com" />
                    </div>
                    <div class="adv-row">
                      <div class="adv-field"><span class="adv-label">TUN 模式</span><span class="adv-desc">用虚拟网卡接管全局流量，需客户端/系统授权</span></div>
                      <el-switch v-model="advanced.tun.enable" size="small" />
                    </div>
                    <div class="adv-row">
                      <div class="adv-field"><span class="adv-label">域名嗅探</span><span class="adv-desc">从流量中识别真实域名，提升规则匹配准确度</span></div>
                      <el-switch v-model="advanced.sniffer.enable" size="small" />
                    </div>
                  </div>
                  <div class="adv-tip">带说明的字段均为可选项：留空或保持默认值即沿用订阅底稿；DNS 字段用逗号分隔，生成时自动拆成数组。</div>
                </div>
              </div>
            </div>
          </el-card>
          <!-- XMC@4.3 声明式脚本能力：节点过滤 + 规则补丁 -->
          <el-card class="card-block script-card">
            <div class="input-div">
              <span class="input-label">节点与规则补丁</span>
              <div class="input-content">
                <div class="script-hint">
                  不用写脚本：按节点名过滤、向规则表注入自定义规则，两种生成模式都生效。
                </div>
                <div class="script-sec">
                  <div class="script-sec-title">节点过滤</div>
                  <div class="script-row">
                    <el-select v-model="nodeFilter.mode" size="small" class="script-mode">
                      <el-option label="不过滤" value="off" />
                      <el-option label="仅保留匹配" value="include" />
                      <el-option label="排除匹配" value="exclude" />
                    </el-select>
                    <el-input
                      v-model="nodeFilter.keywords"
                      size="small"
                      class="script-kw"
                      placeholder="如 剩余|流量|测试站（用 | 分隔多个）"
                      :disabled="nodeFilter.mode === 'off'"
                    />
                    <el-switch
                      v-model="nodeFilter.regex"
                      class="script-regex-switch"
                      size="small"
                      active-text="正则"
                      inactive-text="关键词"
                      :disabled="nodeFilter.mode === 'off'"
                    />
                  </div>
                  <div class="script-tip">
                    静态模式直接裁剪节点列表；在线模式并入 provider 的过滤条件。包含模式在在线模式只作用于全部节点源，避免破坏地区分组。
                  </div>
                </div>
                <div class="script-sec">
                  <div class="script-sec-title">规则补丁</div>
                  <div class="script-row">
                    <el-select v-model="patchPosition" size="small" class="script-mode">
                      <el-option label="MATCH 之前（默认）" value="beforeMatch" />
                      <el-option label="GEOIP 之前" value="beforeGeo" />
                      <el-option label="规则集之前" value="beforeRules" />
                      <el-option label="最前面" value="top" />
                      <el-option label="最后面" value="bottom" />
                    </el-select>
                    <span class="script-pos-tip">选择插入位置</span>
                  </div>
                  <el-input
                    v-model="rulePatches"
                    type="textarea"
                    :rows="4"
                    class="script-textarea"
                    placeholder="每行一条规则，例：&#10;DOMAIN-SUFFIX,example.com,DIRECT&#10;IP-CIDR,1.2.3.4/32,REJECT&#10;# 以 # 开头的行为注释"
                  />
                  <div class="script-tip">
                    自定义规则按所选位置插入，留空则不注入；# 开头的行会被忽略。
                  </div>
                </div>
              </div>
            </div>
          </el-card>
          <el-card class="card-block">
            <div class="input-div">
              <span class="input-label">全部节点</span>
              <div class="input-content">
                <div class="wall-head">
                  <span class="wall-count">
                    {{ dealValue_proxies_name.length }} 个可用节点
                  </span>
                  <span class="wall-note">
                    用于「🏳️‍🌈U.全部节点」自动测速；点击 × 可移除
                  </span>
                </div>
                <div class="tag-wall">
                  <span
                    class="node-tag"
                    v-for="(item, index) in dealValue_proxies_name"
                    :key="item"
                  >
                    <span class="node-name">{{ item }}</span>
                    <span
                      class="node-x"
                      @click="closeTag(item, index, 'dealValue_proxies_name')"
                    >
                      ×
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </el-card>

          <el-card
            class="card-block region-card"
            v-for="card in regionCards"
            :key="card.key"
            :class="'accent-' + card.accent"
          >
            <div class="input-div">
              <span class="input-label">{{ card.label }}节点</span>
              <div class="input-content">
                <div class="wall-head">
                  <span class="wall-flag">{{ card.flag }}</span>
                  <span class="wall-count">{{ card.nodes.length }} 个节点</span>
                  <span class="wall-note">地区测速策略 · 点击 × 移除</span>
                </div>
                <div class="tag-wall">
                  <span
                    class="node-tag"
                    v-for="(item, index) in card.nodes"
                    :key="item"
                  >
                    <span class="node-name">{{ item }}</span>
                    <span class="node-x" @click="closeTag(item, index, card.key)">
                      ×
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </el-card>

          <div class="input-button" style="margin-top: 20px">
            <el-button type="primary" size="small" @click="activeStep--">
              上一步
            </el-button>
            <el-button type="primary" size="small" @click="createCLash">
              下一步：生成配置
            </el-button>
          </div>
        </div>
        <el-divider content-position="center" style="padding-bottom: 60px">
          小帽集团
        </el-divider>
      </div>
    </el-collapse-transition>

    <el-collapse-transition>
      <div v-if="activeStep == 4">
        <div class="content-input">
          <el-row class="json-row">
            <el-col :span="24">
              <div class="code-actions">
                <el-button @click="activeStep--">← 上一步</el-button>
                <el-button
                  class="copy btn-preview"
                  @click="previewDialogVisible = true"
                >
                  👁 预览配置
                </el-button>
                <el-button @click="createCLash">⇄ 重选书写格式</el-button>
                <el-button
                  class="copy btn-primary-lg"
                  :data-clipboard-text="yamlCode"
                  data-clipboard-action="copy"
                  data-clipboard-target="#copyTarget"
                  @click="copyYaml"
                >
                  ⧉ 复制配置
                </el-button>
                <el-button
                  class="copy btn-warn"
                  :data-clipboard-text="yamlCode"
                  data-clipboard-action="copy"
                  data-clipboard-target="#copyTarget"
                  @click="downloadYaml"
                >
                  ⤓ 下载配置
                </el-button>
              </div>
            </el-col>
            <el-col :span="24">
              <div class="code-panel">
                <div class="code-panel-head">
                  <span class="code-dot dot-red"></span>
                  <span class="code-dot dot-yellow"></span>
                  <span class="code-dot dot-green"></span>
                  <span class="code-file">XiaoMao_Clash.yaml</span>
                  <span class="code-format">
                    {{
                      outputFormat == "flclash"
                        ? "FLClash 行内格式"
                        : "Clash 标准格式"
                    }}
                  </span>
                </div>
                <Codemirror
                  id="copyTarget"
                  v-model:value="yamlCode"
                  :options="cmOptionsYaml"
                  border
                  ref="myCodemirror2"
                />
              </div>
            </el-col>
          </el-row>
        </div>
        <el-divider content-position="center" style="padding-bottom: 60px">
          XiaoMao
        </el-divider>
      </div>
    </el-collapse-transition>

    <el-collapse-transition>
      <div v-if="activeStep == 5">
        <div class="content-input">
          <img
            :src="require('@/assets/qrcode.png')"
            style="width: 80%; padding-left: 10%"
          />
          <div class="input-button" style="margin-top: 20px">
            <el-button size="small" @click="goStep(4)">返回上一步</el-button>
            <el-button type="primary" size="small" @click="goStep(3)">
              返回配置自定义
            </el-button>
            <el-button type="primary" size="small" @click="goBack">
              重新开始
            </el-button>
          </div>
        </div>
        <el-divider content-position="center" style="padding-bottom: 60px">
          XiaoMaoGroup
        </el-divider>
      </div>
    </el-collapse-transition>

    <el-dialog
      title=""
      v-model="tutorialDialogVisible"
      width="820px"
      class="tutorial-dialog"
      align-center
    >
      <div class="tutorial-body">
        <div class="tutorial-hero">
          <div class="tutorial-hero-badge">XMC · 快速上手</div>
          <div class="tutorial-hero-title">四步做出属于你的 Clash 配置</div>
          <div class="tutorial-hero-sub">
            全部在浏览器本地完成，订阅内容不上传任何服务器
          </div>
        </div>

        <div class="tutorial-steps">
          <div class="tutorial-step">
            <div class="ts-num">1</div>
            <div class="ts-body">
              <div class="ts-title">导入订阅</div>
              <div class="ts-text">
                推荐直接粘贴<span class="ts-em">机场订阅链接</span>解析（第一步）；也可上传 Clash 客户端里的
                <code>.yaml</code> 配置文件。链接解析后会自动留存订阅地址，供在线更新模式使用。
              </div>
            </div>
          </div>
          <div class="tutorial-step">
            <div class="ts-num">2</div>
            <div class="ts-body">
              <div class="ts-title">挑选策略</div>
              <div class="ts-text">
                按需勾选地区组、功能组（故障转移 / 负载均衡）与用途组（流媒体 / AI / 下载 / 电报 / 游戏）。自动选节点由内置的「🏳️‍🌈U.全部节点」负责，无需重复添加；链式转发请用节点级 dialer-proxy，新版内核已移除 relay 组。
                还可在步骤三用<span class="ts-em">自定义混合策略组</span>，把「全部节点 + 香港节点 + 日本节点」拼成新组。
              </div>
            </div>
          </div>
          <div class="tutorial-step">
            <div class="ts-num">3</div>
            <div class="ts-body">
              <div class="ts-title">调整与分流</div>
              <div class="ts-text">
                自定义节点名（正则删除 / 替换 / 加国旗）、拖动排序策略组、移除多余组（可从「已移除」恢复）、
                为每个规则集指定目标组；高级配置里可改端口、DNS、TUN 等。
              </div>
            </div>
          </div>
          <div class="tutorial-step">
            <div class="ts-num">4</div>
            <div class="ts-body">
              <div class="ts-title">选择模式与格式 → 生成</div>
              <div class="ts-text">
                <span class="ts-em">静态快照</span>：节点固化，改名分组即时生效；
                <span class="ts-em">在线更新</span>：节点由订阅实时拉取，机场增删自动同步（可关闭自动更新，仅首次拉取）。
                最后选择 Clash / FLClash 书写格式，复制或下载即可。
              </div>
            </div>
          </div>
        </div>

        <div class="tutorial-callout">
          <div class="tc-title">💡 想让配置像订阅一样「同步 + 显示流量」？</div>
          <div class="tc-text">
            本地文件导入的配置没有「同步」按钮，也不显示流量/到期。要恢复这三项能力，需把配置托管为一个订阅地址——
            仓库 <code>workers/</code> 提供了 Cloudflare Worker 方案：透传机场的
            <code>subscription-userinfo</code> 响应头，同时返回你生成的配置，机场地址只存 KV 不暴露。部署说明见
            <a target="_blank" href="https://github.com/xiaomaoJT/clash/tree/main/workers">workers/README.md</a>。
          </div>
        </div>

        <div class="tutorial-divider"></div>
        <div class="tutorial-foot-grid">
          <div class="tutorial-sec">
            <div class="tutorial-sec-title">Clash 配置如何获取？</div>
            <div class="tutorial-sec-text">
              ① Clash 客户端订阅机场后，取配置目录里的 <code>.yaml</code> 文件；<br />
              ② 或在订阅链接后拼接 <code>&flag=clash</code> 访问下载，手动补 <code>.yaml</code> 后缀。
            </div>
            <div class="tutorial-link-row">
              <el-input
                class="tutorial-link"
                placeholder="粘贴机场订阅链接，直接下载 Clash 配置"
                v-model="airportsLink"
              />
              <el-button class="tutorial-download-btn" @click="downloadAirportsLink">
                下载配置
              </el-button>
            </div>
          </div>
          <div class="tutorial-sec">
            <div class="tutorial-sec-title">节点名正则 & 资源</div>
            <div class="tutorial-sec-text">
              删除与替换均支持多字符，用 <code>|</code> 间隔；顺序为「先删除 → 加国旗 → 替换」。重名节点自动追加 -2/-3。<br />
              <a target="_blank" href="http://s.nfangbian.com/2Ru">图文教程</a>
              · <a target="_blank" href="https://t.me/xiaomaoJT">资源频道</a>
              · <a target="_blank" href="https://github.com/xiaomaoJT/clash">仓库</a>
              · <a target="_blank" href="https://github.com/xiaomaoJT/clash/blob/main/docs/UPDATE.md">更新日志</a>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button type="primary" @click="tutorialDialogVisible = false">
          开始配置
        </el-button>
      </template>
    </el-dialog>

    <el-dialog
      title="选择配置书写格式"
      v-model="formatDialogVisible"
      width="520px"
      :close-on-click-modal="false"
      class="format-dialog"
    >
      <div class="format-body">
        <el-radio-group v-model="outputFormat">
          <el-radio value="clash" class="format-radio">
            <span class="format-title">Clash 标准格式（默认）</span>
            <span class="format-desc">
              块状缩进书写，通用兼容所有 Clash / Mihomo 客户端
            </span>
          </el-radio>
          <el-radio value="flclash" class="format-radio">
            <span class="format-title">FLClash 行内格式</span>
            <span class="format-desc">
              节点与策略组行内 flow 书写，与机场订阅风格一致
            </span>
          </el-radio>
        </el-radio-group>
        <div class="format-tip">
          当前节点 {{ dealValue_proxies.length }} 个，策略组
          {{ groupOrder.length }} 个，规则源
          {{
            tabFilterState == "jsdmirror"
              ? "cdn.jsdmirror.com"
              : tabFilterState == "jsdelivr"
              ? "cdn.jsdelivr.net"
              : tabFilterState == "github"
              ? "GitHub 直连"
              : cdnPrefixCustom || "自定义（未填写）"
          }}
        </div>
      </div>
      <template #footer>
        <el-button @click="formatDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="doGenerate">生成配置</el-button>
      </template>
    </el-dialog>

    <!-- XMC@4.6 第五步配置预览：可视化标签，不展示源码 -->
    <el-dialog
      v-model="previewDialogVisible"
      class="preview-dialog"
      width="960px"
      align-center
      title="配置预览"
    >
      <div class="preview-toolbar">
        <el-radio-group v-model="previewTab" size="small">
          <el-radio-button value="generated">本次生成</el-radio-button>
          <el-radio-button value="source">现有配置</el-radio-button>
        </el-radio-group>
        <span class="preview-hint">
          现有配置 = 第一步导入的原始文件 / 订阅内容；按策略组、规则与来源可视化查看，只读
        </span>
      </div>

      <div v-if="previewData.error" class="pv-error">
        {{ previewData.error }}
        <pre>{{ getPreviewText() }}</pre>
      </div>
      <div v-else class="pv-body">
        <div class="pv-stats">
          <div class="pv-stat">
            <b>{{ previewData.isDynamic ? '动态' : previewData.proxyCount }}</b><span>节点</span>
          </div>
          <div class="pv-stat">
            <b>{{ previewData.groups.length }}</b><span>策略组</span>
          </div>
          <div class="pv-stat">
            <b>{{ previewData.rules.length }}</b><span>分流规则</span>
          </div>
          <div class="pv-stat">
            <b>{{ previewData.mode }}</b><span>模式</span>
          </div>
          <div class="pv-stat">
            <b>{{ previewData.port }}</b><span>端口</span>
          </div>
        </div>

        <div class="pv-section">
          <div class="pv-sec-title">节点</div>
          <div v-if="previewData.nodeNames.length" class="pv-tags">
            <span
              v-for="(n, i) in previewData.nodeNames.slice(0, 40)"
              :key="i"
              class="pv-tag"
              >{{ n }}</span
            >
            <span v-if="previewData.nodeNames.length > 40" class="pv-tag pv-more">
              …另 {{ previewData.nodeNames.length - 40 }} 个
            </span>
          </div>
          <div v-else-if="previewData.isDynamic" class="pv-empty">
            在线更新模式：节点由下方订阅源实时拉取，数量以客户端拉取结果为准。下方「节点来源」即为节点清单入口。
          </div>
          <div v-else class="pv-empty">未发现节点</div>
        </div>

        <div class="pv-section">
          <div class="pv-sec-title">策略组（客户端显示顺序）</div>
          <div v-if="!previewData.groups.length" class="pv-empty">未发现策略组</div>
          <div
            v-for="(g, i) in previewData.groups"
            :key="g.name + '-' + i"
            class="pv-group"
          >
            <div class="pv-g-head">
              <span class="pv-g-index">{{ i + 1 }}</span>
              <span class="pv-g-name">{{ g.name }}</span>
              <span class="pv-g-type">{{ groupTypeLabel(g.type) }}</span>
              <span class="pv-g-count">{{ g.members.length }} 个成员</span>
            </div>
            <div class="pv-g-members">
              <span
                v-for="m in g.members.slice(0, 8)"
                :key="m"
                class="pv-tag"
                :class="{ 'pv-member-use': g.uses.indexOf(m) !== -1 }"
                :title="g.uses.indexOf(m) !== -1 ? '订阅节点源（provider）' : m"
              >
                {{ m }}
              </span>
              <span v-if="g.members.length > 8" class="pv-tag pv-more">
                …另 {{ g.members.length - 8 }} 个
              </span>
              <span v-if="!g.members.length" class="pv-empty">（无成员）</span>
            </div>
          </div>
        </div>

        <div class="pv-section" v-if="previewData.rules.length">
          <div class="pv-sec-title">分流规则</div>
          <div class="pv-rules">
            <span
              v-for="(r, i) in previewData.rules"
              :key="i"
              class="pv-rule"
              >{{ r }}</span
            >
          </div>
        </div>

        <div class="pv-two">
          <div class="pv-section" v-if="previewData.proxyProviders.length">
            <div class="pv-sec-title">节点来源</div>
            <div class="pv-sources">
              <div
                v-for="p in previewData.proxyProviders"
                :key="p.name"
                class="pv-source"
              >
                <b>{{ p.name }}</b>
                <span>{{ p.type }}</span>
                <span>{{ intervalLabel(p.interval) }}</span>
                <span class="pv-source-url" :title="p.url">{{ p.url }}</span>
              </div>
            </div>
          </div>
          <div class="pv-section" v-if="previewData.ruleProviders.length">
            <div class="pv-sec-title">规则集来源</div>
            <div class="pv-sources">
              <div
                v-for="p in previewData.ruleProviders"
                :key="p.name"
                class="pv-source"
              >
                <b>{{ p.name }}</b>
                <span>{{ p.behavior }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="pv-section" v-if="previewData.advanced">
          <div class="pv-sec-title">高级配置</div>
          <div class="pv-advanced">
            <span v-for="(v, k) in previewData.advanced" :key="k" class="pv-tag">
              {{ k }}：{{ v }}
            </span>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="previewDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import Codemirror from "codemirror-editor-vue3";
// placeholder
import "codemirror/addon/display/placeholder.js";
// language
import "codemirror/mode/yaml/yaml.js";
// theme
import "codemirror/theme/dracula.css";
import "codemirror/addon/display/autorefresh";
import Clipboard from "clipboard";
import yaml from "js-yaml";
import {
  reactive,
  ref,
  toRefs,
  computed,
  getCurrentInstance,
  onMounted,
  watch,
} from "vue";
import { ElMessage, ElNotification } from "element-plus";
import {
  REGION_DEFS,
  RULE_SETS,
  GROUP_TYPES,
  FUNCTION_GROUPS,
  PURPOSE_GROUPS,
  EXTRA_STRATEGIES,
  STRATEGY_ORDER,
  extraGroupName,
  INFO_NODE_RE,
  buildBaseConfig,
  buildRuleProviders,
  buildFixedGroups,
  buildRules,
  buildFunctionGroups,
  buildPurposeGroups,
  buildCustomGroups,
  expandAutoCustomGroups,
  buildProxyProviders,
  buildOnlineGroups,
  completeGlobalGroup,
  applyAdvanced,
  applyStaticNodeFilter,
  applyProviderNodeFilter,
} from "./yamlJs/yamlModel";
import { dumpByFormat } from "./yamlJs/dumpModel";
// XMC@4.12 GitHub / Google 分流组默认进入「已移除」区（规则集也已默认不勾选），需要时可点击恢复
const DEFAULT_REMOVED_GROUPS = ["🦉S.GitHub服务", "🌈S.谷歌服务"];
export default {
  name: "Home",
  components: {
    Codemirror,
  },
  setup(props, ctx) {
    const { proxy } = getCurrentInstance();

    const yaml = require("js-yaml");

    // 上传的数据定义
    let data = reactive({
      resourceValue: "",
      dealValue: "",
      baseConfig: null,
      airportsLink: "",
      // 订阅链接直接解析
      subUrl: "",
      // 在线更新模式使用的订阅地址（解析时留存，可手动覆盖）
      keptSubUrl: "",
      subLoading: false,
      // 文件上传读取 / 转换解析的 loading 反馈
      uploadLoading: false,
      parseLoading: false,
      subProxyPrefix: "",
      subError: "",
      showSubAdv: false,
      subFocused: false,
      templateYaml: `proxies:
        - {
            "name": "🇭🇰香港节点•🎟XiaoMao-Forever",
            "desc":"仅用于示例，此代码无效，可输入完整配置，或仅输入配置内proxies模块内容。",
            "attention":"⚠️⚠️⚠️ 注意格式对齐，否则无法解析。如“-”号需对齐。",
            "type": "",
            "server": "",
            "port": "",
            "cipher": "",
            "uuid": "",
            "alterId": "",
            "tls": "",
            "network": "",
            "ws-opts": { "path": "", "headers": { "Host": "" } },
            "servername": "",
          }
        - {
          "name": "🇨🇳台湾节点•🎟XiaoMao-Forever",
          "desc":"仅用于示例，此代码无效，可输入完整配置，或仅输入配置内proxies模块内容。。",
          "attention":"⚠️⚠️⚠️ 注意格式对齐，否则无法解析。如“-”号需对齐。",
          "type": "",
          "server": "",
          "port": "",
          "cipher": "",
          "uuid": "",
          "alterId": "",
          "tls": "",
          "network": "",
          "ws-opts": { "path": "", "headers": { "Host": "" } },
          "servername": "",
        }
      `,
    });

    // 解析的数据定义
    let dataModel = reactive({
      loading: false,
      proxyNameDel: "",
      proxyNameReO: "",
      proxyNameReN: "",
      proxyNameArea: 0,
      proxyNameFlag: false,
      sliderValue: 0,
      dialogVisible: false,
      tutorialDialogVisible: false,
      // 第五步配置预览
      previewDialogVisible: false,
      previewTab: "generated",
      jsonPanelOpen: false,
      activeStep: 0,
      maxStep: 0,
      stepList: [
        "上传机场配置",
        "解析节点及策略组",
        "策略组节点预览",
        "XiaoMao配置自定义",
        "生成XiaoMao配置",
      ],
      nodeResourceList: [],
      nodeList: [],
      checkList: [],
      dealValue_proxies_name: [],
      dealValue_proxies: [],
      dealValue_proxies_yaml: "",
      hk_node: [],
      tw_node: [],
      jp_node: [],
      us_node: [],
      sg_node: [],
      uk_node: [],
      kr_node: [],
      cn_node: [],
      other_node: [],
      // XMC@4.15 策略展示顺序：故障转移 / 负载均衡 → 地区 → 用途
      proxyList: [...STRATEGY_ORDER],
      checkProxyList: [
        "香港策略",
        "台湾策略",
        "新加坡策略",
        "美国策略",
        "日本策略",
      ],
      finishProxyList: [],
      infoNodeList: [],
      // 节点名自定义（与 dealValue_proxies 索引对齐）
      editNodes: [],
      // 策略组顺序（固定组 + 地区组，支持拖动排序）
      groupOrder: [],
      // 拖动排序状态
      dragIndex: -1,
      dragOverIndex: -1,
      // 简略视图快速排序：当前选中的标签索引
      quickSelected: -1,
      // ===== XMC@4.0 双模式 & 可配置项 =====
      // 生成模式：static 静态快照 / online 在线更新（proxy-providers）
      configMode: "static",
      // provider 参数（在线模式）
      // XMC@4.15 默认留空：让客户端用自身 UA 拉订阅，避免机场按 UA 下发不同节点
      providerUA: "",
      providerInterval: 3600,
      // 不自动更新：interval 置 0，订阅仅在客户端首次加载时拉取一次
      providerNoAuto: false,
      healthUrl: "http://captive.apple.com/",
      healthInterval: 600,
      healthTimeout: 5000,
      tolerance: 100,
      // 已移除的固定策略组（响应式，可恢复）；GitHub/Google 默认不参与分流
      removedGroups: [...DEFAULT_REMOVED_GROUPS],
      // 规则集勾选（默认全部启用）
      // XMC 默认分流：GitHub / Google 不预选，需要时再手动启用
      enabledRules: RULE_SETS.filter(
        (r) => r.name !== "GitHub" && r.name !== "Google"
      ).map((r) => r.name),
      // 规则目标绑定 { RuleName: 策略组名 }
      ruleTargets: {},
      geoTarget: "DIRECT",
      finalTarget: "🌏S.全球策略",
      // 地区组类型覆盖 { 组名: type }
      regionGroupTypes: {},
      // 高级配置（覆盖订阅底稿）
      advanced: {
        "mixed-port": 7890,
        "allow-lan": true,
        mode: "rule",
        "log-level": "info",
        "external-controller": "127.0.0.1:9090",
        secret: "",
        dns: {},
        tun: { enable: false },
        sniffer: { enable: false },
      },
      showAdvanced: false,
      // 自定义混合策略组：[{ name, type, members: [] }]
      customGroups: [],
      // XMC@4.3 声明式脚本能力替代
      // 节点过滤：mode off|include|exclude，keywords 用 | 分隔，regex 为正则模式
      nodeFilter: { mode: "off", keywords: "", regex: false },
      // 规则补丁：多行规则，patchPosition 决定插入位置
      rulePatches: "",
      patchPosition: "beforeMatch",
      // 书写格式弹窗
      formatDialogVisible: false,
      outputFormat: "clash",
      cdnPrefixCustom: "",
      MaoProxyList: [
        "🌏S.全球策略",
        "🦉S.GitHub服务",
        "🌈S.谷歌服务",
        "🎲S.手动选择",
        "🏳️‍🌈U.全部节点",
      ],
      MaoFilterList: [
        "规则修正(ShuntCorrection)",
        "直连(Direct)",
        "广告拦截(AdvertisingLite)",
        "防劫持(Hijacking)",
        "隐私防护(Privacy)",
        "GitHub服务(GitHub)",
        "谷歌服务(Google)",
        "国外流媒体(Streaming)",
        "国外网络服务(Global)",
        "国内网络服务(Geoip CN)",
      ],
      tabFilterState: "jsdmirror",
      yamlCode: "",
      cmOptionsYaml: {
        autorefresh: true,
        tabSize: 4,
        mode: "text/yaml",
        theme: "dracula",
        line: true,
        viewportMargin: Infinity, //处理高度自适应时搭配使用
        highlightDifferences: true,
        autofocus: false,
        indentUnit: 2,
        smartIndent: true,
        showCursorWhenSelecting: true,
        firstLineNumber: 1,
      },
    });

    // XMC@4.13「重新开始」用的初始快照：显式还原全部字段，避免依赖页面重载
    const initialDataSnapshot = JSON.parse(JSON.stringify(data));
    const initialDataModelSnapshot = JSON.parse(JSON.stringify(dataModel));

    let resourceList = [];
    // 地区节点卡片（数据驱动：有节点且策略已启用）
    const regionCards = computed(() =>
      REGION_DEFS.filter(
        (d) =>
          dataModel.finishProxyList.includes(d.strategy) &&
          (dataModel[d.key] || []).length
      ).map((d) => ({
        key: d.key,
        label: d.strategy.replace("策略", ""),
        flag: d.flag,
        accent: d.accent,
        nodes: dataModel[d.key],
      }))
    );
    // 自定义混合策略组的成员候选：已启用的策略组名 + 全部节点名 + 内置目标
    const customMemberOptions = computed(() => {
      const opts = [];
      const push = (v) => {
        if (v && opts.indexOf(v) === -1) opts.push(v);
      };
      dataModel.groupOrder.forEach(push);
      dataModel.dealValue_proxies_name.forEach(push);
      dataModel.infoNodeList.forEach(push);
      push("DIRECT");
      push("REJECT");
      return opts;
    });
    let handleUpload = async (file) => {
      // XMC@4.15 上传即给出读取反馈，多份文件逐份解析
      data.uploadLoading = true;
      try {
        const text = await readYamlFile(file.raw);
        resourceList.push(text);
        data.resourceValue = JSON.stringify(resourceList);
      } catch (e) {
        ElNotification({
          title: "读取失败",
          message: e.message || String(e),
          type: "error",
        });
      } finally {
        data.uploadLoading = false;
      }
    };

    /* ===================== 订阅链接直接解析 ===================== */
    // 判断文本是否像 Clash 配置
    let looksLikeClashYaml = (t) =>
      /(^|\n)\s*(proxies|proxy-groups|mixed-port|port|dns)\s*:/.test(t || "");

    // 机场按 UA 下发分享链接时返回 base64，这里兜底解码
    let tryDecodeBase64 = (t) => {
      const s = (t || "").trim().replace(/\s+/g, "");
      if (!/^[A-Za-z0-9+/=_-]{40,}$/.test(s)) return "";
      try {
        const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new TextDecoder("utf-8").decode(bytes);
      } catch (e) {
        return "";
      }
    };

    // 拉取订阅文本：① 本地代理（npm run serve） ② 自定义代理前缀 ③ 直连兜底
    let fetchSubText = async (url) => {
      let lastErr = "";
      try {
        const r = await fetch(`/sub-fetch?url=${encodeURIComponent(url)}`);
        const ct = r.headers.get("content-type") || "";
        if (ct.indexOf("application/json") !== -1) {
          const j = await r.json();
          if (j.ok) return j.text;
          lastErr = j.error || "本地代理拉取失败";
        } else {
          lastErr = "未检测到本地解析服务：请用 npm run serve 打开本页面";
        }
      } catch (e) {
        lastErr = "未检测到本地解析服务：请用 npm run serve 打开本页面";
      }
      const prefix = (data.subProxyPrefix || "").trim();
      if (prefix) {
        try {
          const r = await fetch(prefix + encodeURIComponent(url));
          if (r.ok) return await r.text();
          lastErr = "自定义代理 HTTP " + r.status;
        } catch (e) {
          lastErr = "自定义代理请求失败：" + (e.message || e);
        }
      }
      // 直连兜底：机场若开放了跨域，或浏览器装了解除跨域限制的扩展
      try {
        const r = await fetch(url, { cache: "no-store" });
        if (r.ok) return await r.text();
      } catch (e) {
        /* 预期内：多数机场不允许跨域 */
      }
      throw new Error(lastErr || "拉取订阅失败");
    };

    let parseSubscription = async () => {
      const url = (data.subUrl || "").trim();
      if (!url) {
        return ElNotification({
          title: "提示",
          message: "请先填写订阅链接",
          type: "warning",
        });
      }
      data.subLoading = true;
      data.subError = "";
      try {
        let text = await fetchSubText(url);
        // 未带 flag=clash 时部分机场下发的是分享链接，自动补参数重试一次
        if (!looksLikeClashYaml(text) && url.indexOf("flag=clash") === -1) {
          const retry =
            url + (url.indexOf("?") === -1 ? "?" : "&") + "flag=clash";
          try {
            const t2 = await fetchSubText(retry);
            if (looksLikeClashYaml(t2)) text = t2;
          } catch (e) {
            /* 忽略，交给下方统一报错 */
          }
        }
        if (!looksLikeClashYaml(text)) {
          const decoded = tryDecodeBase64(text);
          if (decoded && looksLikeClashYaml(decoded)) text = decoded;
        }
        if (!looksLikeClashYaml(text)) {
          throw new Error(
            "返回内容不是 Clash 配置（可能是分享链接或错误页），请确认订阅支持 Clash 格式"
          );
        }
        // 写入代码模式并复用原有解析流程
        data.resourceValue = text;
        // 留存订阅地址：在线更新模式要用它生成 proxy-providers
        data.keptSubUrl = url;
        dataModel.sliderValue = 100;
        resourceList = [];
        await conVerCode();
      } catch (e) {
        data.subError = e.message || String(e);
        ElNotification({
          title: "解析失败",
          message: data.subError,
          type: "error",
          duration: 6000,
        });
      } finally {
        data.subLoading = false;
      }
    };

    // 读取文本文件内容
    let readYamlFile = async (file) => {
      const reader = new FileReader();
      const promise = new Promise((resolve, reject) => {
        reader.onload = function () {
          resolve(reader.result);
        };
        reader.onerror = function (e) {
          reader.abort();
          reject(e);
        };
      });
      reader.readAsText(file, "UTF-8"); // 将文件读取为文本

      return promise;
    };

    // 用于解析代码
    let dealRename = (name, nameOld, nameNew) => {
      let reg = new RegExp(name, "gi");
      let result_name = nameOld.replace(reg, nameNew);
      return result_name;
    };
    // 统一的节点名转换（含信息节点旁路）：删除 → 国旗 → 替换
    let transformName = (name) => {
      // 信息占位节点（剩余流量/套餐到期等）保持原名
      if (INFO_NODE_RE.test(name)) return name;
      return dealRename(
        dataModel.proxyNameReO,
        get_emoji(0, dealRename(dataModel.proxyNameDel, name, "")),
        dataModel.proxyNameReN
      );
    };
    //重命名国旗及正则判断 名 地区 正则（true/false） 是否加国旗
    let get_emoji = (emojiArea, sName) => {
      let LEmoji = {
        "🏳️‍🌈": [
          "流量",
          "套餐",
          "剩余",
          "重置",
          "到期",
          "时间",
          "应急",
          "过期",
          "Bandwidth",
          "expire",
          "Traffic",
          "traffic",
        ],
        "🇴🇲": ["阿曼", " OM "],
        "🇦🇩": ["安道尔", "Andorra"],
        "🇦🇿": ["阿塞拜疆", "Azerbaijan"],
        "🇦🇹": ["奥地利", "奧地利", "Austria", "维也纳"],
        "🇦🇺": [
          "AU",
          "Australia",
          "Sydney",
          "澳大利亚",
          "澳洲",
          "墨尔本",
          "悉尼",
          "土澳",
          "京澳",
          "廣澳",
          "滬澳",
          "沪澳",
          "广澳",
        ],
        "🇧🇪": ["BE", "比利時", "比利时", "Belgium"],
        "🇧🇬": ["保加利亚", "保加利亞", "Bulgaria"],
        "🇵🇰": ["巴基斯坦", "Pakistan", "PAKISTAN"],
        "🇧🇭": ["巴林", "Bahrain"],
        "🇵🇾": ["巴拉圭", "Paraguay"],
        "🇰🇭": ["柬埔寨", "Cambodia"],
        "🇺🇦": ["烏克蘭", "乌克兰", "Ukraine"],
        "🇺🇿": ["乌兹别克斯坦", "烏茲別克斯坦", "Uzbekistan"],
        "🇭🇷": ["克罗地亚", "HR", "克羅地亞", "Croatia"],
        "🇨🇦": [
          "CA",
          "Canada",
          "CANADA",
          "CAN",
          "Waterloo",
          "加拿大",
          "蒙特利尔",
          "温哥华",
          "楓葉",
          "枫叶",
          "滑铁卢",
          "多伦多",
        ],
        "🇨🇭": ["瑞士", "苏黎世", "Switzerland", "CH "],
        "🇳🇬": ["尼日利亚", "NG", "尼日利亞", "拉各斯", "Nigeria"],
        "🇨🇿": ["Czechia", "捷克"],
        "🇸🇰": ["斯洛伐克", "SK", "Slovakia"],
        "🇸🇮": ["斯洛文尼亚", "斯洛文尼亞", "Slovenia"],
        "🇦🇲": ["亚美尼亚", "亞美尼亞", "Armenia"],
        "🇷🇸": ["RS ", "RS_", "塞尔维亚", "塞爾維亞", "Seville", "Sevilla"],
        "🇲🇩": ["摩爾多瓦", "MD", "摩尔多瓦", "Moldova"],
        "🇩🇪": [
          "DE ",
          "DE-",
          "DE_",
          "German",
          "GERMAN",
          "德国",
          "德國",
          "法兰克福",
          "京德",
          "滬德",
          "廣德",
          "沪德",
          "广德",
        ],
        "🇩🇰": ["DK", "DNK", "丹麦", "丹麥", "Denmark"],
        "🇪🇸": ["ES", "西班牙", "Spain"],
        "🇪🇺": ["EU", "欧盟", "欧罗巴", "欧洲", "European"],
        "🇫🇮": ["Finland", "芬兰", "芬蘭", "赫尔辛基"],
        "🇫🇷": ["FR", "France", "法国", "法國", "巴黎"],
        "🇷🇪": ["留尼汪", "留尼旺", "Réunion", "Reunion"],
        "🇨🇼": ["库拉索", "庫拉索", "Curaçao"],
        "🇬🇧": ["UK", "GB ", "England", "United Kingdom", "英国", "伦敦", "英"],
        "🇲🇴": ["MO", "Macao", "Macau", "MAC", "澳门", "澳門", "CTM"],
        "🇰🇿": ["哈萨克斯坦", "哈薩克斯坦", "Kazakhstan"],
        "🇱🇦": ["老挝", "老挝", "Laos"],
        "🇭🇺": ["匈牙利", "Hungary"],
        "🇱🇹": ["立陶宛", "Lithuania"],
        "🇱🇰": ["斯里兰卡", "斯里蘭卡", "Sri Lanka"],
        "🇧🇾": [
          "BY",
          "白俄罗斯",
          "白俄羅斯",
          "White Russia",
          "Republic of Belarus",
          "Belarus",
        ],
        "🇷🇺": [
          "RU ",
          "RU-",
          "RU_",
          "RUS",
          "Russia",
          "俄罗斯",
          "毛子",
          "俄国",
          "俄羅斯",
          "伯力",
          "莫斯科",
          "圣彼得堡",
          "西伯利亚",
          "新西伯利亚",
          "京俄",
          "杭俄",
          "廣俄",
          "滬俄",
          "广俄",
          "沪俄",
        ],
        "🇸🇬": [
          "SG",
          "Singapore",
          "SINGAPORE",
          "新加坡",
          "狮城",
          "沪新",
          "京新",
          "泉新",
          "穗新",
          "深新",
          "杭新",
          "广新",
          "廣新",
          "滬新",
        ],
        "🇺🇸": [
          "US",
          "USA",
          "America",
          "United States",
          "美国",
          "美",
          "京美",
          "波特兰",
          "达拉斯",
          "俄勒冈",
          "凤凰城",
          "费利蒙",
          "硅谷",
          "矽谷",
          "拉斯维加斯",
          "洛杉矶",
          "圣何塞",
          "圣荷西",
          "圣克拉拉",
          "西雅图",
          "芝加哥",
          "沪美",
          "哥伦布",
          "纽约",
        ],
        "🇹🇼": [
          "TW",
          "Taiwan",
          "TAIWAN",
          "台湾",
          "台北",
          "台中",
          "新北",
          "彰化",
          "CHT",
          "台",
          "HINET",
        ],
        "🇮🇩": ["ID ", "IDN ", "Indonesia", "印尼", "印度尼西亚", "雅加达"],
        "🇮🇪": ["Ireland", "IRELAND", "IE ", "爱尔兰", "愛爾蘭", "都柏林"],
        "🇮🇱": ["Israel", "以色列"],
        "🇮🇳": ["India", "IND", "INDIA", "印度", "孟买", "Mumbai", "IN "],
        "🇮🇸": ["IS", "ISL", "冰岛", "冰島", "Iceland"],
        "🇰🇵": ["KP", "朝鲜", "North Korea"],
        "🇰🇷": ["KR", "Korea", "KOR", "韩国", "首尔", "韩", "韓", "春川"],
        "🇬🇭": ["加纳", "Ghana"],
        "🇱🇺": ["卢森堡", "LU ", "Luxembourg"],
        "🇱🇻": ["Latvia", "Latvija", "拉脱维亚"],
        "🇧🇩": ["孟加拉", "Bengal"],
        "🇲🇽️": [" MEX", "MX", "墨西哥", "Mexico", "MEXICO"],
        "🇲🇾": [
          " MY",
          "Malaysia",
          "MALAYSIA",
          "马来西亚",
          "马来",
          "馬來",
          "大马",
          "大馬",
          "馬來西亞",
          "吉隆坡",
        ],
        "🇳🇱": [" NL", "Netherlands", "荷兰", "荷蘭", "尼德蘭", "阿姆斯特丹"],
        "🇵🇭": [" PH", "Philippines", "菲律宾", "菲律賓"],
        "🇷🇴": [" RO ", "罗马尼亚", "Rumania"],
        "🇸🇦": ["沙特", "利雅得", "Saudi Arabia", "Saudi"],
        "🇸🇪": ["SE", "Sweden", "瑞典"],
        "🇹🇭": [" TH", "Thailand", "泰国", "泰國", "曼谷"],
        "🇹🇷": ["TR ", "TR-", "TR_", "TUR", "Turkey", "土耳其", "伊斯坦布尔"],
        "🇻🇳": ["VN", "越南", "胡志明市", "Vietnam"],
        "🇮🇹": ["Italy", " IT ", "Nachash", "意大利", "米兰", "義大利"],
        "🇿🇦": ["South Africa", "南非", "Johannesburg"],
        "🇦🇪": ["United Arab Emirates", "阿联酋", "AE ", "迪拜", "Dubai"],
        "🇧🇷": ["BR", "Brazil", "巴西", "圣保罗"],
        "🇯🇵": [
          "JP",
          "Japan",
          "JAPAN",
          "日本",
          "东京",
          "大阪",
          "埼玉",
          "京日",
          "苏日",
          "沪日",
          "上日",
          "穗日",
          "川日",
          "中日",
          "泉日",
          "杭日",
          "深日",
          "辽日",
          "广日",
          "Tokyo",
        ],
        "🇦🇷": ["AR", "Argentina", "阿根廷"],
        "🇳🇴": ["Norway", "挪威", "NO"],
        "🇵🇱": [" PL", "POL", "波兰", "波蘭", "Poland"],
        "🇨🇱": ["智利", "Chile", "CHILE"],
        "🇳🇿": ["新西蘭", "新西兰", "New Zealand"],
        "🇬🇷": ["希腊", "希臘", "Greece"],
        "🇪🇬": ["埃及", "Egypt"],
        "🇮🇲": ["马恩岛", "馬恩島", "Isle of Man", "Mannin"],
        "🇵🇹": ["葡萄牙", "Portugal"],
        "🇲🇳": ["蒙古", "Mongolia"],
        "🇵🇪": ["秘鲁", "祕魯", "Peru"],
        "🇨🇴": ["哥伦比亚", "Colombia"],
        "🇪🇪": ["爱沙尼亚", "Estonia"],
        "🇱🇾": ["利比亚", "Libya"],
        "🇲🇰": ["马其顿", "馬其頓", "Macedonia"],
        "🇲🇹": ["马耳他", "Malta"],
        "🇻🇪": ["委内瑞拉", "Venezuela"],
        "🇧🇦": ["波黑共和国", "波黑", "Bosnia and Herzegovina"],
        "🇬🇪": ["格魯吉亞", "格鲁吉亚", "Georgia"],
        "🇦🇱": ["阿爾巴尼亞", "阿尔巴尼亚", "Albania"],
        "🇨🇾": ["CY", "塞浦路斯", "Cyprus"],
        "🇨🇷": ["哥斯达黎加", "Costa Rica"],
        "🇹🇳": ["突尼斯", "Tunisia"],
        "🇻🇦": ["梵蒂冈"],
        "🇷🇼": ["卢旺达"],
        "🇵🇦": ["巴拿马", "巴拿馬", "Panama"],
        "🇮🇷": ["伊朗", "Iran"],
        "🇯🇴": ["约旦", "約旦", "Jordan"],
        "🇺🇾": ["乌拉圭", "烏拉圭", "Uruguay"],
        "🇰🇪": ["肯尼亚", "肯尼亞", "Kenya"],
        "🇰🇬": ["吉尔吉斯坦", "吉尔吉斯斯坦", "Kyrghyzstan"],
        "🇳🇵": ["尼泊尔", "Nepal"],
        "🇽🇰": ["科索沃", "Kosovo"],
        "🇲🇦": ["摩洛哥", "Morocco"],
        "🇪🇨": ["厄瓜多尔", "EC", "Ecuador"],
        "🇲🇺": ["毛里求斯", "Mauritius"],
        "🇵🇷": ["波多黎各", "PR", "Puerto Rico"],
        "🇬🇹": ["危地马拉", " GT "],
        "🇭🇰": [
          "HK",
          "Hongkong",
          "Hong Kong",
          "HongKong",
          "HONG KONG",
          "香港",
          "深港",
          "沪港",
          "呼港",
          "HKT",
          "HKBN",
          "HGC",
          "WTT",
          "CMI",
          "穗港",
          "京港",
          "港",
        ],
        "🇨🇳": [
          "CN",
          "China",
          "回国",
          "中国",
          "中國",
          "江苏",
          "北京",
          "上海",
          "广州",
          "深圳",
          "杭州",
          "徐州",
          "青岛",
          "宁波",
          "镇江",
          "back",
        ],
        "🇱🇧": ["黎巴嫩", "LB", "Lebanon"],
        "🇧🇳": ["文莱", "BRN", "Negara Brunei Darussalam"],
        "🌏": ["亚洲", "Asia"],
      };
      let str1 = JSON.stringify(LEmoji);
      let aa = JSON.parse(str1);
      let bb = JSON.parse(str1.replace(/🇹🇼/g, " 🇨🇳"));
      let cnt = emojiArea == 1 ? aa : bb;
      let flagArea = 0;
      for (let key in cnt) {
        let dd = cnt[key];
        for (let i in dd) {
          if (sName.indexOf(dd[i]) != -1) {
            flagArea = 1;
            let nName =
              key +
              " " +
              sName
                .replace(/\s+/g, "")
                .replace(/[\uD83C][\uDDE6-\uDDFF][\uD83C][\uDDE6-\uDDFF]/g, "")
                .trim();
            return nName;
          }
        }
      }
      if (flagArea == 0) {
        let nName =
          "🏴‍☠️ " +
          sName
            .replace(/\s+/g, "")
            .replace(/[\uD83C][\uDDE6-\uDDFF][\uD83C][\uDDE6-\uDDFF]/g, "")
            .replace("🏴‍☠️", "")
            .trim();
        return nName;
      }
    };
    let renameFlag = (name, regexName, state, flags = false) => {
      //加国旗重命名方法
      let areaRegex = {
        hk_regex: new RegExp(
          "(?!.*(台湾|日本|新加坡|美国|韩国|狮城|南朝鲜|US|SG|JP|KR|TW|台灣|美國|韓國|獅城|NeteaseMusic|网易云|Netease)).*(🇭🇰|港|HK|hong)",
          "i"
        ),
        tw_regex: new RegExp(
          "(?!.*(港|日|韩|新|美|NeteaseMusic|网易云|Netease)).*(🇨🇳|台|TW|Taiwan)",
          "i"
        ),
        us_regex: new RegExp(
          "(?!.*(香港|台湾|日本|新加坡|韩国|狮城|南朝鲜|SG|JP|KR|HK|TW|台灣|韓國|獅城|NeteaseMusic|网易云|Netease)).*(🇺🇸|美国|美國|US|洛杉矶|西雅图|States|American)",
          "i"
        ),
        us_regex: new RegExp(
          "(?!.*(香港|台湾|日本|新加坡|韩国|狮城|南朝鲜|SG|JP|KR|HK|TW|台灣|韓國|獅城|NeteaseMusic|网易云|Netease)).*(🇺🇸|美国|美國|US|洛杉矶|西雅图|States|American)",
          "i"
        ),
        sg_regex: new RegExp(
          "(?!.*(香港|台湾|日本|美国|韩国|南朝鲜|US|JP|KR|HK|TW|台灣|美國|韓國|NeteaseMusic|网易云|Netease)).*(🇸🇬|新加坡|狮城|SG|Singapore)",
          "i"
        ),
        jp_regex: new RegExp(
          "(?!.*(香港|台湾|新加坡|美国|韩国|狮城|南朝鲜|US|SG|KR|HK|TW|台灣|美國|韓國|獅城|NeteaseMusic|网易云|Netease)).*(🇯🇵|日本|JP|Japan)",
          "i"
        ),
        uk_regex: new RegExp(
          "(?!.*(香港|美国|新加坡|台湾|日本|韩P国|狮城|南朝鲜|俄罗斯|HK|US|SG|TW|JP|KR|RU|美國|韓國|獅城|台灣|俄羅斯|Netease)).*(🇬🇧|英|英国|英國|大不列颠及北爱尔兰联合王国|联合王国|伦敦|UK|Britain|United Kingdom)",
          "i"
        ),
        kr_regex: new RegExp(
          "(?!.*(香港|台湾|新加坡|美国|狮城|南朝鲜|US|SG|HK|TW|台灣|美國|獅城|NeteaseMusic|网易云|Netease)).*(🇰🇷|KR|Korea|KOR|首尔|韩|韓|Korea)",
          "i"
        ),
        cn_regex: new RegExp(
          "(?!.*(香|台|澳|日|韩|新|美|迪|🇭🇰|🇰🇷|🏴‍☠️)).*(中国|国内|大陆|CH|CN|ch|cn|China)",
          "i"
        ),
      };
      if (state) {
        return areaRegex[regexName + "_regex"].test(name);
      } else {
        // return
      }
      if (flags) {
        return get_emoji(dataModel.proxyNameArea, name);
      } else {
        return name
          .replace(/\s+/g, "")
          .replace(/[\uD83C][\uDDE6-\uDDFF][\uD83C][\uDDE6-\uDDFF]/g, "")
          .replace("🏴‍☠️", "");
      }
    };
    let checkList = [],
      nodeList = [],
      nodeResourceList = [];
    let analysisCode = async () => {
      if (
        dataModel.nodeResourceList.length &&
        dataModel.checkProxyList.length
      ) {
        //用于正则命名
        nodeResourceList = [];
        nodeList = [];
        dataModel.nodeResourceList.forEach((el) => {
          if (INFO_NODE_RE.test(el.name)) {
            // 信息节点（剩余流量/套餐到期等）保持原名：不加国旗、不进地区分组
            nodeResourceList.push(el);
            return;
          }
          el.name = dealRename(
            dataModel.proxyNameReO,
            get_emoji(0, dealRename(dataModel.proxyNameDel, el.name, "")),
            dataModel.proxyNameReN
          );

          nodeResourceList.push(el);
        });
        dataModel.nodeList.forEach((el) => {
          if (INFO_NODE_RE.test(el)) {
            nodeList.push(el);
            return;
          }
          nodeList.push(
            dealRename(
              dataModel.proxyNameReO,
              get_emoji(0, dealRename(dataModel.proxyNameDel, el, "")),
              dataModel.proxyNameReN
            )
          );
        });

        if (Array.from(new Set(nodeList)).length < nodeList.length) {
          ElNotification({
            title: "错误",
            message: "正则命名后存在重复节点名，请修改正则语句后重试！",
            type: "error",
          });
          return;
        }

        //处理需要移除的节点
        if (dataModel.checkList.length) {
          checkList = JSON.parse(JSON.stringify(dataModel.checkList));
          // console.log(checkList, "check");
          checkList.forEach((el) => {
            let nameTem = transformName(el);
            let index = nodeResourceList.findIndex((name) => {
              return name.name == nameTem;
            });

            if (index != -1) {
              nodeResourceList.splice(index, 1);
              nodeList.splice(index, 1);
            }
          });
        }

        let hk = [],
          tw = [],
          us = [],
          jp = [],
          sg = [],
          uk = [],
          kr = [],
          cn = [],
          other = [];

        nodeResourceList.forEach((el, i) => {
          if (INFO_NODE_RE.test(el.name)) return; // 信息节点不参与地区分组
          if (renameFlag(el.name, "hk", true)) {
            hk.push(renameFlag(el.name, "hk", false, dataModel.proxyNameFlag));
          } else if (renameFlag(el.name, "tw", true)) {
            tw.push(renameFlag(el.name, "tw", false, dataModel.proxyNameFlag));
          } else if (renameFlag(el.name, "jp", true)) {
            jp.push(renameFlag(el.name, "jp", false, dataModel.proxyNameFlag));
          } else if (renameFlag(el.name, "us", true)) {
            us.push(renameFlag(el.name, "us", false, dataModel.proxyNameFlag));
          } else if (renameFlag(el.name, "sg", true)) {
            sg.push(renameFlag(el.name, "sg", false, dataModel.proxyNameFlag));
          } else if (renameFlag(el.name, "uk", true)) {
            uk.push(renameFlag(el.name, "uk", false, dataModel.proxyNameFlag));
          } else if (renameFlag(el.name, "kr", true)) {
            kr.push(renameFlag(el.name, "kr", false, dataModel.proxyNameFlag));
          } else if (renameFlag(el.name, "cn", true)) {
            cn.push(renameFlag(el.name, "cn", false, dataModel.proxyNameFlag));
          } else {
            other.push(
              renameFlag(el.name, "other", false, dataModel.proxyNameFlag)
            );
          }
        });

        nodeResourceList.forEach((el) => {
          if (INFO_NODE_RE.test(el.name)) return; // 信息节点保持原名
          el.name = renameFlag(el.name, "all", false, dataModel.proxyNameFlag);
        });

        // 信息节点单独记录：仅出现在 proxies 与 手动选择 中
        dataModel.infoNodeList = nodeResourceList
          .filter((el) => INFO_NODE_RE.test(el.name))
          .map((el) => el.name);

        nodeList = nodeResourceList
          .filter((el) => !INFO_NODE_RE.test(el.name))
          .map((el) => el.name);

        dataModel.hk_node = hk;
        dataModel.tw_node = tw;
        dataModel.jp_node = jp;
        dataModel.us_node = us;
        dataModel.sg_node = sg;
        dataModel.uk_node = uk;
        dataModel.kr_node = kr;
        dataModel.cn_node = cn;
        dataModel.other_node = other;

        dataModel.dealValue_proxies_name = nodeList;
        dataModel.dealValue_proxies = nodeResourceList;
        // 节点名自定义草稿（可在下一步修改并同步所有引用）
        dataModel.editNodes = nodeResourceList.map((el) => el.name);

        try {
          dataModel.dealValue_proxies_yaml = yaml.dump({
            proxies: dataModel.dealValue_proxies,
          });
        } catch (e) {
          // console.log(e);
          ElNotification({
            title: "错误",
            message: "发生错误，回转yaml失败！",
            type: "error",
          });
        }

        ElNotification({
          title: "成功",
          message: "解析成功",
          type: "success",
        });
        customDeal();
        return;

        // dataModel.loading = true;
        // setTimeout(() => {
        //   dataModel.loading = false;
        //   dataModel.activeStep = 2;
        // }, 500);
      } else {
        ElNotification({
          title: "错误",
          message: "发生错误，节点或策略不能为空！",
          type: "error",
        });
      }
    };

    //转换按钮 转换为json
    let converObj = {};
    let conVerCode = async () => {
      // XMC@4.15 先把 loading 渲染出来，再执行同步的 YAML 解析（大配置也不会“卡住无反馈”）
      dataModel.loading = true;
      data.parseLoading = true;
      await new Promise((resolve) => setTimeout(resolve, 60));
      if (dataModel.sliderValue == 100) {
        resourceList = [];
        resourceList.push(JSON.parse(JSON.stringify(data.resourceValue)));
      }
      try {
        // console.log(resourceList);
        if (resourceList.length) {
          resourceList.forEach((el, index) => {
            yaml.loadAll(el, function (doc) {
              // console.log(doc);
              if (index == 0) {
                converObj = doc;
              } else {
                converObj.proxies.push(...(doc.proxies || []));
              }
            });
          });

          data.dealValue = converObj;
          // 以订阅为底稿：解析时即深拷贝基础配置（dns/hosts/experimental 等），
          // 后续节点重命名不会影响底稿
          data.baseConfig = buildBaseConfig(converObj);
          // 保持订阅原始节点顺序（与静态版格式一致），不做排序
          dataModel.nodeResourceList = data.dealValue.proxies;

          //处理命名 重复/去国旗
          function removeFlag(name) {
            return name
              .replace(/\s+/g, "")
              .replace(/[\uD83C][\uDDE6-\uDDFF][\uD83C][\uDDE6-\uDDFF]/g, "")
              .replace("🏴‍☠️", "");
          }
          let arrTem = [];
          dataModel.nodeResourceList.forEach((el, index) => {
            el.name = removeFlag(el.name);
            if (arrTem.indexOf(el.name) == -1) {
              arrTem.push(el.name);
            } else {
              let numTem = arrTem.filter(function (res) {
                return res == el.name;
              });
              el.name = el.name + "-" + (numTem.length + 1);
              arrTem.push(el.name);
            }
          });

          dataModel.nodeList = arrTem;

          await new Promise((resolve) => setTimeout(resolve, 320));
          dataModel.activeStep = 1;
          ElNotification({
            title: "成功",
            message: "转换成功",
            type: "success",
          });
        } else {
          ElNotification({
            title: "错误",
            message: "发生错误，请先上传原始配置文件！",
            type: "error",
          });
        }
      } catch (e) {
        // console.log(e);
        ElNotification({
          title: "错误",
          message: "转换失败，请检查格式！",
          type: "error",
        });
      } finally {
        dataModel.loading = false;
        data.parseLoading = false;
      }
    };

    //自定义配置
    let customList = [];
    let customCheckProxyList = [];
    let customDeal = () => {
      if (dataModel.checkProxyList.length) {
        customCheckProxyList = JSON.parse(
          JSON.stringify(dataModel.checkProxyList)
        );
        customList = [];
        customCheckProxyList.forEach((el) => {
          // 功能型/用途型策略不依赖地区节点，始终有效
          if (EXTRA_STRATEGIES.indexOf(el) !== -1) return;
          switch (el) {
            case "香港策略":
              dataModel.hk_node.length ? "" : customList.push(el);
              break;
            case "台湾策略":
              dataModel.tw_node.length ? "" : customList.push(el);
              break;
            case "新加坡策略":
              dataModel.sg_node.length ? "" : customList.push(el);
              break;
            case "美国策略":
              dataModel.us_node.length ? "" : customList.push(el);
              break;
            case "日本策略":
              dataModel.jp_node.length ? "" : customList.push(el);
              break;
            case "英国策略":
              dataModel.uk_node.length ? "" : customList.push(el);
              break;
            case "大陆策略":
              dataModel.cn_node.length ? "" : customList.push(el);
              break;
            case "韩国策略":
              dataModel.kr_node.length ? "" : customList.push(el);
              break;
            case "其他策略":
              dataModel.other_node.length ? "" : customList.push(el);
              break;
            default:
              break;
          }
        });

        dataModel.finishProxyList = customCheckProxyList.filter(
          (el) => !customList.includes(el)
        );

        if (customList.length) {
          ElNotification({
            title: "警告",
            message:
              "检测到策略: " +
              JSON.stringify(customList) +
              " 内节点为空，已自动移除",
            type: "warning",
          });

          if (dataModel.finishProxyList.length == 0) {
            setTimeout(() => {
              ElNotification({
                title: "错误",
                message: "检测到有效的自选策略为空，建议检查节点组及策略组设置",
                type: "error",
              });
            }, 800);
          }
          if (dataModel.dealValue_proxies_name.length == 0) {
            setTimeout(() => {
              ElNotification({
                title: "错误",
                message: "检测到有效的节点为空，建议检查节点组",
                type: "error",
              });
            }, 500);
          }
        }

        dataModel.loading = true;

        // 重置固定策略组，并按「固定组 + 地区组」初始化顺序（步骤3可上下调整）
        dataModel.MaoProxyList = [
          "🌏S.全球策略",
          "🦉S.GitHub服务",
          "🌈S.谷歌服务",
          "🎲S.手动选择",
          "🏳️‍🌈U.全部节点",
        ];
        // XMC@4.15 所有可选策略组统一按 STRATEGY_ORDER 排序：
        // 故障转移 / 负载均衡 → 香港/日本/台湾/新加坡/美国/英国/韩国/大陆/其他
        // → 下载加速 / 流媒体 / AI服务 / 电报 / 游戏
        const strategyGroupNames = STRATEGY_ORDER
          .filter((s) => dataModel.finishProxyList.includes(s))
          .map((s) => {
            const regionDef = REGION_DEFS.find((r) => r.strategy === s);
            if (regionDef) return regionDef.flag + "U." + s;
            const def = [...FUNCTION_GROUPS, ...PURPOSE_GROUPS].find(
              (g) => g.strategy === s
            );
            return def ? extraGroupName(def) : null;
          })
          .filter(Boolean);
        // XMC@4.12 GitHub/Google 默认进入「已移除」区，不参与排序与分流
        dataModel.removedGroups = [...DEFAULT_REMOVED_GROUPS];
        dataModel.groupOrder = [
          ...dataModel.MaoProxyList,
          ...strategyGroupNames,
          // 自定义混合策略组也纳入排序（返回上一步重进时不再丢失）
          ...dataModel.customGroups
            .map((g) => (g.name || "").trim())
            .filter(Boolean),
        ].filter((n) => dataModel.removedGroups.indexOf(n) === -1);
        setTimeout(() => {
          dataModel.loading = false;
          dataModel.activeStep = 3;
        }, 500);
      }
    };

    // 移除策略组（所有组通用）：记入 removedGroups（响应式），可从「已移除」区恢复
    // 组本体由 createCLash 依据 MaoProxyList/finishProxyList 重建，删除只在这里记账
    let closeMaoProxy = (val) => {
      if (!val) return;
      if (dataModel.removedGroups.indexOf(val) === -1)
        dataModel.removedGroups.push(val);
      dataModel.groupOrder = dataModel.groupOrder.filter((n) => n != val);
      // 同步清理规则目标绑定，避免恢复前生成时指向已删组
      Object.keys(dataModel.ruleTargets).forEach((k) => {
        if (dataModel.ruleTargets[k] === val) delete dataModel.ruleTargets[k];
      });
    };

    // 恢复策略组：从 removedGroups 移除并插回顺序表，组本体在 createCLash 重建
    let restoreMaoProxy = (val) => {
      const idx = dataModel.removedGroups.indexOf(val);
      if (idx === -1) return;
      dataModel.removedGroups.splice(idx, 1);
      if (dataModel.groupOrder.indexOf(val) === -1) {
        const anchor = dataModel.groupOrder.indexOf("🌏S.全球策略");
        dataModel.groupOrder.splice(anchor + 1 || 0, 0, val);
      }
    };

    // 规则集勾选开关
    let toggleRule = (name) => {
      const list = dataModel.enabledRules.slice();
      const idx = list.indexOf(name);
      const enabling = idx === -1;
      if (enabling) list.push(name);
      else list.splice(idx, 1);
      list.sort((a, b) => {
        const ai = RULE_SETS.findIndex((r) => r.name === a);
        const bi = RULE_SETS.findIndex((r) => r.name === b);
        return ai - bi;
      });
      dataModel.enabledRules = list;
      // XMC@4.12 勾选 GitHub / Google 规则集时自动恢复对应策略组，避免规则集生效但目标组被删
      if (enabling) {
        const group = { GitHub: "🦉S.GitHub服务", Google: "🌈S.谷歌服务" }[name];
        if (group && dataModel.removedGroups.indexOf(group) !== -1)
          restoreMaoProxy(group);
      }
    };

    // 自定义混合策略组：新增 / 删除
    let addCustomGroup = () => {
      dataModel.customGroups.push({
        name: "",
        type: "select",
        members: [],
        useProviders: [],
      });
    };
    let removeCustomGroup = (index) => {
      const g = dataModel.customGroups[index];
      if (!g) return;
      // 同步从顺序表与规则目标里移除该组名
      if (g.name) {
        dataModel.groupOrder = dataModel.groupOrder.filter((n) => n != g.name);
        Object.keys(dataModel.ruleTargets).forEach((k) => {
          if (dataModel.ruleTargets[k] === g.name) delete dataModel.ruleTargets[k];
        });
      }
      dataModel.customGroups.splice(index, 1);
    };

    // 策略组顺序：上移 / 下移（保留兼容）
    let moveGroup = (index, step) => {
      const list = JSON.parse(JSON.stringify(dataModel.groupOrder));
      const target = index + step;
      if (target < 0 || target >= list.length) return;
      const tmp = list[index];
      list[index] = list[target];
      list[target] = tmp;
      dataModel.groupOrder = list;
    };

    /* ===== 策略组顺序：拖动排序 + 边缘自动滚动 ===== */
    let dragScrollRaf = 0;
    let dragScrollSpeed = 0;
    let dragScrollEl = null;
    let stopDragScroll = () => {
      if (dragScrollRaf) cancelAnimationFrame(dragScrollRaf);
      dragScrollRaf = 0;
      dragScrollSpeed = 0;
      dragScrollEl = null;
    };
    let tickDragScroll = () => {
      if (!dragScrollEl || !dragScrollSpeed) return;
      const before = dragScrollEl.scrollTop;
      dragScrollEl.scrollTop += dragScrollSpeed;
      if (dragScrollEl.scrollTop === before) {
        stopDragScroll();
        return;
      }
      dragScrollRaf = requestAnimationFrame(tickDragScroll);
    };
    let onListDragOver = (e) => {
      if (dataModel.dragIndex === -1 || !e) return;
      const box = e.currentTarget;
      if (!box) return;
      const rect = box.getBoundingClientRect();
      const edge = 46; // 距离上下边缘 46px 内触发
      let speed = 0;
      if (e.clientY < rect.top + edge) {
        speed = -Math.min(18, Math.max(3, (rect.top + edge - e.clientY) / 2));
      } else if (e.clientY > rect.bottom - edge) {
        speed = Math.min(18, Math.max(3, (e.clientY - (rect.bottom - edge)) / 2));
      }
      if (!speed) {
        if (dragScrollRaf) stopDragScroll();
        return;
      }
      if (dragScrollEl !== box || dragScrollSpeed !== speed) {
        stopDragScroll();
        dragScrollEl = box;
        dragScrollSpeed = speed;
        dragScrollRaf = requestAnimationFrame(tickDragScroll);
      }
    };
    let resetDrag = () => {
      dataModel.dragIndex = -1;
      dataModel.dragOverIndex = -1;
      stopDragScroll();
    };
    let onDragStart = (index, e) => {
      dataModel.dragIndex = index;
      dataModel.dragOverIndex = index;
      if (e && e.dataTransfer) {
        e.dataTransfer.effectAllowed = "move";
        // 部分浏览器必须设置数据才会触发后续 dragover/drop
        e.dataTransfer.setData("text/plain", String(index));
      }
    };
    let onDragOver = (index) => {
      if (dataModel.dragIndex === -1) return;
      dataModel.dragOverIndex = index;
    };
    // 把拖动项移动到目标位置（目标项自动后移）
    let onDrop = (index) => {
      const from = dataModel.dragIndex;
      if (from === -1 || from === index) return resetDrag();
      const list = JSON.parse(JSON.stringify(dataModel.groupOrder));
      const [moved] = list.splice(from, 1);
      list.splice(index, 0, moved);
      dataModel.groupOrder = list;
      dataModel.quickSelected = -1;
      resetDrag();
    };
    let onDragEnd = () => resetDrag();

    /* 简略视图快速排序 */
    let shortGroupName = (name) =>
      String(name || "")
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "")
        .replace(/^[US]\./i, "")
        .trim() || name;
    let quickMove = (index, step) => {
      const target = index + step;
      if (target < 0 || target >= dataModel.groupOrder.length) return;
      moveGroup(index, step);
      dataModel.quickSelected = -1;
    };
    let quickPick = (index) => {
      const sel = dataModel.quickSelected;
      if (sel === -1) {
        dataModel.quickSelected = index;
        return;
      }
      if (sel === index) {
        dataModel.quickSelected = -1;
        return;
      }
      moveGroup(sel, index - sel);
      dataModel.quickSelected = -1;
    };

    /* 第五步配置预览：生成结果 / 导入的原始配置（可视化标签，不展示源码） */
    let getPreviewText = () => {
      if (dataModel.previewTab === "source") {
        return dataModel.resourceValue || "（暂无导入的原始配置）";
      }
      return dataModel.yamlCode || "（暂无生成的配置，请先点击生成）";
    };
    let groupTypeLabel = (t) => {
      const hit = GROUP_TYPES.find((g) => g.type === t);
      return hit ? `${t} · ${hit.label}` : t || "select";
    };
    // 秒 → 易读时长（自动更新间隔的小时换算）
    let intervalLabel = (seconds) => {
      if (seconds === "-" || seconds === undefined || seconds === null)
        return "-";
      const n = Number(seconds);
      if (!isFinite(n) || n <= 0) return "仅首次拉取";
      if (n < 3600) {
        const m = Math.round((n / 60) * 100) / 100;
        return `${m} 分钟`;
      }
      const h = Math.round((n / 3600) * 100) / 100;
      return `${h} 小时`;
    };
    let providerIntervalHours = computed(() =>
      intervalLabel(dataModel.providerInterval)
    );
    let previewData = computed(() => {
      const text = getPreviewText();
      if (!text || text.indexOf("（暂无") === 0) {
        return { error: text || "暂无配置内容" };
      }
      let cfg = null;
      try {
        const trimmed = text.trim();
        cfg =
          trimmed[0] === "{" || trimmed[0] === "["
            ? JSON.parse(trimmed)
            : yaml.load(trimmed);
      } catch (e) {
        return { error: "配置解析失败：" + (e.message || e) };
      }
      if (!cfg || typeof cfg !== "object") {
        return { error: "配置内容不是有效的映射结构" };
      }
      const groups = Array.isArray(cfg["proxy-groups"])
        ? cfg["proxy-groups"].map((g) => {
            // 在线模式用 use 引用 provider，静态模式用 proxies 引用节点，两者都要展示
            const direct = g && Array.isArray(g.proxies) ? g.proxies : [];
            const used = g && Array.isArray(g.use) ? g.use : [];
            return {
              name: g && g.name ? g.name : "(未命名)",
              type: g && g.type ? g.type : "select",
              members: Array.from(new Set(direct.concat(used))),
              uses: used,
            };
          })
        : [];
      const rules = Array.isArray(cfg.rules)
        ? cfg.rules.map((r) => (typeof r === "string" ? r : String(r)))
        : [];
      const asEntries = (obj) =>
        obj && typeof obj === "object" && !Array.isArray(obj)
          ? Object.entries(obj)
          : [];
      const proxyProviders = asEntries(cfg["proxy-providers"]).map(
        ([name, p]) => ({
          name,
          type: (p && p.type) || "http",
          interval: p && p.interval !== undefined ? p.interval : "-",
          url: (p && p.url) || "",
        })
      );
      const ruleProviders = asEntries(cfg["rule-providers"]).map(
        ([name, p]) => ({
          name,
          behavior: (p && p.behavior) || "domain",
        })
      );
      const advanced = {};
      const advMap = [
        ["mixed-port", "混合端口"],
        ["mode", "模式"],
        ["allow-lan", "局域网"],
        ["external-controller", "外部控制"],
        ["secret", "密钥"],
      ];
      advMap.forEach(([key, label]) => {
        if (cfg[key] !== undefined && cfg[key] !== "")
          advanced[label] = String(cfg[key]);
      });
      if (cfg.dns && cfg.dns.nameserver) {
        const ns = cfg.dns.nameserver;
        advanced["DNS"] = Array.isArray(ns) ? ns.join(", ") : String(ns);
      }
      const nodeNames = Array.isArray(cfg.proxies)
        ? cfg.proxies.map((p) => (p && p.name ? p.name : "(未命名)"))
        : [];
      return {
        error: "",
        proxyCount: nodeNames.length,
        nodeNames,
        isDynamic: nodeNames.length === 0 && proxyProviders.length > 0,
        groups,
        rules,
        proxyProviders,
        ruleProviders,
        mode: cfg.mode || "-",
        port: cfg["mixed-port"] || cfg.port || "-",
        advanced,
      };
    });

    // 节点名自定义：改名后同步所有分组引用
    let applyNodeRename = (index) => {
      const newName = (dataModel.editNodes[index] || "").trim();
      const oldName = dataModel.dealValue_proxies[index].name;
      if (!newName) {
        dataModel.editNodes[index] = oldName;
        return;
      }
      if (newName === oldName) return;
      // 重名校验
      const dup = dataModel.dealValue_proxies.some(
        (p, i) => i != index && p.name === newName
      );
      if (dup) {
        ElNotification({
          title: "错误",
          message: "节点名已存在：" + newName + "，请换一个名字",
          type: "error",
        });
        dataModel.editNodes[index] = oldName;
        return;
      }
      dataModel.dealValue_proxies[index].name = newName;
      const keys = [
        "dealValue_proxies_name",
        "infoNodeList",
        "hk_node",
        "tw_node",
        "sg_node",
        "us_node",
        "jp_node",
        "uk_node",
        "kr_node",
        "cn_node",
        "other_node",
      ];
      keys.forEach((k) => {
        const arr = dataModel[k];
        if (!Array.isArray(arr)) return;
        arr.forEach((v, i) => {
          if (v === oldName) arr[i] = newName;
        });
      });
      dataModel.editNodes[index] = newName;
      ElNotification({
        title: "成功",
        message: "节点已重命名：" + newName,
        type: "success",
      });
    };

    //生成配置
    let arrCode = {},
      yamlCode = "";
    let proxyGroup = [];
    let proxyGroupName = [];
    let createCLash = () => {
      proxyGroupName = [];
      proxyGroup = JSON.parse(JSON.stringify(dataModel.finishProxyList));
      const isOnline = dataModel.configMode === "online";
      if (isOnline) {
        const kept = (data.keptSubUrl || "").trim();
        if (!kept) {
          return ElNotification({
            title: "缺少订阅地址",
            message:
              "在线更新模式需要订阅链接。请在第一步用「链接订阅」解析，或在下方填写订阅地址。",
            type: "warning",
            duration: 6000,
          });
        }
      }
      try {
        // ① 以订阅为底稿：保留 dns / hosts / experimental / cfw-* 等
        arrCode = data.baseConfig
          ? JSON.parse(JSON.stringify(data.baseConfig))
          : buildBaseConfig(null, isOnline);

        // ② 高级配置覆盖（端口 / DNS / TUN / Sniffer 等）
        arrCode = applyAdvanced(arrCode, dataModel.advanced);

        const enabled = dataModel.enabledRules;
        const ruleOpts = {
          targets: dataModel.ruleTargets,
          enabled,
          geoTarget: dataModel.geoTarget,
          finalTarget: dataModel.finalTarget,
          // XMC@4.3 规则补丁
          patches: dataModel.rulePatches,
          patchPosition: dataModel.patchPosition,
        };

        if (isOnline) {
          // ===== 在线更新模式：节点由 provider 运行时拉取 =====
          // 移除静态节点段
          delete arrCode.proxies;
          // 生成 proxy-providers（地区 + all）
          let providers = buildProxyProviders(
            (data.keptSubUrl || "").trim(),
            {
              userAgent: dataModel.providerUA,
              // interval: 0 = 禁用自动更新，仅首次加载拉取（Mihomo/Clash.Meta 语义）
              interval: dataModel.providerNoAuto ? 0 : dataModel.providerInterval,
              healthUrl: dataModel.healthUrl,
              healthInterval: dataModel.healthInterval,
              nodeDel: dataModel.proxyNameDel,
              nodeReplace: dataModel.proxyNameReN,
              addFlag: dataModel.proxyNameFlag,
            }
          );
          // XMC@4.3 节点过滤并入在线 provider
          providers = applyProviderNodeFilter(providers, dataModel.nodeFilter);
          arrCode["proxy-providers"] = providers;
          // 地区组名（在线模式：只要策略启用了就保留，节点由 filter 决定）
          proxyGroup.forEach((el) => {
            const def = REGION_DEFS.find((r) => r.strategy === el);
            if (!def) return;
            proxyGroupName.push(def.flag + "U." + el);
          });
          arrCode["proxy-groups"] = buildOnlineGroups(proxyGroupName, {
            healthUrl: dataModel.healthUrl,
            interval: dataModel.healthInterval,
            tolerance: Number(dataModel.tolerance) || 100,
            timeout: Number(dataModel.healthTimeout) || 5000,
            regionTypes: dataModel.regionGroupTypes,
          });
        } else {
          // ===== 静态快照模式（原逻辑）=====
          arrCode.proxies = JSON.parse(
            JSON.stringify(dataModel.dealValue_proxies)
          );
          const regionGroups = [];
          proxyGroup.forEach((el) => {
            const def = REGION_DEFS.find((r) => r.strategy === el);
            if (!def) return;
            const nodes = dataModel[def.key] || [];
            if (!nodes.length) return;
            const gname = def.flag + "U." + el;
            proxyGroupName.push(gname);
            const type = dataModel.regionGroupTypes[gname] || "url-test";
            const g = {
              name: gname,
              type,
              proxies: JSON.parse(JSON.stringify(nodes)),
              url: dataModel.healthUrl,
              interval: dataModel.healthInterval,
              timeout: Number(dataModel.healthTimeout) || 5000,
            };
            if (type === "url-test" || type === "fallback")
              g.tolerance = Number(dataModel.tolerance) || 100;
            regionGroups.push(g);
          });
          arrCode["proxy-groups"] = buildFixedGroups(
            proxyGroupName,
            dataModel.dealValue_proxies_name,
            [
              ...dataModel.dealValue_proxies_name,
              ...dataModel.infoNodeList,
            ]
          ).concat(regionGroups);
        }

        // ②-b 功能型 / 特殊用途策略组（两种模式通用）
        const selectedFunctions = proxyGroup.filter((el) =>
          FUNCTION_GROUPS.some((g) => g.strategy === el)
        );
        const selectedPurposes = proxyGroup.filter((el) =>
          PURPOSE_GROUPS.some((g) => g.strategy === el)
        );
        // 类型覆盖 key 统一用「策略组名」，与步骤3下拉绑定一致
        const functionTypeOverrides = {};
        FUNCTION_GROUPS.forEach((fg) => {
          const gname = extraGroupName(fg);
          if (dataModel.regionGroupTypes[gname])
            functionTypeOverrides[fg.strategy] = dataModel.regionGroupTypes[gname];
        });
        const functionGroupObjs = buildFunctionGroups(selectedFunctions, {
          nodeNames: dataModel.dealValue_proxies_name,
          online: isOnline,
          healthUrl: dataModel.healthUrl,
          interval: dataModel.healthInterval,
          timeout: Number(dataModel.healthTimeout) || 5000,
          tolerance: Number(dataModel.tolerance) || 100,
          groupTypes: functionTypeOverrides,
        });
        const functionNames = functionGroupObjs.map((g) => g.name);
        const purposeGroupObjs = buildPurposeGroups(selectedPurposes, {
          online: isOnline,
          regionNames: proxyGroupName,
          includeFunctions: functionNames,
        });
        // ②-c 自定义混合策略组（用户命名 / 类型 / 成员）
        const customGroupObjs = buildCustomGroups(dataModel.customGroups, {
          healthUrl: dataModel.healthUrl,
          interval: dataModel.healthInterval,
          timeout: Number(dataModel.healthTimeout) || 5000,
          tolerance: Number(dataModel.tolerance) || 100,
        });
        arrCode["proxy-groups"] = arrCode["proxy-groups"].concat(
          functionGroupObjs,
          purposeGroupObjs,
          customGroupObjs
        );
        // XMC@4.11 自动型自定义组：成员若为策略组则展开其全部节点，
        // 避免 url-test/fallback/load-balance 只测成员组当前选中的那个节点
        arrCode["proxy-groups"] = expandAutoCustomGroups(
          arrCode["proxy-groups"],
          customGroupObjs.map((g) => g.name)
        );
        // XMC@4.3 静态模式：按节点名过滤并清理所有策略组引用
        if (!isOnline) applyStaticNodeFilter(arrCode, dataModel.nodeFilter);
        // 自定义组名也纳入顺序表（幂等），使其可被排序与被规则目标选中
        customGroupObjs.forEach((g) => {
          if (dataModel.groupOrder.indexOf(g.name) === -1)
            dataModel.groupOrder.push(g.name);
        });

        // ③ 规则源 + 规则（支持勾选与目标绑定）
        arrCode["rule-providers"] = buildRuleProviders(
          dataModel.tabFilterState,
          dataModel.cdnPrefixCustom,
          enabled
        );
        arrCode.rules = buildRules(ruleOpts);

        // ④ 移除被删除的策略组（所有组通用）+ 清理悬空引用
        if (dataModel.removedGroups.length) {
          const findObj = {
            "🦉S.GitHub服务": "GitHub",
            "🌈S.谷歌服务": "Google",
          };
          const removed = dataModel.removedGroups;
          dataModel.removedGroups.forEach((el) => {
            const findMao = arrCode["proxy-groups"].findIndex(
              (i) => i.name == el
            );
            if (findMao != -1) arrCode["proxy-groups"].splice(findMao, 1);
            // GitHub/谷歌组被删时，同步移除对应规则与规则集
            const findRule = arrCode["rules"].findIndex(
              (i) => i.indexOf(el) != -1
            );
            if (findRule != -1) arrCode["rules"].splice(findRule, 1);
            if (
              findObj[el] &&
              arrCode["rule-providers"].hasOwnProperty(findObj[el])
            ) {
              Reflect.deleteProperty(arrCode["rule-providers"], findObj[el]);
            }
          });
          // 清理仍存活策略组内指向被删组的引用（proxies/use），避免 Mihomo 校验失败
          arrCode["proxy-groups"].forEach((g) => {
            ["proxies", "use"].forEach((k) => {
              if (Array.isArray(g[k]))
                g[k] = g[k].filter((n) => removed.indexOf(n) === -1);
            });
          });
          // 规则目标指向被删组的，重定向到 DIRECT；MATCH 兜底同理
          const redirect = (target) =>
            removed.indexOf(target) !== -1 ? "DIRECT" : target;
          arrCode.rules = arrCode.rules.map((line) => {
            const parts = line.split(",");
            if (parts[0] === "MATCH") {
              parts[1] = redirect(parts[1]);
            } else if (parts.length >= 3) {
              parts[2] = redirect(parts[2]);
            }
            return parts.join(",");
          });
          if (removed.indexOf(dataModel.finalTarget) !== -1)
            dataModel.finalTarget = "DIRECT";
          if (removed.indexOf(dataModel.geoTarget) !== -1)
            dataModel.geoTarget = "DIRECT";
        }

        // ④-b XMC@4.8 全球策略补全：纳入剩余全部策略组（功能/用途/自定义/地区），
        // 并清掉其他组内对全球策略的反向引用，避免循环引用。放在删除组之后以排除已删组。
        arrCode["proxy-groups"] = completeGlobalGroup(arrCode["proxy-groups"], {
          order: dataModel.groupOrder,
        });

        // ⑤ 按用户自定义顺序输出策略组（未在顺序表中的附加在末尾）
        const orderedNames = dataModel.groupOrder.filter(Boolean);
        const builtGroups = arrCode["proxy-groups"];
        arrCode["proxy-groups"] = [
          ...orderedNames
            .map((n) => builtGroups.find((g) => g.name === n))
            .filter(Boolean),
          ...builtGroups.filter((g) => !orderedNames.includes(g.name)),
        ];

        // 组装完成 → 弹窗选择书写格式
        dataModel.formatDialogVisible = true;
      } catch (e) {
        console.error(e);
        ElNotification({
          title: "错误",
          message: "发生错误，配置组装失败！" + (e.message || ""),
          type: "error",
        });
      }
    };

    // 弹窗确认：按选择的书写格式输出
    let doGenerate = () => {
      try {
        yamlCode = dumpByFormat(arrCode, dataModel.outputFormat);
        dataModel.yamlCode = yamlCode;
        dataModel.formatDialogVisible = false;

        dataModel.loading = true;
        setTimeout(() => {
          dataModel.loading = false;
          dataModel.activeStep = 4;
          ElNotification({
            title: "成功",
            message:
              "生成配置成功（" +
              (dataModel.outputFormat == "flclash"
                ? "FLClash 行内格式"
                : "Clash 标准格式") +
              "）",
            type: "success",
          });
        }, 500);
      } catch (e) {
        // console.log(e);
        ElNotification({
          title: "错误",
          message: "发生错误，回转yaml失败！",
          type: "error",
        });
      }
    };

    let closeTag = (val, index, tag) => {
      // console.log(val, tag);
      if (dataModel[tag].length < 2) {
        // ElMessage.error("警告：节点移除失败，策略组节点不能为空！");
        ElNotification({
          title: "警告",
          message: "节点移除失败，策略组节点不能为空！",
          type: "warning",
        });
        return;
      }
      dataModel[tag].splice(index, 1);
      dataModel[tag] = JSON.parse(JSON.stringify(dataModel[tag]));
      // ElMessage.success({
      //   message: "成功移除节点：" + val,
      //   type: "success",
      // });
      ElNotification({
        title: "成功",
        message: "成功移除节点：" + val,
        type: "success",
      });
    };

    //复制配置
    let copyYaml = () => {
      let clipboard = new Clipboard(".copy");
      clipboard.on("success", (e) => {
        // 释放内存
        clipboard.destroy();

        dataModel.loading = true;
        setTimeout(() => {
          dataModel.loading = false;
          dataModel.activeStep = 5;
          ElNotification({
            title: "成功",
            message: "配置复制成功",
            type: "success",
          });
        }, 500);
      });
      clipboard.on("error", (e) => {
        // 不支持复制
        // 释放内存
        clipboard.destroy();
        ElNotification({
          title: "错误",
          message: "该浏览器不支持自动复制,请手动复制！",
          type: "error",
        });
        // ElMessage.error("发生错误，该浏览器不支持自动复制,请手动复制！");
      });
    };

    //下载配置
    let downloadYaml = () => {
      let export_blob = new Blob([dataModel.yamlCode]);
      let save_link = document.createElement("a");
      save_link.href = window.URL.createObjectURL(export_blob);
      save_link.setAttribute("download", "XiaoMao_Clash.yaml");
      save_link.click();
      save_link.remove();

      dataModel.loading = true;
      setTimeout(() => {
        dataModel.loading = false;
        dataModel.activeStep = 5;
        ElNotification({
          title: "成功",
          message: "下载成功",
          type: "success",
        });
      }, 500);
    };

    //下载原始配置
    let downloadAirportsLink = () => {
      if (data.airportsLink != "") {
        let fileUrl = data.airportsLink + "&flag=clash";
        let fileName = "XiaoMao_Airport.yaml";
        let eleLink = document.createElement("a");
        eleLink.style.display = "none";
        eleLink.target = "_blank";
        eleLink.href = fileUrl;
        eleLink.download = fileName;
        document.body.appendChild(eleLink);
        eleLink.click();
        document.body.removeChild(eleLink);

        ElNotification({
          title: "成功",
          message: "配置下载成功！",
          type: "success",
        });
        data.airportsLink = "";
      } else {
        ElNotification({
          title: "警告",
          message: "链接错误，下载失败！",
          type: "warning",
        });
      }
    };

    // XMC@4.13 重新开始：显式还原所有表单字段，不依赖页面重载（重载常被浏览器/预览环境拦截）
    let goBack = () => {
      Object.assign(data, JSON.parse(JSON.stringify(initialDataSnapshot)));
      Object.assign(dataModel, JSON.parse(JSON.stringify(initialDataModelSnapshot)));
      resourceList = [];
      checkList = [];
      nodeList = [];
      nodeResourceList = [];
      dataModel.activeStep = 0;
      dataModel.maxStep = 0;
      // JSON 快照会把 Infinity 序列化为 null，单独还原编辑器配置
      dataModel.cmOptionsYaml.viewportMargin = Infinity;
      goTop();
    };

    let goTop = () => {
      document.body.scrollTop = 0;
      document.documentElement.scrollTop = 0;
    };

    // 步骤条点击跳转（仅允许回到已到达过的步骤）
    let goStep = (index) => {
      if (index > dataModel.maxStep || index == dataModel.activeStep) return;
      dataModel.activeStep = index;
      goTop();
    };

    // 可选项切换（节点移除 / 策略选择）
    let toggleCheck = (key, item) => {
      const arr = dataModel[key];
      if (!Array.isArray(arr)) return;
      const i = arr.indexOf(item);
      if (i == -1) {
        arr.push(item);
      } else {
        arr.splice(i, 1);
      }
    };

    watch(
      [() => dataModel.activeStep, () => dataModel.sliderValue],
      ([newA, newS], [oldA, oldS]) => {
        if (newA != oldA) {
          dataModel.maxStep = Math.max(dataModel.maxStep, newA);
          goTop();
        }
        if (newA == 2) {
          dataModel.MaoProxyList = [
            "🌏S.全球策略",
            "🦉S.GitHub服务",
            "🌈S.谷歌服务",
            "🎲S.手动选择",
            "🏳️‍🌈U.全部节点",
          ];
        }
        if (newS == 100) {
          if (oldS != 100) {
            // ElMessage.success({
            //   message: "源代码模式激活成功",
            //   type: "success",
            // });
            ElNotification({
              title: "成功",
              message: "源代码模式激活成功",
              type: "success",
            });
          }
        } else if (oldS != 0 && oldS != newS) {
          // ElMessage.warning({
          //   message: newS < oldS ? "源代码模式已关闭" : "源代码模式激活失败",
          //   type: "warning",
          // });
          ElNotification({
            title: "警告",
            message: newS < oldS ? "源代码模式已关闭" : "源代码模式激活失败",
            type: "warning",
          });
        }
      }
    );

    // 自定义策略组名称变更时，实时同步到顺序表，便于排序与规则目标绑定
    watch(
      () => dataModel.customGroups.map((g) => g.name).join("|"),
      (val, oldVal) => {
        const names = String(val || "")
          .split("|")
          .map((n) => n.trim())
          .filter(Boolean);
        const oldNames = String(oldVal || "")
          .split("|")
          .map((n) => n.trim())
          .filter(Boolean);
        // 改名：先清掉旧名称，避免排序表里留下不存在的组
        oldNames.forEach((n) => {
          if (names.indexOf(n) === -1)
            dataModel.groupOrder = dataModel.groupOrder.filter((x) => x != n);
        });
        names.forEach((n) => {
          if (dataModel.groupOrder.indexOf(n) === -1)
            dataModel.groupOrder.push(n);
        });
      }
    );

    onMounted(() => {
      let text = [
        "靓仔靓女，来都来了，还不关注一波？",
        "# 微信公众号 【小帽集团】",
        "# XiaoMao · Tg频道频道：https://t.me/xiaomaoJT",
        "# XiaoMao · GitHub仓库：https://github.com/xiaomaoJT/QxScript",
      ];
      text.forEach((t) => {
        console.log("%c" + t, "font-size:24px;color:red;");
      });
    });

    return {
      ...toRefs(data),
      ...toRefs(dataModel),
      regionCards,
      conVerCode,
      parseSubscription,
      handleUpload,
      analysisCode,
      customDeal,
      createCLash,
      doGenerate,
      moveGroup,
      quickMove,
      quickPick,
      shortGroupName,
      onDragStart,
      onDragOver,
      onListDragOver,
      onDrop,
      onDragEnd,
      getPreviewText,
      groupTypeLabel,
      intervalLabel,
      providerIntervalHours,
      previewData,
      applyNodeRename,
      goStep,
      toggleCheck,
      copyYaml,
      downloadYaml,
      goBack,
      downloadAirportsLink,
      closeTag,
      closeMaoProxy,
      restoreMaoProxy,
      toggleRule,
      customMemberOptions,
      addCustomGroup,
      removeCustomGroup,
      GROUP_TYPES,
      FUNCTION_GROUPS,
      PURPOSE_GROUPS,
      RULE_SETS,
    };
  },
};
</script>

<style lang="scss">
.container-content {
  min-height: 100vh;
  width: 100%;
  display: table;
  padding-bottom: 40px;
  .content-input {
    width: 74%;
    max-width: 1200px;
    min-width: 320px;
    margin: 20px auto;
    .input-div {
      width: 100%;
      margin: 18px auto;
      display: flex;
      flex-direction: row;
      justify-content: flex-start;
      align-items: flex-start;
      gap: 16px;
      .input-label {
        flex: 0 0 112px;
        width: 112px;
        padding-right: 0;
        font-size: 15px;
        line-height: 1.6;
      }
      .input-content {
        flex: 1;
        width: auto;
        min-width: 0;
      }

      .input-upload {
        border: 1px dashed #dcdfe6;
        .el-upload {
          width: 100%;
          .el-upload-dragger {
            display: flex;
            align-items: center;
            justify-content: center;
            border: 0px !important;
          }
        }
        .el-icon-upload {
          height: 80px;
          padding-right: 20px;
          color: #c1c4cb;
        }
        .el-upload__text {
          em {
            color: #5a9cf8;
          }
        }
        .el-upload__tip {
          text-align: center;
        }
        .upload-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          min-height: 120px;
          color: #64748b;
          font-size: 13px;
          font-weight: 600;
        }
        .upload-spinner {
          width: 30px;
          height: 30px;
          border: 3px solid #e0e7ff;
          border-top-color: #4f46e5;
          border-radius: 50%;
          animation: xmc-spin 0.75s linear infinite;
        }
      }

      .input-checkbox {
        padding-left: 10px;
        display: grid;
        grid-template-columns: 1fr 1fr 1fr;
        grid-row-gap: 10px;
        label:last-child {
          margin-right: 30px;
        }
      }
    }
    .input-button {
      display: flex;
      justify-content: center;
      align-items: center;
      margin-bottom: 40px;
    }
  }

  .div-steps {
    margin: 20px auto;
    .el-step__title {
      font-size: 12px;
    }
  }

  .input-tag {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    grid-column-gap: 10px;
    grid-row-gap: 10px;
  }

  .json-row {
    width: 100%;
    margin: 0 auto;
    .el-col > label {
      line-height: 40px;
      color: #067bca;
      font-weight: bold;
      font-size: 15px;
    }
    .el-col:nth-child(2n-1) {
      padding-right: 10px;
    }
    .el-col:nth-child(2n) {
      padding-left: 10px;
    }
  }

  .jv-my-awesome-json-theme {
    background: #fbfcff;
    border: 1px solid #e8edf7;
    border-radius: 12px;
    white-space: nowrap;
    color: #334155;
    font-size: 12px;
    font-family: Consolas, Menlo, Courier, monospace;
    min-height: 300px;

    .jv-ellipsis {
      color: #999;
      background-color: #eee;
      display: inline-block;
      line-height: 0.9;
      font-size: 0.9em;
      padding: 0px 4px 2px 4px;
      border-radius: 3px;
      vertical-align: 2px;
      cursor: pointer;
      user-select: none;
    }
    .jv-button {
      color: #49b3ff;
    }
    .jv-key {
      color: #111111;
    }
    .jv-item {
      &.jv-array {
        color: #111111;
      }
      &.jv-boolean {
        color: #fc1e70;
      }
      &.jv-function {
        color: #067bca;
      }
      &.jv-number {
        color: #fc1e70;
      }
      &.jv-number-float {
        color: #fc1e70;
      }
      &.jv-number-integer {
        color: #fc1e70;
      }
      &.jv-object {
        color: #111111;
      }
      &.jv-undefined {
        color: #e08331;
      }
      &.jv-string {
        color: #42b983;
        word-break: break-word;
        white-space: normal;
      }
    }
    .jv-code {
      .jv-toggle {
        &:before {
          padding: 0px 2px;
          border-radius: 2px;
        }
        &:hover {
          &:before {
            background: #eee;
          }
        }
      }
    }
  }
}

/* ===================== XMC@3.1 全新视觉（亮色重构） ===================== */

/* 页面底色：柔和渐变 + 两处光晕 */
.container-content {
  background:
    radial-gradient(
      900px 520px at 10% -10%,
      rgba(99, 102, 241, 0.18),
      transparent 62%
    ),
    radial-gradient(
      820px 480px at 94% 2%,
      rgba(6, 182, 212, 0.16),
      transparent 64%
    ),
    linear-gradient(180deg, #f6f8fd 0%, #eef2fb 100%);
}

/* 顶部标题卡 */
.page-hero {
  position: relative;
  overflow: hidden;
  width: 74%;
  margin: 26px auto 4px;
  padding: 26px 32px;
  border-radius: 20px;
  color: #fff;
  background: linear-gradient(120deg, #4f46e5 0%, #6366f1 44%, #06b6d4 100%);
  box-shadow: 0 20px 44px -22px rgba(79, 70, 229, 0.7);

  &::after {
    content: "";
    position: absolute;
    right: -70px;
    top: -80px;
    width: 220px;
    height: 220px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.16);
  }
  .hero-title {
    font-size: 30px;
    font-weight: 800;
    letter-spacing: 0.5px;
    color: #fff;
  }
  .hero-sub {
    margin-top: 10px;
    font-size: 15px;
    letter-spacing: 2px;
    color: rgba(255, 255, 255, 0.9);
  }
  .hero-badges {
    margin-top: 16px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .hero-badge {
    padding: 5px 14px;
    border-radius: 999px;
    font-size: 13px;
    color: #fff;
    background: rgba(255, 255, 255, 0.18);
    border: 1px solid rgba(255, 255, 255, 0.3);
  }
}

/* ===== 可点击步骤条 ===== */
.container-content .div-steps {
  width: 74%;
  min-width: 320px;
  margin: 18px auto 6px;
  padding: 12px 18px;
  display: flex;
  align-items: center;
  gap: 6px;
  background: #fff;
  border: 1px solid #e8edf7;
  border-radius: 16px;
  box-shadow: 0 12px 30px -24px rgba(15, 23, 42, 0.4);

  .step-item {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    padding: 10px 6px;
    border-radius: 12px;
    color: #8b95a6;
    font-size: 14.5px;
    font-weight: 600;
    transition: all 0.2s;
    user-select: none;

    .step-dot {
      flex: none;
      width: 26px;
      height: 26px;
      line-height: 26px;
      text-align: center;
      border-radius: 50%;
      font-size: 13px;
      font-weight: 700;
      color: #94a3b8;
      background: #f1f5fd;
      border: 1px solid #e3e9f6;
    }
    &.is-visited {
      color: #4f46e5;
      cursor: pointer;
      .step-dot {
        color: #4f46e5;
        background: #eef2ff;
        border-color: #c7d2fe;
      }
      &:hover {
        background: #f5f7ff;
      }
    }
    &.is-active {
      color: #fff;
      background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
      box-shadow: 0 10px 22px -14px rgba(79, 70, 229, 0.9);
      .step-dot {
        color: #4f46e5;
        background: #fff;
        border-color: #fff;
      }
      &:hover {
        background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
      }
    }
    &.is-done {
      color: #10b981;
      .step-dot {
        color: #10b981;
        background: #e8fbf3;
        border-color: #a7f0d3;
      }
    }
  }
}

/* 提示条 */
.container-content .el-alert {
  width: 74%;
  margin: 14px auto 0;
  padding: 12px 16px;
  border-radius: 14px;
  border: 1px solid #fbe3b4;
  background: linear-gradient(100deg, #fff8e8 0%, #fffdf7 100%);
  .el-alert__icon {
    color: #f59e0b;
  }
  .el-alert__title {
    color: #b45309;
    font-weight: 700;
    font-size: 15px;
  }
  .el-alert__description {
    color: #7c6a4d;
    font-size: 13.5px;
    line-height: 1.7;
  }
}

/* 卡片 */
.container-content .el-card {
  background: #fff;
  border: 1px solid #e8edf7;
  border-radius: 16px;
  box-shadow: 0 12px 30px -26px rgba(15, 23, 42, 0.45);
  transition: box-shadow 0.25s ease;
  &:hover {
    box-shadow: 0 18px 42px -26px rgba(79, 70, 229, 0.5);
  }
}
.container-content .card-block {
  margin-top: 14px;
}

/* 文本可读性 */
.container-content .input-label {
  color: #334155;
  font-weight: 700;
  padding-top: 4px;
}
.container-content .json-row .el-col > label {
  color: #4f46e5;
}

/* 输入控件 */
.container-content {
  .el-input__wrapper,
  .el-textarea__inner {
    border-radius: 10px;
  }
  .el-input-group__prepend {
    border-radius: 10px 0 0 10px;
  }
  .filter-source {
    margin-bottom: 15px;
    .custom-prefix {
      margin-top: 12px;
    }
  }
}

/* 上传区 */
.container-content .input-upload {
  border: 1px dashed #cdd7ea;
  border-radius: 14px;
  background: #fbfcff;
  transition: border-color 0.2s;
  &:hover {
    border-color: #6366f1;
  }
  .el-upload-dragger {
    background: transparent;
  }
  .el-upload__text {
    color: #64748b;
  }
}

/* ===== 可选项胶囊（节点/策略多选） ===== */
.container-content .chip-box {
  max-height: 300px;
  overflow: auto;
  padding: 12px;
  border: 1px solid #eef2f9;
  border-radius: 14px;
  background: #fbfcff;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-content: flex-start;
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 14px;
    border-radius: 999px;
    border: 1px solid #e2e8f5;
    background: #fff;
    color: #475569;
    font-size: 13.5px;
    cursor: pointer;
    transition: all 0.18s;
    user-select: none;
    &:hover {
      border-color: #a5b4fc;
      color: #4f46e5;
    }
    &.is-active {
      border-color: #6366f1;
      background: linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%);
      color: #4338ca;
      font-weight: 600;
      box-shadow: 0 6px 16px -12px rgba(79, 70, 229, 0.9);
    }
    .chip-flag {
      font-size: 13px;
    }
  }
}
.container-content .chip-tools {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
}

/* ===== 标签墙（分区节点） ===== */
.container-content .tag-wall {
  max-height: 220px;
  overflow: auto;
  padding: 12px;
  border: 1px solid #eef2f9;
  border-radius: 14px;
  background: #fbfcff;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-content: flex-start;
  .el-tag {
    border: none;
    border-radius: 999px;
    background: linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%);
    color: #4338ca;
    font-weight: 600;
  }
}
.container-content .wall-title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  color: #334155;
  font-weight: 700;
  .wall-count {
    padding: 1px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
    color: #4f46e5;
    background: #eef2ff;
  }
}

/* ===== JSON 面板 ===== */
.container-content .json-panel {
  border: 1px solid #eef2f9;
  border-radius: 14px;
  overflow: hidden;
  background: #fbfcff;
  .json-panel-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
    background: linear-gradient(100deg, #f5f7ff 0%, #fbfcff 100%);
    border-bottom: 1px solid #eef2f9;
    color: #334155;
    font-weight: 700;
    .json-panel-ops {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 500;
    }
  }
  .el-collapse {
    border: none;
  }
  .el-collapse-item__header,
  .el-collapse-item__wrap {
    border-color: #eef2f9;
  }
  .json-panel-body {
    max-height: 360px;
    overflow: auto;
    padding: 10px 14px;
  }
}

/* 策略组顺序列表（拖动排序） */
.container-content .group-order {
  display: flex;
  flex-direction: column;
  gap: 12px;

  .order-tip {
    font-size: 13px;
    color: #94a3b8;
    line-height: 1.6;
    .order-tip-short {
      display: none;
    }
  }
  .order-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-height: 330px;
    overflow: auto;
    padding: 2px 4px 2px 2px;
  }
  .order-row {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 14px;
    border: 1px solid #e8edf7;
    border-radius: 12px;
    background: #fbfcff;
    cursor: grab;
    transition: transform 0.18s ease, box-shadow 0.18s ease,
      border-color 0.18s ease, background 0.18s ease;

    &:hover {
      border-color: #c7d2fe;
      background: #f5f7ff;
      box-shadow: 0 6px 16px rgba(79, 70, 229, 0.08);
      transform: translateX(2px);
    }
    &:active {
      cursor: grabbing;
    }
    /* 正在拖动的项 */
    &.is-active {
      opacity: 0.55;
      background: #eef2ff;
      border-color: #a5b4fc;
      border-style: dashed;
      box-shadow: none;
      transform: none;
    }
    /* 拖动经过的目标位：上方画一条插入线 */
    &.is-over::before {
      content: "";
      position: absolute;
      left: 10px;
      right: 10px;
      top: -5px;
      height: 2px;
      border-radius: 2px;
      background: linear-gradient(90deg, #6366f1, #a855f7);
      box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.14);
    }
  }
  .order-handle {
    flex: none;
    display: flex;
    align-items: center;
    width: 14px;
    color: #cbd5e1;
    user-select: none;
    transition: color 0.18s ease;

    svg {
      width: 9px;
      height: 14px;
      display: block;
    }
  }
  .order-row:hover .order-handle {
    color: #6366f1;
  }
  .order-index {
    flex: none;
    width: 24px;
    height: 24px;
    line-height: 24px;
    text-align: center;
    border-radius: 7px;
    background: #eef2ff;
    color: #4f46e5;
    font-size: 12px;
    font-weight: 700;
  }
  .order-name {
    flex: 1;
    color: #1e293b;
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .order-ops {
    flex: none;
    display: flex;
    gap: 6px;
  }
  .order-del {
    padding: 4px 12px;
    border: 1px solid #fecdd3;
    border-radius: 999px;
    background: #fff1f2;
    color: #e11d48;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.18s ease;

    &:hover {
      background: #e11d48;
      border-color: #e11d48;
      color: #fff;
    }
  }
}

/* 节点名自定义列表 */
.container-content .node-edit {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 320px;
  overflow: auto;
  padding-right: 6px;
}

/* 标签 */
.container-content .el-tag {
  border-radius: 8px;
}

/* 分隔线 */
.container-content .el-divider__text {
  background-color: transparent;
  color: #94a3b8;
  font-weight: 600;
  letter-spacing: 2px;
}
.container-content .el-divider {
  border-top-color: #e8edf7;
}

/* 折叠面板 */
.container-content .el-collapse {
  border-color: #eef2f9;
  .el-collapse-item__header,
  .el-collapse-item__wrap {
    background: transparent;
    border-color: #eef2f9;
    color: #334155;
  }
  .el-collapse-item__content {
    color: #64748b;
    a {
      color: #4f46e5;
    }
  }
}

/* 按钮 */
.container-content .el-button--primary {
  background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
  border: none;
  border-radius: 10px;
  font-weight: 600;
  box-shadow: 0 10px 22px -14px rgba(79, 70, 229, 0.9);
  &:hover {
    background: linear-gradient(135deg, #5b53ea 0%, #7a7cf5 100%);
  }
}

/* 弹窗 */
.el-dialog {
  border-radius: 18px;
  overflow: hidden;
}
.format-body {
  padding-bottom: 6px;
  .el-radio-group {
    display: block;
  }
  .format-radio {
    display: flex;
    align-items: flex-start;
    width: 100%;
    margin: 0 0 12px;
    padding: 14px 16px;
    height: auto;
    border: 1px solid #e8edf7;
    border-radius: 12px;
    background: #fbfcff;
    transition: all 0.2s;
    &:hover {
      border-color: #c7d2fe;
    }
    &.is-checked {
      border-color: #6366f1;
      background: #f5f7ff;
    }
    .el-radio__label {
      white-space: normal;
      padding-left: 10px;
    }
    .format-title {
      display: block;
      font-size: 14px;
      font-weight: 700;
      color: #1e293b;
    }
    .format-desc {
      display: block;
      margin-top: 4px;
      font-size: 12px;
      line-height: 1.6;
      color: #64748b;
    }
  }
}
.format-tip {
  margin-top: 4px;
  padding: 10px 12px;
  border-radius: 10px;
  background: #f1f5fd;
  color: #475569;
  font-size: 12px;
  line-height: 1.7;
}

/* ===== 步骤1：胶囊选择 / 提示行 ===== */
.container-content .chip-tools {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  .el-button + .el-button {
    margin-left: 0;
  }
  .chip-hint {
    margin-left: 4px;
    color: #94a3b8;
    font-size: 12px;
  }
}

.container-content .hint-line {
  width: 74%;
  margin: 16px auto 0;
  padding: 12px 16px;
  border-radius: 12px;
  border: 1px solid #dbe4f7;
  background: #f6f9ff;
  color: #4a5a75;
  font-size: 13px;
  line-height: 1.7;
}

/* 步骤3：标签墙 */
.container-content .input-tag {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-content: flex-start;
  max-height: 240px;
  overflow: auto;
  padding: 12px;
  border: 1px solid #eef2f9;
  border-radius: 14px;
  background: #fbfcff;

  .el-tag {
    border: none;
    border-radius: 999px;
    font-weight: 600;
    font-size: 13.5px;
    padding: 0 12px;
    height: 28px;
    line-height: 28px;
    background: linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%);
    color: #4338ca;
    &.el-tag--warning {
      background: linear-gradient(135deg, #fff7e6 0%, #ffedd5 100%);
      color: #b45309;
    }
    &.el-tag--info {
      background: linear-gradient(135deg, #eef4ff 0%, #e0ecff 100%);
      color: #2563eb;
    }
    &.el-tag--danger {
      background: linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%);
      color: #be123c;
    }
  }
}

/* ===== 教程弹窗 ===== */
.tutorial-body {
  .tutorial-hero {
    position: relative;
    overflow: hidden;
    padding: 22px 26px;
    margin: -20px -20px 18px;
    border-radius: 16px 16px 0 0;
    background: linear-gradient(135deg, #eef2ff 0%, #f0f9ff 55%, #ecfeff 100%);
    border-bottom: 1px solid #e0e7ff;
  }
  .tutorial-hero-badge {
    display: inline-block;
    padding: 3px 12px;
    border-radius: 999px;
    background: #4f46e5;
    color: #fff;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.5px;
  }
  .tutorial-hero-title {
    margin-top: 10px;
    font-size: 22px;
    font-weight: 800;
    color: #1e293b;
    letter-spacing: -0.3px;
  }
  .tutorial-hero-sub {
    margin-top: 5px;
    font-size: 13px;
    color: #64748b;
  }
  .tutorial-steps {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
  .tutorial-step {
    display: flex;
    gap: 12px;
    padding: 14px 16px;
    border: 1px solid #e8edf7;
    border-radius: 14px;
    background: #fff;
    transition: all 0.2s ease;
    &:hover {
      border-color: #c7d2fe;
      box-shadow: 0 6px 18px rgba(79, 70, 229, 0.08);
      transform: translateY(-2px);
    }
  }
  .ts-num {
    flex: 0 0 30px;
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
    background: linear-gradient(135deg, #4f46e5, #6366f1);
    color: #fff;
    font-size: 15px;
    font-weight: 800;
  }
  .ts-body {
    min-width: 0;
  }
  .ts-title {
    font-size: 14px;
    font-weight: 700;
    color: #1e293b;
    margin-bottom: 4px;
  }
  .ts-text {
    font-size: 12.5px;
    line-height: 1.7;
    color: #64748b;
  }
  .ts-em {
    color: #4f46e5;
    font-weight: 700;
  }
  .tutorial-callout {
    margin-top: 16px;
    padding: 14px 18px;
    border-radius: 14px;
    border: 1px solid #fde68a;
    background: linear-gradient(135deg, #fffbeb, #fff7ed);
  }
  .tc-title {
    font-size: 14px;
    font-weight: 700;
    color: #b45309;
    margin-bottom: 5px;
  }
  .tc-text {
    font-size: 12.5px;
    line-height: 1.75;
    color: #92400e;
  }
  .tutorial-divider {
    height: 1px;
    margin: 18px 0 4px;
    background: linear-gradient(90deg, transparent, #e2e8f0, transparent);
  }
  .tutorial-foot-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
  }
  .tutorial-sec {
    padding: 10px 0;
  }
  .tutorial-sec-title {
    color: #1e293b;
    font-weight: 700;
    font-size: 14px;
    margin-bottom: 6px;
  }
  .tutorial-sec-text {
    color: #64748b;
    font-size: 12.5px;
    line-height: 1.8;
    a {
      color: #4f46e5;
      font-weight: 600;
    }
    code {
      padding: 1px 6px;
      border-radius: 6px;
      background: #f1f5fd;
      color: #4338ca;
    }
  }
  .tutorial-link-row {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 12px;
    .tutorial-link {
      flex: 1 1 auto;
      min-width: 0;
    }
  }
  /* 独立的下载按钮：不走 input-group append；三级选择器压过全局小按钮样式 */
  .tutorial-link-row .tutorial-download-btn {
    flex: 0 0 auto;
    height: 36px;
    padding: 0 20px;
    border: none;
    border-radius: 9px;
    background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
    color: #fff;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.3px;
    box-shadow: 0 10px 20px -12px rgba(79, 70, 229, 0.95);
    transition: all 0.2s ease;
    &:hover,
    &:focus {
      background: linear-gradient(135deg, #5b53ea 0%, #7a7cf5 100%);
      color: #fff;
      transform: translateY(-1px);
    }
  }
}

/* ===== 统一栅格：所有区块同宽、同左右边距 ===== */
.container-content {
  box-sizing: border-box;
  padding-left: 24px;
  padding-right: 24px;
}
.container-content .page-hero,
.container-content .div-steps,
.container-content .el-alert,
.container-content .hint-line,
.container-content .content-input {
  box-sizing: border-box;
  width: 100%;
  max-width: 1120px;
  margin-left: auto;
  margin-right: auto;
}

/* ===================== XMC@3.2 视觉升级 ===================== */

/* 动态光晕背景 */
.container-content {
  position: relative;
  overflow-x: hidden;
}
.container-content::before,
.container-content::after {
  content: "";
  position: fixed;
  z-index: 0;
  border-radius: 50%;
  filter: blur(90px);
  opacity: 0.42;
  pointer-events: none;
}
.container-content::before {
  width: 560px;
  height: 560px;
  left: -180px;
  top: -200px;
  background: radial-gradient(circle, rgba(99, 102, 241, 0.6), transparent 70%);
  animation: xmcFloat 18s ease-in-out infinite;
}
.container-content::after {
  width: 500px;
  height: 500px;
  right: -160px;
  top: 160px;
  background: radial-gradient(circle, rgba(6, 182, 212, 0.5), transparent 70%);
  animation: xmcFloat 24s ease-in-out infinite reverse;
}
.container-content > * {
  position: relative;
  z-index: 1;
}
@keyframes xmcFloat {
  0%,
  100% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(30px, 46px, 0) scale(1.14);
  }
}
@keyframes xmcRise {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Hero：动感渐变 + 玻璃按钮 */
.container-content .page-hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  padding: 38px 40px;
  border-radius: 26px;
  background: linear-gradient(
    120deg,
    #4f46e5,
    #7c3aed 34%,
    #0ea5e9 72%,
    #06b6d4
  );
  background-size: 200% 200%;
  animation: xmcHero 16s ease infinite, xmcRise 0.5s ease both;
  box-shadow: 0 30px 60px -32px rgba(79, 70, 229, 0.85),
    inset 0 1px 0 rgba(255, 255, 255, 0.25);

  .hero-title {
    font-size: 36px;
    font-weight: 900;
    letter-spacing: -0.5px;
    text-shadow: 0 3px 20px rgba(0, 0, 0, 0.18);
  }
  .hero-sub {
    margin-top: 12px;
    font-size: 15.5px;
  }
  .hero-badges {
    margin-top: 18px;
  }
  .hero-badge {
    padding: 6px 16px;
    font-size: 13.5px;
    backdrop-filter: blur(8px);
    transition: transform 0.25s ease, background 0.25s ease;
    &:hover {
      transform: translateY(-2px);
      background: rgba(255, 255, 255, 0.3);
    }
  }
  .hero-actions {
    position: static;
    flex: none;
    display: flex;
    gap: 10px;
    z-index: 2;
  }
  .hero-link {
    height: 40px;
    padding: 0 20px;
    border-radius: 999px;
    font-size: 14px;
    font-weight: 600;
    color: #fff;
    background: rgba(255, 255, 255, 0.16);
    border: 1px solid rgba(255, 255, 255, 0.34);
    backdrop-filter: blur(8px);
    transition: all 0.25s ease;
    &:hover,
    &:focus {
      color: #fff;
      background: rgba(255, 255, 255, 0.3);
      border-color: rgba(255, 255, 255, 0.55);
      transform: translateY(-2px);
    }
  }
}
@keyframes xmcHero {
  0%,
  100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}

/* 提示条：精致通知卡 */
.container-content .el-alert {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 22px;
  border-radius: 18px;
  border: 1px solid #eaeff9;
  border-left: 4px solid #f59e0b;
  background: linear-gradient(100deg, #ffffff 0%, #fffdf7 100%);
  box-shadow: 0 18px 40px -34px rgba(15, 23, 42, 0.6);
  animation: xmcRise 0.5s 0.05s ease both;

  .el-alert__icon {
    flex: none;
    width: 34px;
    height: 34px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    background: linear-gradient(135deg, #fff6e5, #ffedd5);
  }
  .el-alert__content {
    display: block;
    padding: 0;
  }
  .el-alert__title {
    color: #1e293b;
    font-weight: 800;
    font-size: 15.5px;
    letter-spacing: 0.2px;
  }
  .el-alert__description {
    margin: 3px 0 0;
    color: #8593a8;
    font-size: 13px;
  }
}

/* 步骤条：更饱满的胶囊 */
.container-content .div-steps {
  padding: 14px 20px;
  border-radius: 22px;
  gap: 8px;
  box-shadow: 0 22px 46px -36px rgba(15, 23, 42, 0.7);
  animation: xmcRise 0.5s 0.08s ease both;

  .step-item {
    padding: 12px 8px;
    border-radius: 15px;
    font-size: 14.5px;
    &.is-active {
      transform: translateY(-1px);
    }
    &.is-visited:hover {
      transform: translateY(-1px);
    }
  }
}

/* 卡片：悬浮感 */
.container-content .el-card {
  border-radius: 22px;
  padding: 6px 4px;
  box-shadow: 0 20px 44px -34px rgba(15, 23, 42, 0.65);
  transition: transform 0.28s ease, box-shadow 0.28s ease;
  animation: xmcRise 0.45s ease both;
  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 30px 60px -36px rgba(79, 70, 229, 0.65);
  }
}

/* 标签列：渐变竖条 + 深色字 */
.container-content .input-div {
  margin: 22px auto;
  gap: 18px;
  .input-label {
    position: relative;
    padding-left: 16px;
    font-size: 15px;
    color: #1e293b;
    line-height: 1.7;
    &::before {
      content: "";
      position: absolute;
      left: 0;
      top: 7px;
      width: 4px;
      height: 16px;
      border-radius: 3px;
      background: linear-gradient(180deg, #6366f1, #06b6d4);
    }
  }
}

/* 主/次按钮：更大更有层级 */
.container-content .input-button {
  gap: 14px;
  margin: 34px 0 40px;

  .el-button {
    height: 46px;
    padding: 0 32px;
    border-radius: 15px;
    font-size: 15px;
    font-weight: 700;
    transition: all 0.25s ease;
  }
  .el-button:first-child {
    background: #fff;
    color: #4f46e5;
    border: 1px solid #dbe3f5;
    box-shadow: 0 12px 26px -22px rgba(15, 23, 42, 0.7);
    &:hover {
      color: #4f46e5;
      border-color: #a5b4fc;
      background: #f7f9ff;
      transform: translateY(-2px);
    }
  }
  .el-button + .el-button {
    background: linear-gradient(135deg, #4f46e5, #7c3aed);
    border: none;
    box-shadow: 0 20px 36px -20px rgba(79, 70, 229, 0.95);
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 26px 44px -20px rgba(79, 70, 229, 1);
    }
  }
}

/* 工具小按钮 */
.container-content .chip-tools {
  gap: 8px;
  .el-button + .el-button {
    margin-left: 0;
  }
  .chip-hint {
    margin-left: 4px;
  }
}
.container-content .chip-tools .el-button {
  height: 34px;
  padding: 0 16px;
  border-radius: 10px;
  border-color: #dbe3f5;
  color: #475569;
  font-weight: 600;
  transition: all 0.2s ease;
  &:hover {
    color: #4f46e5;
    border-color: #a5b4fc;
    background: #f7f9ff;
    transform: translateY(-1px);
  }
}

/* 生成页操作按钮 */
.container-content .code-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;

  .el-button {
    height: 44px;
    padding: 0 22px;
    border-radius: 13px;
    font-size: 14.5px;
    font-weight: 700;
    border: 1px solid #dbe3f5;
    background: #fff;
    color: #475569;
    box-shadow: 0 12px 26px -22px rgba(15, 23, 42, 0.7);
    transition: all 0.25s ease;
    &:hover {
      color: #4f46e5;
      border-color: #a5b4fc;
      background: #f7f9ff;
      transform: translateY(-2px);
    }
    &.btn-primary-lg {
      color: #fff;
      border: none;
      background: linear-gradient(135deg, #4f46e5, #7c3aed);
      box-shadow: 0 20px 36px -20px rgba(79, 70, 229, 0.95);
      &:hover {
        color: #fff;
        transform: translateY(-2px);
      }
    }
    &.btn-warn {
      color: #fff;
      border: none;
      background: linear-gradient(135deg, #f59e0b, #f97316);
      box-shadow: 0 20px 36px -22px rgba(245, 158, 11, 0.95);
      &:hover {
        color: #fff;
        transform: translateY(-2px);
      }
    }
    /* 预览与复制 / 下载同级：同为实心渐变主按钮 */
    &.btn-preview {
      color: #fff;
      border: none;
      background: linear-gradient(135deg, #0ea5e9, #4f46e5);
      box-shadow: 0 20px 36px -20px rgba(14, 165, 233, 0.95);
      &:hover {
        color: #fff;
        transform: translateY(-2px);
      }
    }
  }
}

/* 代码面板 */
.container-content .code-panel {
  border: 1px solid #e8edf7;
  border-radius: 22px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 28px 56px -36px rgba(15, 23, 42, 0.7);
  animation: xmcRise 0.45s ease both;
}
.container-content .code-panel-head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 13px 20px;
  background: linear-gradient(100deg, #f5f7ff, #fbfcff);
  border-bottom: 1px solid #eef2f9;
  color: #334155;

  .code-dot {
    width: 11px;
    height: 11px;
    border-radius: 50%;
    &.dot-red {
      background: #ff5f57;
    }
    &.dot-yellow {
      background: #febc2e;
    }
    &.dot-green {
      background: #28c840;
    }
  }
  .code-file {
    margin-left: 12px;
    font-size: 14px;
    font-weight: 800;
  }
  .code-format {
    margin-left: auto;
    padding: 4px 14px;
    border-radius: 999px;
    font-size: 12.5px;
    font-weight: 700;
    color: #4338ca;
    background: #eef2ff;
  }
}

/* 上传区更醒目 */
.container-content .input-upload {
  padding: 6px;
  border-radius: 20px;
  .el-upload-dragger {
    padding: 24px 0;
  }
  .el-icon-upload {
    font-size: 44px;
    color: #6366f1;
  }
}

/* 分隔线更轻 */
.container-content .el-divider {
  margin: 30px 0 60px;
}

/* ===== 节点/地区/规则 一览组件 ===== */

/* 区域标题行 */
.container-content .wall-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}
.container-content .wall-flag {
  font-size: 18px;
  line-height: 1;
}
.container-content .wall-count {
  padding: 3px 13px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 800;
  color: #4338ca;
  background: #eef2ff;
}
.container-content .wall-note {
  margin-left: auto;
  color: #98a4b8;
  font-size: 12.5px;
}

/* 标签墙容器 */
.container-content .tag-wall {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-content: flex-start;
  max-height: 220px;
  overflow: auto;
  padding: 12px;
  border-radius: 16px;
  border: 1px dashed #e3e9f6;
  background: linear-gradient(180deg, #fbfcff, #f7f9ff);
}

/* 节点标签 */
.container-content .node-tag {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 8px 7px 13px;
  border-radius: 12px;
  background: #fff;
  border: 1px solid #e6ebf7;
  box-shadow: 0 8px 16px -14px rgba(15, 23, 42, 0.6);
  font-size: 13.5px;
  font-weight: 600;
  color: #334155;
  transition: all 0.2s ease;

  &::before {
    content: "";
    flex: none;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--accent, #6366f1);
  }
  &:hover {
    transform: translateY(-2px);
    border-color: var(--accent, #6366f1);
    box-shadow: 0 14px 24px -16px rgba(15, 23, 42, 0.55);
  }
  .node-name {
    white-space: nowrap;
  }
  .node-x {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: 7px;
    font-size: 14px;
    line-height: 1;
    color: #9aa7bd;
    background: #f3f6fc;
    cursor: pointer;
    transition: all 0.18s ease;
    &:hover {
      background: #fee2e2;
      color: #dc2626;
      transform: rotate(90deg);
    }
  }
}

/* 地区胶囊 */
.container-content .region-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.container-content .region-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 13.5px;
  font-weight: 700;
  color: #334155;
  background: #fff;
  border: 1px solid #e6ebf7;
  box-shadow: 0 10px 20px -18px rgba(15, 23, 42, 0.75);
  transition: all 0.2s ease;
  &:hover {
    transform: translateY(-2px);
    border-color: var(--accent, #6366f1);
  }
  .pill-flag {
    font-size: 15px;
    line-height: 1;
  }
}

/* 地区配色（卡片与胶囊共用） */
.region-card,
.region-pill {
  --accent: #6366f1;
}
.container-content .region-card {
  border-top: 3px solid var(--accent);
}
.accent-hk {
  --accent: #ef4444;
}
.accent-tw {
  --accent: #f43f5e;
}
.accent-jp {
  --accent: #ec4899;
}
.accent-sg {
  --accent: #10b981;
}
.accent-us {
  --accent: #3b82f6;
}
.accent-uk {
  --accent: #6366f1;
}
.accent-kr {
  --accent: #8b5cf6;
}
.accent-cn {
  --accent: #e11d48;
}
.accent-other {
  --accent: #f59e0b;
}

/* 规则集一览 */
.container-content .rule-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.container-content .rule-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 14px;
  border-radius: 14px;
  background: #fff;
  border: 1px solid #e6ebf7;
  color: #334155;
  font-size: 13.5px;
  font-weight: 600;
  transition: all 0.2s ease;
  &:hover {
    transform: translateY(-2px);
    border-color: #a5b4fc;
    box-shadow: 0 14px 24px -18px rgba(79, 70, 229, 0.7);
  }
  .rule-check {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    font-size: 11px;
    color: #fff;
    background: linear-gradient(135deg, #34d399, #10b981);
  }
}

/* XMC@4.1 新增策略 chip 区分 */
.container-content .chip.chip-function {
  border-left: 3px solid #0ea5e9;
}
.container-content .chip.chip-function.is-active {
  background: #e0f2fe;
  border-color: #38bdf8;
  color: #0369a1;
}
.container-content .chip.chip-purpose {
  border-left: 3px solid #f59e0b;
}
.container-content .chip.chip-purpose.is-active {
  background: #fef3c7;
  border-color: #fbbf24;
  color: #92400e;
}

/* XMC@4.1 策略概览（步骤2） */
.container-content .strategy-intro {
  background: linear-gradient(135deg, #f0fdf6, #ffffff);
  border: 1px solid #d1f2e2;
  border-radius: 16px;
  padding: 18px 20px;
  margin-bottom: 18px;
  box-shadow: 0 6px 18px rgba(16, 40, 33, 0.05);
}
.container-content .strategy-intro-head {
  display: flex;
  align-items: baseline;
  gap: 14px;
  margin-bottom: 14px;
}
.container-content .strategy-intro-title {
  font-size: 16px;
  font-weight: 800;
  color: #0d8f66;
}
.container-content .strategy-intro-note {
  font-size: 13px;
  color: #64748b;
}
.container-content .strategy-intro-groups {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}
.container-content .strategy-intro-block {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  background: #fff;
  border: 1px solid #e6f3ee;
  border-radius: 12px;
  padding: 12px 14px;
}
.container-content .sib-label {
  font-size: 12px;
  font-weight: 800;
  color: #0f9d6e;
  background: #e9faf2;
  padding: 4px 10px;
  border-radius: 8px;
  margin-right: 4px;
}
.container-content .sib-chip {
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 999px;
  padding: 5px 12px;
}
.container-content .sib-purpose {
  background: #fef3c7;
  border-color: #fde68a;
  color: #92400e;
}
.container-content .sib-empty {
  font-size: 13px;
  color: #94a3b8;
}

/* XMC@4.2 自定义混合策略组 */
.container-content .cg-hint {
  font-size: 12.5px;
  line-height: 1.75;
  color: #64748b;
  padding: 10px 14px;
  margin-bottom: 14px;
  border-radius: 10px;
  background: #f7f9ff;
  border: 1px solid #e8edf7;
}
.container-content .cg-hint code {
  padding: 1px 5px;
  border-radius: 5px;
  background: #eef2ff;
  color: #4338ca;
  font-size: 11.5px;
}
.container-content .cg-item {
  padding: 14px 16px;
  margin-bottom: 12px;
  border: 1px solid #e6ebf7;
  border-radius: 14px;
  background: #fff;
}
.container-content .cg-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}
.container-content .cg-index {
  flex: none;
  padding: 3px 10px;
  border-radius: 8px;
  background: #eef2ff;
  color: #4f46e5;
  font-size: 12px;
  font-weight: 700;
}
.container-content .cg-name {
  flex: 1;
  min-width: 140px;
}
.container-content .cg-type {
  flex: 0 0 130px;
  width: 130px;
}
.container-content .cg-del {
  flex: none;
  padding: 6px 12px;
  border: 1px solid #fecaca;
  border-radius: 8px;
  background: #fff5f5;
  color: #dc2626;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}
.container-content .cg-del:hover {
  background: #fee2e2;
}
.container-content .cg-members {
  width: 100%;
}
.container-content .cg-selected {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}
.container-content .cg-selected-tag {
  padding: 3px 9px;
  border-radius: 999px;
  background: #f1f5fd;
  color: #475569;
  font-size: 11.5px;
}
.container-content .cg-actions {
  display: flex;
  align-items: center;
  gap: 14px;
}
.container-content .cg-add {
  padding: 8px 16px;
  border: 1px dashed #a5b4fc;
  border-radius: 10px;
  background: #f7f9ff;
  color: #4f46e5;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}
.container-content .cg-add:hover {
  border-style: solid;
  background: #eef2ff;
}
.container-content .cg-count {
  font-size: 12px;
  color: #94a3b8;
}

/* XMC@4.1 双模式 / 规则目标 / 已移除 / 高级配置 */
.container-content .mode-group {
  margin-bottom: 12px;
}
.container-content .mode-hint {
  font-size: 13px;
  color: #64748b;
  line-height: 1.7;
  padding: 10px 14px;
  background: #f7f9ff;
  border: 1px solid #e6ebf7;
  border-radius: 12px;
}
.container-content .mode-online {
  margin-top: 14px;
  padding: 16px;
  border: 1px solid #e6ebf7;
  border-radius: 14px;
  background: #fff;
}
.container-content .online-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}
.container-content .online-label {
  flex: none;
  width: 108px;
  font-size: 13px;
  color: #475569;
  font-weight: 600;
}
.container-content .online-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px 20px;
  margin-top: 12px;
  padding-top: 14px;
  border-top: 1px dashed #e6ebf7;
}
.container-content .online-auto-wrap {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.container-content .online-noauto-tip {
  font-size: 12px;
  color: #d97706;
  font-weight: 600;
}
.container-content .online-hours {
  font-size: 12px;
  color: #4f46e5;
  font-weight: 700;
  white-space: nowrap;
}
.container-content .adv-row > .el-input {
  flex: 0 0 190px;
  width: 190px;
}
.container-content .rule-chip.is-off {
  opacity: 0.55;
  background: #f8fafc;
}
.container-content .rule-chip.is-off .rule-check {
  background: #cbd5e1;
}
.container-content .rule-targets {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px dashed #e6ebf7;
}
.container-content .rule-target-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}
.container-content .rt-name {
  flex: 1;
  font-size: 13px;
  color: #475569;
}
.container-content .rt-select {
  width: 220px;
}
.container-content .order-type {
  width: 116px;
  margin-left: 8px;
}
.container-content .removed-groups {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
  padding: 10px 14px;
  background: #f8fafc;
  border: 1px dashed #cbd5e1;
  border-radius: 12px;
}
.container-content .removed-label {
  font-size: 13px;
  color: #64748b;
}
.container-content .removed-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  background: #fff;
  border: 1px solid #a5b4fc;
  color: #4f46e5;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  &:hover {
    background: #eef2ff;
    transform: translateY(-1px);
  }
  .removed-plus {
    font-weight: 700;
  }
}
.container-content .quick-order {
  margin-top: 14px;
  padding: 12px 14px;
  border: 1px solid #e6ebf7;
  border-radius: 12px;
  background: #fbfcff;
}
.container-content .qo-title {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 10px;
  font-size: 13px;
  font-weight: 700;
  color: #334155;
  span {
    font-size: 11.5px;
    font-weight: 400;
    color: #94a3b8;
  }
}
.container-content .qo-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.container-content .qo-chip {
  display: inline-flex;
  align-items: center;
  border: 1px solid #dbe3f5;
  border-radius: 9px;
  background: #fff;
  overflow: hidden;
  transition: all 0.15s ease;
  &:hover {
    border-color: #a5b4fc;
    box-shadow: 0 2px 8px rgba(79, 70, 229, 0.1);
  }
  &.is-selected {
    border-color: #4f46e5;
    background: #eef2ff;
    box-shadow: 0 0 0 2px rgba(79, 70, 229, 0.16);
  }
  &.is-active {
    opacity: 0.45;
  }
  &.is-over {
    border-color: #4f46e5;
    background: #eef2ff;
  }
}
.container-content .qo-name {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 8px;
  font-size: 12px;
  color: #475569;
  cursor: pointer;
  white-space: nowrap;
  em {
    font-style: normal;
    font-size: 10.5px;
    font-weight: 700;
    color: #4f46e5;
  }
}
.container-content .qo-arrow {
  flex: none;
  width: 22px;
  height: 28px;
  padding: 0;
  border: none;
  background: transparent;
  color: #64748b;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  &:hover:not(:disabled) {
    background: #eef2ff;
    color: #4f46e5;
  }
  &:disabled {
    opacity: 0.25;
    cursor: not-allowed;
  }
}
.container-content .advanced-toggle {
  font-size: 13.5px;
  font-weight: 600;
  color: #4f46e5;
  cursor: pointer;
  padding: 6px 0;
}
.container-content .advanced-body {
  margin-top: 12px;
  padding: 16px;
  background: #fff;
  border: 1px solid #e6ebf7;
  border-radius: 14px;
}
.container-content .adv-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 24px;
}
.container-content .adv-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 46px;
  padding: 8px 14px;
  border: 1px solid #eef2f9;
  border-radius: 12px;
  background: #fbfcff;
}
.container-content .adv-field {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  flex: 1;
}
.container-content .adv-label {
  font-size: 13px;
  font-weight: 700;
  color: #334155;
  white-space: nowrap;
}
.container-content .adv-desc {
  font-size: 11.5px;
  line-height: 1.45;
  color: #94a3b8;
}
.container-content .adv-row > .el-input-number,
.container-content .adv-row > .el-select {
  flex: 0 0 118px;
  width: 118px;
}
.container-content .adv-row > .el-switch {
  flex: 0 0 auto;
}
.container-content .adv-tip {
  margin-top: 14px;
  padding: 10px 14px;
  border-radius: 10px;
  background: #f7f9ff;
  font-size: 12px;
  color: #64748b;
  line-height: 1.65;
}
/* XMC@4.3 节点与规则补丁 */
.container-content .script-hint {
  font-size: 12.5px;
  color: #64748b;
  margin-bottom: 14px;
}
.container-content .script-sec {
  padding: 14px 16px;
  border: 1px solid #eef2f9;
  border-radius: 12px;
  background: #fbfcff;
  margin-bottom: 12px;
}
.container-content .script-sec:last-child {
  margin-bottom: 0;
}
.container-content .script-sec-title {
  font-size: 13px;
  font-weight: 700;
  color: #334155;
  margin-bottom: 10px;
}
.container-content .script-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.container-content .script-mode {
  flex: 0 0 178px;
  width: 178px;
}
.container-content .script-kw {
  flex: 1 1 240px;
  min-width: 0;
}
/* 关键词/正则标签保持同一行，不被输入框挤压成竖排 */
.container-content .script-regex-switch {
  flex: 0 0 auto;
  white-space: nowrap;
  .el-switch__label {
    white-space: nowrap;
    font-weight: 600;
    color: #64748b;
  }
  .el-switch__label.is-active {
    color: #4f46e5;
  }
}
.container-content .script-pos-tip {
  font-size: 12px;
  color: #94a3b8;
}
.container-content .script-textarea {
  margin-top: 10px;
}
.container-content .script-tip {
  margin-top: 8px;
  font-size: 11.5px;
  line-height: 1.6;
  color: #94a3b8;
}

/* 源码面板折叠按钮 */
.container-content .panel-toggle {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 15px;
  border-radius: 999px;
  border: 1px solid #dbe3f5;
  background: #fff;
  color: #4f46e5;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  outline: none;
  &:hover {
    border-color: #a5b4fc;
    background: #f7f9ff;
    transform: translateY(-1px);
  }
  .panel-toggle-icon {
    display: inline-block;
    font-size: 13px;
    line-height: 1;
    transition: transform 0.25s ease;
    &.is-open {
      transform: rotate(180deg);
    }
  }
}
.container-content .json-panel-head {
  .json-panel-ops {
    color: #98a4b8;
    font-size: 12.5px;
    font-weight: 600;
  }
}

/* ===================== 订阅链接直接解析（Hero 卡片） ===================== */
.container-content .sub-hero {
  display: flex;
  align-items: flex-start;
  gap: 18px;
  width: 96%;
  margin: 0 auto;
  padding: 22px 24px;
  border: 1px solid rgba(99, 102, 241, 0.16);
  border-radius: 18px;
  background:
    radial-gradient(120% 180% at 0% 0%, rgba(99, 102, 241, 0.08) 0%, rgba(255, 255, 255, 0) 46%),
    radial-gradient(120% 180% at 100% 100%, rgba(168, 85, 247, 0.07) 0%, rgba(255, 255, 255, 0) 46%),
    #ffffff;
  box-shadow: 0 10px 30px -12px rgba(79, 70, 229, 0.18);
  transition: box-shadow 0.25s ease, transform 0.25s ease;

  &:hover {
    box-shadow: 0 16px 40px -14px rgba(79, 70, 229, 0.28);
    transform: translateY(-2px);
  }

  .sub-hero-icon {
    flex: none;
    width: 52px;
    height: 52px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 16px;
    color: #fff;
    background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
    box-shadow: 0 8px 18px -4px rgba(99, 102, 241, 0.45);

    svg {
      width: 26px;
      height: 26px;
    }
  }

  .sub-hero-body {
    flex: 1;
    min-width: 0;
  }

  .sub-hero-head {
    display: flex;
    align-items: baseline;
    gap: 12px;
    margin-bottom: 12px;
  }
  .sub-hero-title {
    font-size: 17px;
    font-weight: 800;
    color: #1e293b;
    letter-spacing: 0.3px;
  }
  .sub-hero-desc {
    flex: 1;
    font-size: 13px;
    color: #94a3b8;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .sub-adv-toggle {
    flex: none;
    font-size: 13px;
    font-weight: 600;
    color: #6366f1;
    cursor: pointer;

    &:hover {
      text-decoration: underline;
    }
  }

  /* 输入区：整体一个胶囊，输入与按钮融为一体 */
  .sub-input-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 6px 6px 16px;
    border: 1.5px solid #e2e8f5;
    border-radius: 999px;
    background: #f8faff;
    transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;

    &:hover {
      border-color: #c7d2fe;
    }
    &.is-focus {
      border-color: #818cf8;
      background: #fff;
      box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.12);
    }

    .sub-input-icon {
      flex: none;
      width: 18px;
      height: 18px;
      color: #a5b4fc;
    }
    .sub-input-native {
      flex: 1;
      min-width: 0;
      height: 34px;
      border: none;
      outline: none;
      background: transparent;
      font-size: 14px;
      color: #1e293b;
      font-family: inherit;

      &::placeholder {
        color: #b6c2d6;
      }
    }
    .sub-go {
      flex: none;
      height: 38px;
      padding: 0 26px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: none;
      border-radius: 999px;
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 0.5px;
      color: #fff;
      cursor: pointer;
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
      box-shadow: 0 6px 16px -4px rgba(99, 102, 241, 0.55);
      transition: transform 0.18s ease, box-shadow 0.18s ease, filter 0.18s ease;

      &:hover:not(:disabled) {
        transform: translateY(-1px);
        box-shadow: 0 10px 22px -6px rgba(99, 102, 241, 0.6);
      }
      &:active:not(:disabled) {
        transform: translateY(0);
        filter: brightness(0.95);
      }
      &:disabled {
        opacity: 0.75;
        cursor: not-allowed;
      }

      .sub-go-spinner {
        width: 16px;
        height: 16px;
        border: 2px solid rgba(255, 255, 255, 0.4);
        border-top-color: #fff;
        border-radius: 50%;
        animation: xmc-spin 0.7s linear infinite;
      }
    }
  }

  .sub-adv {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 12px;
    padding: 10px 14px;
    border: 1px dashed #dbe3f3;
    border-radius: 12px;
    background: #fafbff;

    .sub-adv-label {
      flex: none;
      font-size: 13px;
      color: #64748b;
    }
  }

  .sub-adv-tip {
    margin-top: 8px;
    font-size: 12px;
    line-height: 1.7;
    color: #a3aec2;
  }

  .sub-error {
    margin-top: 12px;
    padding: 10px 14px;
    border: 1px solid #fecdd3;
    border-radius: 12px;
    background: #fff1f2;
    color: #e11d48;
    font-size: 13px;
    line-height: 1.7;
  }
}

@keyframes xmc-spin {
  to {
    transform: rotate(360deg);
  }
}

.container-content .sub-or {
  position: relative;
  width: 96%;
  margin: 22px auto;
  text-align: center;

  &::before {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    top: 50%;
    height: 1px;
    background: #eef2f9;
  }
  span {
    position: relative;
    padding: 0 14px;
    background: #fff;
    color: #b6c2d6;
    font-size: 13px;
  }
}

/* 窄屏适配 */
@media (max-width: 900px) {
  .container-content {
    padding-left: 14px;
    padding-right: 14px;
  }
  .container-content .page-hero {
    padding: 20px;
  }
  .container-content .hero-title {
    font-size: 22px;
  }
  .container-content .step-text {
    display: none;
  }
  .container-content .sub-hero {
    flex-direction: column;
    padding: 18px;
  }
  .container-content .sub-hero .sub-hero-head {
    flex-wrap: wrap;
  }
  .container-content .sub-hero .sub-input-wrap {
    flex-wrap: wrap;
    border-radius: 16px;
    padding: 10px 12px;
  }
  .container-content .sub-hero .sub-go {
    width: 100%;
  }
}

/* ===================== 控件细节统一：输入 / 按钮 / 选择 / 开关 ===================== */
.container-content {
  /* 输入框、文本域、下拉框：统一高度、描边与字体，提升可读性 */
  .el-input__wrapper,
  .el-textarea__inner,
  .el-select__wrapper {
    border-radius: 10px;
    box-shadow: 0 0 0 1px #dfe6f5 inset;
    background: #fff;
    font-size: 13px;
    color: #334155;
    transition: box-shadow 0.2s ease, background 0.2s ease;
    &:hover {
      box-shadow: 0 0 0 1px #c7d2fe inset;
    }
    &.is-focus,
    &:focus {
      box-shadow: 0 0 0 1px #818cf8 inset, 0 0 0 3px rgba(99, 102, 241, 0.13) !important;
    }
  }
  .el-input__inner,
  .el-textarea__inner {
    font-size: 13px;
    color: #334155;
    &::placeholder {
      color: #94a3b8;
    }
  }
  .el-input--small .el-input__wrapper,
  .el-select--small .el-select__wrapper {
    min-height: 32px;
  }
  .el-textarea__inner {
    line-height: 1.65;
    padding: 9px 12px;
  }

  /* 统一小按钮的尺寸与层级；原有大按钮（.input-button / .code-actions）保持自己的规格 */
  .el-button--small {
    height: 34px;
    padding: 0 14px;
    border: 1px solid #dbe3f5;
    border-radius: 9px;
    background: #fff;
    color: #475569;
    font-size: 13px;
    font-weight: 600;
    box-shadow: 0 6px 14px -12px rgba(15, 23, 42, 0.55);
    transition: all 0.2s ease;
    &:hover {
      color: #4f46e5;
      border-color: #a5b4fc;
      background: #f7f9ff;
      transform: translateY(-1px);
    }
  }
  .el-button--small.el-button--primary {
    border-color: transparent;
    background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
    color: #fff;
    &:hover {
      background: linear-gradient(135deg, #5b53ea 0%, #7a7cf5 100%);
      color: #fff;
    }
  }
  .el-button--small.el-button--warning {
    border-color: transparent;
    background: linear-gradient(135deg, #f59e0b 0%, #f97316 100%);
    color: #fff;
    &:hover {
      color: #fff;
    }
  }

  /* 单选按钮组：统一的圆角与选中态 */
  .el-radio-button__inner {
    padding: 8px 14px;
    border-radius: 9px;
    font-size: 12.5px;
    font-weight: 600;
    color: #64748b;
    border-color: #dbe3f5;
    box-shadow: none;
  }
  .el-radio-button.is-active .el-radio-button__inner {
    background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
    border-color: transparent;
    color: #fff;
  }

  /* 开关标签不换行，避免小空间里竖排 */
  .el-switch__label {
    white-space: nowrap;
    font-weight: 600;
    color: #64748b;
  }
  .el-switch__label.is-active {
    color: #4f46e5;
  }

  /* 数字输入与说明文字 */
  .el-input-number {
    width: 118px;
  }
  .adv-desc,
  .script-tip {
    color: #64748b;
  }
}

/* 策略组列表滚动条：拖拽到边缘时更顺滑 */
.container-content .order-list {
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: #dbe3f5 transparent;
  &::-webkit-scrollbar {
    width: 8px;
  }
  &::-webkit-scrollbar-thumb {
    background: #dbe3f5;
    border-radius: 999px;
    &:hover {
      background: #a5b4fc;
    }
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
}

/* ===== 第五步：配置预览弹窗（可视化标签） ===== */
.preview-dialog {
  .el-dialog__body {
    padding-top: 8px;
  }
  .preview-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 14px;
  }
  .preview-hint {
    font-size: 12px;
    color: #64748b;
  }
  .pv-error {
    padding: 14px 16px;
    border-radius: 10px;
    background: #fff7ed;
    color: #b45309;
    font-size: 13px;
    line-height: 1.6;
    pre {
      margin: 10px 0 0;
      max-height: 40vh;
      overflow: auto;
      font-size: 11.5px;
      white-space: pre-wrap;
      word-break: break-all;
    }
  }
  .pv-body {
    max-height: 62vh;
    overflow: auto;
    padding-right: 6px;
  }
  .pv-stats {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 10px;
    margin-bottom: 16px;
  }
  .pv-stat {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 12px 8px;
    border: 1px solid #e8edf7;
    border-radius: 12px;
    background: linear-gradient(135deg, #f7f9ff, #fff);
    b {
      font-size: 18px;
      color: #4f46e5;
    }
    span {
      font-size: 11.5px;
      color: #64748b;
    }
  }
  .pv-section {
    margin-bottom: 18px;
    padding: 14px 16px;
    border: 1px solid #e8edf7;
    border-radius: 12px;
    background: #fff;
  }
  .pv-sec-title {
    margin-bottom: 12px;
    font-size: 13px;
    font-weight: 700;
    color: #1e293b;
  }
  .pv-two {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }
  .pv-group {
    padding: 10px 12px;
    border-radius: 10px;
    background: #fbfcff;
    border: 1px solid #f1f5fb;
    & + .pv-group {
      margin-top: 8px;
    }
  }
  .pv-g-head {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 8px;
  }
  .pv-g-index {
    flex: none;
    width: 22px;
    height: 22px;
    line-height: 22px;
    text-align: center;
    border-radius: 7px;
    background: #eef2ff;
    color: #4f46e5;
    font-size: 11px;
    font-weight: 700;
  }
  .pv-g-name {
    flex: 1 1 auto;
    min-width: 0;
    font-size: 13px;
    font-weight: 700;
    color: #334155;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .pv-g-type,
  .pv-g-count {
    flex: none;
    padding: 3px 9px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
  }
  .pv-g-type {
    background: #eef2ff;
    color: #4338ca;
  }
  .pv-g-count {
    background: #f1f5f9;
    color: #64748b;
  }
  .pv-g-members {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .pv-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .pv-tag {
    display: inline-block;
    max-width: 190px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    padding: 4px 10px;
    border-radius: 8px;
    border: 1px solid #dbe3f5;
    background: #fff;
    color: #475569;
    font-size: 11.5px;
  }
  .pv-member-use {
    border-color: #c7d2fe;
    background: #eef2ff;
    color: #4338ca;
  }
  .pv-more {
    border-style: dashed;
    color: #4f46e5;
  }
  .pv-empty {
    font-size: 12px;
    color: #94a3b8;
  }
  .pv-rules {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .pv-rule {
    padding: 4px 10px;
    border-radius: 8px;
    background: #f5f7ff;
    color: #4338ca;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11.5px;
    line-height: 1.5;
  }
  .pv-sources {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .pv-source {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 10px;
    border-radius: 9px;
    background: #fbfcff;
    border: 1px solid #f1f5fb;
    font-size: 12px;
    color: #64748b;
    b {
      flex: 1 1 auto;
      color: #334155;
    }
    .pv-source-url {
      flex: 0 1 45%;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: #94a3b8;
      font-size: 11px;
    }
  }
  .pv-advanced {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
}

/* ===================================================================
   XMC@4.14 移动端响应式适配
   放在样式表最后，确保覆盖前面所有同优先级规则（含 900px 旧断点）。
   桌面端（>900px）完全不受影响。
   =================================================================== */
@media (max-width: 900px) {
  html,
  body,
  #app {
    font-size: 14px;
  }
  body {
    margin: 0;
    overflow-x: hidden;
  }

  .container-content {
    /* 主内容区：table 布局会把宽度撑到内容宽度导致窄屏裁切，改回 block */
    display: block !important;
    /* 主内容区左右留白收紧 */
    padding-left: 12px !important;
    padding-right: 12px !important;
    /* 内容块原有 min-width:320px 会在窄屏撑破视口 */
    .content-input,
    .div-steps {
      min-width: 0 !important;
    }

    /* 顶部 Hero：竖排，按钮换行 */
    .page-hero {
      width: 100% !important;
      box-sizing: border-box !important;
      flex-direction: column !important;
      align-items: flex-start !important;
      gap: 16px !important;
      padding: 22px 20px !important;
      border-radius: 18px !important;
      .hero-title {
        font-size: 24px !important;
        line-height: 1.3;
        word-break: break-word;
      }
      .hero-sub {
        font-size: 12.5px !important;
        letter-spacing: 1px !important;
        word-break: break-word;
      }
      .hero-badges {
        margin-top: 4px !important;
        max-width: 100%;
      }
      .hero-badge {
        font-size: 11.5px !important;
        padding: 5px 11px !important;
      }
      .hero-actions {
        flex-wrap: wrap !important;
        width: 100%;
        .hero-link {
          flex: 1 1 auto;
          padding: 0 14px !important;
          font-size: 13px !important;
        }
      }
    }

    /* 步骤条：只留圆点，均分 */
    .div-steps {
      width: 100% !important;
      padding: 10px 8px !important;
      gap: 4px !important;
      .step-item {
        padding: 8px 2px !important;
        gap: 0 !important;
      }
      .step-text {
        display: none !important;
      }
    }

    /* 订阅胶囊卡：整块竖排 */
    .sub-hero {
      flex-direction: column !important;
      gap: 14px;
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
      padding: 18px !important;
    }
    /* 上传区在窄屏占满且不溢出 */
    .input-upload {
      max-width: 100%;
      box-sizing: border-box;
    }
    .sub-hero-body {
      width: 100%;
    }
    .sub-hero-head {
      flex-wrap: wrap !important;
      gap: 6px 10px;
    }
    .sub-hero-desc {
      flex: 1 1 100% !important;
      white-space: normal !important;
    }
    .sub-input-wrap {
      flex-wrap: wrap !important;
      border-radius: 18px !important;
      padding: 10px !important;
    }
    .sub-input-native {
      flex: 1 1 100% !important;
      height: 36px;
    }
    .sub-go {
      width: 100% !important;
      margin-top: 2px;
    }
    .sub-adv {
      flex-direction: column !important;
      align-items: stretch !important;
      gap: 6px;
    }

    /* 表单行：标签改为顶部独占一行，控件占满宽度 */
    .input-div {
      flex-direction: column !important;
      align-items: stretch !important;
      gap: 8px !important;
      .input-label {
        flex: none !important;
        width: auto !important;
        padding: 0 !important;
      }
      .input-content {
        width: 100% !important;
      }
    }
    .input-checkbox {
      grid-template-columns: 1fr 1fr !important;
    }

    /* 提示条 / 卡片 */
    .hint-line,
    .el-alert {
      width: 100% !important;
    }

    /* 第2步标签墙：两列 */
    .input-tag {
      grid-template-columns: 1fr 1fr !important;
    }

    /* 第3步 JSON 双栏：改为上下堆叠 */
    .json-row .el-col {
      width: 100% !important;
      flex: 0 0 100% !important;
      max-width: 100% !important;
      margin-bottom: 14px;
    }
    .jv-my-awesome-json-theme {
      overflow-x: auto;
      max-width: 100%;
    }

    /* 规则集 / 策略概览 / 高级配置：两列改单列 */
    .rule-grid,
    .strategy-intro-groups,
    .adv-grid {
      grid-template-columns: 1fr !important;
    }
    .rule-target-row {
      flex-wrap: wrap !important;
      gap: 8px !important;
      .rt-select {
        width: 100% !important;
      }
    }
    .adv-row {
      flex-wrap: wrap !important;
      gap: 10px !important;
      > .el-input,
      > .el-input-number,
      > .el-select {
        width: 100% !important;
        flex: 1 1 100% !important;
      }
    }
    .adv-field {
      flex: 1 1 100% !important;
    }

    /* 策略组排序行：类型下拉与操作按钮换行 */
    .order-row {
      flex-wrap: wrap !important;
      gap: 8px !important;
      padding: 10px !important;
      .order-name {
        flex: 1 1 calc(100% - 90px);
      }
      .order-type {
        width: 100% !important;
        margin-left: 0 !important;
      }
      .order-ops {
        margin-left: auto;
      }
    }
    .removed-groups {
      padding: 10px !important;
    }

    /* 自定义混合组：头部换行，成员选择器占满 */
    .cg-head {
      flex-wrap: wrap !important;
      gap: 8px !important;
      .cg-name {
        flex: 1 1 calc(100% - 80px) !important;
      }
      .cg-type {
        flex: 1 1 130px !important;
        width: auto !important;
      }
    }
    .cg-actions {
      flex-wrap: wrap !important;
      gap: 10px !important;
    }

    /* 节点过滤 / 规则补丁行 */
    .script-row {
      gap: 8px !important;
      .script-mode {
        flex: 1 1 100% !important;
        width: 100% !important;
      }
      .script-kw {
        flex: 1 1 100% !important;
      }
    }

    /* 生成页操作按钮与代码面板 */
    .code-actions {
      flex-wrap: wrap !important;
      justify-content: center !important;
      gap: 10px !important;
      .el-button {
        flex: 1 1 auto;
        min-width: 130px;
        padding: 0 14px !important;
        font-size: 13px !important;
      }
    }
    .code-panel-head {
      flex-wrap: wrap !important;
      padding: 12px 14px !important;
      .code-file {
        margin-left: 6px !important;
      }
    }
    .code-panel {
      border-radius: 16px !important;
    }
    .input-button {
      flex-wrap: wrap !important;
      gap: 10px !important;
      .el-button {
        margin-left: 0 !important;
      }
    }
  }

  /* 弹窗：宽度贴近视口，内容可滚动 */
  .el-overlay-dialog {
    padding: 10px !important;
  }
  .el-dialog {
    width: 100% !important;
    max-width: 100% !important;
    margin: auto !important;
    border-radius: 14px !important;
  }
  .el-dialog__header {
    padding: 16px 18px 12px !important;
  }
  .el-dialog__body {
    padding: 12px 18px 20px !important;
  }

  .tutorial-body {
    .tutorial-hero {
      margin: -12px -18px 16px !important;
      padding: 18px !important;
    }
    .tutorial-hero-title {
      font-size: 19px !important;
    }
    .tutorial-steps,
    .tutorial-foot-grid {
      grid-template-columns: 1fr !important;
      gap: 10px !important;
    }
    .tutorial-divider {
      margin: 14px 0 0 !important;
    }
  }

  .preview-dialog {
    .preview-toolbar {
      gap: 8px !important;
    }
    .pv-stats {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 8px !important;
    }
    .pv-stat {
      padding: 10px 6px !important;
      b {
        font-size: 16px !important;
      }
    }
    .pv-body {
      max-height: 52vh !important;
    }
    .pv-source-url {
      flex: 1 1 100% !important;
    }
    .pv-advanced {
      gap: 5px !important;
    }
  }
}

/* 超窄屏（手机竖屏）进一步收紧 */
@media (max-width: 480px) {
  html,
  body,
  #app {
    font-size: 13px;
  }
  .container-content {
    .page-hero {
      padding: 18px 16px !important;
      .hero-title {
        font-size: 21px !important;
      }
    }
    .input-checkbox {
      grid-template-columns: 1fr !important;
    }
    .code-actions {
      .el-button {
        min-width: 100%;
      }
    }
  }
  .el-dialog__header,
  .el-dialog__body {
    padding-left: 12px !important;
    padding-right: 12px !important;
  }
}

/* ===================================================================
   XMC@4.15 移动端二次适配
   修复竖条压字；策略组排序卡片改为紧凑两行；卡片和说明更贴合窄屏
   =================================================================== */
@media (max-width: 900px) {
  .container-content {
    padding-left: 14px !important;
    padding-right: 14px !important;

    .input-div {
      margin: 14px auto !important;
      gap: 9px !important;
      /* 竖条改为行内元素，不再绝对定位压住标题首字 */
      > .input-label {
        display: inline-flex !important;
        align-items: center;
        align-self: flex-start;
        width: auto !important;
        padding: 0 !important;
        font-size: 14.5px;
        line-height: 1.5;
        &::before {
          position: static !important;
          display: inline-block;
          flex: none;
          width: 3px;
          height: 15px;
          margin-right: 9px;
          border-radius: 2px;
        }
      }
    }
    /* 源代码模式：窄屏收窄滑杆，避免一条长线贯穿整屏 */
    .mode-slider {
      width: min(180px, 100%) !important;
      max-width: 180px !important;
      padding-right: 6px;
    }

    .el-card {
      border-radius: 14px !important;
      padding: 10px !important;
      box-shadow: 0 10px 26px -22px rgba(15, 23, 42, 0.6);
      &:hover {
        transform: none !important;
      }
    }
    .card-block {
      margin-top: 12px !important;
    }

    .chip-tools {
      flex-wrap: wrap;
      gap: 8px !important;
      .chip-hint {
        flex: 1 1 100%;
        margin-left: 0 !important;
        line-height: 1.5;
      }
    }

    /* 策略组顺序：手柄 / 序号 / 名称 / 移除 一行，类型下拉独占一行 */
    .group-order {
      gap: 10px;
      .order-tip {
        padding: 9px 11px;
        border: 1px solid #e6ecff;
        border-radius: 10px;
        background: #f6f9ff;
        font-size: 12px;
        line-height: 1.55;
        .order-tip-full {
          display: none;
        }
        .order-tip-short {
          display: inline;
        }
      }
      .order-list {
        gap: 7px;
        max-height: 420px;
        padding: 0;
      }
      .order-row {
        display: grid !important;
        grid-template-columns: 14px 26px minmax(0, 1fr) auto;
        grid-template-rows: auto auto;
        align-items: center;
        column-gap: 8px;
        row-gap: 7px;
        padding: 9px 10px !important;
        border-radius: 11px;
        background: #fff;
        &:hover {
          transform: none !important;
        }
        .order-handle {
          grid-column: 1;
          grid-row: 1;
          width: 12px;
        }
        .order-index {
          grid-column: 2;
          grid-row: 1;
          width: 24px;
          height: 24px;
          line-height: 24px;
        }
        .order-name {
          grid-column: 3;
          grid-row: 1;
          min-width: 0;
          font-size: 13.5px;
        }
        .order-type {
          grid-column: 2 / -1;
          grid-row: 2;
          width: 100% !important;
          margin-left: 0 !important;
        }
        .order-ops {
          grid-column: 4;
          grid-row: 1;
          margin-left: 0 !important;
        }
        .order-del {
          padding: 3px 9px;
          font-size: 11.5px;
        }
      }
      .removed-groups {
        margin-top: 4px;
        padding: 9px 10px !important;
        border-radius: 10px;
      }
    }
  }
}
</style>
