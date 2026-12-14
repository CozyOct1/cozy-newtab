#!/usr/bin/env bash
# cozy-newtab 一键发布脚本
# 用法：./release.sh <版本号> <变更说明> [--dry-run]
# 示例：./release.sh 1.0.2 "修复书签图标加载失败"
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# WSL 原生工作区：文档、素材、发布产物都落在这里（ext4，IO 快）
WORKSPACE_DIR="${COZY_WORKSPACE_DIR:-$PROJECT_DIR}"
# 可选：额外同步一份到 Windows 侧（上传商店包、在 Windows 做宣传图时用）
WIN_SYNC_DIR="${COZY_WIN_SYNC_DIR:-/mnt/c/Users/cozy/WorkBuddy/spaces/2026_11_21_18-45-15}"
MANIFEST="$PROJECT_DIR/manifest.json"
CHANGELOG="$PROJECT_DIR/CHANGELOG.md"
DRY_RUN=false
VERSION=""
DESC=""

usage() {
  cat <<'USAGE'
用法：./release.sh <版本号> <变更说明> [--dry-run]
示例：./release.sh 1.0.2 "修复书签图标加载失败"
      ./release.sh 1.1.0 "新增深色模式" --dry-run
USAGE
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --dry-run) DRY_RUN=true; shift ;;
    -h|--help) usage; exit 0 ;;
    -*) echo "错误：未知参数 $1"; usage; exit 1 ;;
    *)
      if   [[ -z "$VERSION" ]]; then VERSION="$1"
      elif [[ -z "$DESC" ]];    then DESC="$1"
      else echo "错误：多余参数 $1"; usage; exit 1
      fi
      shift ;;
  esac
done

