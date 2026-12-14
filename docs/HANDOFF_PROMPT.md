# 交接提示词 · cozy新标签页 → 接手 Agent

> 用途：把下方「交接提示词正文」整段复制给新的 agent，使其在不翻阅历史对话的前提下直接上手。
> 交接状态核验时间：2026-12-14。仓库版本 `2.1.0`（上一发布 tag `v2.0.0`），远端 `main` 以 `git log` 为准。
> **自 2026-12-13 起，本项目的一切开发、构建、Git、发布都在 WSL 内进行**，详见第 2、6、7 节。
> 本文件取代早期 `PROJECT_HANDOFF.md`（该文档停留在 1.0.2 时期，勿据此判断现状）。

---

## 交接提示词正文（以下整段复制给新 agent）

你现在接手一个已经上架 Chrome Web Store、仍在活跃迭代的 Chrome 扩展产品，请直接进入工作状态，不需要复述或确认任何已经写在下面的内容。

### 1. 项目是什么

- **产品名**：cozy新标签页（商店显示名，简体中文）；项目标识 / 目录名 / slug 统一为 `cozy-newtab`。
- **形态**：Chrome Manifest V3 扩展，纯静态（HTML + CSS + 原生 JS + 本地 SVG/PNG），**无 package.json、无构建步骤、无第三方运行时依赖**。
- **定位**：极简黑白新标签页。三个核心模块 —— 搜索引擎切换、每日名言名句、书签分组管理。
- **当前版本**：仓库 `manifest.json` = `2.1.0`（`v2.1.0` tag 待打；上一 tag 为 `v2.0.0`）。
- **商店状态（关键）**：**商店线上版本仍是 `1.0.1`；`2.0.0` 已上传（审核中），`2.1.0` 已打包待上传。** 提交前不要误以为已发布。
- **商店商品 ID**：`ecehefjefjhemmodcagbkijiffjnnhfg`
- **商店链接**：https://chromewebstore.google.com/detail/cozy%E6%96%B0%E6%A0%87%E7%AD%BE%E9%A1%B5/ecehefjefjhemmodcagbkijiffjnnhfg

### 2. 路径（全部在 WSL 内，单一仓库）

