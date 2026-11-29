const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const fileUrl = process.argv[2] || 'file:///D:/Swata/Cursor%20projects/HR/index.html';
const profile = path.join(__dirname, '..', '.chrome-profile-audit');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ONE_LINER = 'Own the control framework for digital lending partners.';
const sourceByUiTitle = {
  'Business Development Associate': 'RB-LS: Business Development Associate',
  'Business Development Associate, first year': 'RB-LS: Business Development Associate',
  'ASHA Home Loan Sales Manager': 'RL - Mortgages:Sales Manager - ASHA Home Loan - Branch',
  'Corporate Banking Relationship Manager': 'CBG:CB RM',
  'Branch Relationship Officer': 'Branch:Branch Relationship Officer',
  'CASA Sales Manager': 'RB-LS:Sales Manager-CASA'
};

function sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }
function assert(condition, message) { if (!condition) throw new Error(message); }
function norm(value) { return String(value || '').replace(/\r\n/g, '\n').replace(/\u00a0/g, ' ').trim(); }
function field(block, name) {
  const match = block.match(new RegExp('<' + name + '>([\\s\\S]*?)</' + name + '>'));
  return match ? match[1].trim() : '';
}
function unescapeOnce(value) {
  return String(value || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, num) => String.fromCodePoint(Number(num)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}
function decode(value) {
  let html = unescapeOnce(unescapeOnce(value));
  html = html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|tr|h\d|li|table)>/gi, '\n').replace(/<\/td>/gi, '\n').replace(/<li[^>]*>/gi, '').replace(/<[^>]+>/g, '');
  html = unescapeOnce(html);
  return html.replace(/\u00a0/g, ' ').replace(/[ \t]+\n/g, '\n').replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}
function after(text, heading) {
  const at = text.toLowerCase().indexOf(heading.toLowerCase());
  if (at < 0) return '';
  return text.slice(at + heading.length).replace(/^[\s:]+/, '');
}
function until(text, headings) {
  const lower = text.toLowerCase();
  let end = text.length;
  headings.forEach((heading) => {
    const at = lower.indexOf(heading.toLowerCase());
    if (at >= 0 && at < end) end = at;
  });
  return text.slice(0, end).trim();
}

async function axisSections() {
  const body = new URLSearchParams({
    careerSiteUrlParams: JSON.stringify({ page: 0, search: 'mira', token: 'WIXhCuz0XRZ7H0GZCwjJ', source: 'CAREERSITE', pagesize: 40 }),
    lang: 'en'
  });
  const search = await (await fetch('https://axisbank.ripplehire.com/candidate/candidatejobsearch', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body
  })).text();
  const listed = [...search.matchAll(/<jobVoList>([\s\S]*?)<\/jobVoList>/g)].map((match) => ({
    seq: field(match[1], 'jobSeq'),
    title: decode(field(match[1], 'jobTitle')),
    location: decode(field(match[1], 'locations'))
  })).filter((job) => job.seq && /mira/i.test(job.location));
  const sections = {};
  for (const job of listed) {
    if (sections[job.title]) continue;
    const url = 'https://axisbank.ripplehire.com/candidate/candidatejobdetail?token=WIXhCuz0XRZ7H0GZCwjJ&jobSeq=' + job.seq + '&source=CAREERSITE&lang=en';
    const detail = await (await fetch(url, { headers: { 'X-Requested-With': 'XMLHttpRequest' } })).text();
    const text = decode(field(detail.split('<jobVO>').pop(), 'jobDesc'));
    sections[job.title] = {
      overview: until(after(text, 'About the Role'), ['Key Responsibilities', 'Key Skills']),
      responsibilities: until(after(text, 'Key Responsibilities'), ['Qualifications', 'Role Proficiencies'])
    };
  }
  return sections;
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

