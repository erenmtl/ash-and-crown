#!/usr/bin/env node
'use strict';

/**
 * Copies ONLY production web runtime files into ./www for Capacitor iOS bundling.
 * Excludes scripts/, appstore/, ios-templates/, node_modules/, etc.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'www');

const INCLUDE = [
  'index.html',
  'manifest.json',
  'sw.js',
  'assets',
  'css',
  'js'
];

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

if (fs.existsSync(OUT)) {
  fs.rmSync(OUT, { recursive: true, force: true });
}
fs.mkdirSync(OUT, { recursive: true });

for (const item of INCLUDE) {
  const srcPath = path.join(ROOT, item);
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing required runtime item: ${item}`);
  }
  copyRecursive(srcPath, path.join(OUT, item));
}

// Sanity check: ensure no test scripts leaked into www/
if (fs.existsSync(path.join(OUT, 'scripts'))) {
  throw new Error('scripts/ must not be copied into www/');
}

console.log('Built clean production web bundle in ./www');
