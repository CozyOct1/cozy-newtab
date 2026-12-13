# cozy-newtab · WSL 开发指南

> 生效日期：2026-12-13。自本日起，本项目的一切开发、构建、Git、发布都在 **WSL** 内进行。
> 整理时间：2026-12-13。

---

## 一、目录结构

```
/home/cozy/projects/
└── cozy-newtab/                  ← 唯一工作区（Git 仓库，全部开发都在这里）
    ├── manifest.json
    ├── newtab.html
    ├── js/main.js                ← 全部逻辑（i18n / 搜索 / 名言 / 书签 / 存储）
    ├── css/style.css
    ├── icons/                    ← 品牌图标 + 16 个引擎图标（本地 SVG）
    ├── store-assets/             ← 商店素材（不打进扩展包）
    ├── docs/                     ← 开发文档（不打进扩展包）
    │   ├── STORE_LISTING.md      ← 商店逐字段文案
    │   ├── WSL-DEV.md            ← 本文件
    │   └── HANDOFF_PROMPT.md     ← 交接提示词
    ├── tools/                    ← 工具脚本（不打进扩展包）
    │   ├── preview.js / preview.sh   ← 本地预览服务（零依赖 Node）
    │   └── sync-to-windows.sh    ← 同步源码到 Windows 镜像
    ├── releases/                 ← 发布产物 zip（release.sh 输出，不入库）
    ├── release.sh                ← 一键发布脚本
    ├── CHANGELOG.md
    └── README.md
```

> **2026-12-13 变更**：原先的 `~/projects/cozy-newtab-workspace/` 已并入本仓库。
> 合并原因是 workspace 里 8 个文件有 7 个是仓库的重复副本（素材、CHANGELOG），
> 真正独占的只有 3 个脚本和 2 份文档。合并后单一仓库即全部真相源，
> 不再存在「改了一处、另一处没同步」的分叉风险。

Windows 侧镜像（**只读对照，不可编辑**，仅供 Chrome 加载解压扩展）：
`C:\Users\cozy\WorkBuddy\spaces\2026_11_21_18-45-15\cozy-newtab\`

---

## 二、为什么保留 Windows 镜像

Chrome 的「加载已解压的扩展程序」只接受 **Windows 本地目录**，不接受 `\\wsl.localhost\...` 这类 UNC 路径。因此：

> **在 WSL 改码 → 一键同步到 Windows 镜像 → Chrome 加载镜像目录验证**

不要在 Windows 镜像里改代码，那会立刻与权威源分叉。

---

## 三、日常动线

### 1. 改码（始终在 WSL）

```bash
cd ~/projects/cozy-newtab
# 编辑 newtab.html / js/main.js / css/style.css
```

### 2. 语法自检

```bash
node --check js/main.js
```

### 3. 同步到 Windows（供 Chrome 验证）

```bash
~/projects/cozy-newtab/tools/sync-to-windows.sh
# 只校验差异：./sync-to-windows.sh --check
```

### 4. Chrome 验证

`chrome://extensions` → 开启右上角「开发者模式」→「加载已解压的扩展程序」→ 选择
`C:\Users\cozy\WorkBuddy\spaces\2026_11_21_18-45-15\cozy-newtab` → 打开新标签页。

源码改完后，在扩展卡片上点「刷新」即可生效。

### 5. 静态预览（可选，看布局用，不含 Chrome API）

```bash
~/projects/cozy-newtab/tools/preview.sh 3100
# WSL 内：      http://localhost:3100/newtab.html
# 停止：        pkill -f 'preview.js'
```

> **注意**：Windows 侧浏览器**无法**直接访问 WSL 内的服务。当前 WSL2 为 NAT 模式且
> Windows 防火墙拦截了到 WSL 网段的 TCP 连接（实测 `Test-NetConnection` 失败），
> `localhost` 转发也不生效。静态预览只在 WSL 内部使用；
> **功能验证一律走 Chrome 加载扩展**这条路，不受影响。

### 6. 发布

```bash
cd ~/projects/cozy-newtab
./release.sh 2.0.1 "变更说明第一行
变更说明第二行"          # 真实发布
./release.sh 2.0.1 "说明" --dry-run   # 先演练
```

