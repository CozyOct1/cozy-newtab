#!/usr/bin/env bash
# cozy-newtab WSL 预览服务一键启动
# 用法：./preview.sh [端口]
# 零依赖，不依赖 Docker Desktop
set -euo pipefail

PORT="${1:-3000}"
WS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC_DIR="${COZY_SRC_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"

# WSL 非登录 shell 没有 nvm 的 PATH，这里手动补齐
if ! command -v node >/dev/null 2>&1; then
  NVM_NODE="$(ls -d "$HOME"/.nvm/versions/node/*/bin/node 2>/dev/null | sort -V | tail -1)"
  if [ -n "$NVM_NODE" ]; then
    export PATH="$(dirname "$NVM_NODE"):$PATH"
  else
    echo "错误：找不到 node，请先安装 Node.js" >&2
    exit 1
  fi
fi

if [ ! -f "$SRC_DIR/newtab.html" ]; then
  echo "错误：找不到源码目录 $SRC_DIR/newtab.html" >&2
  exit 1
fi

# 端口占用检查
if command -v ss >/dev/null 2>&1 && ss -ltn 2>/dev/null | grep -q ":$PORT "; then
  echo "端口 $PORT 已被占用，先停掉旧进程：pkill -f 'preview.js'" >&2
  exit 1
fi

echo "启动预览服务（源码：$SRC_DIR，端口：$PORT）..."
nohup node "$WS_DIR/preview.js" --port "$PORT" --root "$SRC_DIR" \
  > "$WS_DIR/preview.log" 2>&1 &

sleep 1.2
if ! kill -0 %1 2>/dev/null; then
  echo "启动失败，日志：" >&2
  tail -20 "$WS_DIR/preview.log" >&2
  exit 1
fi

cat "$WS_DIR/preview.log"

WS_IP=$(hostname -I 2>/dev/null | awk '{print $1}')
if [ -n "$WS_IP" ]; then
  echo
  echo "Windows 侧浏览器访问：http://${WS_IP}:${PORT}/newtab.html"
  echo "（WSL NAT 模式下 localhost 转发不通，用上面这个 IP）"
fi
echo "日志：$WS_DIR/preview.log    停止：pkill -f 'preview.js'"
