/**
 * 主题切换按钮的 CDP 行为测试（无第三方依赖，使用 Node 内置 fetch/WebSocket）
 * - 启动 headless Chrome，连上 DevTools 协议
 * - 用真实鼠标事件点击 sun/moon 开关，逐帧采样 <html> class / 遮罩 / checkbox 状态
 * - 关键帧截图，收集 console / 异常
 */
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const URL_ = "http://127.0.0.1:3000/";
const OUT = path.resolve(".tmp-theme-test");
const SHOTS = path.join(OUT, "shots");
const PROFILE = path.join(OUT, "chrome-profile");
rmSync(PROFILE, { recursive: true, force: true });
mkdirSync(SHOTS, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-extensions",
    "--disable-background-networking",
    "--force-device-scale-factor=1",
    "--window-size=1440,900",
    "--remote-debugging-port=9222",
    `--user-data-dir=${PROFILE}`,
    URL_,
  ],
  { stdio: "ignore" }
);

let ws;
let nextId = 1;
const pending = new Map();
const consoleLog = [];
const exceptions = [];

function send(method, params = {}) {
  const id = nextId++;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

async function waitPage() {
  for (let i = 0; i < 200; i++) {
    try {
      const r = await fetch("http://127.0.0.1:9222/json/list");
      const list = await r.json();
      const page = list.find((t) => t.type === "page");
      if (page) return page;
    } catch {
      /* not up yet */
    }
    await sleep(250);
  }
  throw new Error("Chrome CDP endpoint not ready");
}

async function evaluate(expression, opts = {}) {
  const res = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
    userGesture: true,
    ...opts,
  });
  if (res.exceptionDetails) {
    return { __error: res.exceptionDetails.exception?.description || "eval error" };
  }
  return res.result?.value;
}

async function waitForToggle() {
  for (let i = 0; i < 300; i++) {
    const ok = await evaluate("!!document.querySelector('.theme-switch')");
    if (ok === true) return true;
    await sleep(300);
  }
  throw new Error("toggle never appeared");
}

async function shot(name) {
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(path.join(SHOTS, name + ".png"), Buffer.from(data, "base64"));
}

async function mouseClick(x, y) {
  await send("Input.dispatchMouseEvent", {
    type: "mouseMoved",
    x,
    y,
    button: "none",
    clickCount: 0,
  });
  await send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    x,
    y,
    button: "left",
    buttons: 1,
    clickCount: 1,
  });
  await send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    x,
    y,
    button: "left",
    buttons: 0,
    clickCount: 1,
  });
}

/** 记录点击前后逐帧状态 */
const FRAME_RECORDER = (opts) => `(async () => {
  const o = ${JSON.stringify(opts)};
  const t0 = performance.now();
  const frames = [];
  const checked = () => document.querySelector('.theme-switch__input')?.checked;
  const overlays = () => [...document.body.children].filter(e => e.getAttribute('aria-hidden') === 'true' && e.tagName === 'DIV');
  const rec = () => {
    const ov = overlays();
    frames.push({
      t: Math.round(performance.now() - t0),
      dark: document.documentElement.classList.contains('dark'),
      cs: document.documentElement.style.colorScheme,
      checked: checked(),
      overlays: ov.length,
      clip: ov.length ? getComputedStyle(ov[0]).clipPath : null,
      bg: getComputedStyle(document.body).backgroundColor,
    });
  };
  const loop = () => {
    rec();
    if (performance.now() - t0 < o.duration) requestAnimationFrame(loop);
    else window.__frames = frames;
  };
  const cx = window.__clickX, cy = window.__clickY;
  if (o.dispatchClick) {
    // 用真实的 pointer/mouse 事件序列点击，尽量贴近用户操作
    const el = document.elementFromPoint(cx, cy);
    window.__hit = el ? (el.className || el.tagName) : 'none';
    const base = { bubbles: true, cancelable: true, clientX: cx, clientY: cy, view: window };
    const target = el || document.body;
    target.dispatchEvent(new PointerEvent('pointerdown', { ...base, pointerId: 1, isPrimary: true, button: 0, buttons: 1 }));
    target.dispatchEvent(new MouseEvent('mousedown', { ...base, button: 0, buttons: 1 }));
    target.dispatchEvent(new PointerEvent('pointerup', { ...base, pointerId: 1, isPrimary: true, button: 0, buttons: 0 }));
    target.dispatchEvent(new MouseEvent('mouseup', { ...base, button: 0, buttons: 0 }));
    target.dispatchEvent(new MouseEvent('click', { ...base, button: 0, buttons: 0 }));
  }
  loop();
  await new Promise(r => setTimeout(r, o.duration + 120));
  return { frames: window.__frames, hit: window.__hit ?? null };
})()`;

function summarize(frames) {
  // 只压出行差分界点，便于阅读
  const out = [];
  let prev = "";
  for (const f of frames) {
    const key = [f.dark, f.cs, f.checked, f.overlays].join("|");
    if (key !== prev) {
      out.push(f);
      prev = key;
    }
  }
  return out;
}

async function clickAt(x, y) {
  await evaluate(`window.__clickX=${x}; window.__clickY=${y}; true;`);
  return evaluate(FRAME_RECORDER({ dispatchClick: true, duration: 1000 }));
}

