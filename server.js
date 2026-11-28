const fs = require('fs');
const http = require('http');
const path = require('path');

const major = Number(process.versions.node.split('.')[0]);
if (major < 18) {
  console.error('Node.js 18 or newer is required.');
  process.exit(1);
}

const { load, save, UPLOAD_DIR, ROOT } = require('./lib/db');
const { hashPassword, verifyPassword, newId } = require('./lib/password');
const { validateRegistration, validateJob, validateBrd, clean } = require('./lib/validate');
const { extractCv } = require('./lib/extract');
const { parseMultipart } = require('./lib/multipart');
const { rankForJob } = require('./lib/score');
const {
  createSession,
  destroySession,
  currentUser,
  sessionCookie,
  clearCookie,
  sessionIdFrom
} = require('./lib/auth');
const pages = require('./lib/pages');

const PORT = Number(process.env.PORT) || 3000;
const ID_RE = /^[a-f0-9]{18}$/;

function sendHtml(res, status, body, cookie) {
  const headers = {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'self'; style-src 'self'; img-src 'self'; form-action 'self'; base-uri 'self'; frame-ancestors 'none'"
  };
  if (cookie) headers['Set-Cookie'] = cookie;
  res.writeHead(status, headers);
  res.end(body);
}

function redirect(res, location, cookie) {
  const headers = { Location: location };
  if (cookie) headers['Set-Cookie'] = cookie;
  res.writeHead(302, headers);
  res.end();
}

function notFound(res) {
  sendHtml(res, 404, pages.notFoundPage());
}

function homeFor(role) {
  if (role === 'admin') return '/admin';
  if (role === 'manager') return '/manager';
  return '/candidate';
}

function requireRole(req, res, roles) {
  const user = currentUser(req);
  if (!user || !roles.includes(user.role)) {
    req.resume();
    redirect(res, user ? homeFor(user.role) : '/');
    return null;
  }
  return user;
}

function selfView(user) {
  return {
    id: user.id,
    role: user.role,
    username: user.username,
    name: user.name,
    email: user.email,
    phone: user.phone,
    department: user.department || '',
    createdAt: user.createdAt
  };
}

function candidateView(user) {
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    email: user.email,
    phone: user.phone,
    createdAt: user.createdAt
  };
}

function managerView(user) {
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    email: user.email,
    phone: user.phone,
    department: user.department || '',
    createdAt: user.createdAt
  };
}

function jobView(job) {
  return {
    id: job.id,
    title: job.title,
    description: job.description,
    problem: job.problem,
    createdAt: job.createdAt
  };
}

function usersById(db) {
  return new Map(db.users.map((user) => [user.id, user]));
}

