# cozy 新标签页 · 版本与维护记录

## 产品信息

| 项目 | 值 |
| --- | --- |
| 产品名（Chrome 商店显示） | `cozy新标签页` |
| 项目标识 / 目录名 / slug | `cozy-newtab` |
| 当前版本 | `1.3.0` |
| 平台 | Chrome Manifest V3 |
| 源码目录 | `cozy-newtab/` |
| 发布包命名 | `cozy-newtab-v<版本号>.zip` |
| 内部存储键 | `qingyan_newtab_config`（勿改，改了用户配置会丢） |

## 版本规则（语义化版本 SemVer：MAJOR.MINOR.PATCH）

- **MAJOR（主版本）**：不兼容的重大重构 / 架构变更 → `x.0.0`
- **MINOR（次版本）**：新增功能、新增引擎、向下兼容的改进 → `1.x.0`
- **PATCH（修订号）**：缺陷修复、文案/视觉微调 → `1.0.x`

每次发布都递增 `manifest.json` 的 `version`，并同步更新本文件的版本号与变更记录。

## 版本历史

### 1.3.0 — 2026-12-09

- 新增多语言界面与本机语言初始化

### 1.2.1 — 2026-12-09

- 更新为炫酷霓虹渐变图标

### 1.2.0 — 2026-12-09

- 筛选防抖、名言缓存TTL、数字键切引擎、匹配高亮、无障碍补全与计数缓存

### 1.1.0 — 2026-12-09

- 修复技术词搜索判定，新增名言缓存、折叠状态持久化与书签筛选

### 1.0.2 — 2026-12-09

- 工程化：新增一键发布脚本，CHANGELOG 纳入版本管理

### 1.0.1 — 2026-11-22（准备首次上架商店的版本）

- 新增顶部名言名句：接入一言 API（`v1.hitokoto.cn`），断网 / 失败自动回退内置语录
- 重做扩展图标与 Tab 图标为黑白放大镜（`icon16/48/128.png` + `icon.svg`）
- 移除搜索框左侧的 logo / 标题
- 书签卡片视觉优化：浅描边卡片 + 左侧黑色标记条 + 圆形数量徽章，层级更清晰
- `manifest.json` 增加 `host_permissions`（仅名言 API 域名）

### 1.0.0 — 2026-11-21（基线版本）

- MV3 新标签页首发基线
- 16 个搜索引擎（含 Google 学术 / PubMed / 知网等学术引擎），单行左右翻页切换
- 书签按文件夹层级分组，默认全部展开，可手动收起
- 站点图标本地读取（Chrome 缓存），无图标时显示首字母
- 极简黑白配色、纯白背景；界面本身无外部资源请求
- 设置持久化（默认引擎、书签显示开关）

## 一键发布流程（2026-12-09 起，推荐）

权威源码在 **WSL** 的 `~/projects/cozy-newtab/`，工作区的 `cozy-newtab/` 是同步镜像。日常开发与发布都在 WSL 项目内完成。

```bash
cd ~/projects/cozy-newtab
./release.sh <版本号> "<变更说明>"           # 一键发布
./release.sh 1.1.0 "新增深色模式" --dry-run  # 先演练，不实际执行
```

脚本自动完成 7 步：① 源码校验（manifest / HTML 标签配对 / 图标 / 资源引用 / `node --check`）→ ② 递增 `manifest.json` 版本 → ③ 更新 CHANGELOG（追加条目 + 当前版本）→ ④ 打包 `cozy-newtab-v<版本>.zip`（自动排除 CHANGELOG / release.sh / .git 等开发文件）→ ⑤ 校验 zip 完整性 + 版本一致性 → ⑥ Git 提交 + 打 tag + 推送 GitHub → ⑦ 同步 CHANGELOG 到工作区。`--dry-run` 可先演练全流程。

打包产物固定输出到工作区根目录（如 `cozy-newtab-v1.0.2.zip`），`manifest.json` 在包根目录，可直接上传 Chrome 开发者后台。

## 手动维护流程（脚本不可用时的兜底）

1. 在 `~/projects/cozy-newtab/` 内修改源码（HTML / CSS / JS / 图标）
2. 按 SemVer 递增 `manifest.json` 的 `version`
3. 在 CHANGELOG.md 顶部追加新版本条目，并更新「当前版本」
4. 校验：`node --check js/main.js`、HTML 标签配对、图标文件存在
5. 在 WSL 项目目录打包（排除 CHANGELOG / release.sh / .git / __MACOSX / .DS_Store / *.tmp / _preview*），`manifest.json` 必须在包根目录，输出到工作区根目录
6. 校验 zip 完整性、包名版本与 manifest 版本一致，再交付上传
7. 同步 CHANGELOG 与 manifest 到工作区 `cozy-newtab/` 镜像

## 上架商店备注

- 权限说明：`bookmarks` + `favicon` 用于在新标签页展示用户自己的书签及站点图标（本地读取、不上传）；`host_permissions` 仅用于获取名言名句，离线自动回退内置内容。
- 商店素材：128×128 图标用 `cozy-newtab/icons/icon128.png`；另需至少 1 张截图（1280×800 或 640×400）。
- 产品名在商店显示为中文 `cozy新标签页`；`cozy-newtab` 仅作项目 / 包标识。
