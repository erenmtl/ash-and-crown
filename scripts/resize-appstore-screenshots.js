#!/usr/bin/env node
'use strict';

/**
 * Renders exact App Store Connect required opaque RGB PNG sizes from our
 * already-verified 1290x2796 screenshots:
 *  - iphone-6.9 (1320x2868)
 *  - iphone-6.5 (1284x2778)
 *  - ipad-13    (2048x2732)
 * Zero external dependencies — uses headless Edge + existing PNGs.
 */

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const BASE = path.join(ROOT, 'appstore', 'screenshots');
const TMP = path.join(ROOT, '.tmp-resize');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const TARGETS = [
  { folder: 'iphone-6.9', w: 1320, h: 2868 },
  { folder: 'iphone-6.5', w: 1284, h: 2778 },
  { folder: 'ipad-13',    w: 2048, h: 2732 }
];

function edgeShot(url, outFile, w, h) {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  const prof = path.join(TMP, `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const args = [
    '--headless',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--hide-scrollbars',
    `--user-data-dir=${prof}`,
    `--window-size=${w},${h}`,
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
      for (const target of TARGETS) {
        for (const f of files) {
          const srcPath = path.join(srcDir, f);
          const b64 = fs.readFileSync(srcPath).toString('base64');
          const outName = f.replace('1290x2796', `${target.w}x${target.h}`);
          const outFile = path.join(BASE, target.folder, lang, outName);

          const isIpad = target.folder === 'ipad-13';
          const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
            *{margin:0;padding:0;box-sizing:border-box;}
            html,body{width:${target.w}px;height:${target.h}px;overflow:hidden;
              background:radial-gradient(circle at 50% 15%, #2b2218 0%, #14110f 70%);
              display:flex;align-items:center;justify-content:center;}
            img{${isIpad
              ? 'height:96%;width:auto;border-radius:42px;box-shadow:0 30px 90px rgba(0,0,0,0.75), 0 0 0 2px rgba(212,168,79,0.45);'
              : 'width:100%;height:100%;object-fit:cover;display:block;'}}
          </style></head><body><img src="data:image/png;base64,${b64}" alt=""/></body></html>`;

          const tmpHtml = path.join(TMP, `${lang}-${target.folder}-${outName}.html`);
          fs.writeFileSync(tmpHtml, html, 'utf8');
          await edgeShot(`file:///${tmpHtml.replace(/\\/g, '/')}`, outFile, target.w, target.h);
          const buf = fs.readFileSync(outFile);
          console.log(`${target.folder}/${lang}/${outName} -> ${buf.readUInt32BE(16)}x${buf.readUInt32BE(20)} colorType=${buf[25]}`);
        }
      }
    }
  } finally {
    fs.rmSync(TMP, { recursive: true, force: true });
  }
})();
