const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const fileUrl = 'file:///D:/Swata/Cursor%20projects/HR/index.html';
const profile = path.join(__dirname, '..', '.chrome-profile');
const shots = path.join(__dirname, '..', '.verify-shots');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

function sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }

function cdp(ws) {
  let nextId = 0;
  const pending = new Map();
  const ready = new Promise((resolve, reject) => {
    ws.addEventListener('open', () => resolve());
    ws.addEventListener('error', (error) => reject(error));
  });
  ws.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(JSON.stringify(message.error)));
      else resolve(message.result || {});
    }
  });
  return {
    ready,
    send(method, params = {}, sessionId) {
      const id = ++nextId;
      const result = new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
      ws.send(JSON.stringify({ id, method, params, sessionId }));
      return result;
    }
  };
}

async function main() {
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch (error) { /* Chrome may still be releasing the profile. */ }
  fs.mkdirSync(shots, { recursive: true });
  const chrome = spawn(chromePath, [
    '--headless=new', '--disable-gpu', '--remote-debugging-port=9225',
    `--user-data-dir=${profile}`, '--allow-file-access-from-files', 'about:blank'
  ], { stdio: 'ignore' });
  try {
    let version = null;
    const started = Date.now();
    while (!version && Date.now() - started < 15000) {
      try {
        const res = await fetch('http://127.0.0.1:9225/json/version');
        if (res.ok) version = await res.json();
      } catch { await sleep(200); }
    }
    if (!version) throw new Error('chrome did not start');
    const ws = new WebSocket(version.webSocketDebuggerUrl);
    const client = cdp(ws);
    await client.ready;
    const { send } = client;
    const context = await send('Target.createBrowserContext');
    const created = await send('Target.createTarget', { url: 'about:blank', browserContextId: context.browserContextId });
    const attached = await send('Target.attachToTarget', { targetId: created.targetId, flatten: true });
    const sessionId = attached.sessionId;
    await send('Page.enable', {}, sessionId);
    await send('Runtime.enable', {}, sessionId);
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }, sessionId);
    await send('Page.navigate', { url: fileUrl }, sessionId);
    const startedWait = Date.now();
    let ready = '';
    while (!ready && Date.now() - startedWait < 10000) {
      const result = await send('Runtime.evaluate', { expression: "document.body && document.body.innerText.includes('Candidate seeking job') && document.body.innerText.includes('Hiring manager looking out for candidates') ? 'yes' : ''", returnByValue: true }, sessionId);
      ready = result.result && result.result.value;
      if (!ready) await sleep(150);
    }
    if (!ready) throw new Error('landing not ready');
    const gate = await send('Runtime.evaluate', {
      expression: `JSON.stringify((() => { const shell = document.querySelector('.talk-stage'); const cards = document.querySelector('.talk-choices'); if (!shell || !cards) return null; const shellRect = shell.getBoundingClientRect(); const cardRect = cards.getBoundingClientRect(); return { shellWidth: Math.round(shellRect.width), cardWidth: Math.round(cardRect.width), cards: cards.children.length, stacked: getComputedStyle(cards).flexDirection === 'column' }; })())`,
      returnByValue: true
    }, sessionId);
    const metrics = JSON.parse(gate.result.value);
    if (!metrics || metrics.cards !== 3) throw new Error(`landing gate invalid ${gate.result.value}`);
    if (metrics.shellWidth > 420) throw new Error(`gate too wide ${gate.result.value}`);
    const image = await send('Page.captureScreenshot', { format: 'png' }, sessionId);
    fs.writeFileSync(path.join(shots, 'mobile-landing.png'), Buffer.from(image.data, 'base64'));
    await send('Runtime.evaluate', { expression: "document.querySelector('[data-cta=candidate]').click(); true", returnByValue: true }, sessionId);
    await sleep(200);
    await send('Runtime.evaluate', { expression: "document.querySelector('[data-cta=signin]').click(); true", returnByValue: true }, sessionId);
    await sleep(300);
    await send('Runtime.evaluate', { expression: "document.querySelector('[name=username]').value='arjun.mehta'; document.querySelector('[name=password]').value='candidate123'; document.querySelector('form').requestSubmit(); true", returnByValue: true }, sessionId);
    const startedHome = Date.now();
    let home = '';
    while (!home && Date.now() - startedHome < 8000) {
      const result = await send('Runtime.evaluate', { expression: "document.querySelector('[data-screen=candidate-home]') ? 'yes' : ''", returnByValue: true }, sessionId);
      home = result.result && result.result.value;
      if (!home) await sleep(150);
    }
    if (!home) throw new Error('candidate home missing on mobile');
    const menu = await send('Runtime.evaluate', {
      expression: `JSON.stringify((() => { const menu = document.querySelector('.menu'); const side = document.querySelector('.sidebar'); const style = getComputedStyle(menu); const sideStyle = getComputedStyle(side); return { menu: style.display, side: sideStyle.transform }; })())`,
      returnByValue: true
    }, sessionId);
    const nav = JSON.parse(menu.result.value);
    if (nav.menu === 'none') throw new Error(`menu hidden ${menu.result.value}`);
    const shot = await send('Page.captureScreenshot', { format: 'png' }, sessionId);
    fs.writeFileSync(path.join(shots, 'mobile-candidate.png'), Buffer.from(shot.data, 'base64'));
    console.log('Mobile checks passed.', JSON.stringify({ metrics, nav }));
    ws.close();
  } finally {
    await new Promise((resolve) => {
      const killer = spawn('taskkill', ['/PID', String(chrome.pid), '/T', '/F'], { stdio: 'ignore' });
      killer.on('exit', () => resolve());
      killer.on('error', () => resolve());
    });
    await sleep(300);
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch (error) { /* Chrome may still be releasing the profile. */ }
  }
}

main().catch((error) => { console.error(error); process.exit(1); });
