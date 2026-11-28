const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const fileUrl = 'file:///D:/Swata/Cursor%20projects/HR/index.html';
const profile = path.join(__dirname, '..', '.chrome-profile');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const secrets = ['Meera Iyer', 'meera.iyer@example.com', '9845011122', 'People and Credit Risk'];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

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

async function waitFor(send, sessionId, expression) {
  const started = Date.now();
  while (Date.now() - started < 10000) {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true }, sessionId);
    if (result.result && result.result.value) return result.result.value;
    await sleep(150);
  }
  const body = await send('Runtime.evaluate', {
    expression: 'document.body ? document.body.innerText.slice(0, 500) : "no body"',
    returnByValue: true
  }, sessionId);
  throw new Error(`timeout\n${body.result && body.result.value}`);
}

async function main() {
  fs.rmSync(profile, { recursive: true, force: true });
  const chrome = spawn(chromePath, [
    '--headless=new', '--disable-gpu', '--remote-debugging-port=9224',
    `--user-data-dir=${profile}`, '--allow-file-access-from-files', 'about:blank'
  ], { stdio: 'ignore' });
  try {
    let version = null;
    const started = Date.now();
    while (!version && Date.now() - started < 15000) {
      try {
        const res = await fetch('http://127.0.0.1:9224/json/version');
        if (res.ok) version = await res.json();
      } catch {
        await sleep(200);
      }
    }
    assert(version, 'chrome did not start');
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
    await send('Page.navigate', { url: fileUrl }, sessionId);
    await waitFor(send, sessionId, "document.querySelectorAll('.door').length === 3");
    await send('Runtime.evaluate', {
      expression: "document.querySelector('.door-admin').click()",
      returnByValue: true
    }, sessionId);
    const adminLogin = await waitFor(send, sessionId, "document.body.innerText.includes('admin123') ? document.body.innerText : ''");
    assert(adminLogin.includes('admin'), 'admin login missing');
    await send('Runtime.evaluate', {
      expression: "document.querySelector('[name=username]').value='admin'; document.querySelector('[name=password]').value='admin123'; document.querySelector('form').requestSubmit(); true",
      returnByValue: true
    }, sessionId);
    const adminHome = await waitFor(send, sessionId, "document.body.innerText.includes('9845011122') ? document.body.innerText : ''");
    for (const secret of secrets) assert(adminHome.includes(secret), `admin missing ${secret}`);
    assert(adminHome.includes('Arjun Mehta'), 'admin missing candidates');
    await send('Runtime.evaluate', { expression: "document.querySelector('[data-go=logout]').click()", returnByValue: true }, sessionId);
    await waitFor(send, sessionId, "document.querySelectorAll('.door').length === 3 ? 'doors' : ''");
    await send('Runtime.evaluate', { expression: "document.querySelector('.door-candidate').click()", returnByValue: true }, sessionId);
    await waitFor(send, sessionId, "document.querySelector('[name=username]') ? 'form' : ''");
    await send('Runtime.evaluate', {
      expression: "document.querySelector('[name=username]').value='arjun.mehta'; document.querySelector('[name=password]').value='candidate123'; document.querySelector('form').requestSubmit(); true",
      returnByValue: true
    }, sessionId);
    const candidate = await waitFor(send, sessionId, "document.body.innerText.includes('Open roles') ? document.body.innerText : ''");
    for (const secret of secrets) assert(!candidate.includes(secret), `candidate leaked ${secret}`);
    await send('Runtime.evaluate', { expression: "document.querySelector('[data-go=logout]').click()", returnByValue: true }, sessionId);
    await waitFor(send, sessionId, "document.querySelector('.door-manager') ? 'ready' : ''");
    await send('Runtime.evaluate', { expression: "document.querySelector('.door-manager').click()", returnByValue: true }, sessionId);
    await waitFor(send, sessionId, "document.querySelector('[name=username]') ? 'form' : ''");
    await send('Runtime.evaluate', {
      expression: "document.querySelector('[name=username]').value='meera.iyer'; document.querySelector('[name=password]').value='manager123'; document.querySelector('form').requestSubmit(); true",
      returnByValue: true
    }, sessionId);
    const manager = await waitFor(send, sessionId, "document.querySelector('[data-rank=\"1\"]') ? document.body.innerText : ''");
    const order = await waitFor(send, sessionId, "JSON.stringify([...document.querySelectorAll('.podium [data-rank]')].map(el => el.getAttribute('data-username')))");
    assert(order === '["arjun.mehta","neha.kulkarni","rohan.desai"]', `top 3 ${order}`);
    assert(manager.includes('Solution fit') && manager.includes('CV fit'), 'reasons missing');
    assert(!manager.includes('data-username="fatima.qureshi"') || manager.includes('Other applicants'), 'fatima placement');
    const fatimaInPodium = await waitFor(send, sessionId, "document.querySelector('.podium [data-username=\"fatima.qureshi\"]') ? 'yes' : 'no'");
    assert(fatimaInPodium === 'no', 'fatima is in the top 3');
    console.log('HTML file checks passed.');
    ws.close();
  } finally {
    await new Promise((resolve) => {
      const killer = spawn('taskkill', ['/PID', String(chrome.pid), '/T', '/F'], { stdio: 'ignore' });
      killer.on('exit', () => resolve());
      killer.on('error', () => resolve());
    });
    await sleep(500);
    fs.rmSync(profile, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