| 用途 | 路径 |
|---|---|
| **唯一工作区**（源码 / 文档 / 工具 / 产物，Git 管理，唯一可编辑） | WSL `~/projects/cozy-newtab/` |
| ├ 扩展本体 | `manifest.json`、`newtab.html`、`js/`、`css/`、`icons/` |
| ├ 商店素材 | `store-assets/`（6 张 JPEG，不打进扩展包） |
| ├ 开发文档 | `docs/`（STORE_LISTING.md、WSL-DEV.md、HANDOFF_PROMPT.md） |
| ├ 工具脚本 | `tools/`（preview.js、preview.sh、sync-to-windows.sh） |
| └ 发布产物 | `releases/cozy-newtab-v<版本>.zip`（不入库） |
| Windows 侧镜像（**只读对照**，仅供 Chrome 加载解压扩展） | `C:\Users\cozy\WorkBuddy\spaces\2026_11_21_18-45-15\cozy-newtab\` |
| Windows 侧产物副本（上传商店用） | `C:\Users\cozy\WorkBuddy\spaces\2026_11_21_18-45-15\cozy-newtab-v<版本>.zip` |

> **2026-12-13 变更**：原 `~/projects/cozy-newtab-workspace/` 已并入 `~/projects/cozy-newtab/`。合并前 workspace 里 8 个文件有 7 个是仓库重复副本（素材 6 张 + CHANGELOG），独占的只有 3 个脚本和 2 份文档。现在单一仓库即全部真相源。

**规则**：
- 所有改码、提交、打包、发布**一律在 WSL 单一仓库内完成**。
- Windows 镜像**不可编辑**——它只是 Chrome 加载解压扩展所需的目标目录（Chrome 不接受 `\\wsl.localhost\...` 这类 UNC 路径）。
- 改完源码后跑 `~/projects/cozy-newtab/tools/sync-to-windows.sh` 一键同步，再在 Chrome 里刷新扩展。

> **关于 WorkBuddy 工作区**：WorkBuddy 的 spaces 工作区目录始终由客户端在 Windows 侧管理（当前是 `C:\Users\cozy\WorkBuddy\spaces\2026_12_02_01-17-50`），切换到 WSL 工作环境只是把访问方式变为 `/mnt/c/Users/cozy/WorkBuddy/spaces/...`，**并不会在 WSL 内另建工作区**。项目的实际工作动线与 WorkBuddy 的 spaces 无关，以本节为准。

### 3. Git 现状

- 远端：`git@github.com:CozyOct1/cozy-newtab.git`（SSH 免密已配置，账号 `CozyOct1`）
- 分支：`main`，最新提交见 `git log`（`2.1.0` 优化提交；此前 `da43db1` 修复发布脚本打包缩进）
- 标签：`v1.0.2` `v1.1.0` `v1.2.0` `v1.2.1` `v1.3.0` `v2.0.0`（`v2.1.0` 待打）
- 关键提交：`db54e43` release v2.0.0（多语言）；`c93c5da` 打包排除 README.md；`87a17b5` README 重写（引入商店真实链接与"商店仍是 1.0.1"的事实）；`8e330d3` 发布脚本适配 WSL；`7537348` 素材文件名规范化；`cd1ce5b` 合并为单一仓库（`docs/` + `tools/` 收编进仓库，路径改自相对）；`da43db1` 修复 release.sh 打包段缩进；2.1.0 优化（core.js / 单元测试 / 引擎显隐 / 离线名言）
- **每次开工前先 `git fetch origin && git status -sb`**：历史上出现过远端比本地多一个提交的情况（`87a17b5`），本地不知情就会基于旧代码改。

### 4. 代码结构与关键实现（`js/main.js` 承载页面逻辑 1213 行；纯逻辑在 `js/core.js`）

| 关注点 | 位置与事实 |
|---|---|
| 搜索引擎 | `ENGINES` 常量，16 个（日常 + 学术：Google 学术 / 百度学术 / Semantic Scholar / arXiv / 知网 / PubMed 等）。数字键 `1`–`9` 切前 9 个 |
| 搜索判定 | `isURL()` + `looksLikeDomain()`。技术词（`node.js`、`react.js`）**不得**被误判为域名直接跳转 |
| 核心逻辑 | `js/core.js` 存放 `resolveLang` / `isURL` / `looksLikeDomain`，不依赖 DOM；`tools/test-core.js` 用 `node:test` 覆盖，发布脚本会自动运行 |
| 引擎显隐 | `config.visibleEngines` 为空表示全部；设置面板可勾选，数字键 `1`–`9` 对应当前可见列表 |
| 名言 | 唯一联网点 `https://v1.hitokoto.cn/*`（`host_permissions`）。缓存键 `qingyan_newtab_quote_cache`，TTL 24h，**有效期内直接复用不再请求**；`config.onlineQuotes=false` 时完全离线；失败回退内置语录，绝不白屏 |
| 用户配置 | 存储键 **`qingyan_newtab_config`（严禁改名，改了老用户配置全丢）**，含 `engineId` / `visibleEngines` / `onlineQuotes` / `showBookmarks` / `lang` / `collapsedGroups` / `collapsedFolders` |
| 书签 | `chrome.bookmarks` 分组 + 折叠状态持久化 + 本地筛选（150ms 防抖）+ 命中高亮 + 计数缓存（`bookmarkTitleBase` 用于标题回写） |
| 多语言 | 自建字典 `zh-CN` / `zh-TW` / `en` / `ja`；`config.lang='auto'` 表示跟随系统，检测顺序 `chrome.i18n.getUILanguage()` → `navigator.language`；`applyI18n()` 扫描 `data-i18n` / `data-i18n-ph` / `data-i18n-title` / `data-i18n-aria` 属性；设置面板 `#languageSelect` 可随时切换 |
| 无障碍 | `aria-expanded`、弹窗焦点陷阱（`trapSettingsFocus`）、完整键盘操作 |
| 图标 | 品牌图标为洋红→青霓虹渐变放大镜 + 负形 `c`（`icons/icon16/48/128.png` + `icon.svg`）；16 个引擎图标全部为本地 SVG |