八步流程：① 源码校验 → ② 递增 manifest 版本 → ③ 更新 CHANGELOG → ④ 打包 zip
→ ⑤ 校验 zip → ⑥ Git 提交打标推送 → ⑦ 同步文档到 Windows 侧
→ ⑧ 同步产物到 Windows 侧。

产物位置：
- WSL：`~/projects/cozy-newtab/releases/cozy-newtab-v<版本>.zip`
- Windows：`C:\Users\cozy\WorkBuddy\spaces\2026_11_21_18-45-15\cozy-newtab-v<版本>.zip`

两个路径指向同一份文件，上传商店用 Windows 侧那份。

---

## 四、环境注意事项

| 事项 | 说明 |
| --- | --- |
| **node 不在 PATH** | WSL 非登录 shell 没有加载 nvm，`node` 报 `No such file or directory`。用绝对路径 `/home/cozy/.nvm/versions/node/v22.23.5/bin/node`，或 `export PATH="$HOME/.nvm/versions/node/v22.23.5/bin:$PATH"`。`preview.sh` 已内置自动探测。 |
| **WSL IP 会变** | 每次 `wsl --shutdown` 或重启后 `172.30.x.x` 会变，不要硬编码。 |
| **localhost 转发不通** | NAT 模式限制，见上文第 5 步说明。 |
| **端口 3000 被占** | Docker Desktop 残留的端口代理占用（引擎已停但代理还在）。预览请用 3100。 |
| **Docker Desktop 未运行** | `docker ps` 报 `npipe:////./pipe/dockerDesktopLinuxEngine` 连接失败。旧的 `~/docker-lab/dev/` 方案已由零依赖的 `preview.js` 取代。 |
| **`/mnt/c` IO 慢** | 仓库、node_modules 等必须放 `~/`（ext4）。`/mnt/c` 只用于产物落地与镜像同步。 |
| **wsl.exe 每次都打警告** | 中文在 GBK 输出里显示为乱码，内容是「检测到 localhost 代理配置但未在 WSL 中镜像，NAT 模式下 WSL 不支持 localhost 转发」。属正常现象，不影响命令执行。 |

---

## 五、硬约束（不变）

1. `chrome.storage.local` 存储键 `qingyan_newtab_config` **严禁改名**，改了老用户配置全丢。
2. `host_permissions` 保持**仅** `https://v1.hitokoto.cn/*`；新增联网能力前必须先确认并同步更新 `STORE_LISTING.md`。
3. `bookmarks` / `favicon` 仅本地读取，商店文案须写明不上传、不存储。
4. 界面保持极简黑白、纯白背景，不引入广告、推荐位、追踪脚本。
5. 扩展包内不得包含 `CHANGELOG.md` / `release.sh` / `README.md` / `store-assets/` / `docs/` / `tools/` / `releases/` / `.git/`。
6. 版本遵循 SemVer，每次发布递增 `manifest.json` 的 `version` 并同步 `CHANGELOG.md`。

---

## 六、命令速查

```bash
# 定位
cd ~/projects/cozy-newtab                      # 权威源码
cd ~/projects/cozy-newtab/tools           # 工具脚本

# 同步与校验
~/projects/cozy-newtab/tools/sync-to-windows.sh
~/projects/cozy-newtab/tools/sync-to-windows.sh --check

# 预览
~/projects/cozy-newtab/tools/preview.sh 3100
pkill -f 'preview.js'

# Git
cd ~/projects/cozy-newtab && git status && git log --oneline -5
git fetch origin && git status -sb              # 检查是否落后远端

# 发布
./release.sh 2.0.1 "说明" --dry-run
./release.sh 2.0.1 "说明"
```

---

## 七、当前待办

1. **把 2.0.0 提交到 Chrome Web Store**。商店线上版本仍是 **1.0.1**。
   - 前置：开发者账号启用两步验证；在开发者后台「账号 → 联系邮箱」添加并验证发布商联系邮箱（两件独立的账号级操作）。
   - 包：`cozy-newtab-v2.0.0.zip`（Windows 侧路径见上文第 3 步第 6 条）。
   - 逐字段文案：`docs/STORE_LISTING.md`。
2. 发布后核对商店显示版本变为 2.0.0，并更新 `README.md` 中「商店显示 1.0.1」这句现状描述。