function rankedRows(job, db) {
  const byId = usersById(db);
  return rankForJob(job, db.applications).map((row, index) => {
    const candidate = byId.get(row.application.candidateId);
    return {
      rank: index + 1,
      applicationId: row.application.id,
      candidate: candidateView(candidate),
      score: row.score,
      brd: row.application.brd,
      cvText: row.application.cvText,
      cvFileName: row.application.cvFileName,
      createdAt: row.application.createdAt
    };
  });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 6 * 1024 * 1024) {
        const error = new Error('too large');
        error.status = 413;
        reject(error);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function readInput(req) {
  const buffer = await readBody(req);
  const type = String(req.headers['content-type'] || '');
  if (type.includes('multipart/form-data')) {
    const match = type.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
    const boundary = match ? (match[1] || match[2] || '').trim() : '';
    return parseMultipart(buffer, boundary);
  }
  const params = new URLSearchParams(buffer.toString('utf8'));
  const fields = {};
  for (const [key, value] of params) fields[key] = value;
  return { fields, files: {} };
}

function queryOf(url) {
  return {
    error: url.searchParams.get('error') || '',
    note: url.searchParams.get('note') || ''
  };
}

function serveStatic(res, urlPath) {
  const files = {
    '/styles.css': ['styles.css', 'text/css; charset=utf-8'],
    '/favicon.svg': ['favicon.svg', 'image/svg+xml']
  };
  const item = files[urlPath];
  if (!item) return false;
  const full = path.join(ROOT, 'public', item[0]);
  const data = fs.readFileSync(full);
  res.writeHead(200, {
    'Content-Type': item[1],
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(data);
  return true;
}

async function loginPost(req, res, role) {
  if (!['admin', 'candidate', 'manager'].includes(role)) return notFound(res);
  const { fields } = await readInput(req);
  const username = clean(fields.username, 32).toLowerCase();
  const password = String(fields.password || '');
  const user = load().users.find((item) => item.username === username && item.role === role);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    redirect(res, `/login/${role}?error=bad_login`);
    return;
  }
  redirect(res, homeFor(role), sessionCookie(createSession(user.id)));
}

async function registerPost(req, res, role) {
  if (role !== 'candidate' && role !== 'manager') {
    redirect(res, '/');
    return;
  }
  const { fields } = await readInput(req);
  const parsed = validateRegistration(fields, role);
  if (parsed.error) {
    redirect(res, `/register/${role}?error=${parsed.error}`);
    return;
  }
  if (parsed.value.role === 'admin') {
    redirect(res, `/register/${role}?error=role`);
    return;
  }
  const db = load();
  if (db.users.some((item) => item.role === 'admin') && parsed.value.role === 'admin') {
    redirect(res, `/register/${role}?error=role`);
    return;
  }
  if (db.users.some((item) => item.username === parsed.value.username)) {
    redirect(res, `/register/${role}?error=taken`);
    return;
  }
  db.users.push({
    id: newId(),
    role: parsed.value.role,
    username: parsed.value.username,
    passwordHash: hashPassword(parsed.value.password),
    name: parsed.value.name,
    email: parsed.value.email,
    phone: parsed.value.phone,
    department: parsed.value.role === 'manager' ? parsed.value.department : '',
    createdAt: new Date().toISOString()
  });
  save();
  const created = db.users[db.users.length - 1];
  redirect(res, `${homeFor(created.role)}?note=registered`, sessionCookie(createSession(created.id)));
}

async function postJob(req, res, user) {
  const { fields } = await readInput(req);
  const parsed = validateJob(fields);
  if (parsed.error) {
    redirect(res, '/manager/jobs/new?error=job');
    return;
  }
  const db = load();
  db.jobs.push({
    id: newId(),
    managerId: user.id,
    title: parsed.value.title,
    description: parsed.value.description,
    problem: parsed.value.problem,
    createdAt: new Date().toISOString()
  });
  save();
  redirect(res, '/manager?note=posted');
}

async function apply(req, res, user, jobId) {
  const db = load();
  const job = db.jobs.find((item) => item.id === jobId);
  if (!job) return notFound(res);
  if (db.applications.some((item) => item.jobId === job.id && item.candidateId === user.id)) {
    req.resume();
    redirect(res, `/candidate/jobs/${job.id}?error=duplicate`);
    return;
  }
  let input;
  try {
    input = await readInput(req);
  } catch (error) {
    if (error.status === 413) {
      redirect(res, `/candidate/jobs/${job.id}?error=cv_large`);
      return;
    }
    throw error;
  }
  const brd = validateBrd(input.fields);
  if (brd.error) {
    redirect(res, `/candidate/jobs/${job.id}?error=${brd.error}`);
    return;
  }
  const file = input.files.cv;
  if (!file || !file.buffer || !file.buffer.length) {
    redirect(res, `/candidate/jobs/${job.id}?error=cv`);
    return;
  }
  let cvText = '';
  try {
    cvText = extractCv(file.filename, file.buffer);
  } catch (error) {
    redirect(res, `/candidate/jobs/${job.id}?error=${error.code || 'cv_read'}`);
    return;
  }
  const id = newId();
  const safe = path.basename(file.filename).replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80) || 'cv.txt';
  const stored = `${id}-${safe}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, stored), file.buffer);
  db.applications.push({
    id,
    jobId: job.id,
    candidateId: user.id,
    cvText,
    cvFileName: safe,
    cvStoredName: stored,
    brd: brd.value,
    createdAt: new Date().toISOString()
  });
  save();
  redirect(res, '/candidate?note=submitted');
}

function downloadCv(req, res, applicationId) {
  const user = currentUser(req);
  if (!user) return redirect(res, '/');
  const db = load();
  const application = db.applications.find((item) => item.id === applicationId);
  if (!application) return notFound(res);
  const allowed = user.role === 'admin'
    || user.role === 'manager'
    || (user.role === 'candidate' && user.id === application.candidateId);
  if (!allowed) return redirect(res, homeFor(user.role));
  if (path.basename(application.cvStoredName) !== application.cvStoredName) return notFound(res);
  const full = path.resolve(UPLOAD_DIR, application.cvStoredName);
  const root = path.resolve(UPLOAD_DIR);
  if (!full.startsWith(`${root}${path.sep}`)) return notFound(res);
  if (!fs.existsSync(full)) return notFound(res);
  const data = fs.readFileSync(full);
  const filename = String(application.cvFileName || 'cv.txt').replace(/"/g, '');
  res.writeHead(200, {
    'Content-Type': 'application/octet-stream',
    'Content-Disposition': `attachment; filename="${filename}"`,
    'Content-Length': data.length,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store'
  });
  res.end(data);
}

function candidateSubmissions(db, candidateId, audience) {
  const byId = usersById(db);
  return db.applications
    .filter((item) => item.candidateId === candidateId)
    .map((application) => {
      const job = db.jobs.find((item) => item.id === application.jobId);
      const manager = job ? byId.get(job.managerId) : null;
      const ranked = job ? rankedRows(job, db) : [];
      const mine = ranked.find((row) => row.applicationId === application.id);
      return {
        applicationId: application.id,
        jobTitle: job ? job.title : 'Opening',
        createdAt: application.createdAt,
        brd: application.brd,
        cvText: application.cvText,
        cvFileName: application.cvFileName,
        score: audience === 'candidate' ? null : (mine ? mine.score : null),
        managerName: audience === 'admin' && manager ? manager.name : '',
        managerEmail: audience === 'admin' && manager ? manager.email : ''
      };
    });
}

const routes = [
  ['GET', '/', async (req, res) => {
    const user = currentUser(req);
    if (user) return redirect(res, homeFor(user.role));
    sendHtml(res, 200, pages.landingPage());
  }],
  ['GET', '/login/:role', async (req, res, params, url) => {
    if (!['admin', 'candidate', 'manager'].includes(params.role)) return notFound(res);
    const user = currentUser(req);
    if (user) return redirect(res, homeFor(user.role));
    sendHtml(res, 200, pages.loginPage({ role: params.role, error: queryOf(url).error }));
  }],
  ['POST', '/login/:role', async (req, res, params) => loginPost(req, res, params.role)],
  ['GET', '/register/:role', async (req, res, params, url) => {
    if (params.role !== 'candidate' && params.role !== 'manager') return notFound(res);
    const user = currentUser(req);
    if (user) return redirect(res, homeFor(user.role));
    sendHtml(res, 200, pages.registerPage({ role: params.role, error: queryOf(url).error }));
  }],
  ['POST', '/register/:role', async (req, res, params) => registerPost(req, res, params.role)],
  ['POST', '/logout', async (req, res) => {
    destroySession(sessionIdFrom(req));
    redirect(res, '/', clearCookie());
  }],
  ['GET', '/candidate', async (req, res, _params, url) => {
    const user = requireRole(req, res, ['candidate']);
    if (!user) return;
    const db = load();
    const jobs = db.jobs
      .slice()
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .map((job) => ({
        ...jobView(job),
        applied: db.applications.some((item) => item.jobId === job.id && item.candidateId === user.id)
      }));
    sendHtml(res, 200, pages.candidateHome({ user: selfView(user), jobs, note: queryOf(url).note }));
  }],
  ['GET', '/candidate/profile', async (req, res) => {
    const user = requireRole(req, res, ['candidate']);
    if (!user) return;
    const submissions = candidateSubmissions(load(), user.id, 'candidate');
    sendHtml(res, 200, pages.candidateProfile({ user: selfView(user), submissions }));
  }],
  ['GET', '/candidate/jobs/:id', async (req, res, params, url) => {
    const user = requireRole(req, res, ['candidate']);
    if (!user) return;
    if (!ID_RE.test(params.id)) return notFound(res);
    const db = load();
    const job = db.jobs.find((item) => item.id === params.id);
    if (!job) return notFound(res);
    const application = db.applications.find((item) => item.jobId === job.id && item.candidateId === user.id) || null;
    sendHtml(res, 200, pages.candidateJob({
      user: selfView(user),
      job: jobView(job),
      application,
      error: queryOf(url).error
    }));
  }],
  ['POST', '/candidate/jobs/:id/apply', async (req, res, params) => {
    const user = requireRole(req, res, ['candidate']);
    if (!user) return;
    if (!ID_RE.test(params.id)) return notFound(res);
    await apply(req, res, user, params.id);
  }],
  ['GET', '/manager', async (req, res, _params, url) => {
    const user = requireRole(req, res, ['manager']);
    if (!user) return;
    const db = load();
    const openings = db.jobs
      .filter((job) => job.managerId === user.id)
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .map((job) => {
        const ranked = rankedRows(job, db);
        return {
          job: jobView(job),
          top: ranked.slice(0, 3),
          rest: ranked.slice(3),
          total: ranked.length
        };
      });
    sendHtml(res, 200, pages.managerHome({ user: selfView(user), openings, note: queryOf(url).note }));
  }],
  ['GET', '/manager/jobs/new', async (req, res, _params, url) => {
    const user = requireRole(req, res, ['manager']);
    if (!user) return;
    sendHtml(res, 200, pages.managerNewJob({ user: selfView(user), error: queryOf(url).error }));
  }],
  ['POST', '/manager/jobs', async (req, res) => {
    const user = requireRole(req, res, ['manager']);
    if (!user) return;
    await postJob(req, res, user);
  }],
  ['GET', '/manager/jobs/:id', async (req, res, params) => {
    const user = requireRole(req, res, ['manager']);
    if (!user) return;
    if (!ID_RE.test(params.id)) return notFound(res);
    const db = load();
    const job = db.jobs.find((item) => item.id === params.id && item.managerId === user.id);
    if (!job) return notFound(res);
    sendHtml(res, 200, pages.managerJob({
      user: selfView(user),
      job: jobView(job),
      ranked: rankedRows(job, db)
    }));
  }],
  ['GET', '/manager/candidates', async (req, res) => {
    const user = requireRole(req, res, ['manager']);
    if (!user) return;
    const db = load();
    const candidates = db.users
      .filter((item) => item.role === 'candidate')
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((item) => ({
        ...candidateView(item),
        submissions: db.applications.filter((application) => application.candidateId === item.id).length
      }));
    sendHtml(res, 200, pages.managerCandidates({ user: selfView(user), candidates }));
  }],
  ['GET', '/manager/candidates/:id', async (req, res, params) => {
    const user = requireRole(req, res, ['manager']);
    if (!user) return;
    if (!ID_RE.test(params.id)) return notFound(res);
    const db = load();
    const candidate = db.users.find((item) => item.id === params.id && item.role === 'candidate');
    if (!candidate) return notFound(res);
    sendHtml(res, 200, pages.managerCandidate({
      user: selfView(user),
      candidate: candidateView(candidate),
      submissions: candidateSubmissions(db, candidate.id, 'manager')
    }));
  }],
  ['GET', '/admin', async (req, res) => {
    const user = requireRole(req, res, ['admin']);
    if (!user) return;
    const db = load();
    const managers = db.users.filter((item) => item.role === 'manager').map((item) => ({
      ...managerView(item),
      jobs: db.jobs.filter((job) => job.managerId === item.id).length
    }));
    const candidates = db.users.filter((item) => item.role === 'candidate').map((item) => ({
      ...candidateView(item),
      submissions: db.applications.filter((application) => application.candidateId === item.id).length
    }));
    const byId = usersById(db);
    const jobs = db.jobs.map((job) => ({
      ...jobView(job),
      manager: managerView(byId.get(job.managerId)),
      top: rankedRows(job, db).slice(0, 3)
    }));
    sendHtml(res, 200, pages.adminHome({
      user: selfView(user),
      stats: {
        managers: managers.length,
        candidates: candidates.length,
        jobs: db.jobs.length,
        submissions: db.applications.length
      },
      managers,
      candidates,
      jobs
    }));
  }],
  ['GET', '/admin/jobs/:id', async (req, res, params) => {
    const user = requireRole(req, res, ['admin']);
    if (!user) return;
    if (!ID_RE.test(params.id)) return notFound(res);
    const db = load();
    const job = db.jobs.find((item) => item.id === params.id);
    if (!job) return notFound(res);
    const manager = db.users.find((item) => item.id === job.managerId);
    sendHtml(res, 200, pages.adminJob({
      user: selfView(user),
      job: jobView(job),
      manager: managerView(manager),
      ranked: rankedRows(job, db)
    }));
  }],
  ['GET', '/admin/candidates/:id', async (req, res, params) => {
    const user = requireRole(req, res, ['admin']);
    if (!user) return;
    if (!ID_RE.test(params.id)) return notFound(res);
    const db = load();
    const candidate = db.users.find((item) => item.id === params.id && item.role === 'candidate');
    if (!candidate) return notFound(res);
    sendHtml(res, 200, pages.adminCandidate({
      user: selfView(user),
      candidate: candidateView(candidate),
      submissions: candidateSubmissions(db, candidate.id, 'admin')
    }));
  }],
  ['GET', '/cv/:id', async (req, res, params) => {
    if (!ID_RE.test(params.id)) return notFound(res);
    downloadCv(req, res, params.id);
  }]
];

function matchRoute(method, pathname) {
  for (const [routeMethod, routePath, handler] of routes) {
    if (routeMethod !== method) continue;
    const keys = [];
    const pattern = routePath.replace(/:([A-Za-z]+)/g, (_, key) => {
      keys.push(key);
      return '([^/]+)';
    });
    const match = pathname.match(new RegExp(`^${pattern}$`));
    if (!match) continue;
    const params = {};
    keys.forEach((key, index) => {
      params[key] = decodeURIComponent(match[index + 1]);
    });
    return { handler, params };
  }
  return null;
}

async function onRequest(req, res) {
  const url = new URL(req.url, 'http://127.0.0.1');
  try {
    if (req.method === 'GET' && serveStatic(res, url.pathname)) return;
    const route = matchRoute(req.method || 'GET', url.pathname);
    if (!route) return notFound(res);
    await route.handler(req, res, route.params, url);
  } catch (error) {
    if (error.status === 413) {
      sendHtml(res, 413, pages.notFoundPage());
      return;
    }
    console.error(error);
    sendHtml(res, 500, pages.notFoundPage());
  }
}

function listen(port, host) {
  const server = http.createServer(onRequest);
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => resolve(server));
  });
}

const servers = [];

async function main() {
  load();
  servers.push(await listen(PORT, '127.0.0.1'));
  console.log(`Talent Desk is running at http://127.0.0.1:${PORT}`);
  try {
    servers.push(await listen(PORT, '::1'));
  } catch (error) {
    if (error.code !== 'EADDRINUSE' && error.code !== 'EAFNOSUPPORT') {
      console.error(`IPv6 localhost was not bound (${error.code}). Use http://127.0.0.1:${PORT}`);
    }
  }
}

if (require.main === module) {
  main().catch((error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Stop the other process or set PORT.`);
    } else {
      console.error(error);
    }
    process.exit(1);
  });
}

module.exports = { onRequest };
