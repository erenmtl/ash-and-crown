#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const BASE = path.join(ROOT, 'appstore', 'screenshots');
const TMP = path.join(ROOT, '.tmp-resize-63');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const W = 1206;
const H = 2622;

function edgeShot(url, outFile) {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  const prof = path.join(TMP, `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const args = [
    '--headless',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--hide-scrollbars',
    `--user-data-dir=${prof}`,
    `--window-size=${W},${H}`,
    '--force-device-scale-factor=1',
    `--screenshot=${outFile}`,
    url
  ];
  return new Promise((resolve, reject) => {
    const child = spawn(EDGE, args, { stdio: 'ignore' });
    const timer = setTimeout(() => {
      try { child.kill('SIGTERM'); } catch {}
      reject(new Error(`Timeout rendering ${outFile}`));
    }, 30000);
    child.on('exit', (code) => {
      clearTimeout(timer);
      try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
      if (code === 0 && fs.existsSync(outFile)) resolve();
      else reject(new Error(`Edge exited ${code} for ${outFile}`));
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  try {
    for (const lang of ['tr', 'en']) {
      const srcDir = path.join(BASE, lang);
      const files = fs.readdirSync(srcDir).filter((f) => f.endsWith('-1290x2796.png')).sort();
      for (const f of files) {
        const b64 = fs.readFileSync(path.join(srcDir, f)).toString('base64');
        const outName = f.replace('1290x2796', `${W}x${H}`);
        const outFile = path.join(BASE, 'iphone-6.3', lang, outName);

        const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
          *{margin:0;padding:0;box-sizing:border-box;}
          html,body{width:${W}px;height:${H}px;overflow:hidden;background:#14110f;}
          img{width:100%;height:100%;object-fit:cover;display:block;}
        </style></head><body><img src="data:image/png;base64,${b64}" alt=""/></body></html>`;

        const tmpHtml = path.join(TMP, `${lang}-${outName}.html`);
        fs.writeFileSync(tmpHtml, html, 'utf8');
        await edgeShot(`file:///${tmpHtml.replace(/\\/g, '/')}`, outFile);
        const buf = fs.readFileSync(outFile);
        console.log(`iphone-6.3/${lang}/${outName} -> ${buf.readUInt32BE(16)}x${buf.readUInt32BE(20)} colorType=${buf[25]}`);
      }
    }
  } finally {
    fs.rmSync(TMP, { recursive: true, force: true });
  }
})();
