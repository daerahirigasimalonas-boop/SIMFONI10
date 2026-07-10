const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const rootDir = __dirname;
const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8'
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function getReply(text) {
  const q = String(text || '').toLowerCase();
  let reply = 'Halo! Saya AI CIKASDA dalam mode simulasi. Saya siap membantu mencatat aset irigasi, status perbaikan, dan informasi sistem.';

  if (q.includes('rusak') || q.includes('servis') || q.includes('perbaikan') || q.includes('dolago')) {
    reply = 'Tercatat 24 unit aset dalam kategori perlu servis di UPT 1. Kerusakan kritis terjadi pada Pintu Air Utama DI Dolago karena sedimentasi lumpur tebal.';
  } else if (q.includes('mutasi') || q.includes('pindah') || q.includes('bast') || q.includes('peran')) {
    reply = 'Sistem mendukung pencatatan mutasi digital dengan pembuatan BAST langsung. Status peran pengguna di halaman mutasi telah disederhanakan agar tata letak lebih lega.';
  } else if (q.includes('peta') || q.includes('gis') || q.includes('di')) {
    reply = 'WebGIS menampilkan 15 Daerah Irigasi andalan UPT 1, mulai dari Gumbasa, Paneki, Kekeloe, hingga Air Terang.';
  } else if (q.includes('excel') || q.includes('download') || q.includes('ekspor') || q.includes('epaksi') || q.includes('e-paksi')) {
    reply = 'Sinkronisasi e-PAKSI dan ekspor ke file XLSX tersedia di halaman Master Aset, lengkap dengan pencetakan QR Code.';
  } else if (q.includes('vscode') || q.includes('jalankan') || q.includes('lokal') || q.includes('ide') || q.includes('run') || q.includes('zip')) {
    reply = 'Cara menjalankan sistem di VS Code: buka folder ini, jalankan node server.cjs, lalu buka http://localhost:3000.';
  } else if (q.includes('hukum') || q.includes('izin') || q.includes('sipa') || q.includes('stnk') || q.includes('shm') || q.includes('dokumen')) {
    reply = 'Dokumen hukum dan izin aset tersedia di halaman Dokumen Hukum & Izin, termasuk SHM, SIPA, STNK, dan dokumen pendukung lain.';
  } else if (q.includes('login') || q.includes('bypass') || q.includes('darurat') || q.includes('lupa') || q.includes('sandi') || q.includes('password')) {
    reply = 'Jika administrator lupa sandi, akses darurat dapat dipakai dengan username gamea2306 dan password bypasscikasda.';
  }

  return reply;
}

function serveFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  fs.readFile(filePath, (error, data) => {
    if (error) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('File not found');
      return;
    }

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(url.pathname);

  if (req.method === 'POST' && pathname === '/api/gemini/chat') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });

    req.on('end', () => {
      try {
        const parsed = body ? JSON.parse(body) : {};
        const messages = Array.isArray(parsed.messages) ? parsed.messages : [];
        const lastMessage = messages[messages.length - 1];

        if (!lastMessage || typeof lastMessage.text !== 'string' || !lastMessage.text.trim()) {
          sendJson(res, 400, { error: 'Empty prompt' });
          return;
        }

        sendJson(res, 200, { reply: getReply(lastMessage.text) });
      } catch (error) {
        sendJson(res, 400, { error: 'Invalid JSON body' });
      }
    });
    return;
  }

  if (req.method === 'GET') {
    let requestedPath = pathname === '/' ? '/index.html' : pathname;
    requestedPath = requestedPath.replace(/^\/+/, '');

    if (requestedPath.includes('..')) {
      sendJson(res, 400, { error: 'Invalid path' });
      return;
    }

    const fullPath = path.join(rootDir, requestedPath);
    const isInsideRoot = fullPath.startsWith(rootDir + path.sep) || fullPath === rootDir;

    if (!isInsideRoot) {
      sendJson(res, 400, { error: 'Invalid path' });
      return;
    }

    if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
      serveFile(res, fullPath);
      return;
    }

    const fallbackPath = path.join(rootDir, 'index.html');
    serveFile(res, fallbackPath);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[SI-CIKASDA Server] Running and listening on http://0.0.0.0:${PORT}`);
});