### 5. 硬约束（违反会出事）

1. `qingyan_newtab_config` 键名不可改。
2. `host_permissions` 保持**仅** `https://v1.hitokoto.cn/*`。新增任何联网能力都会影响商店审核的隐私说明，必须先与用户确认并同步更新 `STORE_LISTING.md`。
3. `bookmarks` / `favicon` 权限仅用于本地读取，商店文案必须写明"不上传、不存储"。
4. 界面维持极简黑白、纯白背景，不要引入广告、推荐位、追踪脚本。
5. 扩展包内**不得**包含 `CHANGELOG.md` / `release.sh` / `README.md` / `store-assets/` / `docs/` / `tools/` / `releases/` / `.git/` / `.claude/`。
6. 版本遵循 SemVer；每次发布必须递增 `manifest.json` 的 `version` 并同步 `CHANGELOG.md`。

### 6. 发布流程（八步一键脚本）

```bash
cd ~/projects/cozy-newtab
./release.sh 2.0.1 "变更说明第一行
变更说明第二行"              # 真实发布
./release.sh 2.0.1 "说明" --dry-run   # 先演练
```

八步：① 源码校验（manifest / HTML 标签配对 / 图标 / 资源引用 / `node --check` / `node --test tools/test-core.js`，会自动探测 nvm 的 node）→ ② 递增 manifest 版本 → ③ 更新 CHANGELOG（多行说明每行渲染为一条 bullet，git 提交与 tag 只取首行）→ ④ 打包 zip → ⑤ 校验 zip 完整性 + 版本一致 + 无开发文件 → ⑥ Git 提交 + 打 tag + 推送 → ⑦ 同步文档到 Windows 侧 → ⑧ 同步 zip 与 CHANGELOG 到 Windows 侧。

产物落在两处（内容相同）：
- `~/projects/cozy-newtab/releases/cozy-newtab-v<版本>.zip`
- `C:\Users\cozy\WorkBuddy\spaces\2026_11_21_18-45-15\cozy-newtab-v<版本>.zip`（上传商店用这份）

路径可通过环境变量覆盖：`COZY_WORKSPACE_DIR`（产物目录，默认仓库内 `releases/`）、`COZY_WIN_SYNC_DIR`（Windows 同步目录）。

当前已产出：`cozy-newtab-v2.1.0.zip`（26 个纯扩展文件，59501 字节，manifest 在包根目录，可直接上传）；`cozy-newtab-v2.0.0.zip` 为上一版。

### 7. 本地预览与验证

**功能验证（主力路径）**：Chrome 加载 Windows 镜像目录。
`chrome://extensions` → 开启「开发者模式」→「加载已解压的扩展程序」→ 选择
`C:\Users\cozy\WorkBuddy\spaces\2026_11_21_18-45-15\cozy-newtab` → 打开新标签页。

**静态预览（辅助，仅看布局，无 Chrome API）**：
```bash
~/projects/cozy-newtab/tools/preview.sh 3100   # 零依赖 Node，含 SSE 热重载
pkill -f 'preview.js'                                # 停止
```
仅在 WSL 内部访问 `http://localhost:3100/newtab.html`。**Windows 侧浏览器访问不了**（见第 8 节）。

**同步**：
```bash
~/projects/cozy-newtab/tools/sync-to-windows.sh          # 同步源码到 Windows 镜像
~/projects/cozy-newtab/tools/sync-to-windows.sh --check  # 只校验差异
```

### 8. 已踩过的坑（别再踩）

