#!/usr/bin/env node
/**
 * cozy-newtab 本地预览服务器（零依赖）
 * 用法：node preview.js [--port 3000] [--root /home/cozy/projects/cozy-newtab]
 * 特性：
 *   - 纯 Node 实现，不依赖 Docker Desktop，WSL 内直接跑
 *   - SSE 热重载：监听源码目录的 html/css/js/json 变化并推送刷新
 *   - 监听 0.0.0.0，便于从 Windows 侧通过 WSL IP 或 portproxy 访问
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const argv = process.argv.slice(2);
const argOf = (name, dflt) => {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : dflt;
};

const PORT = parseInt(argOf('--port', '3000'), 10);
const ROOT = path.resolve(argOf('--root', path.join(__dirname, '..')));
const HOST = argOf('--host', '0.0.0.0');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

const clients = new Set();
let reloadId = 0;

// 递归监听源码目录变化
try {
  fs.watch(ROOT, { recursive: true }, (event, filename) => {
    if (!filename || /\.(html|css|js|json|svg|png)$/i.test(filename)) {
      reloadId++;
      const msg = `data: {"type":"reload","id":${reloadId},"file":"${String(filename).replace(/"/g, '')}"}\n\n`;
      for (const res of clients) {
        try { res.write(msg); } catch (e) { /* 客户端已断开 */ }
      }
      console.log(`[reload] ${filename || 'change'} -> #${reloadId}`);
    }
  });
} catch (e) {
  console.warn('[warn] 文件监听不可用（热重载失效，但服务正常）:', e.message);
}

const LIVERELOAD =
  '<script>(function(){var s=new EventSource("/__live");s.onmessage=function(e){var d=JSON.parse(e.data);' +
  'if(d.type==="reload"){location.reload();}};})();</script>';

const server = http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);

  // SSE 热重载通道
  if (url === '/__live') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    res.write('data: {"type":"connected"}\n\n');
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }

  let target = url === '/' ? '/newtab.html' : url;
  let file = path.join(ROOT, target);
  // 防目录穿越
  if (!file.startsWith(ROOT)) {
    res.writeHead(403); res.end('Forbidden'); return;
  }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    file = path.join(file, 'newtab.html');
  }
  if (!fs.existsSync(file)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 Not Found: ' + target);
    return;
  }

  const ext = path.extname(file).toLowerCase();
  const isHtml = ext === '.html';
  let body = fs.readFileSync(file);
  if (isHtml) body = Buffer.from(String(body).replace('</body>', LIVERELOAD + '</body>'), 'utf-8');

  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': 'no-store',
  });
  res.end(body);
});

server.listen(PORT, HOST, () => {
  const nets = os.networkInterfaces();
  const addrs = [];
  for (const name of Object.keys(nets)) {
    for (const n of nets[name] || []) {
      if (n.family === 'IPv4' && !n.internal) addrs.push(n.address);
    }
  }
  console.log('cozy-newtab 预览服务已启动');
  console.log('  源码根目录 :', ROOT);
  console.log('  WSL 内访问 : http://localhost:' + PORT + '/newtab.html');
  addrs.forEach(a => console.log('  Windows 侧 : http://' + a + ':' + PORT + '/newtab.html'));
  console.log('  Ctrl+C 停止');
});
