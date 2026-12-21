#!/usr/bin/env node
'use strict';

/**
 * Captures real in-game UI screenshots via headless Microsoft Edge
 * and wraps them in App Store Connect 6.7" (1290x2796) promotional frames
 * for both Turkish (tr) and English (en).
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const WWW = path.join(ROOT, 'www');
const TMP = path.join(ROOT, '.tmp-screenshots');
const OUT_BASE = path.join(ROOT, 'appstore', 'screenshots');

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
if (!fs.existsSync(EDGE)) {
  throw new Error(`Microsoft Edge not found at ${EDGE}`);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

function startServer(dir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0];
      const filePath = path.join(dir, reqPath === '/' ? 'index.html' : reqPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, {
          'Content-Type': MIME[ext] || 'application/octet-stream',
          'Connection': 'close'
        });
        fs.createReadStream(filePath).pipe(res);
      } else {
        res.writeHead(404);
        res.end('Not found');
      }
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

function edgeScreenshot(url, outFile, width, height) {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  const prof = path.join(TMP, `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const args = [
    '--headless',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--hide-scrollbars',
    `--user-data-dir=${prof}`,
    `--window-size=${width},${height}`,
    '--force-device-scale-factor=1',
    `--screenshot=${outFile}`,
    url
  ];
  return new Promise((resolve, reject) => {
    const child = spawn(EDGE, args, { stdio: 'ignore' });
    const timer = setTimeout(() => {
      try { child.kill('SIGTERM'); } catch {}
      reject(new Error(`Edge screenshot timed out for ${url}`));
    }, 30000);
    child.on('exit', (code) => {
      clearTimeout(timer);
      try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
      if (code === 0 && fs.existsSync(outFile)) resolve();
      else reject(new Error(`Edge exited with ${code} for ${url}`));
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

function makeRichSave(lang) {
  const isTr = lang === 'tr';
  return {
    version: 5,
    gameMode: 'historical',
    alive: true,
    causeOfDeath: null,
    year: 1358,
    yearsSinceEvent: 0,
    actionsPerYear: 2,
    actionsRemaining: 2,
    kingdomId: 'rum_anatolia',
    region: 'Konya',
    birthSummary: { kingdomPct: 5, classPct: 75, combinedPct: 3.75 },
    seasonId: 'bountiful',
    war: { active: true, enemyKingdomId: 'byzantine', yearsRemaining: 2 },
    worldCrisis: { id: 'golden_age', yearsRemaining: 2 },
    dynasty: {
      generation: 2,
      totalYears: 74,
      peakGold: 640,
      deeds: ['career:sergeant', 'estate:tavern', 'estate:manor', 'title:baron', 'heirloom:ancestral_sword'],
      lineage: [
        {
          generation: 1,
          name: 'Alparslan Kayıoğlu',
          gender: 'M',
          titleId: 'knight',
          age: 67,
          peakGold: 310,
          deedsCount: 6,
          causeOfDeath: {
            tr: 'Uzun bir ömrün ardından uykunda huzur içinde hayata veda ettin.',
            en: 'You passed peacefully in your sleep after a long life.'
          },
          yearDied: 1336
        }
      ],
      heirlooms: ['ancestral_sword', 'signet_ring']
    },
    realm: {
      taxRate: 'medium',
      garrison: 'medium',
      unrest: 18,
      decreeCooldowns: {}
    },
    family: {
      surname: 'Kayıoğlu',
      wealthTier: 'Peasant',
      father: { roleKey: 'father', name: 'Alparslan Kayıoğlu', age: 67, professionKey: 'landed_knight', relationship: 88, alive: false },
      mother: { roleKey: 'mother', name: 'Selcan Kayıoğlu', age: 61, professionKey: 'weaver', relationship: 92, alive: true },
      spouse: { roleKey: 'spouse', name: 'Nilüfer Karamanlı', gender: 'F', age: 29, professionKey: 'draper', trait: 'Generous', relationship: 86, alive: true },
      children: [
        { id: 'ch-1', name: 'Orhan Kayıoğlu', gender: 'M', age: 8, trait: 'Brave', relationship: 90, alive: true },
        { id: 'ch-2', name: 'Ayşe Kayıoğlu', gender: 'F', age: 5, trait: 'Cunning', relationship: 88, alive: true }
      ],
      spouseCandidates: [],
      triedForChildThisYear: false
    },
    character: {
      name: 'Osman Kayıoğlu',
      gender: 'M',
      birthClass: 'Peasant',
      socialClass: 'Noble',
      titleId: 'baron',
      highestTitleId: 'baron',
      royalFavor: 64,
      alliances: 2,
      courtActionUsedThisYear: false,
      workedHardThisYear: false,
      age: 32,
      gold: 485,
      health: 88,
      happiness: 82,
      fame: 68,
      traits: ['Brave', 'Cunning', 'Generous'],
      afflictions: [],
      skills: { literacy: 44, combat: 58, craftsmanship: 32, stewardship: 48 },
      education: { activeId: null, yearsStudied: 0, completed: ['apprentice_blacksmith'] },
      career: { trackId: 'military_track', rankIndex: 2, yearsInRank: 3, totalYearsWorked: 14, effort: 78 },
      professionId: 'sergeant'
    },
    estates: [
      { uid: 'e-1', typeId: 'tavern', condition: 88 },
      { uid: 'e-2', typeId: 'manor', condition: 94 }
    ],
    activeEventId: null,
    recentEventIds: [],
    seenEventIds: [],
    log: [
      {
        id: 'l-1',
        year: 1356,
        age: 30,
        icon: '👑',
        text: isTr
          ? 'Hükümdar dilekçeni kabul etti! Artık Subaşı unvanını taşıyorsun.'
          : 'The monarch granted your petition! You now bear the title of Subashi.',
        effects: { gold: -180, fame: 6, happiness: 10 },
        tone: 'fame'
      },
      {
        id: 'l-2',
        year: 1357,
        age: 31,
        icon: '⚔️',
        text: isTr
          ? 'Cephede destansı bir zafer kazandın! Ganimet ve yüksek şöhret elde ettin.'
          : 'You led a heroic charge to victory, earning plunder and great renown.',
        effects: { gold: 45, fame: 18, royalFavor: 16 },
        tone: 'fame'
      },
      {
        id: 'l-3',
        year: 1358,
        age: 32,
        icon: '✨',
        text: isTr
          ? 'Altın Çağ başladı! Ticaret kârları ve mülk gelirleri %25 arttı.'
          : 'A Golden Age has begun! Wages and trade profits rose by 25%.',
        effects: { happiness: 6 },
        tone: 'good'
      }
    ]
  };
}

function buildWrapperPage(gameUrl, saveObj, lang, viewMode, activeEventId) {
  const state = JSON.parse(JSON.stringify(saveObj));
  state.activeEventId = activeEventId || null;
  const serialized = JSON.stringify(state).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><style>html,body{margin:0;padding:0;overflow:hidden;background:#14110f;}iframe{display:block;border:0;width:430px;height:932px;overflow:hidden;}</style></head>
<body>
  <script>
    localStorage.setItem('ash_and_crown_lang_v1', ${JSON.stringify(lang)});
    localStorage.setItem('ash_and_crown_save_v5', JSON.stringify(${serialized}));
    localStorage.setItem('ash_and_crown_achievements_v1', JSON.stringify(['first_gold','landowner','grand_estate','noble_blood','war_hero']));
    localStorage.setItem('ash_and_crown_muted_v1', '1');
  </script>
  <iframe id="g" src="${gameUrl}"></iframe>
  <script>
    const f = document.getElementById('g');
    f.addEventListener('load', () => {
      const doc = f.contentDocument;
      if (!doc) return;
      const mode = ${JSON.stringify(viewMode)};
      if (mode !== 'menu') {
        const cont = doc.getElementById('btn-menu-continue');
        if (cont) cont.click();
        const pauseBtn = doc.getElementById('btn-play-pause');
        if (pauseBtn && doc.getElementById('play-pause-icon')?.textContent === '⏸') {
          pauseBtn.click();
        }
        if (mode === 'estates') {
          doc.querySelector('.nav-item[data-tab="estates"]')?.click();
        } else if (mode === 'court') {
          doc.querySelector('.nav-item[data-tab="character"]')?.click();
        }
      }
    });
  </script>
</body>
</html>`;
}

function buildPromoFrameHtml(rawImgPath, eyebrow, headline, subline) {
  const b64 = fs.readFileSync(rawImgPath).toString('base64');
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1290px;
    height: 2796px;
    overflow: hidden;
    background:
      radial-gradient(circle at 50% 10%, rgba(212, 168, 79, 0.24), transparent 44%),
      linear-gradient(180deg, #1b1611 0%, #0e0c0a 100%);
    font-family: "Palatino Linotype", "Book Antiqua", Georgia, serif;
    color: #e9dec9;
  }
  .canvas {
    width: 1290px;
    height: 2796px;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 132px 72px 84px;
    justify-content: space-between;
  }
  .header {
    text-align: center;
    max-width: 1120px;
  }
  .eyebrow {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    font-size: 32px;
    font-weight: 800;
    letter-spacing: 0.22em;
    color: #d4a84f;
    text-transform: uppercase;
    margin-bottom: 24px;
  }
  h1 {
    font-size: 86px;
    line-height: 1.08;
    font-weight: 700;
    color: #f3e8d2;
    text-shadow: 0 6px 24px rgba(0, 0, 0, 0.65);
    margin-bottom: 24px;
  }
  .sub {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    font-size: 40px;
    line-height: 1.32;
    color: #bba98c;
  }
  .phone-frame {
    width: 960px;
    height: 2040px;
    border-radius: 96px;
    padding: 24px;
    background: linear-gradient(180deg, #4b3d2c 0%, #241d16 40%, #3a2e20 100%);
    box-shadow:
      0 42px 110px rgba(0, 0, 0, 0.8),
      0 0 0 2px rgba(212, 168, 79, 0.55),
      inset 0 2px 6px rgba(255, 232, 182, 0.35);
    position: relative;
  }
  .phone-screen {
    width: 100%;
    height: 100%;
    border-radius: 74px;
    overflow: hidden;
    background: #14110f;
    border: 2px solid #120e0b;
    position: relative;
  }
  .phone-screen img {
    position: absolute;
    top: 0;
    left: 0;
    width: ${Math.round(912 * (520 / 430))}px;
    height: 1992px;
    display: block;
  }
</style>
</head>
<body>
  <div class="canvas">
    <div class="header">
      <div class="eyebrow">${eyebrow}</div>
      <h1>${headline}</h1>
      <p class="sub">${subline}</p>
    </div>
    <div class="phone-frame">
      <div class="phone-screen">
        <img src="data:image/png;base64,${b64}" alt="" />
      </div>
    </div>
  </div>
</body>
</html>`;
}

const SLIDES = {
  tr: [
    {
      file: '01-menu-1290x2796.png',
      view: 'menu',
      eventId: null,
      eyebrow: 'KÜL VE TAÇ GÜNLÜKLERİ',
      headline: 'Köylüden Hükümdara\nOrta Çağ Yolculuğu',
      subline: 'Tarihsel doğum oranları, 13 krallık ve nesiller boyu süren hanedan.'
    },
    {
      file: '02-chronicle-1290x2796.png',
      view: 'chronicle',
      eventId: 'kingdom_war_campaign',
      eyebrow: 'KADER & KARARLAR',
      headline: 'Her Seçimin Bir Bedeli,\nHer Yılın Bir Hikâyesi',
      subline: 'Savaşlar, krizler, salgınlar ve özelliğine özel gizli seçenekler.'
    },
    {
      file: '03-estates-1290x2796.png',
      view: 'estates',
      eventId: null,
      eyebrow: 'MÜLKLER & YADİGÂRLAR',
      headline: 'Topraklarını Büyüt,\nMirası Varislerine Devret',
      subline: 'Tarla, han, değirmen, malikâne ve kale işlet; hane yadigârları edin.'
    },
    {
      file: '04-court-1290x2796.png',
      view: 'court',
      eventId: null,
      eyebrow: 'SARAY & YÖNETİM',
      headline: 'Tahta Yüksel ve\nDiyarını Yönet',
      subline: 'Vergi oranı, garnizon, fermanlar, ittifaklar ve saray entrikaları.'
    }
  ],
  en: [
    {
      file: '01-menu-1290x2796.png',
      view: 'menu',
      eventId: null,
      eyebrow: 'ASH & CROWN',
      headline: 'Rise From Peasant\nto Sovereign',
      subline: 'Historically weighted births across 13 realms and generations.'
    },
    {
      file: '02-chronicle-1290x2796.png',
      view: 'chronicle',
      eventId: 'kingdom_war_campaign',
      eyebrow: 'FATE & DECISIONS',
      headline: 'Every Choice Echoes\nThrough History',
      subline: 'Wars, plagues, crises, and trait-gated options shape your fate.'
    },
    {
      file: '03-estates-1290x2796.png',
      view: 'estates',
      eventId: null,
      eyebrow: 'ESTATES & HEIRLOOMS',
      headline: 'Build Wealth and\nPass It to Your Heir',
      subline: 'Own fields, taverns, manors, castles, and priceless family relics.'
    },
    {
      file: '04-court-1290x2796.png',
      view: 'court',
      eventId: null,
      eyebrow: 'COURT & GOVERNANCE',
      headline: 'Claim the Throne &\nRule the Realm',
      subline: 'Manage taxes, garrisons, decrees, alliances, and court intrigue.'
    }
  ]
};

(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const { server, port } = await startServer(WWW);
  const gameUrl = `http://127.0.0.1:${port}/index.html`;

  try {
    for (const lang of ['tr', 'en']) {
      const saveObj = makeRichSave(lang);
      for (const slide of SLIDES[lang]) {
        const wrapperPath = path.join(TMP, `wrap-${lang}-${slide.view}.html`);
        const rawShot = path.join(TMP, `raw-${lang}-${slide.view}.png`);
        const promoPath = path.join(TMP, `promo-${lang}-${slide.view}.html`);
        const finalShot = path.join(OUT_BASE, lang, slide.file);

        fs.writeFileSync(wrapperPath, buildWrapperPage(gameUrl, saveObj, lang, slide.view, slide.eventId), 'utf8');
        const wrapperUrl = `http://127.0.0.1:${port}/../.tmp-screenshots/${path.basename(wrapperPath)}`;
        // Serve wrapper via file:// wouldn't share origin with localhost localStorage,
        // so write temporarily into WWW during capture and clean up immediately after.
        const tempInWww = path.join(WWW, `_cap_${lang}_${slide.view}.html`);
        fs.writeFileSync(tempInWww, buildWrapperPage('./index.html', saveObj, lang, slide.view, slide.eventId), 'utf8');
        try {
          await edgeScreenshot(`http://127.0.0.1:${port}/_cap_${lang}_${slide.view}.html`, rawShot, 520, 932);
        } finally {
          fs.unlinkSync(tempInWww);
        }

        const html = buildPromoFrameHtml(
          rawShot,
          slide.eyebrow,
          slide.headline.replace(/\n/g, '<br/>'),
          slide.subline
        );
        fs.writeFileSync(promoPath, html, 'utf8');
        const promoUrl = `file:///${promoPath.replace(/\\/g, '/')}`;
        await edgeScreenshot(promoUrl, finalShot, 1290, 2796);
        console.log(`Saved ${path.relative(ROOT, finalShot)} (${fs.statSync(finalShot).size} bytes)`);
      }
    }
  } finally {
    server.close();
    fs.rmSync(TMP, { recursive: true, force: true });
  }
})();