- **WSL 非登录 shell 没有 nvm 的 PATH**，`node` 报 `No such file or directory`。用绝对路径 `/home/cozy/.nvm/versions/node/v22.23.5/bin/node`，或 `export PATH="$HOME/.nvm/versions/node/v22.23.5/bin:$PATH"`。`preview.sh` 已内置自动探测。
- **Windows 浏览器访问不到 WSL 内服务**。WSL2 为 NAT 模式，Windows 防火墙拦截了到 WSL 网段的 TCP（实测 `Test-NetConnection 172.30.187.184:3100` 失败），localhost 转发也不生效。静态预览只在 WSL 内用；功能验证走 Chrome 加载扩展。
- **WSL IP 每次 `wsl --shutdown` 后会变**，不要硬编码。
- **端口 3000 被 Docker Desktop 的残留端口代理占用**（引擎已停但代理还在）。预览用 3100。
- **Docker Desktop 引擎未运行**（`docker ps` 报 `npipe:////./pipe/dockerDesktopLinuxEngine` 连接失败）。旧的 `~/docker-lab/dev/` 方案已被零依赖的 `preview.js` 取代。
- **`/mnt/c` IO 慢**，仓库与 node_modules 必须放 `~/`（ext4）。`/mnt/c` 只用于产物落地与镜像同步。
- **`wsl.exe` 每次都打一条警告**，中文在 GBK 输出里显示为乱码，内容是「检测到 localhost 代理配置但未在 WSL 中镜像，NAT 模式下 WSL 不支持 localhost 转发」。属正常现象，不影响命令执行。
- **Windows 中文字体 `msyhbd.ttc` 的 glyph 已损坏**，用它排版宣传图会出现乱码；改用 `msyhsb.ttc`。
- **宣传图排版必须实测文本宽度**（Pillow 的 `font.getlength()`），不能凭估计，否则文字溢出或重叠。
- **AI 生成图标会带平台水印**，需逐行取干净底色覆盖修复；交付前逐张目视检查。
- **商店素材规格**：截图 1280×800 或 640×400、小图 440×280、大图 1400×560，JPEG 或 24 位 PNG，**不得带 alpha 通道**。现有 6 张素材已全部通过校验，参数变更后需重新校验。
- **商店审核文案忌关键词堆砌**，权限与隐私说明要如实、克制地陈述。
- **仓库根目录新增了 `docs/` `tools/` `releases/` 后，打包排除规则必须同步扩充**。`release.sh` 里 `EX_DIRS` 已含 `docs`/`tools`/`releases`/`.claude`，`EX_FILES` 已含 `.gitignore`/`.git`——**新增任何仓库级目录或文件，都要同时加进这两处，否则会静默混进扩展包**（`.gitignore` 和 `.claude/` 都差点漏进去，靠打包断言才抓到）。
- **Windows 侧镜像只应含扩展本体**。`sync-to-windows.sh` 的 `ITEMS` 列表刻意**不含 `docs`**——文档由 `release.sh` 第 7 步单独同步到 Windows 工作区根目录（平铺，不建 `docs/` 子目录），否则会出现两份副本。
- **脚本路径一律用自相对形式**（`$(dirname "${BASH_SOURCE[0]}")/..`），不要写死 `/home/cozy/projects/...` 绝对路径，否则仓库一挪就断。

### 9. 现在要做什么（按优先级）

1. **把 2.1.0 提交到 Chrome Web Store**。`2.0.0` 已上传，先到开发者后台确认其审核/发布状态；包用 `cozy-newtab-v2.1.0.zip`，文案见 `docs/STORE_LISTING.md`（已更新到 2.1.0）。
2. 发布后核对商店显示版本，并更新 `README.md` 顶部的商店现状描述。
3. 后续迭代按 SemVer 递增（例如 2.1.1 / 2.2.0），走 `release.sh` 流程。

### 10. 工作方式与验收标准

- 用户希望这个产品长期维护并商业化，交付物需可直接上架，而不是"能跑就行"。
- 每次改动的验收：① `node --check js/core.js js/main.js` 与 `node --test tools/test-core.js` 通过；② `./release.sh <版本> "..." --dry-run` 全流程通过；③ 生成的 zip 内无开发文件、manifest 版本与包名一致；④ `sync-to-windows.sh` 后 Chrome 加载扩展能正常打开新标签页。
- 改动前先在 WSL 单一仓库内动手；改完跑同步脚本，避免 Windows 镜像与仓库分叉。
- **改扩展本体之外的任何东西**（文档、工具、素材），改完必须重新跑一次打包校验，确认 zip 文件数与体积没变（当前基线：**26 个文件 / 59501 字节**）。这个数字对不上就说明有东西漏进了扩展包。

现在开始：先核对商店后台 2.0.0 的审核/发布状态，再提交 2.1.0（包已打好）。
