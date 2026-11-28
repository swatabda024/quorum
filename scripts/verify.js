const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { scoreApplication } = require('../lib/score');
const { DEMO_JOB, DEMO_PEOPLE } = require('../lib/demo-data');
const { extractCv } = require('../lib/extract');

const root = path.join(__dirname, '..');
const dataDir = path.join(root, '.verify-data');
const shotDir = path.join(root, '.verify-shots');
const profileDir = path.join(root, '.chrome-profile');
const port = 3055;
const base = `http://127.0.0.1:${port}`;
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const hiddenFromCandidates = [
  'Meera Iyer',
  'meera.iyer',
  'meera.iyer@example.com',
  '9845011122',
  'People and Credit Risk',
  'admin@talentdesk.local'
];
const managerSecrets = [
  'Meera Iyer',
  'meera.iyer',
  'meera.iyer@example.com',
  '9845011122',
  'People and Credit Risk'
];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function crc32(buffer) {
  let crc = ~0;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return ~crc >>> 0;
}

function storedZip(files) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const file of files) {
    const name = Buffer.from(file.name);
    const data = Buffer.from(file.data);
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26);
    locals.push(local, name, data);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(data.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt32LE(offset, 42);
    centrals.push(central, name);
    offset += local.length + name.length + data.length;
  }
  const centralBuf = Buffer.concat(centrals);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, centralBuf, eocd]);
}

