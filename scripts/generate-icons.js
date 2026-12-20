#!/usr/bin/env node
'use strict';

/**
 * Zero-dependency PNG generator for Ash & Crown app icons & splash screen.
 * Generates opaque RGB PNGs (required by Apple App Store for 1024x1024 icons).
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const OUT_DIR = path.resolve(__dirname, '..', 'assets');
fs.mkdirSync(OUT_DIR, { recursive: true });

// CRC32 table for PNG chunks
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const crcVal = crc32(Buffer.concat([typeBuf, data]));
  crcBuf.writeUInt32BE(crcVal, 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function writeRgbPng(filePath, width, height, pixelFn) {
  const rowSize = 1 + width * 3;
  const raw = Buffer.alloc(rowSize * height);

  for (let y = 0; y < height; y += 1) {
    const rowStart = y * rowSize;
    raw[rowStart] = 0;
    for (let x = 0; x < width; x += 1) {
      const [r, g, b] = pixelFn(x, y, width, height);
      const idx = rowStart + 1 + x * 3;
      raw[idx] = Math.max(0, Math.min(255, Math.round(r)));
      raw[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      raw[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2; // RGB opaque (no alpha — App Store compliant)
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw, { level: 6 });
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const png = Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0))
  ]);

  fs.writeFileSync(filePath, png);
  console.log(`Generated ${path.relative(process.cwd(), filePath)} (${width}x${height}, ${png.length} bytes)`);
}

function mix(c1, c2, t) {
  const k = Math.max(0, Math.min(1, t));
  return [
    c1[0] + (c2[0] - c1[0]) * k,
    c1[1] + (c2[1] - c1[1]) * k,
    c1[2] + (c2[2] - c1[2]) * k
  ];
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function distToSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const c1 = wx * vx + wy * vy;
  if (c1 <= 0) return Math.hypot(px - ax, py - ay);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - bx, py - by);
  const b = c1 / c2;
  return Math.hypot(px - (ax + b * vx), py - (ay + b * vy));
}

function shieldSignedDist(nx, ny) {
  const ax = Math.abs(nx);
  const topY = -0.19;
  const midY = 0.06;
  const botY = 0.39;
  const hw = 0.27;

  // Distance to inside of shield (negative inside, positive outside)
  let dx = ax - hw;
  if (ny > midY) {
    const t = Math.min(1.5, (ny - midY) / (botY - midY));
    const curveW = hw * Math.pow(Math.max(0, 1 - t * t), 0.72);
    dx = ax - curveW;
  }
  const dyTop = topY - ny;
  const dyBot = ny - botY;
  return Math.max(dx, dyTop, dyBot);
}

function pointInPolygon(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0], yi = pts[i][1];
    const xj = pts[j][0], yj = pts[j][1];
    const intersect = ((yi > y) !== (yj > y))
      && (x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

const CROWN_PTS = [
  [-0.20, -0.25],
  [-0.24, -0.40],
  [-0.10, -0.32],
  [0.0, -0.44],
  [0.10, -0.32],
  [0.24, -0.40],
  [0.20, -0.25]
];

const BG_DARK = [18, 15, 13];
const BG_GLOW = [54, 41, 27];
const SHIELD_TOP = [52, 40, 29];
const SHIELD_BOT = [28, 22, 16];
const GOLD_LIGHT = [245, 214, 138];
const GOLD_MID = [212, 168, 79];
const GOLD_DEEP = [138, 99, 36];

function renderIconPixel(x, y, w, h) {
  const nx = (x + 0.5) / w - 0.5;
  const ny = (y + 0.5) / h - 0.5;
  const r = Math.hypot(nx, ny);

  // Smooth warm radial background
  let col = mix(BG_GLOW, BG_DARK, Math.min(1, r / 0.56));

  // Decorative outer ring
  const ring = Math.abs(r - 0.435);
  if (ring < 0.012) {
    col = mix(col, GOLD_MID, 0.28 * (1 - ring / 0.012));
  }

  // Soft gold aura behind emblem
  if (r < 0.37) {
    col = mix(col, [86, 63, 32], 0.28 * (1 - r / 0.37));
  }

  // Shield shape with continuous gold bevel border
  const sd = shieldSignedDist(nx, ny);
  if (sd <= 0.012) {
    const aa = 1 - smoothstep(-0.002, 0.006, sd);
    const vGrad = Math.max(0, Math.min(1, (ny + 0.19) / 0.58));
    let sc = mix(SHIELD_TOP, SHIELD_BOT, vGrad);

    if (sd > -0.026) {
      const bGrad = Math.max(0, Math.min(1, (ny + 0.19) / 0.58));
      const goldColor = mix(GOLD_LIGHT, GOLD_DEEP, bGrad * 0.72);
      const innerShadow = smoothstep(-0.026, -0.018, sd);
      sc = mix(GOLD_DEEP, goldColor, innerShadow);
    } else if (sd > -0.036) {
      sc = mix(sc, [12, 9, 7], 0.45 * (1 - Math.abs(sd + 0.031) / 0.005));
    }
    col = mix(col, sc, aa);
  }

  // Centered upright medieval sword inside shield
  const bladeTop = -0.115;
  const bladeTip = 0.28;
  const guardY = -0.035;
  const pommelY = -0.145;

  // Blade (tapered diamond profile)
  if (ny >= guardY && ny <= bladeTip) {
    const bt = (ny - guardY) / (bladeTip - guardY);
    const halfBlade = bt < 0.8 ? 0.024 * (1 - bt * 0.25) : 0.019 * (1 - (bt - 0.8) / 0.2);
    if (Math.abs(nx) <= halfBlade) {
      const bladeCol = nx < 0 ? GOLD_LIGHT : GOLD_MID;
      col = mix(bladeCol, GOLD_DEEP, bt * 0.35);
    }
  }

  // Grip
  if (ny >= pommelY + 0.015 && ny <= guardY) {
    if (Math.abs(nx) <= 0.014) {
      col = nx < 0 ? [120, 86, 46] : [80, 56, 30];
    }
  }

  // Crossguard
  const dGuard = distToSegment(nx, ny, -0.105, guardY, 0.105, guardY);
  if (dGuard < 0.018) {
    col = dGuard < 0.012 ? GOLD_LIGHT : GOLD_DEEP;
  }

  // Pommel gem
  const dPom = Math.hypot(nx, ny - pommelY);
  if (dPom < 0.028) {
    col = dPom < 0.018 ? GOLD_LIGHT : GOLD_DEEP;
  }

  // Crown above shield
  if (pointInPolygon(nx, ny, CROWN_PTS)) {
    const ct = Math.max(0, Math.min(1, (ny + 0.44) / 0.19));
    col = mix(GOLD_LIGHT, GOLD_MID, ct);
    // Subtle dark jewel accents on crown band
    if (ny > -0.295 && ny < -0.265) {
      if (Math.abs(nx) < 0.018 || Math.abs(Math.abs(nx) - 0.11) < 0.014) {
        col = [165, 58, 52];
      }
    }
  }

  return col;
}

const sizes = [1024, 512, 192, 180];
for (const sz of sizes) {
  const name = sz === 1024 ? 'icon-1024.png' : `icon-${sz}.png`;
  writeRgbPng(path.join(OUT_DIR, name), sz, sz, renderIconPixel);
}

writeRgbPng(path.join(OUT_DIR, 'splash.png'), 1080, 1920, (x, y, w, h) => {
  const minSide = Math.min(w, h) * 0.42;
  const cx = w / 2;
  const cy = h / 2;
  const lx = x - (cx - minSide / 2);
  const ly = y - (cy - minSide / 2);
  if (lx >= 0 && lx < minSide && ly >= 0 && ly < minSide) {
    return renderIconPixel(lx, ly, minSide, minSide);
  }
  const r = Math.hypot((x - cx) / (w * 0.65), (y - cy) / (h * 0.55));
  return mix(BG_GLOW, BG_DARK, Math.min(1, r));
});