async function main() {
  const sections = await axisSections();
  assert(Object.keys(sections).length >= 5, 'Axis Mira listings did not load');
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch (error) { /* profile lock */ }
  const chrome = spawn(chromePath, [
    '--headless=new', '--disable-gpu', '--disable-cache', '--disk-cache-size=1', '--remote-debugging-port=9229',
    `--user-data-dir=${profile}`, '--allow-file-access-from-files', 'about:blank'
  ], { stdio: 'ignore' });
  try {
    let version = null;
    const started = Date.now();
    while (!version && Date.now() - started < 15000) {
      try {
        const res = await fetch('http://127.0.0.1:9229/json/version');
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
    async function evaluate(expression) {
      const result = await send('Runtime.evaluate', { expression, returnByValue: true }, sessionId);
      if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails).slice(0, 500));
      return result.result && result.result.value;
    }
    const readyAt = Date.now();
    let ready = '';
    while (!ready && Date.now() - readyAt < 12000) {
      ready = await evaluate("document.querySelector('[data-cta=employer]') ? 'yes' : ''");
      if (!ready) await sleep(150);
    }
    assert(ready, 'landing did not open');
    await evaluate("document.querySelector('[data-cta=employer]').click(); true");
    await sleep(300);
    await evaluate("document.querySelector('[data-cta=signin]').click(); true");
    await sleep(200);
    await evaluate("document.querySelector('[name=username]').value='meera.iyer'; document.querySelector('[name=password]').value='manager123'; document.querySelector('form').requestSubmit(); true");
    await sleep(900);
    const titles = JSON.parse(await evaluate("JSON.stringify([...document.querySelectorAll('.desk-job .desk-title')].map((node) => node.textContent))"));
    assert(titles.length, 'Meera desk has no jobs');
    assert(titles[0] !== 'Digital Lending Compliance Manager', 'first job is still Digital Lending Compliance Manager');
    assert(sourceByUiTitle[titles[0]], 'first job is not an Axis Mira role: ' + titles[0]);
    const miraCount = titles.filter((title) => sourceByUiTitle[title]).length;
    assert(miraCount >= 10, 'expected 10 Mira roles on the desk, saw ' + miraCount);
    for (let index = 0; index < titles.length; index += 1) {
      const title = titles[index];
      if (!sourceByUiTitle[title]) continue;
      await evaluate(`document.querySelectorAll('.desk-job')[${index}].querySelector('[aria-label="Job description"]').click(); true`);
      await sleep(200);
      const shown = JSON.parse(await evaluate(`(() => {
        const modal = document.querySelector('.modal');
        const block = (name) => {
          const section = [...modal.querySelectorAll('.block')].find((item) => item.querySelector('h3') && item.querySelector('h3').textContent === name);
          return section && section.querySelector('p') ? section.querySelector('p').innerText : '';
        };
        return JSON.stringify({ title: modal.querySelector('.fine').textContent, overview: block('Role overview'), responsibilities: block('Key responsibilities') });
      })()`));
      const source = sections[sourceByUiTitle[title]];
      assert(shown.title === title, 'popup title ' + shown.title);
      assert(norm(shown.overview) !== ONE_LINER, title + ' role overview is still the one-line demo');
      assert(norm(shown.overview).length > 120, title + ' role overview is shortened (' + shown.overview.length + ' chars)');
      assert(norm(shown.overview) === norm(source.overview), title + ' role overview does not match the Axis listing');
      assert(norm(shown.responsibilities) === norm(source.responsibilities), title + ' key responsibilities do not match the Axis listing');
      await evaluate("[...document.querySelectorAll('.modal button')].find((button) => button.textContent === 'Close').click(); true");
      await sleep(120);
      console.log('exact', title);
    }
    console.log('Desk audit passed. First job:', titles[0]);
    ws.close();
  } finally {
    await new Promise((resolve) => {
      const killer = spawn('taskkill', ['/PID', String(chrome.pid), '/T', '/F'], { stdio: 'ignore' });
      killer.on('exit', () => resolve());
      killer.on('error', () => resolve());
    });
    await sleep(300);
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch (error) { /* profile lock */ }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
