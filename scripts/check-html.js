const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const fileUrl = 'file:///D:/Swata/Cursor%20projects/HR/index.html';
const profile = path.join(__dirname, '..', '.chrome-profile');
const shots = path.join(__dirname, '..', '.verify-shots');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const secrets = ['meera.iyer@example.com', '9845011122', 'Meera Iyer'];

function sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }
function assert(condition, message) { if (!condition) throw new Error(message); }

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
  while (Date.now() - started < 12000) {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true }, sessionId);
    if (result.result && result.result.value) return result.result.value;
    await sleep(150);
  }
  const body = await send('Runtime.evaluate', {
    expression: 'document.body ? document.body.innerText.slice(0, 800) : "no body"',
    returnByValue: true
  }, sessionId);
  throw new Error(`timeout\n${body.result && body.result.value}`);
}

async function click(send, sessionId, expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true }, sessionId);
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
}

async function shot(send, sessionId, name) {
  const image = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true }, sessionId);
  fs.writeFileSync(path.join(shots, name), Buffer.from(image.data, 'base64'));
}

async function main() {
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch (error) { /* Chrome may still be releasing the profile. */ }
  fs.mkdirSync(shots, { recursive: true });
  const chrome = spawn(chromePath, [
    '--headless=new', '--disable-gpu', '--disable-cache', '--disk-cache-size=1', '--remote-debugging-port=9224',
    `--user-data-dir=${profile}`, '--allow-file-access-from-files', 'about:blank'
  ], { stdio: 'ignore' });
  try {
    let version = null;
    const started = Date.now();
    while (!version && Date.now() - started < 15000) {
      try {
        const res = await fetch('http://127.0.0.1:9224/json/version');
        if (res.ok) version = await res.json();
      } catch { await sleep(200); }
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
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false }, sessionId);
    await send('Page.navigate', { url: fileUrl }, sessionId);
    const landing = await waitFor(send, sessionId, "document.body.innerText.includes('Welcome to Quorum') && document.body.innerText.includes('ARE YOU A:') ? document.body.innerText : ''");
    assert(landing.includes('Candidate') && landing.includes('seeking') && landing.includes('job') && landing.includes('Hiring') && landing.includes('manager') && landing.includes('Admin'), 'landing role options');
    const roleCount = await waitFor(send, sessionId, "document.querySelector('[data-cta=candidate]') && document.querySelector('[data-cta=employer]') && document.querySelector('[data-cta=admin]') ? 'ok' : ''");
    assert(roleCount === 'ok', 'landing has three role cards');
    await shot(send, sessionId, 'landing.png');

    await click(send, sessionId, "document.querySelector('[data-cta=candidate]').click(); true");
    await waitFor(send, sessionId, "document.querySelector('[data-cta=signin]') ? 'signin' : ''");
    await click(send, sessionId, "document.querySelector('[data-cta=signin]').click(); true");
    await waitFor(send, sessionId, "document.querySelector('[name=username]') ? 'form' : ''");
    await click(send, sessionId, "document.querySelector('[name=username]').value='arjun.mehta'; document.querySelector('[name=password]').value='candidate123'; document.querySelector('form').requestSubmit(); true");
    const candidate = await waitFor(send, sessionId, "document.querySelector('[data-screen=candidate-home]') ? document.body.innerText : ''");
    assert(candidate.includes('Rank 1'), 'candidate rank missing');
    assert(candidate.toLowerCase().includes('problem statement') && !candidate.toLowerCase().includes('your hiring feed'), 'problem column missing');
    await click(send, sessionId, "document.querySelector('[data-problem]').click(); true");
    const brief = await waitFor(send, sessionId, "document.body.innerText.includes('Business background') && document.body.innerText.includes('Expected outcome') ? 'brief' : ''");
    assert(brief === 'brief', 'problem expand missing');
    for (const secret of secrets) assert(!candidate.includes(secret), `candidate leaked ${secret}`);
    assert(!candidate.includes('Neha Kulkarni') && !candidate.includes('Fatima Qureshi'), 'other candidates visible');
    await shot(send, sessionId, 'candidate.png');

    await click(send, sessionId, "[...document.querySelectorAll('.fb-shortcut, .fb-pill, .side-nav button')].find((button) => button.textContent.includes('Jobs')).click(); true");
    await waitFor(send, sessionId, "document.querySelector('[data-screen=candidate-jobs]') ? 'jobs' : ''");
    await click(send, sessionId, "document.querySelector('[name=industry]').value='Healthcare'; document.querySelector('[data-role=job-filters]').requestSubmit(); true");
    const filtered = await waitFor(send, sessionId, "document.body.innerText.includes('Clinical Operations Manager') ? document.body.innerText : ''");
    assert(!filtered.includes('Digital Lending Compliance Manager'), 'industry filter failed');

    await click(send, sessionId, "[...document.querySelectorAll('button')].find((button) => button.textContent === 'View role' && button.closest('article').innerText.includes('Patient Experience Lead')).click(); true");
    const detail = await waitFor(send, sessionId, "document.body.innerText.includes('Your Business Challenge') ? document.body.innerText : ''");
    for (const secret of secrets) assert(!detail.includes(secret), `job leaked ${secret}`);
    assert(detail.includes('Lumen Health'), 'company missing');
    await click(send, sessionId, "[...document.querySelectorAll('button')].find((button) => button.textContent === 'Apply now').click(); true");
    await waitFor(send, sessionId, "document.querySelector('[data-screen=candidate-apply]') ? 'apply' : ''");
    await click(send, sessionId, "[...document.querySelectorAll('button')].find((button) => button.textContent === 'Use profile CV').click(); true");
    await click(send, sessionId, "[...document.querySelectorAll('button')].find((button) => button.textContent === 'Continue').click(); true");
    await waitFor(send, sessionId, "document.querySelectorAll('textarea').length === 3 ? 'fields' : ''");
    await click(send, sessionId, `(() => {
      const text = 'The complaint has no owner after the acknowledgement, so the same issue returns. I would use the CRM and EMR, name one owner, and close cases inside 15 days. Step 1 confirm the categories. Step 2 route each case. Step 3 review themes every week with clinical operations.';
      document.querySelectorAll('textarea').forEach((field) => {
        const set = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
        set.call(field, text);
        field.dispatchEvent(new Event('input', { bubbles: true }));
      });
      return true;
    })()`);
    await click(send, sessionId, "[...document.querySelectorAll('button')].find((button) => button.textContent === 'Review').click(); true");
    await waitFor(send, sessionId, "document.body.innerText.includes('Continue to submit') ? 'review' : ''");
    await click(send, sessionId, "[...document.querySelectorAll('button')].find((button) => button.textContent === 'Continue to submit').click(); true");
    await click(send, sessionId, "[...document.querySelectorAll('button')].find((button) => button.textContent === 'Submit application').click(); true");
    await waitFor(send, sessionId, "document.querySelector('.modal') ? 'modal' : ''");
    await click(send, sessionId, "[...document.querySelectorAll('.modal button')].find((button) => button.textContent === 'Submit application').click(); true");
    const submitted = await waitFor(send, sessionId, "document.body.innerText.includes('Your application is in') ? document.body.innerText : ''");
    assert(/QR-\d+/.test(submitted), 'application id missing');

    await click(send, sessionId, "document.querySelector('[data-go=logout]').click(); true");
    await waitFor(send, sessionId, "document.querySelector('[data-cta=employer]') ? 'home' : ''");
    await click(send, sessionId, "document.querySelector('[data-cta=employer]').click(); true");
    await waitFor(send, sessionId, "document.querySelector('[data-cta=signin]') ? 'signin' : ''");
    await click(send, sessionId, "document.querySelector('[data-cta=signin]').click(); true");
    await waitFor(send, sessionId, "document.querySelector('[name=username]') ? 'form' : ''");
    await click(send, sessionId, "document.querySelector('[name=username]').value='meera.iyer'; document.querySelector('[name=password]').value='manager123'; document.querySelector('form').requestSubmit(); true");
    const meeraDesk = await waitFor(send, sessionId, "document.querySelector('[data-screen=manager-home]') ? document.body.innerText : ''");
    assert(meeraDesk.includes('Axis Bank'), 'meera desk is not Axis Bank');
    assert(!meeraDesk.includes('Northwind'), 'northwind still on meera desk');
    assert(!meeraDesk.includes('Digital Lending Compliance Manager'), 'legacy role still on meera desk');
    await click(send, sessionId, "document.querySelector('a.brand').click(); true");
    await waitFor(send, sessionId, "document.querySelector('[data-screen=landing]') && location.hash === '#/landing' ? 'logo' : ''");
    await click(send, sessionId, "document.querySelector('[data-cta=employer]').click(); true");
    await waitFor(send, sessionId, "document.querySelector('[data-cta=signin]') ? 'signin' : ''");
    await click(send, sessionId, "document.querySelector('[data-cta=signin]').click(); true");
    await waitFor(send, sessionId, "document.querySelector('[name=username]') ? 'form' : ''");
    await click(send, sessionId, "document.querySelector('[name=username]').value='nalini.deshpande'; document.querySelector('[name=password]').value='manager123'; document.querySelector('form').requestSubmit(); true");
    await waitFor(send, sessionId, "document.querySelector('[data-screen=manager-home]') ? 'desk' : ''");
    await click(send, sessionId, "document.querySelector('[data-job=job-lending]').click(); true");
    await waitFor(send, sessionId, "document.querySelector('.top3 [data-rank=\"1\"]') ? 'top' : ''");
    const order = await waitFor(send, sessionId, "JSON.stringify([...document.querySelectorAll('.top3 [data-rank]')].map((el) => el.getAttribute('data-username')))");
    assert(order === '["arjun.mehta","neha.kulkarni","rohan.desai"]', `top 3 ${order}`);
    const manager = await waitFor(send, sessionId, "document.body.innerText.toLowerCase().includes('preliminary') ? document.body.innerText : ''");
    assert(manager.includes('All applicants'), 'applicant list missing');
    const fatima = await waitFor(send, sessionId, "document.querySelector('.top3 [data-username=\"fatima.qureshi\"]') ? 'yes' : 'no'");
    assert(fatima === 'no', 'fatima is in the top 3');
    await shot(send, sessionId, 'manager.png');

    await click(send, sessionId, "document.querySelector('[data-go=logout]').click(); true");
    await waitFor(send, sessionId, "document.querySelector('[data-cta=admin]') ? 'home' : ''");
    await click(send, sessionId, "document.querySelector('[data-cta=admin]').click(); true");
    await waitFor(send, sessionId, "document.querySelector('[data-cta=signin]') ? 'signin' : ''");
    await click(send, sessionId, "document.querySelector('[data-cta=signin]').click(); true");
    await waitFor(send, sessionId, "document.querySelector('[name=username]') ? 'form' : ''");
    await click(send, sessionId, "document.querySelector('[name=username]').value='admin'; document.querySelector('[name=password]').value='admin123'; document.querySelector('form').requestSubmit(); true");
    const admin = await waitFor(send, sessionId, "document.querySelector('[data-screen=admin-home]') ? document.body.innerText : ''");
    assert(admin.includes('100') && admin.includes('Candidates'), 'admin counts');
    await click(send, sessionId, "[...document.querySelectorAll('.fb-shortcut, .fb-pill, .side-nav button')].find((button) => button.textContent.includes('Companies')).click(); true");
    await waitFor(send, sessionId, "document.body.innerText.includes('Sable Logistics') ? 'companies' : ''");
    await click(send, sessionId, "[...document.querySelectorAll('button')].find((button) => button.textContent === 'Approve' && button.closest('tr') && button.closest('tr').innerText.includes('Sable Logistics')).click(); true");
    await waitFor(send, sessionId, "document.querySelector('.modal') ? 'modal' : ''");
    await click(send, sessionId, "[...document.querySelectorAll('.modal button')].find((button) => button.textContent === 'Approved').click(); true");
    const approved = await waitFor(send, sessionId, "document.body.innerText.includes('Sable Logistics is now Approved') || document.body.innerText.includes('Approved') ? document.body.innerText : ''");
    assert(approved.includes('Approved'), 'company approval failed');
    await shot(send, sessionId, 'admin.png');
    console.log('HTML file checks passed.');
    ws.close();
  } finally {
    await new Promise((resolve) => {
      const killer = spawn('taskkill', ['/PID', String(chrome.pid), '/T', '/F'], { stdio: 'ignore' });
      killer.on('exit', () => resolve());
      killer.on('error', () => resolve());
    });
    await sleep(400);
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch (error) { /* Chrome may still be releasing the profile. */ }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
