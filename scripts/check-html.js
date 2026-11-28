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
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false
    }, sessionId);
    await send('Page.navigate', { url: fileUrl }, sessionId);
    await waitFor(send, sessionId, "document.body.innerText.includes('Continue as candidate') ? 'ready' : ''");
    await send('Runtime.evaluate', {
      expression: "document.querySelector('[data-role=admin]').click()",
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
    await waitFor(send, sessionId, "document.body.innerText.includes('Continue as candidate') ? 'doors' : ''");
    await send('Runtime.evaluate', { expression: "document.querySelector('[data-role=candidate]').click()", returnByValue: true }, sessionId);
    await waitFor(send, sessionId, "document.querySelector('[name=username]') ? 'form' : ''");
    await send('Runtime.evaluate', {
      expression: "document.querySelector('[name=username]').value='arjun.mehta'; document.querySelector('[name=password]').value='candidate123'; document.querySelector('form').requestSubmit(); true",
      returnByValue: true
    }, sessionId);
    const candidate = await waitFor(send, sessionId, "document.body.innerText.includes('Open briefs') ? document.body.innerText : ''");
    for (const secret of secrets) assert(!candidate.includes(secret), `candidate leaked ${secret}`);
    await send('Runtime.evaluate', { expression: "document.querySelector('[data-go=logout]').click()", returnByValue: true }, sessionId);
    await waitFor(send, sessionId, "document.querySelector('[data-role=manager]') ? 'ready' : ''");
    await send('Runtime.evaluate', { expression: "document.querySelector('[data-role=manager]').click()", returnByValue: true }, sessionId);
    await waitFor(send, sessionId, "document.querySelector('[name=username]') ? 'form' : ''");
    await send('Runtime.evaluate', {
      expression: "document.querySelector('[name=username]').value='meera.iyer'; document.querySelector('[name=password]').value='manager123'; document.querySelector('form').requestSubmit(); true",
      returnByValue: true
    }, sessionId);
    const manager = await waitFor(send, sessionId, "document.querySelector('[data-rank=\"1\"]') ? document.body.innerText : ''");
    const order = await waitFor(send, sessionId, "JSON.stringify([...document.querySelectorAll('.shortlist [data-rank]')].map(el => el.getAttribute('data-username')))");
    assert(order === '["arjun.mehta","neha.kulkarni","rohan.desai"]', `top 3 ${order}`);
    assert(manager.includes('Solution fit') && manager.includes('CV fit'), 'reasons missing');
    assert(manager.includes('Other applicants'), 'fatima placement');
    const fatimaInPodium = await waitFor(send, sessionId, "document.querySelector('.shortlist [data-username=\"fatima.qureshi\"]') ? 'yes' : 'no'");
    assert(fatimaInPodium === 'no', 'fatima is in the top 3');

    const shots = path.join(__dirname, '..', '.verify-shots');
    fs.mkdirSync(shots, { recursive: true });
    async function shot(name) {
      const image = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true }, sessionId);
      fs.writeFileSync(path.join(shots, name), Buffer.from(image.data, 'base64'));
    }
    await shot('manager.png');

    await send('Runtime.evaluate', { expression: "document.querySelector('[data-go=logout]').click()", returnByValue: true }, sessionId);
    await waitFor(send, sessionId, "document.body.innerText.includes('Continue as candidate') ? 'home' : ''");
    await shot('landing.png');
    await send('Runtime.evaluate', { expression: "document.querySelector('[data-role=candidate]').click()", returnByValue: true }, sessionId);
    await waitFor(send, sessionId, "document.body.innerText.includes('Create a candidate account') ? 'reg' : ''");
    await send('Runtime.evaluate', { expression: "[...document.querySelectorAll('button')].find((button) => button.textContent.includes('Create a candidate account')).click(); true", returnByValue: true }, sessionId);
    await waitFor(send, sessionId, "document.querySelector('[name=name]') ? 'form' : ''");
    await send('Runtime.evaluate', {
      expression: `(() => {
        const set = (name, value) => { document.querySelector('[name=' + name + ']').value = value; };
        set('name', 'Leela Nair');
        set('email', 'leela.nair@example.com');
        set('phone', '9876543210');
        set('username', 'leela.nair');
        set('password', 'candidate123');
        set('confirm', 'candidate123');
        document.querySelector('form').requestSubmit();
        return true;
      })()`,
      returnByValue: true
    }, sessionId);
    await waitFor(send, sessionId, "document.body.innerText.includes('Account created') ? 'ok' : ''");
    await send('Runtime.evaluate', { expression: "document.querySelector('[data-go=logout]').click()", returnByValue: true }, sessionId);
    await waitFor(send, sessionId, "document.querySelector('[data-role=manager]') ? 'home' : ''");
    await send('Runtime.evaluate', { expression: "document.querySelector('[data-role=manager]').click()", returnByValue: true }, sessionId);
    await waitFor(send, sessionId, "document.body.innerText.includes('Create a hiring manager account') ? 'reg' : ''");
    await send('Runtime.evaluate', { expression: "[...document.querySelectorAll('button')].find((button) => button.textContent.includes('Create a hiring manager account')).click(); true", returnByValue: true }, sessionId);
    await waitFor(send, sessionId, "document.querySelector('[name=department]') ? 'form' : ''");
    await send('Runtime.evaluate', {
      expression: `(() => {
        const set = (name, value) => { document.querySelector('[name=' + name + ']').value = value; };
        set('name', 'Kabir Shah');
        set('email', 'kabir.shah@example.com');
        set('phone', '9898989898');
        set('department', 'Treasury Operations');
        set('username', 'kabir.shah');
        set('password', 'manager123');
        set('confirm', 'manager123');
        document.querySelector('form').requestSubmit();
        return true;
      })()`,
      returnByValue: true
    }, sessionId);
    await waitFor(send, sessionId, "document.body.innerText.includes('Account created') ? 'ok' : ''");
    await send('Runtime.evaluate', { expression: "[...document.querySelectorAll('button')].find((button) => button.textContent.trim() === 'Post a brief').click(); true", returnByValue: true }, sessionId);
    await waitFor(send, sessionId, "document.querySelector('[name=title]') ? 'form' : ''");
    await send('Runtime.evaluate', {
      expression: `(() => {
        document.querySelector('[name=title]').value = 'Treasury Control Lead';
        document.querySelector('[name=description]').value = 'Own the control framework for treasury payments, reconciliations, and exception monitoring across core banking.';
        document.querySelector('[name=problem]').value = 'Unmatched treasury payments sit for days because no owner reviews the exception report before the weekly close.';
        document.querySelector('form').requestSubmit();
        return true;
      })()`,
      returnByValue: true
    }, sessionId);
    const posted = await waitFor(send, sessionId, "document.body.innerText.includes('Treasury Control Lead') ? document.body.innerText : ''");
    assert(posted.includes('The brief is live') || posted.includes('No submissions yet'), 'new brief missing');
    await send('Runtime.evaluate', { expression: "document.querySelector('[data-go=logout]').click()", returnByValue: true }, sessionId);
    await waitFor(send, sessionId, "document.querySelector('[data-role=candidate]') ? 'home' : ''");
    await send('Runtime.evaluate', { expression: "document.querySelector('[data-role=candidate]').click()", returnByValue: true }, sessionId);
    await waitFor(send, sessionId, "document.querySelector('[name=username]') ? 'form' : ''");
    await send('Runtime.evaluate', {
      expression: "document.querySelector('[name=username]').value='leela.nair'; document.querySelector('[name=password]').value='candidate123'; document.querySelector('form').requestSubmit(); true",
      returnByValue: true
    }, sessionId);
    await waitFor(send, sessionId, "document.body.innerText.includes('Treasury Control Lead') ? 'feed' : ''");
    await shot('candidate.png');
    await send('Runtime.evaluate', { expression: "[...document.querySelectorAll('button')].find((button) => button.textContent.includes('Read and answer') && button.closest('article').innerText.includes('Treasury Control Lead')).click(); true", returnByValue: true }, sessionId);
    await waitFor(send, sessionId, "document.querySelector('[name=objective]') ? 'studio' : ''");
    const candidateJob = await waitFor(send, sessionId, "document.body.innerText.includes('Treasury Control Lead') ? document.body.innerText : ''");
    assert(!candidateJob.includes('Kabir Shah') && !candidateJob.includes('9898989898') && !candidateJob.includes('Treasury Operations'), 'new manager leaked');
    await send('Runtime.evaluate', {
      expression: `(() => {
        const set = (name, value) => { document.querySelector('[name=' + name + ']').value = value; };
        set('objective', 'Clear unmatched treasury payments before the weekly close with a named owner.');
        set('scope', 'Cover exception review, owner assignment, and the weekly close. Leave customer lending out.');
        set('departments', 'Treasury operations, finance, and internal audit.');
        set('rbiReference', 'Internal control expectations for payment operations, reviewed with finance each month.');
        set('workflow', 'A daily exception report in core banking, owned by treasury, closed before the weekly cut-off.');
        const file = new File(['Leela Nair. Eight years in treasury operations. Led payment reconciliations and exception monitoring on core banking.'], 'leela-nair-cv.txt', { type: 'text/plain' });
        const transfer = new DataTransfer();
        transfer.items.add(file);
        document.querySelector('[name=cv]').files = transfer.files;
        document.querySelector('form').requestSubmit();
        return true;
      })()`,
      returnByValue: true
    }, sessionId);
    await waitFor(send, sessionId, "document.body.innerText.includes('Your CV and solution are in') ? 'sent' : ''");
    await send('Runtime.evaluate', { expression: "document.querySelector('[data-go=logout]').click()", returnByValue: true }, sessionId);
    await waitFor(send, sessionId, "document.querySelector('[data-role=manager]') ? 'home' : ''");
    await send('Runtime.evaluate', { expression: "document.querySelector('[data-role=manager]').click()", returnByValue: true }, sessionId);
    await waitFor(send, sessionId, "document.querySelector('[name=username]') ? 'form' : ''");
    await send('Runtime.evaluate', {
      expression: "document.querySelector('[name=username]').value='kabir.shah'; document.querySelector('[name=password]').value='manager123'; document.querySelector('form').requestSubmit(); true",
      returnByValue: true
    }, sessionId);
    const kabir = await waitFor(send, sessionId, "document.body.innerText.includes('Leela Nair') ? document.body.innerText : ''");
    assert(kabir.includes('Treasury Control Lead'), 'posted brief missing after submit');
    assert(kabir.includes('Solution fit') && kabir.includes('CV fit'), 'new score missing');
    await send('Runtime.evaluate', { expression: "document.querySelector('[data-go=logout]').click()", returnByValue: true }, sessionId);
    await waitFor(send, sessionId, "document.querySelector('[data-role=admin]') ? 'home' : ''");
    await send('Runtime.evaluate', { expression: "document.querySelector('[data-role=admin]').click()", returnByValue: true }, sessionId);
    await waitFor(send, sessionId, "document.querySelector('[name=username]') ? 'form' : ''");
    await send('Runtime.evaluate', {
      expression: "document.querySelector('[name=username]').value='admin'; document.querySelector('[name=password]').value='admin123'; document.querySelector('form').requestSubmit(); true",
      returnByValue: true
    }, sessionId);
    const adminAgain = await waitFor(send, sessionId, "document.body.innerText.includes('Kabir Shah') ? document.body.innerText : ''");
    assert(adminAgain.includes('9898989898') && adminAgain.includes('Treasury Operations') && adminAgain.includes('Leela Nair'), 'admin missing new people');
    await shot('admin.png');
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
