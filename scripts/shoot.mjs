#!/usr/bin/env node
import { createRequire } from 'node:module';
import path from 'node:path';

function printUsage() {
  console.error('用法: node shoot.mjs <url> <out.png> [--viewport 402x874] [--scheme light|dark] [--dpr 2] [--scroll ".sel:260"] [--wait 800] [--full]');
}

const argv = process.argv.slice(2);
if (argv.length < 2 || argv.includes('--help') || argv.includes('-h')) {
  printUsage();
  process.exit(argv.length < 2 ? 1 : 0);
}

const url = argv[0];
const out = argv[1];
let width = 402;
let height = 874;
let scheme = 'light';
let dpr = 2;
let scrollArg = '';
let waitMs = 800;
let fullPage = false;

for (let i = 2; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--viewport' && argv[i + 1]) {
    const m = /^(\d+)x(\d+)$/i.exec(argv[++i]);
    if (!m) { console.error('无效的 --viewport 格式，应为 WxH'); process.exit(1); }
    width = Number(m[1]);
    height = Number(m[2]);
  } else if (a === '--scheme' && argv[i + 1]) {
    scheme = argv[++i];
  } else if (a === '--dpr' && argv[i + 1]) {
    dpr = Number(argv[++i]) || 2;
  } else if (a === '--scroll' && argv[i + 1]) {
    scrollArg = argv[++i];
  } else if (a === '--wait' && argv[i + 1]) {
    waitMs = Number(argv[++i]) || 0;
  } else if (a === '--full') {
    fullPage = true;
  }
}

async function loadPlaywright() {
  try {
    return await import('playwright');
  } catch {
    try {
      const req = createRequire(path.join(process.cwd(), 'package.json'));
      return req('playwright');
    } catch {
      console.error('需要 playwright：在项目里 npm i -D playwright，或在已装 playwright 的目录下运行');
      process.exit(2);
    }
  }
}

const pw = await loadPlaywright();
const { chromium } = pw;

async function launchBrowser() {
  for (const channel of ['chrome', 'msedge', undefined]) {
    try {
      const opts = channel ? { channel } : {};
      return await chromium.launch(opts);
    } catch {
      // try next channel
    }
  }
  throw new Error('无法启动 Chromium / Chrome / Edge');
}

const browser = await launchBrowser();
try {
  const mobile = width < 500;
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: dpr,
    colorScheme: scheme === 'dark' ? 'dark' : 'light',
    isMobile: mobile,
    hasTouch: mobile
  });
  const page = await ctx.newPage();

  const errors = [];
  page.on('pageerror', (err) => {
    const msg = '[pageerror] ' + (err && err.message ? err.message : String(err));
    errors.push(msg);
    console.error(msg);
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const text = '[console.error] ' + msg.text();
      errors.push(text);
      console.error(text);
    }
  });

  await page.goto(url, { waitUntil: 'networkidle' });

  if (scrollArg) {
    const idx = scrollArg.lastIndexOf(':');
    const sel = idx > 0 ? scrollArg.slice(0, idx) : '';
    const y = idx > 0 ? Number(scrollArg.slice(idx + 1)) : Number(scrollArg);
    await page.evaluate(([s, pos]) => {
      if (!s || s === 'window') {
        window.scrollTo(0, pos);
      } else {
        const el = document.querySelector(s);
        if (el) el.scrollTop = pos;
      }
    }, [sel, y || 0]);
  }

  if (waitMs > 0) await page.waitForTimeout(waitMs);

  const info = await page.evaluate(() => ({
    supportsRefraction: window.LiquidGlass ? window.LiquidGlass.supportsRefraction : undefined,
    configRefraction: window.LiquidGlass && window.LiquidGlass.config ? window.LiquidGlass.config.refraction : undefined,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth
  }));

  console.log('supportsRefraction:', info.supportsRefraction, 'config.refraction:', info.configRefraction);
  if (info.scrollWidth > info.innerWidth) {
    console.warn(`横向溢出警告: scrollWidth (${info.scrollWidth}) > innerWidth (${info.innerWidth})`);
  }

  await page.screenshot({ path: out, fullPage });
  console.log('已保存截图:', out, `errors=${errors.length}`);
} finally {
  await browser.close();
}
