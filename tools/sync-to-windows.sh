#!/usr/bin/env bash
# cozy-newtab · WSL 权威源 → Windows 镜像同步
#
# 为什么需要：Chrome 加载「已解压的扩展程序」要求 Windows 本地目录，
# 不能直接用 \\wsl.localhost 的 UNC 路径。因此在 WSL 里改码后，
# 必须把源码同步一份到 Windows 本地目录供 Chrome 加载验证。
#
# 用法：
#   ./sync-to-windows.sh          # 增量同步（默认：只传有变化的文件）
#   ./sync-to-windows.sh --check  # 只校验，不写入
set -euo pipefail

SRC_DIR="${COZY_SRC_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
DST_DIR="${COZY_WIN_DST:-/mnt/c/Users/cozy/WorkBuddy/spaces/2026_11_21_18-45-15/cozy-newtab}"
CHECK_ONLY=false

if [ "${1:-}" = "--check" ]; then CHECK_ONLY=true; fi

if [ ! -f "$SRC_DIR/manifest.json" ]; then
  echo "错误：权威源不存在或损坏：$SRC_DIR" >&2
  exit 1
fi
if [ ! -d "$DST_DIR" ]; then
  echo "错误：Windows 镜像目录不存在：$DST_DIR" >&2
  exit 1
fi

# 需同步的顶层条目（目录递归，文件整份覆盖）
ITEMS=(newtab.html js css icons manifest.json README.md release.sh CHANGELOG.md store-assets)

changed=0
for item in "${ITEMS[@]}"; do
  s="$SRC_DIR/$item"
  d="$DST_DIR/$item"
  [ -e "$s" ] || continue

  if [ -d "$s" ]; then
    # 目录：逐文件比对 md5
    while IFS= read -r -d '' f; do
      rel="${f#"$s/"}"
      target="$d/$rel"
      if [ ! -f "$target" ] || ! cmp -s "$f" "$target"; then
        changed=$((changed+1))
        echo "  更新 $rel"
        if [ "$CHECK_ONLY" = false ]; then
          mkdir -p "$(dirname "$target")"
          cp "$f" "$target"
        fi
      fi
    done < <(find "$s" -type f -print0)
  else
    if [ ! -f "$d" ] || ! cmp -s "$s" "$d"; then
      changed=$((changed+1))
      echo "  更新 $item"
      if [ "$CHECK_ONLY" = false ]; then
        cp "$s" "$d"
      fi
    fi
  fi
done

# 反向检测：Windows 镜像里存在但权威源没有的文件（可能是陈旧残留）
stale=0
if [ "$CHECK_ONLY" = false ]; then
  for item in "${ITEMS[@]}"; do
    d="$DST_DIR/$item"
    s="$SRC_DIR/$item"
    [ -e "$d" ] || continue
    if [ -d "$d" ]; then
      while IFS= read -r -d '' f; do
        rel="${f#"$d/"}"
        [ -e "$s/$rel" ] || { echo "  清理陈旧文件 $item/$rel"; rm -f "$f"; stale=$((stale+1)); }
      done < <(find "$d" -type f -print0)
    else
      [ -e "$s" ] || { echo "  清理陈旧文件 $item"; rm -f "$d"; stale=$((stale+1)); }
    fi
  done
fi

echo
if [ "$CHECK_ONLY" = true ]; then
  if [ "$changed" -eq 0 ]; then
    echo "校验结果：镜像与权威源完全一致（无差异）"
  else
    echo "校验结果：发现 $changed 处差异（执行同步即可修复）"
  fi
else
  echo "同步完成：更新 $changed 个文件，清理 $stale 个陈旧文件"
  echo "  权威源：$SRC_DIR"
  echo "  Windows：$DST_DIR"
  echo
  echo "在 Chrome 中验证：chrome://extensions → 开启开发者模式 → 加载已解压的扩展程序"
  echo "  → 选择 $DST_DIR（Windows 侧路径）→ 打开新标签页"
fi