function makePdf(text) {
  const safe = text.replace(/[()\\]/g, '');
  const stream = `BT /F1 18 Tf 36 720 Td (${safe}) Tj ET`;
  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n',
    `4 0 obj << /Length ${Buffer.byteLength(stream)} >> stream\n${stream}\nendstream\nendobj\n`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n'
  ];
  let body = '%PDF-1.4\n';
  const offsets = [0];
  for (const object of objects) {
    offsets.push(Buffer.byteLength(body));
    body += object;
  }
  const xrefAt = Buffer.byteLength(body);
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let index = 1; index <= objects.length; index += 1) {
    xref += `${String(offsets[index]).padStart(10, '0')} 00000 n \n`;
  }
  body += xref;
  body += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF`;
  return Buffer.from(body, 'latin1');
}

function multipart(fields, file) {
  const boundary = `----TalentDesk${Date.now()}`;
  const chunks = [];
  for (const [key, value] of Object.entries(fields)) {
    chunks.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${key}"\r\n\r\n${value}\r\n`));
  }
  if (file) {
    chunks.push(Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="cv"; filename="${file.name}"\r\nContent-Type: application/octet-stream\r\n\r\n`
    ));
    chunks.push(file.buffer);
    chunks.push(Buffer.from('\r\n'));
  }
  chunks.push(Buffer.from(`--${boundary}--\r\n`));
  return { body: Buffer.concat(chunks), boundary };
}

class Client {
  constructor() {
    this.cookie = '';
  }

  absorb(res) {
    const set = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
    if (!set.length) return;
    const jar = new Map();
    if (this.cookie) {
      this.cookie.split(';').forEach((part) => {
        const index = part.indexOf('=');
        if (index > 0) jar.set(part.slice(0, index).trim(), part.slice(index + 1).trim());
      });
    }
    for (const item of set) {
      const pair = item.split(';')[0];
      const index = pair.indexOf('=');
      jar.set(pair.slice(0, index).trim(), pair.slice(index + 1).trim());
    }
    this.cookie = [...jar.entries()].map(([key, value]) => `${key}=${value}`).join('; ');
  }

  async fetch(urlPath, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (this.cookie) headers.cookie = this.cookie;
    const res = await fetch(base + urlPath, { redirect: 'manual', ...options, headers });
    this.absorb(res);
    return res;
  }

  async text(urlPath) {
    const res = await this.fetch(urlPath);
    const body = await res.text();
    return { res, body };
  }
}

async function login(role, username, password) {
  const client = new Client();
  const res = await client.fetch(`/login/${role}`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ username, password })
  });
  assert(res.status === 302, `${username} login status ${res.status}`);
  return client;
}

function assertHidden(html, label) {
  for (const secret of hiddenFromCandidates) {
    assert(!html.includes(secret), `${label} leaked ${secret}`);
  }
}

function checkScores() {
  const ranked = DEMO_PEOPLE.map((person) => ({
    username: person.username,
    score: scoreApplication(DEMO_JOB, person.cvText, person.brd)
  })).sort((a, b) => b.score.total - a.score.total);
  assert(ranked.map((row) => row.username).join(',') === 'arjun.mehta,neha.kulkarni,rohan.desai,fatima.qureshi', 'seed ranking changed');
  assert(ranked[0].score.total > ranked[1].score.total, 'top two tied');
  assert(ranked[2].score.total > ranked[3].score.total, 'third and fourth tied');
  for (const row of ranked) {
    assert(row.score.solutionReason.includes('Solution fit'), row.username);
    assert(row.score.cvReason.includes('CV fit'), row.username);
    assert(row.score.solution + row.score.cv === row.score.total, 'score parts');
  }
}

function checkExtract() {
  const sentence = 'Compliance manager with KYC loan origination grievance redressal and digital lending guideline experience over eleven years.';
  const pdf = extractCv('cv.pdf', makePdf(sentence));
  assert(pdf.includes('digital lending'), 'pdf extract failed');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>${sentence}</w:t></w:r></w:p></w:body></w:document>`;
  const docx = extractCv('cv.docx', storedZip([{ name: 'word/document.xml', data: xml }]));
  assert(docx.includes('grievance redressal'), 'docx extract failed');
  const txt = extractCv('cv.txt', Buffer.from(sentence));
  assert(txt.includes('Compliance manager'), 'txt extract failed');
}

async function startServer() {
  fs.rmSync(dataDir, { recursive: true, force: true });
  const child = spawn(process.execPath, ['server.js'], {
    cwd: root,
    env: { ...process.env, PORT: String(port), TALENT_DATA_DIR: dataDir },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  let log = '';
  child.stdout.on('data', (chunk) => { log += chunk.toString(); });
  child.stderr.on('data', (chunk) => { log += chunk.toString(); });
  const started = Date.now();
  while (!log.includes('Talent Desk is running') && Date.now() - started < 20000) {
    if (child.exitCode !== null) throw new Error(`server exited\n${log}`);
    await sleep(100);
  }
  assert(log.includes('Talent Desk is running'), `server did not start\n${log}`);
  return {
    child,
    log: () => log,
    stop() {
      if (child.exitCode !== null) return;
      spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    }
  };
}

async function httpFlows() {
  const home = await fetch(base + '/');
  const homeHtml = await home.text();
  assert(homeHtml.includes('Continue as candidate'), 'landing candidate');
  assert(homeHtml.includes('Continue as hiring manager'), 'landing manager');
  assert(homeHtml.includes('Continue as admin'), 'landing admin');
  assert((await fetch(base + '/styles.css')).ok, 'css');
  const adminLogin = await (await fetch(base + '/login/admin')).text();
  assert(adminLogin.includes('admin123'), 'admin password not on login screen');
  assert((await fetch(base + '/register/admin')).status === 404, 'admin registration page');

  const bad = new Client();
  const badRes = await bad.fetch('/login/admin', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ username: 'admin', password: 'wrong-password' })
  });
  assert(badRes.status === 302 && badRes.headers.get('location').includes('bad_login'), 'bad login');

  const admin = await login('admin', 'admin', 'admin123');
  const adminPage = await admin.text('/admin');
  assert(adminPage.res.status === 200, 'admin home');
  for (const secret of managerSecrets) assert(adminPage.body.includes(secret), `admin missing ${secret}`);
  assert(adminPage.body.includes('Arjun Mehta') && adminPage.body.includes('Fatima Qureshi'), 'admin candidates');
  assert(adminPage.body.includes('data-username="arjun.mehta"'), 'admin ranking');

  const candidate = await login('candidate', 'arjun.mehta', 'candidate123');
  const candidateHome = await candidate.text('/candidate');
  assertHidden(candidateHome.body, 'candidate home');
  const jobLink = candidateHome.body.match(/\/candidate\/jobs\/([a-f0-9]{18})/);
  assert(jobLink, 'job link');
  const jobPage = await candidate.text(`/candidate/jobs/${jobLink[1]}`);
  assert(jobPage.body.includes('Problem statement'), 'problem');
  assert(jobPage.body.includes('Objective'), 'brd labels');
  assert(jobPage.body.includes('RBI reference that supports the solution'), 'rbi label');
  assertHidden(jobPage.body, 'candidate job');
  const blocked = await candidate.text('/admin');
  assert(blocked.res.status === 302, 'candidate blocked from admin');
  assertHidden(blocked.body, 'candidate admin redirect');
  const profile = await candidate.text('/candidate/profile');
  assert(profile.body.includes('arjun.mehta@example.com'), 'own profile');
  assertHidden(profile.body, 'candidate profile');
  assert(!profile.body.includes('Solution fit'), 'candidates do not see scores');

  const manager = await login('manager', 'meera.iyer', 'manager123');
  const managerHome = await manager.text('/manager');
  const podium = managerHome.body.split('<ol class="rest">')[0];
  const rest = managerHome.body.includes('<ol class="rest">') ? managerHome.body.split('<ol class="rest">')[1] : '';
  const order = [...podium.matchAll(/data-rank="(\d+)" data-username="([^"]+)" data-score="(\d+)"/g)].map((match) => match[2]);
  assert(order.join(',') === 'arjun.mehta,neha.kulkarni,rohan.desai', `top 3 was ${order.join(',')}`);
  assert(!podium.includes('data-username="fatima.qureshi"'), 'fatima in top 3');
  assert(rest.includes('data-username="fatima.qureshi"'), 'fatima missing from other applicants');
  assert(managerHome.body.includes('Solution fit') && managerHome.body.includes('CV fit'), 'reasons');
  const scores = [...podium.matchAll(/data-score="(\d+)"/g)].map((match) => Number(match[1]));
  assert(scores[0] > scores[1] && scores[1] > scores[2], `scores ${scores}`);

  const people = await manager.text('/manager/candidates');
  assert(people.body.includes('Fatima Qureshi') && people.body.includes('9844444444'), 'all candidates visible');
  const fatima = people.body.match(/\/manager\/candidates\/([a-f0-9]{18})">\s*<strong>Fatima Qureshi/);
  assert(fatima, 'fatima profile link');
  const fatimaPage = await manager.text(`/manager/candidates/${fatima[1]}`);
  assert(fatimaPage.body.includes('Branch sales') || fatimaPage.body.includes('branch'), 'fatima cv');
  assert(fatimaPage.body.includes('Objective'), 'fatima brd');
  assert(!fatimaPage.body.includes('meera.iyer@example.com'), 'other manager email on profile');

  const stamp = Date.now().toString().slice(-8);
  const newCandidate = new Client();
  const regCandidate = await newCandidate.fetch('/register/candidate', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      name: 'Leela Nair',
      email: `leela.${stamp}@example.com`,
      phone: '9812345678',
      username: `leela.${stamp}`,
      password: 'leela123',
      confirm: 'leela123'
    })
  });
  assert(regCandidate.status === 302 && regCandidate.headers.get('location').includes('/candidate'), 'candidate register');
  const afterRegister = await newCandidate.text('/candidate');
  assert(afterRegister.body.includes('Leela Nair'), 'signed in after register');
  assertHidden(afterRegister.body, 'new candidate home');

  const newManager = new Client();
  const regManager = await newManager.fetch('/register/manager', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      name: 'Kabir Shah',
      email: `kabir.${stamp}@example.com`,
      phone: '9898989898',
      department: 'Treasury Operations',
      username: `kabir.${stamp}`,
      password: 'kabir123',
      confirm: 'kabir123'
    })
  });
  assert(regManager.status === 302 && regManager.headers.get('location').includes('/manager'), 'manager register');
  const jobTitle = `Treasury Control Lead ${stamp}`;
  const posted = await newManager.fetch('/manager/jobs', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      title: jobTitle,
      description: 'Own the control calendar for treasury payments, reconciliations, maker checker, and daily proof of cash positions across core banking.',
      problem: 'Treasury payments miss the cutoff because maker checker evidence is scattered. We need one workflow that shows who approved each payment before the money moves.'
    })
  });
  assert(posted.status === 302, 'post job');
  const managerAfter = await newManager.text('/manager');
  assert(managerAfter.body.includes(jobTitle), 'new job on manager home');
  assert(managerAfter.body.includes('No submissions yet'), 'empty top 3');

  const openJobs = await newCandidate.text('/candidate');
  assert(openJobs.body.includes(jobTitle), 'candidate sees new job');
  assertHidden(openJobs.body, 'new job listing');
  assert(!openJobs.body.includes('Kabir Shah') && !openJobs.body.includes('Treasury Operations') && !openJobs.body.includes('9898989898'), 'new manager hidden');
  const newJob = openJobs.body.match(new RegExp(`/candidate/jobs/([a-f0-9]{18})`));
  assert(newJob, 'new job id');
  const newJobPage = await newCandidate.text(`/candidate/jobs/${newJob[1]}`);
  assertHidden(newJobPage.body, 'new job page');
  assert(!newJobPage.body.includes('Kabir Shah'), 'poster name hidden');

  const cvText = 'Leela Nair, payments control analyst, 9 years. Led maker checker design, reconciliations, core banking payment cutoffs, and daily proof of cash. Managed a treasury operations team.';
  const form = multipart({
    objective: 'Stop missed treasury cutoffs by recording maker checker approval before each payment moves.',
    scope: 'In scope: the approval workflow and the daily proof. Out of scope: changing the payment rails.',
    departments: 'Treasury, Operations, and Technology own the rollout.',
    rbiReference: 'Reserve Bank of India payment system guidelines require a clear approval trail before funds move. This is the control the workflow enforces.',
    workflow: 'Core banking holds the payment until maker checker approval is stored. Treasury reviews a daily exception report.'
  }, { name: 'leela-cv.txt', buffer: Buffer.from(cvText) });
  const applied = await newCandidate.fetch(`/candidate/jobs/${newJob[1]}/apply`, {
    method: 'POST',
    headers: { 'content-type': `multipart/form-data; boundary=${form.boundary}` },
    body: form.body
  });
  assert(applied.status === 302 && applied.headers.get('location').includes('submitted'), 'apply');
  const ranked = await newManager.text('/manager');
  assert(ranked.body.includes('Leela Nair'), 'manager sees applicant');
  assert(ranked.body.includes('Solution fit') && ranked.body.includes('/100'), 'applicant score');

  const docxSentence = 'Kabir applicant two has reconciliations, maker checker, core banking, and treasury payment experience over 8 years and led the control calendar.';
  const docx = storedZip([{
    name: 'word/document.xml',
    data: `<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>${docxSentence}</w:t></w:r></w:p></w:body></w:document>`
  }]);
  const second = new Client();
  await second.fetch('/register/candidate', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      name: 'Dev Patel',
      email: `dev.${stamp}@example.com`,
      phone: '9812300000',
      username: `dev.${stamp}`,
      password: 'devpass1',
      confirm: 'devpass1'
    })
  });
  const docxForm = multipart({
    objective: 'Record maker checker before treasury payments leave the bank.',
    scope: 'Cover the daily proof and the approval queue only.',
    departments: 'Treasury and Operations.',
    rbiReference: 'RBI guidelines should be kept in view for payment approvals.',
    workflow: 'Use email to collect approvals and file them later.'
  }, { name: 'dev.docx', buffer: docx });
  const docxApply = await second.fetch(`/candidate/jobs/${newJob[1]}/apply`, {
    method: 'POST',
    headers: { 'content-type': `multipart/form-data; boundary=${docxForm.boundary}` },
    body: docxForm.body
  });
  assert(docxApply.status === 302, `docx apply ${docxApply.status}`);
  const both = await newManager.text('/manager');
  assert(both.body.includes('Dev Patel') && both.body.includes('Leela Nair'), 'both applicants');

  const adminAgain = await admin.text('/admin');
  assert(adminAgain.body.includes('Kabir Shah'), 'admin sees new manager name');
  assert(adminAgain.body.includes(`kabir.${stamp}@example.com`), 'admin sees new manager email');
  assert(adminAgain.body.includes('9898989898'), 'admin sees new manager phone');
  assert(adminAgain.body.includes('Treasury Operations'), 'admin sees department');
  assert(adminAgain.body.includes(jobTitle), 'admin sees new job');
  assert(adminAgain.body.includes('Leela Nair') && adminAgain.body.includes('Dev Patel'), 'admin sees new submissions');

  const outsider = await newManager.text(`/manager/candidates/${fatima[1]}`);
  assert(outsider.body.includes('Fatima Qureshi'), 'other manager can open profiles');
  assert(!outsider.body.includes('meera.iyer@example.com'), 'manager profile hides the other manager');
  assert(!outsider.body.includes('9845011122'), 'manager profile hides the other phone');

  const loggedOut = await admin.fetch('/logout', { method: 'POST' });
  assert(loggedOut.status === 302, 'logout');
  const afterOut = await admin.text('/admin');
  assert(afterOut.res.status === 302, 'session cleared');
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
      const payload = { id, method, params };
      if (sessionId) payload.sessionId = sessionId;
      const result = new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
      ws.send(JSON.stringify(payload));
      return result;
    }
  };
}

