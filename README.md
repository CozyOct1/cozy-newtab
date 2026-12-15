# cozy 新标签页

极简黑白的 Chrome 新标签页扩展。搜索、每日一句和书签集中在同一页，支持日常浏览与学术检索。

[Chrome 应用商店](https://chromewebstore.google.com/detail/cozy%E6%96%B0%E6%A0%87%E7%AD%BE%E9%A1%B5/ecehefjefjhemmodcagbkijiffjnnhfg) · [版本记录](CHANGELOG.md) · [开发指南](docs/WSL-DEV.md)

![cozy 新标签页主界面，展示搜索框、语录与书签](store-assets/screenshot-1-1280x800.jpg)

## 功能

| 功能 | 说明 |
| --- | --- |
| 搜索 | 内置 16 个日常及学术搜索引擎，可横向翻页或按 `1`–`9` 切换前 9 个引擎 |
| 网址直达 | 输入网址直接访问，`node.js`、`react.js` 等技术词按关键词搜索 |
| 名言 | 一言 API 提供每日一句，本地缓存 24 小时，断网时回退内置语录 |
| 书签 | 按文件夹展示，可按名称或网址即时筛选并高亮匹配片段 |
| 语言 | 支持简体中文、繁体中文、英语、日语，默认跟随本机语言 |
| 主题 | 极简黑白界面，全部资源本地加载，无广告、推荐与追踪脚本 |

## 快速开始

在 [Chrome 应用商店](https://chromewebstore.google.com/detail/cozy%E6%96%B0%E6%A0%87%E7%AD%BE%E9%A1%B5/ecehefjefjhemmodcagbkijiffjnnhfg) 点击「添加至 Chrome」，然后打开一个新标签页。

截至 2026 年 12 月 14 日，商店已上传 2.0.0，仓库清单版本为 2.1.0。要体验多语言、书签筛选和快捷键等最新功能，请在 Chrome 加载仓库源码：

```bash
git clone https://github.com/CozyOct1/cozy-newtab.git
```

在 Chrome 打开 `chrome://extensions`，开启「开发者模式」，选择「加载已解压的扩展程序」，再选中刚克隆的 `cozy-newtab` 目录。打开新标签页即可使用。

## 使用说明

- 点击顶部语录可换一句；在设置里可关闭在线名言，完全离线使用。
- 书签文件夹默认展开并记住收起状态；缺少网站图标时显示首字母。
- 可在设置里只保留常用搜索引擎，并在「跟随系统」与四种界面语言之间切换。

### 权限与隐私

界面采用本地资源，无广告和推荐。扩展会后台请求语录。主动搜索或打开网站时，Chrome 会访问所选站点。

| 权限 | 用途 |
| --- | --- |
| `storage` | 将默认引擎、书签可见性、折叠状态和语言等偏好保存在本机 |
| `bookmarks` | 在本地读取、分组和筛选书签 |
| `favicon` | 显示 Chrome 本地缓存中的网站图标 |
| `https://v1.hitokoto.cn/*` | 获取语录，请求中没有书签或偏好数据 |

书签、图标和本地偏好由浏览器保管。

## 开发与发布

扩展使用静态 HTML、CSS 和 JavaScript，无构建步骤。在仓库根目录运行静态服务器可预览界面。

```bash
python3 -m http.server 3000
```

打开 [本地预览](http://localhost:3000/newtab.html)。验证实际书签和扩展权限时，在 Chrome 以解压模式加载后打开新标签页。核心逻辑测试可单独运行：

```bash
node --test tools/test-core.js
```

[发布脚本](release.sh) 先校验源码并运行单元测试，再递增清单版本、更新版本记录、生成并校验 ZIP，然后提交、打标签并推送 GitHub，最后同步版本记录到工作区。正式发布依赖脚本中的维护工作区路径，ZIP 由维护者上传至 Chrome 开发者后台。可先运行演练。

```bash
bash release.sh 2.0.1 "修复书签筛选计数不同步
新增日文界面文案
优化引擎切换动画" --dry-run
```

版本号应高于清单版本并遵循 [语义化版本](https://semver.org/lang/zh-CN/)。首发功能和 2.0.0 的多语言、搜索、书签及无障碍更新见 [完整版本记录](CHANGELOG.md#版本历史)。

## 项目结构

| 路径 | 用途 |
| --- | --- |
| [`manifest.json`](manifest.json) | Manifest V3 清单、版本和权限 |
| [`newtab.html`](newtab.html)、[`css/style.css`](css/style.css) | 页面结构、布局和样式 |
| [`js/core.js`](js/core.js)、[`js/main.js`](js/main.js) | 可测试的纯逻辑模块与界面逻辑 |
| [`icons/`](icons/) | 扩展图标与本地搜索引擎图标 |
| [`store-assets/`](store-assets/) | 商店截图和宣传图，独立于扩展包 |
| [`release.sh`](release.sh)、[`CHANGELOG.md`](CHANGELOG.md) | 发布脚本和版本记录 |
| [`docs/`](docs/) | 商店文案、开发指南、交接提示词 |
| [`tools/`](tools/) | 预览服务、单元测试与 Windows 镜像同步脚本 |

## 使用范围

仅供个人使用与学习。