async function main() {
  const page = await waitPage();
  ws = new WebSocket(page.webSocketDebuggerUrl);
  ws.addEventListener("message", (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
      return;
    }
    if (msg.method === "Runtime.consoleAPICalled") {
      consoleLog.push({
        type: msg.params.type,
        args: msg.params.args.map((a) => a.value ?? a.description ?? a.type).join(" "),
      });
    }
    if (msg.method === "Runtime.exceptionThrown") {
      exceptions.push(msg.params.exceptionDetails?.exception?.description || "exception");
    }
    if (msg.method === "Log.entryAdded") {
      const e = msg.params.entry;
      if (e.level === "error" || e.level === "warning") consoleLog.push({ type: "log:" + e.level, args: e.text });
    }
  });
  await new Promise((res, rej) => {
    ws.addEventListener("open", res);
    ws.addEventListener("error", rej);
  });

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Log.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });

  await waitForToggle();
  await sleep(600);

  const report = {};

  // 0. 初始状态 + 命中测试
  report.initial = await evaluate(`(() => {
    const r = document.querySelector('.theme-switch').getBoundingClientRect();
    const cx = r.left + r.width/2, cy = r.top + r.height/2;
    const el = document.elementFromPoint(cx, cy);
    const rootStyles = getComputedStyle(document.documentElement);
    return {
      dark: document.documentElement.classList.contains('dark'),
      stored: localStorage.getItem('theme'),
      resolvedGuess: matchMedia('(prefers-color-scheme: dark)').matches ? 'system-dark' : 'system-light',
      checked: document.querySelector('.theme-switch__input').checked,
      rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
      hitChain: (() => { const out=[]; let n=el; while(n && out.length<5){ out.push(n.tagName+'.'+(typeof n.className==='string'?n.className.split(' ').slice(0,2).join('.'):'')); n=n.parentElement; } return out; })(),
      hitInsideToggle: !!el?.closest('.theme-switch'),
      colorScheme: rootStyles.colorScheme,
      bodyBg: getComputedStyle(document.body).backgroundColor,
      vh: innerHeight, vw: innerWidth,
    };
  })()`);
  await shot("01-initial");

  const r = report.initial.rect;
  const cx = Math.round(r.x + r.w / 2);
  const cy = Math.round(r.y + r.h / 2);
  report.clickPoint = { cx, cy };

  // 1. 亮 -> 暗：真实鼠标事件点击
  await mouseClick(cx, cy);
  let res = await evaluate(FRAME_RECORDER({ dispatchClick: false, duration: 900 }));
  report.lightToDark = summarize(res.frames || []);
  await shot("02-after-dark");
  await sleep(400);
  report.afterDark = await evaluate(`({ dark: document.documentElement.classList.contains('dark'), stored: localStorage.getItem('theme'), checked: document.querySelector('.theme-switch__input').checked, bg: getComputedStyle(document.body).backgroundColor })`);

  // 2. 暗 -> 亮：再点一次
  await mouseClick(cx, cy);
  res = await evaluate(FRAME_RECORDER({ dispatchClick: false, duration: 900 }));
  report.darkToLight = summarize(res.frames || []);
  await shot("03-after-light");
  await sleep(400);
  report.afterLight = await evaluate(`({ dark: document.documentElement.classList.contains('dark'), stored: localStorage.getItem('theme'), checked: document.querySelector('.theme-switch__input').checked, bg: getComputedStyle(document.body).backgroundColor })`);

  // 3. 快速连点两次（动画进行中再点一次）
  await mouseClick(cx, cy);
  await sleep(140);
  await mouseClick(cx, cy);
  await sleep(900);
  report.doubleClick = await evaluate(`({ dark: document.documentElement.classList.contains('dark'), stored: localStorage.getItem('theme'), checked: document.querySelector('.theme-switch__input').checked, overlays: [...document.body.children].filter(e=>e.getAttribute('aria-hidden')==='true').length })`);

  // 4. 减少动态偏好：应立即切换
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await sleep(120);
  await mouseClick(cx, cy);
  await sleep(120);
  report.reducedMotion = await evaluate(`({ dark: document.documentElement.classList.contains('dark'), stored: localStorage.getItem('theme'), checked: document.querySelector('.theme-switch__input').checked, overlays: [...document.body.children].filter(e=>e.getAttribute('aria-hidden')==='true').length })`);
  await send("Emulation.setEmulatedMedia", { features: [] });

  // 5. 键盘可达性：Tab 能否聚焦 + Space 切换
  report.keyboard = await evaluate(`(() => {
    const input = document.querySelector('.theme-switch__input');
    input.focus();
    return { focused: document.activeElement === input, tabIndex: input.tabIndex, outline: getComputedStyle(document.querySelector('.theme-switch__slider')).outlineStyle };
  })()`);

  report.console = consoleLog.slice(0, 40);
  report.exceptions = exceptions.slice(0, 10);

  writeFileSync(path.join(OUT, "report.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}

main()
  .catch((e) => {
    console.error("TEST_ERROR", e);
    process.exitCode = 1;
  })
  .finally(async () => {
    try {
      ws?.close();
    } catch {}
    chrome.kill();
    await sleep(300);
  });