async function waitFor(send, sessionId, expression) {
  const started = Date.now();
  let last = '';
  while (Date.now() - started < 10000) {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true }, sessionId);
    if (result.result && result.result.value) return result.result.value;
    last = result.result && result.result.value;
    await sleep(150);
  }
  const body = await send('Runtime.evaluate', {
    expression: 'location.href + "\\n" + (document.body ? document.body.innerText.slice(0, 400) : "")',
    returnByValue: true
  }, sessionId);
  throw new Error(`timed out\n${body.result && body.result.value}\nlast=${last}`);
}

async function browserFlows() {
  fs.rmSync(profileDir, { recursive: true, force: true });
  fs.mkdirSync(shotDir, { recursive: true });
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--remote-debugging-port=9223',
    `--user-data-dir=${profileDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    'about:blank'
  ], { stdio: 'ignore' });
  try {
    let version = null;
    const started = Date.now();
    while (!version && Date.now() - started < 15000) {
      try {
        const res = await fetch('http://127.0.0.1:9223/json/version');
        if (res.ok) version = await res.json();
      } catch {
        await sleep(200);
      }
    }
    assert(version && version.webSocketDebuggerUrl, 'chrome debug port');
    const ws = new WebSocket(version.webSocketDebuggerUrl);
    const client = cdp(ws);
    await client.ready;
    const { send } = client;

    async function page(width, height) {
      const context = await send('Target.createBrowserContext');
      const created = await send('Target.createTarget', {
        url: 'about:blank',
        browserContextId: context.browserContextId
      });
      const attached = await send('Target.attachToTarget', { targetId: created.targetId, flatten: true });
      const sessionId = attached.sessionId;
      await send('Page.enable', {}, sessionId);
      await send('Runtime.enable', {}, sessionId);
      await send('DOM.enable', {}, sessionId);
      await send('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor: 1,
        mobile: width < 500
      }, sessionId);
      return sessionId;
    }

    async function shot(sessionId, name) {
      const image = await send('Page.captureScreenshot', { format: 'png' }, sessionId);
      const file = path.join(shotDir, name);
      fs.writeFileSync(file, Buffer.from(image.data, 'base64'));
      assert(fs.statSync(file).size > 8000, `screenshot ${name}`);
      return file;
    }

    const desktop = await page(1400, 1000);
    await send('Page.navigate', { url: base + '/' }, desktop);
    await waitFor(send, desktop, "document.querySelectorAll('.door').length === 3 && document.readyState === 'complete'");
    const desktopDoors = JSON.parse(await waitFor(send, desktop, `JSON.stringify([...document.querySelectorAll('.door')].map(el => { const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y) }; }))`));
    assert(desktopDoors[1].x > desktopDoors[0].x + 80, 'desktop doors are side by side');
    await shot(desktop, 'landing-desktop.png');

    const phone = await page(390, 900);
    await send('Page.navigate', { url: base + '/' }, phone);
    await waitFor(send, phone, "document.querySelectorAll('.door').length === 3 && document.readyState === 'complete'");
    const phoneDoors = JSON.parse(await waitFor(send, phone, `JSON.stringify([...document.querySelectorAll('.door')].map(el => { const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y) }; }))`));
    assert(Math.abs(phoneDoors[0].x - phoneDoors[1].x) < 30, 'mobile doors stack');
    assert(phoneDoors[1].y > phoneDoors[0].y + 40, 'mobile doors have separate rows');
    await shot(phone, 'landing-mobile.png');

    const admin = await page(1400, 1000);
    await send('Page.navigate', { url: base + '/login/admin' }, admin);
    await waitFor(send, admin, "document.body.innerText.includes('admin123')");
    await shot(admin, 'admin-login.png');
    await send('Runtime.evaluate', {
      expression: `document.querySelector('[name=username]').value='admin'; document.querySelector('[name=password]').value='admin123'; document.querySelector('form').submit(); true`,
      returnByValue: true
    }, admin);
    await waitFor(send, admin, "location.pathname === '/admin' && document.body.innerText.includes('Meera Iyer') && document.body.innerText.includes('9845011122')");
    await shot(admin, 'admin-home.png');

    const manager = await page(1400, 1100);
    await send('Page.navigate', { url: base + '/login/manager' }, manager);
    await waitFor(send, manager, "document.querySelector('[name=username]')");
    await send('Runtime.evaluate', {
      expression: `document.querySelector('[name=username]').value='meera.iyer'; document.querySelector('[name=password]').value='manager123'; document.querySelector('form').submit(); true`,
      returnByValue: true
    }, manager);
    await waitFor(send, manager, "location.pathname === '/manager' && document.body.innerText.includes('Arjun Mehta') && document.body.innerText.includes('Solution fit')");
    const rankBoxes = JSON.parse(await waitFor(send, manager, `JSON.stringify([...document.querySelectorAll('.podium .rank')].slice(0,3).map(el => { const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y) }; }))`));
    assert(rankBoxes.length === 3, 'three rank cards');
    assert(rankBoxes[1].x > rankBoxes[0].x + 40, 'rank cards sit in a row');
    await shot(manager, 'manager-home.png');

    const candidate = await page(1400, 1000);
    await send('Page.navigate', { url: base + '/login/candidate' }, candidate);
    await waitFor(send, candidate, "document.querySelector('[name=username]')");
    await send('Runtime.evaluate', {
      expression: `document.querySelector('[name=username]').value='arjun.mehta'; document.querySelector('[name=password]').value='candidate123'; document.querySelector('form').submit(); true`,
      returnByValue: true
    }, candidate);
    await waitFor(send, candidate, "location.pathname === '/candidate' && document.body.innerText.includes('Digital Lending')");
    const candidateText = await waitFor(send, candidate, 'document.body.innerText');
    for (const secret of hiddenFromCandidates) assert(!candidateText.includes(secret), `browser candidate leaked ${secret}`);
    await shot(candidate, 'candidate-home.png');
    await send('Runtime.evaluate', {
      expression: `document.querySelector('.role-card a').click(); true`,
      returnByValue: true
    }, candidate);
    await waitFor(send, candidate, "location.pathname.indexOf('/candidate/jobs/') === 0 && document.body.innerText.includes('Problem statement')");
    const jobText = await waitFor(send, candidate, 'document.body.innerText');
    for (const secret of hiddenFromCandidates) assert(!jobText.includes(secret), `browser job leaked ${secret}`);
    await shot(candidate, 'candidate-job.png');

    ws.close();
  } finally {
    spawn('taskkill', ['/PID', String(chrome.pid), '/T', '/F'], { stdio: 'ignore' });
  }
}

async function main() {
  checkScores();
  checkExtract();
  const server = await startServer();
  try {
    await httpFlows();
    await browserFlows();
    console.log('All talent desk checks passed.');
  } finally {
    server.stop();
    await sleep(700);
    for (const dir of [dataDir, profileDir, shotDir]) {
      for (let attempt = 0; attempt < 6; attempt += 1) {
        try {
          fs.rmSync(dir, { recursive: true, force: true });
          break;
        } catch (error) {
          if (attempt === 5) console.error(`Could not remove ${dir}: ${error.message}`);
          else await sleep(400);
        }
      }
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