if [[ -z "$VERSION" || -z "$DESC" ]]; then usage; exit 1; fi
if ! [[ "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "错误：版本号必须符合 x.y.z（如 1.0.2）"; exit 1
fi

CURRENT=$(python3 -c "import json;print(json.load(open('$MANIFEST'))['version'])")
if ! python3 -c "
import sys
def k(v): return tuple(map(int, v.split('.')))
sys.exit(0 if k('$VERSION') > k('$CURRENT') else 1)
"; then
  echo "错误：新版本 $VERSION 必须大于当前版本 $CURRENT"; exit 1
fi

cd "$PROJECT_DIR"
if git rev-parse "v$VERSION" >/dev/null 2>&1; then
  echo "错误：标签 v$VERSION 已存在"; exit 1
fi

if $DRY_RUN; then MODE="演练 (dry-run)"; else MODE="真实发布"; fi
echo "============================================"
echo "cozy-newtab 发布：$CURRENT -> $VERSION"
echo "变更说明：$DESC"
echo "模式：$MODE"
echo "============================================"

# 1. 校验源码
echo; echo "[1/8] 校验源码..."
python3 - "$PROJECT_DIR" <<'PY'
import json, os, re, sys
root = sys.argv[1]
errs = []
m = json.load(open(os.path.join(root,'manifest.json'), encoding='utf-8'))
for k in ('manifest_version','name','version'):
    if k not in m: errs.append(f'manifest 缺少 {k}')
if m.get('manifest_version') != 3: errs.append('manifest_version 必须为 3')
html = open(os.path.join(root,'newtab.html'), encoding='utf-8').read()
for tag in ('html','head','body','script','style'):
    o = len(re.findall(r'<'+tag+r'[\s>]', html))
    c = len(re.findall(r'</'+tag+r'>', html))
    if o != c: errs.append(f'<{tag}> 标签不配对：开 {o} 闭 {c}')
for icon in ('icon16.png','icon48.png','icon128.png'):
    p = os.path.join(root,'icons',icon)
    if not os.path.isfile(p) or os.path.getsize(p)==0:
        errs.append(f'图标缺失或为空：icons/{icon}')
for ref in re.findall(r'(?:src|href)="([^"]+\.(?:css|js|png|svg))"', html):
    if ref.startswith(('http://','https://')): continue
    if not os.path.isfile(os.path.join(root, ref)):
        errs.append(f'HTML 引用文件不存在：{ref}')
if errs:
    print('校验失败：')
    for e in errs: print('  - '+e)
    sys.exit(1)
print('  源码校验通过（manifest / HTML 标签 / 图标 / 资源引用）')
PY

# 非登录 shell 可能没有 nvm 的 PATH，这里显式探测一次
NODE_BIN="$(command -v node 2>/dev/null || true)"
if [ -z "$NODE_BIN" ]; then
  for p in "$HOME"/.nvm/versions/node/*/bin/node; do
    [ -x "$p" ] && NODE_BIN="$p"
  done
fi
if [ -n "$NODE_BIN" ]; then
  "$NODE_BIN" --check "$PROJECT_DIR/js/core.js"
  "$NODE_BIN" --check "$PROJECT_DIR/js/main.js"
  "$NODE_BIN" --test "$PROJECT_DIR/tools/test-core.js"
  echo "  JS 语法与核心逻辑测试通过"
else
  echo "  跳过：未找到 node（请检查 nvm PATH）"
fi

# 2. 更新 manifest 版本
echo; echo "[2/8] 更新 manifest.json 版本..."
if $DRY_RUN; then
  echo "  [演练] version: $CURRENT -> $VERSION"
else
  python3 - "$MANIFEST" "$VERSION" <<'PY'
import json, sys
p, v = sys.argv[1], sys.argv[2]
data = json.load(open(p, encoding='utf-8'))
data['version'] = v
with open(p,'w',encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
    f.write('\n')
print('  已更新 version ->', v)
PY
fi

# 3. 更新 CHANGELOG
echo; echo "[3/8] 更新 CHANGELOG.md..."
DATE=$(date +%F)
if $DRY_RUN; then
  echo "  [演练] 追加 $VERSION — $DATE 条目，更新当前版本"
else
  python3 - "$CHANGELOG" "$VERSION" "$DESC" "$DATE" <<'PY'
import re, sys
p, ver, desc, date = sys.argv[1:5]
s = open(p, encoding='utf-8').read()
s = re.sub(r'(\| 当前版本 \| `)[^`]+(` \|)', r'\g<1>'+ver+r'\g<2>', s, count=1)
# 支持多行说明：每行一个要点，渲染为独立 bullet；单行时行为与原先一致
lines = [ln.strip() for ln in desc.splitlines() if ln.strip()]
if len(lines) > 1:
    body = '\n'.join('- ' + ln for ln in lines)
else:
    body = '- ' + lines[0] if lines else '- （无变更说明）'
entry = f'### {ver} — {date}\n\n{body}\n\n'
marker = '## 版本历史\n\n'
if marker not in s:
    sys.exit('CHANGELOG 缺少「## 版本历史」标记')
s = s.replace(marker, marker + entry, 1)
open(p,'w',encoding='utf-8').write(s)
print('  已追加版本条目并更新当前版本')
PY
fi

# 4. 打包
echo; echo "[4/8] 打包 zip..."
RELEASE_DIR="$PROJECT_DIR/releases"
mkdir -p "$RELEASE_DIR"
OUT="$RELEASE_DIR/cozy-newtab-v$VERSION.zip"
if $DRY_RUN; then
  echo "  [演练] 生成 $OUT"
else
  python3 - "$PROJECT_DIR" "$OUT" "$VERSION" <<'PY'
import os, sys, zipfile
src, out, ver = sys.argv[1:4]
EX_FILES = {'.DS_Store','Thumbs.db','CHANGELOG.md','release.sh','README.md','.gitignore','.git'}
EX_DIRS = {'.git','.claude','__MACOSX','node_modules','store-assets','docs','tools','releases'}
files = []
for root, dirs, names in os.walk(src):
    dirs[:] = [d for d in dirs if d not in EX_DIRS]
    for n in names:
        if n in EX_FILES or n.endswith('.tmp') or n.startswith('_preview'): continue
        full = os.path.join(root, n)
        arc = os.path.relpath(full, src).replace(os.sep, '/')
        files.append((full, arc))
files.sort(key=lambda x: x[1])
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for full, arc in files: z.write(full, arc)
print('  已生成', out, len(files), '个文件')
PY
fi

# 5. 校验 zip
echo; echo "[5/8] 校验 zip..."
if $DRY_RUN; then
  echo "  [演练] 校验压缩包完整性与版本一致性"
else
  python3 - "$OUT" "$VERSION" <<'PY'
import json, sys, zipfile
out, ver = sys.argv[1:3]
z = zipfile.ZipFile(out)
assert z.testzip() is None, 'zip 损坏'
names = z.namelist()
assert 'manifest.json' in names, '包根缺少 manifest.json'
m = json.loads(z.read('manifest.json'))
assert m['version'] == ver, f"版本不一致：{m['version']} != {ver}"
assert 'newtab.html' in names, '缺少 newtab.html'
assert not any(n.startswith(('CHANGELOG','release.sh','README.md','.gitignore','.git/','.claude/','store-assets/','docs/','tools/','releases/')) for n in names), '包含了开发文件或商店素材'
print('  校验通过：完整 / 版本一致 / manifest 在根目录 / 无开发文件与商店素材')
PY
fi

# 6. Git 提交与打标签
echo; echo "[6/8] Git 提交与打标签..."
cd "$PROJECT_DIR"
# 提交信息与标签用首行摘要，避免多行说明污染 git 元信息
SUMMARY=$(printf '%s\n' "$DESC" | sed -n '1p')
if $DRY_RUN; then
  echo "  [演练] git add -A"
  echo "  [演练] git commit -m 'release: v$VERSION $SUMMARY'"
  echo "  [演练] git tag -a v$VERSION -m '$SUMMARY'"
  echo "  [演练] git push origin main"
  echo "  [演练] git push origin v$VERSION"
else
  git add -A
  git commit -m "release: v$VERSION $SUMMARY"
  git tag -a "v$VERSION" -m "$SUMMARY"
  git push origin main
  git push origin "v$VERSION"
  echo "  已提交、打标签并推送到 GitHub"
fi

# 7. 同步文档到 Windows 侧
echo; echo "[7/8] 同步文档到 Windows 侧..."
if $DRY_RUN; then
  echo "  [演练] 同步 docs/*.md 与 CHANGELOG.md 到 $WIN_SYNC_DIR"
elif [ -d "$WIN_SYNC_DIR" ]; then
  cp "$PROJECT_DIR"/docs/*.md "$WIN_SYNC_DIR/" && cp "$CHANGELOG" "$WIN_SYNC_DIR/CHANGELOG.md"
  echo "  已同步到 $WIN_SYNC_DIR"
else
  echo "  跳过：Windows 目录不存在（$WIN_SYNC_DIR）"
fi

# 8. 同步到 Windows 侧（上传商店包、Win 端工具做宣传图时需要）
echo; echo "[8/8] 同步产物到 Windows 侧..."
if $DRY_RUN; then
  echo "  [演练] 同步 zip 与 CHANGELOG 到 $WIN_SYNC_DIR"
elif [ -d "$WIN_SYNC_DIR" ]; then
  cp "$OUT" "$WIN_SYNC_DIR/" && cp "$CHANGELOG" "$WIN_SYNC_DIR/CHANGELOG.md"
  echo "  已同步到 $WIN_SYNC_DIR"
else
  echo "  跳过：Windows 目录不存在（$WIN_SYNC_DIR）"
fi

echo
echo "============================================"
if $DRY_RUN; then
  echo "演练完成。以上步骤未实际执行。"
else
  echo "发布完成！产物：$OUT"
  echo "下一步：将 zip 上传到 Chrome 开发者后台。"
fi
echo "============================================"
