const html = htm.bind(React.createElement);
const { useState, useEffect } = React;

const STORE_KEY = 'talent-desk-html-v1';
const SESSION_KEY = 'talent-desk-user';
const CONCEPTS = [
  { id: 'digital lending', aliases: ['digital lending', 'digital loan', 'digital loans'] },
  { id: 'lending service providers', aliases: ['lending service provider', 'lending service providers', 'lsps', 'lsp'] },
  { id: 'key fact statement', aliases: ['key fact statement', 'key fact statements', 'kfs'] },
  { id: 'undisclosed fees', aliases: ['undisclosed fee', 'undisclosed fees', 'hidden charges', 'hidden fees'] },
  { id: 'consent', aliases: ['consent'] },
  { id: 'cooling-off', aliases: ['cooling-off', 'cooling off', 'look-up period', 'lookup period', 'look up period'] },
  { id: 'grievance redressal', aliases: ['grievance redressal', 'grievance', 'grievances', 'complaint', 'complaints', 'redressal', 'ombudsman'] },
  { id: 'partner onboarding', aliases: ['partner onboarding', 'onboarding'] },
  { id: 'supervisory review', aliases: ['supervisory review', 'supervisory', 'supervision'] },
  { id: 'fair practices', aliases: ['fair practices code', 'fair practices', 'fair practice'] },
  { id: 'credit bureau', aliases: ['credit bureau', 'credit information', 'cibil', 'bureau'] },
  { id: 'kyc', aliases: ['know your customer', 'ckyc', 'kyc'] },
  { id: 'loan origination', aliases: ['loan origination system', 'loan origination', 'origination system', 'los'] },
  { id: 'reserve bank', aliases: ['reserve bank of india', 'reserve bank', 'rbi'] },
  { id: 'control framework', aliases: ['control framework', 'operating controls'] },
  { id: 'disclosure', aliases: ['disclosures', 'disclosure', 'disclose', 'disclosed'] },
  { id: 'workflow', aliases: ['workflows', 'workflow'] },
  { id: 'internal audit', aliases: ['internal audit'] },
  { id: 'core banking', aliases: ['core banking', 'cbs'] },
  { id: 'monitoring', aliases: ['exception report', 'monitoring', 'oversight'] },
  { id: 'sanction', aliases: ['disbursement', 'sanction'] },
  { id: 'policy', aliases: ['policies', 'policy'] }
];
const STOP = new Set('a an the and or of to for in on at by with from as is are was were be been being this that these those it its their his her our your they them we you i not no nor but if then than so such into over under about after before between within without during per via using use used also can may will would should could each any all more most some only own same new have has had do does did other another there here when where what which who how why out up down off too very just already still across onto upon against through among both few many much than them into from your our their its because while whilst customer need needs needed before next clear make making work working team teams role roles including include included another really something someone people person shall must'.split(/\s+/));
const DEPARTMENTS = ['customer service', 'information security', 'internal audit', 'compliance', 'operations', 'technology', 'collections', 'engineering', 'legal', 'credit', 'finance', 'audit', 'product', 'risk'];
const SYSTEMS = ['loan origination', 'grievance tracker', 'core banking', 'ckyc', 'lms', 'cbs', 'crm', 'los'];
const NEEDS = {
  candidate: 'candidate', 'candidate-job': 'candidate', 'candidate-profile': 'candidate',
  manager: 'manager', 'manager-new': 'manager', 'manager-job': 'manager', 'manager-people': 'manager', 'manager-person': 'manager',
  admin: 'admin', 'admin-job': 'admin', 'admin-person': 'admin'
};

function loadDb() {
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.users && parsed.jobs && parsed.applications) return parsed;
    }
  } catch (error) { /* seed */ }
  const copy = JSON.parse(JSON.stringify(SEED));
  localStorage.setItem(STORE_KEY, JSON.stringify(copy));
  return copy;
}

function uid() {
  const bytes = new Uint8Array(9);
  crypto.getRandomValues(bytes);
  return [...bytes].map((value) => value.toString(16).padStart(2, '0')).join('');
}

function homeFor(role) {
  if (role === 'admin') return 'admin';
  if (role === 'manager') return 'manager';
  return 'candidate';
}

function normalize(text) {
  return String(text || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
}
function hasPhrase(normalized, phrase) {
  const needle = normalize(phrase);
  if (!needle) return false;
  return new RegExp(`(?:^| )${needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?: |$)`).test(normalized);
}
function conceptsIn(text) {
  const normalized = normalize(text);
  return CONCEPTS.filter((concept) => concept.aliases.some((alias) => hasPhrase(normalized, alias))).map((concept) => concept.id);
}
function tokens(text) {
  return normalize(text).split(' ').filter((word) => word.length >= 4 && !STOP.has(word));
}
function unique(list) { return [...new Set(list)]; }
function coverage(sourceText, targetText) {
  const sourceConcepts = conceptsIn(sourceText);
  const targetConcepts = new Set(conceptsIn(targetText));
  const matched = sourceConcepts.filter((id) => targetConcepts.has(id));
  const missing = sourceConcepts.filter((id) => !targetConcepts.has(id));
  const conceptRatio = sourceConcepts.length ? matched.length / sourceConcepts.length : 0;
  const sourceTokens = unique(tokens(sourceText));
  const targetTokens = new Set(tokens(targetText));
  const tokenRatio = sourceTokens.length ? sourceTokens.filter((word) => targetTokens.has(word)).length / sourceTokens.length : 0;
  return { ratio: sourceConcepts.length ? (0.8 * conceptRatio) + (0.2 * tokenRatio) : tokenRatio, matched, missing };
}
function clamp(n, max) { return Math.max(0, Math.min(max, Math.round(n))); }
function sectionPoints(text) {
  const length = String(text || '').trim().length;
  if (!length) return 0;
  if (length < 40) return 1;
  if (length < 120) return 2;
  return 3;
}
function departmentScore(text) {
  const normalized = normalize(text);
  if (!normalized) return 0;
  const found = DEPARTMENTS.filter((name) => hasPhrase(normalized, name)).length;
  if (found >= 3) return 4;
  if (found === 2) return 3;
  if (found === 1) return 2;
  return normalized.length > 40 ? 1 : 0;
}
function rbiScore(text, problem) {
  const normalized = normalize(text);
  if (!normalized) return { points: 0, note: 'The RBI section is empty' };
  const mentionsRbi = hasPhrase(normalized, 'rbi') || normalized.includes('reserve bank');
  const instrument = /guideline|circular|master direction|direction|fair practices|key fact|kyc|digital lending/.test(normalized);
  const specific = /202\d|september|master direction|digital lending guidelines|fair practices code|key fact statement/.test(normalized);
  const tied = coverage(problem, text).ratio >= 0.2;
  if (!mentionsRbi && !instrument) return { points: 0, note: 'No RBI or regulatory instrument is cited' };
  if (mentionsRbi && specific && tied) return { points: 4, note: 'The RBI reference names a specific instrument and ties it to the problem' };
  if (mentionsRbi && (specific || instrument)) return { points: 3, note: 'The RBI reference cites a regulatory instrument' };
  if (mentionsRbi) return { points: 2, note: 'RBI is named, without a specific instrument' };
  return { points: 1, note: 'Regulatory language is present, without a clear RBI citation' };
}
function workflowScore(text, problem) {
  const normalized = normalize(text);
  if (!normalized) return 0;
  const systems = SYSTEMS.filter((name) => hasPhrase(normalized, name)).length;
  const ratio = coverage(problem, text).ratio;
  let points = systems >= 2 ? 2 : systems === 1 ? 1 : 0;
  if (ratio >= 0.28) points += 2;
  else if (ratio >= 0.12) points += 1;
  return Math.min(4, points);
}
function alignmentPoints(cover) {
  const count = cover.matched.length;
  if (count >= 3) return 4;
  if (count === 2) return 3;
  if (count === 1) return 1;
  return 0;
}
function specificityScore(brdText) {
  let count = 0;
  if (/\b20\d{2}\b/.test(brdText)) count += 1;
  if (/\b\d+\s*-?\s*(day|days|percent|%)\b/i.test(brdText)) count += 1;
  if (/\b(LOS|LMS|CBS|CKYC|CRM|KFS|LSP)s?\b/.test(brdText)) count += 1;
  if (/\b(accountable|first-line|monthly|quarterly|weekly)\b/i.test(brdText)) count += 1;
  return [0, 4, 6, 8, 10][Math.min(4, count)];
}
function fitPoints(partList, cap) {
  const parts = partList.map((part) => ({ ...part }));
  let extra = parts.reduce((sum, part) => sum + part.points, 0) - cap;
  if (extra > 0) {
    [...parts].sort((a, b) => b.points - a.points).forEach((part) => {
      const cut = Math.min(extra, part.points);
      part.points -= cut;
      extra -= cut;
    });
  }
  return parts;
}
function scoreApplication(job, cvText, brd) {
  const problem = String(job.problem || '');
  const sections = ['objective', 'scope', 'departments', 'rbiReference', 'workflow'].map((key) => String(brd?.[key] || ''));
  const [objective, scope, departments, rbiReference, workflow] = sections;
  const fullBrd = sections.join('\n');
  const thin = fullBrd.trim().length < 500;
  const damp = thin ? 0.5 : 1;
  const problemCover = coverage(problem, fullBrd);
  const rbi = rbiScore(rbiReference, problem);
  const solutionParts = fitPoints([
    { label: 'Section completeness', points: sections.reduce((sum, text) => sum + sectionPoints(text), 0), max: 15 },
    { label: 'Problem coverage', points: clamp(problemCover.ratio * 25 * damp, 25), max: 25 },
    { label: 'Objective alignment', points: clamp(alignmentPoints(coverage(problem, objective)) * damp, 4), max: 4 },
    { label: 'Scope alignment', points: clamp(alignmentPoints(coverage(problem, scope)) * damp, 4), max: 4 },
    { label: 'Departments named', points: departmentScore(departments), max: 4 },
    { label: 'RBI reference', points: rbi.points, max: 4 },
    { label: 'Workflow and systems', points: workflowScore(workflow, problem), max: 4 },
    { label: 'Specificity', points: specificityScore(fullBrd), max: 10 }
  ], 70);
  const cvCover = coverage(`${job.title || ''}\n${job.description || ''}`, cvText || '');
  const titleHits = unique(tokens(job.title || '')).filter((word) => new Set(tokens(cvText || '')).has(word));
  const titleRatio = unique(tokens(job.title || '')).length ? titleHits.length / unique(tokens(job.title || '')).length : 0;
  const hasYears = /\b\d+\+?\s*(years|yrs)\b/i.test(cvText || '');
  const hasVerbs = /\b(led|managed|owned|drafted|designed|implemented|responsible|wrote|built|ran)\b/i.test(cvText || '');
  const experience = hasYears && hasVerbs ? 4 : hasYears || hasVerbs ? 2 : 0;
  const cvParts = fitPoints([
    { label: 'CV overlap with the job description', points: clamp(cvCover.ratio * 20, 20), max: 20 },
    { label: 'Role-title overlap', points: clamp(titleRatio * 6, 6), max: 6 },
    { label: 'Experience evidence', points: experience, max: 4 }
  ], 30);
  const solution = solutionParts.reduce((sum, part) => sum + part.points, 0);
  const cv = cvParts.reduce((sum, part) => sum + part.points, 0);
  const matched = problemCover.matched.slice(0, 5).join(', ');
  const missing = problemCover.missing.slice(0, 3).join(', ');
  let solutionReason = `Solution fit ${solution}/70. ${matched ? `It addresses ${matched}. ` : 'It does not address the concrete themes in the problem. '}`;
  if (missing) solutionReason += `Little on ${missing}. `;
  solutionReason += `${rbi.note}.`;
  if (thin) solutionReason += ' Several sections are too short to show how the work would run.';
  const cvMatched = cvCover.matched.slice(0, 5).join(', ');
  const cvMissing = cvCover.missing.slice(0, 3).join(', ');
  let cvReason = `CV fit ${cv}/30. ${cvMatched ? `Overlaps the job description on ${cvMatched}. ` : 'Little overlap with the job description. '}`;
  if (cvMissing) cvReason += `Not visible on the CV: ${cvMissing}. `;
  cvReason += titleHits.length ? `Title language present: ${titleHits.join(', ')}.` : 'The job title is not reflected on the CV.';
  return { total: solution + cv, solution, cv, solutionReason: solutionReason.replace(/\s+/g, ' ').trim(), cvReason: cvReason.replace(/\s+/g, ' ').trim(), breakdown: [...solutionParts, ...cvParts] };
}
function rankedFor(db, job) {
  return db.applications
    .filter((application) => application.jobId === job.id)
    .map((application) => ({
      application,
      candidate: db.users.find((user) => user.id === application.candidateId),
      score: scoreApplication(job, application.cvText, application.brd)
    }))
    .filter((row) => row.candidate)
    .sort((a, b) => b.score.total - a.score.total || b.score.solution - a.score.solution || String(a.application.createdAt).localeCompare(String(b.application.createdAt)))
    .map((row, index) => ({ ...row, rank: index + 1 }));
}
function formatWhen(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `${new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' }).format(date)} IST`;
}
function excerpt(text, length = 220) {
  const flat = String(text || '').replace(/\s+/g, ' ').trim();
  return flat.length <= length ? flat : `${flat.slice(0, length - 1).trim()}…`;
}
function initials(name) {
  return String(name || '?').split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
}
function clean(value, max) { return String(value || '').replace(/\u0000/g, '').trim().slice(0, max); }

function Mark() {
  return html`<span className="mark">Q</span>`;
}
function Brand({ onClick }) {
  return html`<button className="brand" type="button" onClick=${onClick}><${Mark} />Quorum</button>`;
}
function Banner({ kind, text }) {
  if (!text) return null;
  return html`<p className=${`banner ${kind}`} role="status">${text}</p>`;
}
function ScoreBlock({ score }) {
  return html`<div className="scoreblock">
    <div className="scorehead"><strong>${score.total}</strong><span>/100</span></div>
    <div className="splitbar" aria-hidden="true"><span className="sol" style=${{ width: `${score.solution}%` }}></span><span className="cv" style=${{ width: `${score.cv}%` }}></span></div>
    <p className="splitline"><span>Solution ${score.solution}/70</span><span>CV ${score.cv}/30</span></p>
    <p className="reason">${score.solutionReason}</p>
    <p className="reason">${score.cvReason}</p>
    <details><summary>Score breakdown</summary><dl className="parts">${score.breakdown.map((part) => html`<div key=${part.label}><dt>${part.label}</dt><dd>${part.points}/${part.max}</dd></div>`)}</dl></details>
  </div>`;
}
function BrdView({ brd }) {
  const sections = [
    ['Objective', brd.objective],
    ['Scope of work', brd.scope],
    ['Departments involved', brd.departments],
    ['RBI reference that supports the solution', brd.rbiReference],
    ['Workflow and systems required', brd.workflow]
  ];
  return html`<div className="brd">${sections.map(([label, text]) => html`<section key=${label}><h3>${label}</h3><div className="prose">${text}</div></section>`)}</div>`;
}
function Shell({ user, active, go, logout, children }) {
  const items = user.role === 'candidate'
    ? [['candidate', 'Open briefs'], ['candidate-profile', 'Your profile']]
    : user.role === 'manager'
      ? [['manager', 'Shortlists'], ['manager-new', 'Post a brief'], ['manager-people', 'All candidates']]
      : [['admin', 'The marketplace']];
  return html`<div className="frame">
    <aside className="sidebar">
      <${Brand} onClick=${() => go(homeFor(user.role))} />
      <div className="who-block">
        <div className="avatar">${initials(user.name)}</div>
        <h2>${user.name}</h2>
        <p className="muted">${user.role === 'manager' ? user.department : user.role === 'admin' ? 'Portal admin' : 'Candidate'}</p>
      </div>
      <nav className="side-nav">
        ${items.map(([name, label]) => html`<button key=${name} type="button" className=${active === name ? 'active' : ''} onClick=${() => go(name)}>${label}</button>`)}
      </nav>
      <button className="side-out" type="button" data-go="logout" onClick=${logout}>Log out</button>
    </aside>
    <main className="main">${children}</main>
  </div>`;
}

function Landing({ db, go, resetDemo }) {
  const job = db.jobs[0];
  const top = job ? rankedFor(db, job).slice(0, 3) : [];
  return html`<div>
    <header className="topnav">
      <${Brand} onClick=${() => go('landing')} />
      <nav className="nav-links">
        <button type="button" onClick=${() => go('login', { role: 'candidate' })}>Candidates</button>
        <button type="button" onClick=${() => go('login', { role: 'manager' })}>Hiring managers</button>
        <button type="button" onClick=${() => go('login', { role: 'admin' })}>Admin</button>
      </nav>
    </header>
    <section className="hero">
      <div>
        <p className="eyebrow">Job portal · both sides</p>
        <h1>The brief is the job.</h1>
        <p className="lede">Quorum is a job portal, not a staffing agency. Hiring managers post the role and the problem. Candidates answer with a CV and a written solution. The portal ranks the fit, so neither side is guessing from a pile of applications.</p>
        <div className="hero-actions">
          <button className="button" type="button" data-role="candidate" onClick=${() => go('login', { role: 'candidate' })}>Continue as candidate</button>
          <button className="button ghost" type="button" data-role="manager" onClick=${() => go('login', { role: 'manager' })}>Continue as hiring manager</button>
        </div>
      </div>
      <aside className="hero-panel">
        <h2>${job ? job.title : 'A live shortlist'}</h2>
        <p className="panel-label">What a hiring manager sees. The candidate sees the brief only, never the manager’s private details.</p>
        ${top.map((row) => html`<div className="mini" key=${row.candidate.id}>
          <span className="pill-rank">${row.rank}</span>
          <div><strong>${row.candidate.name}</strong><span>Solution ${row.score.solution}/70 · CV ${row.score.cv}/30</span></div>
          <div className="score-lg">${row.score.total}<small>/100</small></div>
        </div>`)}
      </aside>
    </section>
    <section className="section">
      <h2>Both sides leave with something.</h2>
      <div className="benefit-grid">
        <article className="card">
          <p className="num">For candidates</p>
          <h3>Answer the problem, not a black box.</h3>
          <p>You see the job description and the problem the team is actually facing. Your CV, contact details, and solution are what every hiring manager can read. Their phone, email, and department stay hidden.</p>
        </article>
        <article className="card">
          <p className="num">For hiring managers</p>
          <h3>A shortlist of three, with the reason.</h3>
          <p>You post the brief. Quorum scores each solution against that problem (70) and each CV against the description (30). You open any candidate profile. Your own details never appear on the posting.</p>
        </article>
      </div>
    </section>
    <section className="section">
      <h2>How a brief moves.</h2>
      <div className="steps">
        <article className="card"><p className="num">01</p><h3>Post the problem</h3><p>The hiring manager writes the role and the situation they need solved.</p></article>
        <article className="card"><p className="num">02</p><h3>Send a solution</h3><p>The candidate uploads a CV and a BRD: objective, scope, departments, an RBI reference, and the workflow.</p></article>
        <article className="card"><p className="num">03</p><h3>Read the top three</h3><p>The portal ranks on this computer and writes a short reason for each score. No external service.</p></article>
      </div>
    </section>
    <section className="section">
      <h2>Choose a door.</h2>
      <div className="role-grid">
        <article className="role candidate">
          <p className="num">01</p>
          <h3>Candidate</h3>
          <p>Browse open briefs and submit the work you would actually do.</p>
          <button className="button" type="button" data-role="candidate" onClick=${() => go('login', { role: 'candidate' })}>Continue as candidate</button>
        </article>
        <article className="role manager">
          <p className="num">02</p>
          <h3>Hiring manager</h3>
          <p>Post a brief and open the top three answers beside every profile.</p>
          <button className="button" type="button" data-role="manager" onClick=${() => go('login', { role: 'manager' })}>Continue as hiring manager</button>
        </article>
        <article className="role admin">
          <p className="num">03</p>
          <h3>Admin</h3>
          <p>See every manager, including the details candidates never see, plus every ranking.</p>
          <button className="button ghost" type="button" data-role="admin" onClick=${() => go('login', { role: 'admin' })}>Continue as admin</button>
        </article>
      </div>
    </section>
    <footer className="site-footer">
      <span>Quorum · a two-sided job portal. Scores run in this browser.</span>
      <button type="button" onClick=${resetDemo}>Reset demo data</button>
    </footer>
  </div>`;
}

function Login({ role, go }) {
  const [error, setError] = useState('');
  const copy = {
    candidate: ['Candidate', 'Sign in to the briefs', html`<div className="demo-box"><strong>Seeded candidates</strong><p>Password <code>candidate123</code></p><p><code>arjun.mehta</code> · <code>neha.kulkarni</code> · <code>rohan.desai</code> · <code>fatima.qureshi</code></p></div>`],
    manager: ['Hiring manager', 'Sign in to your shortlists', html`<div className="demo-box"><strong>Seeded hiring manager</strong><p>Username <code>meera.iyer</code></p><p>Password <code>manager123</code></p></div>`],
    admin: ['Admin', 'Sign in to the marketplace', html`<div className="demo-box"><strong>Local demo login</strong><p>Username <code>admin</code></p><p>Password <code>admin123</code></p><p>One admin. It cannot be registered again.</p></div>`]
  }[role] || ['Candidate', 'Sign in', null];
  function onSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.target);
    const username = clean(data.get('username'), 32).toLowerCase();
    const password = String(data.get('password') || '');
    const user = loadDb().users.find((item) => item.username === username && item.role === role && item.password === password);
    if (!user) { setError('Those credentials do not match this role.'); return; }
    sessionStorage.setItem(SESSION_KEY, user.id);
    go(homeFor(role), { userId: user.id });
  }
  return html`<div className="auth-screen"><section className="auth-card">
    <button className="brand" type="button" onClick=${() => go('landing')}><${Mark} />Quorum</button>
    <p className="eyebrow">${copy[0]}</p>
    <h1>${copy[1]}</h1>
    <${Banner} kind="bad" text=${error} />
    <form onSubmit=${onSubmit}>
      <label className="field"><span>Username</span><input name="username" autocomplete="username" required /></label>
      <label className="field"><span>Password</span><input name="password" type="password" autocomplete="current-password" required /></label>
      <button className="button" type="submit">Sign in</button>
    </form>
    ${copy[2]}
    ${role !== 'admin' ? html`<p className="alt"><button type="button" onClick=${() => go('register', { role })}>Create a ${role === 'manager' ? 'hiring manager' : 'candidate'} account</button></p>` : null}
    <p className="alt"><button type="button" onClick=${() => go('landing')}>Choose a different role</button></p>
  </section></div>`;
}

function Register({ role, go, commit }) {
  const manager = role === 'manager';
  const [error, setError] = useState('');
  function onSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.target);
    const value = {
      name: clean(data.get('name'), 80),
      email: clean(data.get('email'), 120).toLowerCase(),
      phone: clean(data.get('phone'), 20),
      department: clean(data.get('department'), 80),
      username: clean(data.get('username'), 32).toLowerCase(),
      password: String(data.get('password') || ''),
      confirm: String(data.get('confirm') || '')
    };
    const db = JSON.parse(JSON.stringify(loadDb()));
    let message = '';
    if (!value.name || !value.email || !value.phone || !value.username || !value.password || (manager && value.department.length < 2)) message = 'Fill in every field.';
    else if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(value.username)) message = 'Usernames use 3 to 32 letters, numbers, dots, hyphens, or underscores.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) message = 'Enter a valid email address.';
    else if (value.phone.replace(/\D/g, '').length < 8) message = 'Enter a phone number with 8 to 15 digits.';
    else if (value.password.length < 6) message = 'Use a password of at least 6 characters.';
    else if (value.password !== value.confirm) message = 'The two passwords do not match.';
    else if (db.users.some((item) => item.username === value.username)) message = 'That username is already registered.';
    if (message) { setError(message); return; }
    const user = { id: uid(), role: manager ? 'manager' : 'candidate', username: value.username, password: value.password, name: value.name, email: value.email, phone: value.phone, department: manager ? value.department : '', createdAt: new Date().toISOString() };
    db.users.push(user);
    commit(db);
    sessionStorage.setItem(SESSION_KEY, user.id);
    go(homeFor(user.role), { userId: user.id, note: 'Account created. You are signed in.' });
  }
  return html`<div className="auth-screen"><section className="auth-card">
    <p className="eyebrow">${manager ? 'Hiring manager' : 'Candidate'}</p>
    <h1>${manager ? 'Open a hiring desk' : 'Create your candidate profile'}</h1>
    <p className="muted">${manager ? 'Your name, email, phone, and department stay off the brief. Candidates see the job and the problem only.' : 'Hiring managers will see the contact details, CV, and solution you submit. Admin accounts are not open.'}</p>
    <${Banner} kind="bad" text=${error} />
    <form onSubmit=${onSubmit}>
      <label className="field"><span>Full name</span><input name="name" required /></label>
      <label className="field"><span>Email</span><input name="email" type="email" required /></label>
      <label className="field"><span>Phone</span><input name="phone" required /></label>
      ${manager ? html`<label className="field"><span>Department</span><input name="department" required /></label>` : null}
      <label className="field"><span>Username</span><input name="username" required /></label>
      <label className="field"><span>Password</span><input name="password" type="password" required /></label>
      <label className="field"><span>Confirm password</span><input name="confirm" type="password" required /></label>
      <button className="button" type="submit">Create account</button>
    </form>
    <p className="alt"><button type="button" onClick=${() => go('login', { role })}>Already registered? Sign in</button></p>
  </section></div>`;
}

function CandidateHome({ db, user, go, note }) {
  const [query, setQuery] = useState('');
  const jobs = db.jobs.filter((job) => `${job.title} ${job.problem}`.toLowerCase().includes(query.toLowerCase()))
    .slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  return html`<${Shell} user=${user} active="candidate" go=${go} logout=${() => go('logout')}>
    <${Banner} kind="good" text=${note} />
    <header className="page-head">
      <div><p className="eyebrow">Candidate</p><h1>Open briefs</h1><p className="muted">The problem is public. The person who posted it is not.</p></div>
      <label className="finder"><input placeholder="Search briefs" value=${query} onInput=${(event) => setQuery(event.target.value)} /></label>
    </header>
    <div className="feed">
      ${jobs.map((job) => {
        const applied = db.applications.some((item) => item.jobId === job.id && item.candidateId === user.id);
        return html`<article className="brief" key=${job.id}>
          <div className="brief-top"><span className=${applied ? 'chip done' : 'chip'}>${applied ? 'Submitted' : 'Open'}</span><span className="muted">${formatWhen(job.createdAt)}</span></div>
          <h3>${job.title}</h3>
          <p>${excerpt(job.problem, 280)}</p>
          <div><button className="button" type="button" onClick=${() => go('candidate-job', { id: job.id })}>${applied ? 'View your submission' : 'Read and answer'}</button></div>
        </article>`;
      })}
      ${jobs.length ? null : html`<p className="muted">No briefs match.</p>`}
    </div>
  <//>`;
}

function CandidateJob({ db, user, jobId, go, refresh }) {
  const job = db.jobs.find((item) => item.id === jobId);
  const existing = db.applications.find((item) => item.jobId === jobId && item.candidateId === user.id);
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState('');
  if (!job) return html`<${CandidateHome} db=${db} user=${user} go=${go} note="" />`;
  async function onSubmit(event) {
    event.preventDefault();
    if (existing) { setError('You have already submitted for this role.'); return; }
    const data = new FormData(event.target);
    const brd = {
      objective: clean(data.get('objective'), 8000),
      scope: clean(data.get('scope'), 8000),
      departments: clean(data.get('departments'), 8000),
      rbiReference: clean(data.get('rbiReference'), 8000),
      workflow: clean(data.get('workflow'), 8000)
    };
    if (Object.values(brd).some((section) => section.length < 20)) { setError('Each BRD section needs at least a sentence.'); return; }
    const file = event.target.cv.files && event.target.cv.files[0];
    if (!file) { setError('Upload a CV with the submission.'); return; }
    let text = '';
    try { text = await readCv(file); } catch (readError) { setError(readError.message); return; }
    const next = loadDb();
    next.applications.push({ id: uid(), jobId: job.id, candidateId: user.id, cvText: text, cvFileName: file.name, brd, createdAt: new Date().toISOString() });
    localStorage.setItem(STORE_KEY, JSON.stringify(next));
    refresh(next);
    go('candidate', { note: 'Your CV and solution are in. Hiring managers can open your profile.' });
  }
  return html`<${Shell} user=${user} active="candidate" go=${go} logout=${() => go('logout')}>
    <div className="studio">
      <article className="panel sticky">
        <p className="eyebrow">The brief</p>
        <h1>${job.title}</h1>
        <p className="muted">Posted ${formatWhen(job.createdAt)}</p>
        <h3 style=${{ marginTop: '1rem' }}>Job description</h3>
        <div className="prose">${job.description}</div>
        <h3>Problem statement</h3>
        <div className="prose">${job.problem}</div>
      </article>
      <article className="panel">
        ${existing ? html`<div>
          <h2>Your submission</h2>
          <p className="muted">Sent ${formatWhen(existing.createdAt)} · ${existing.cvFileName}</p>
          <pre className="cv">${existing.cvText}</pre>
          <${BrdView} brd=${existing.brd} />
        </div>` : html`<form onSubmit=${onSubmit}>
          <h2>Answer with a CV and a BRD</h2>
          <${Banner} kind="bad" text=${error} />
          <label className="field drop"><span>CV file</span><span className="hint">${fileName || '.txt, .md, .docx, or a text-based PDF.'}</span><input name="cv" type="file" accept=".txt,.md,.docx,.pdf,text/plain" required onChange=${(event) => setFileName(event.target.files[0] ? event.target.files[0].name : '')} /></label>
          <label className="field"><span>Objective</span><span className="hint">The outcome you are aiming at.</span><textarea name="objective" required></textarea></label>
          <label className="field"><span>Scope of work</span><span className="hint">What is in, and what is out.</span><textarea name="scope" required></textarea></label>
          <label className="field"><span>Departments involved</span><span className="hint">Who has to take part.</span><textarea name="departments" required></textarea></label>
          <label className="field"><span>RBI reference that supports the solution</span><span className="hint">The direction, circular, or guideline.</span><textarea name="rbiReference" required></textarea></label>
          <label className="field"><span>Workflow and systems required</span><span className="hint">The steps and the systems.</span><textarea name="workflow" required></textarea></label>
          <button className="button" type="submit">Submit application</button>
        </form>`}
      </article>
    </div>
  <//>`;
}

function CandidateProfile({ db, user, go }) {
  const mine = db.applications.filter((item) => item.candidateId === user.id);
  return html`<${Shell} user=${user} active="candidate-profile" go=${go} logout=${() => go('logout')}>
    <p className="eyebrow">Your profile</p>
    <h1>${user.name}</h1>
    <p className="muted">Hiring managers see this dossier. You do not see theirs.</p>
    <section className="panel" style=${{ margin: '1rem 0' }}>
      <dl className="facts">
        <div><dt>Email</dt><dd>${user.email}</dd></div>
        <div><dt>Phone</dt><dd>${user.phone}</dd></div>
        <div><dt>Username</dt><dd>${user.username}</dd></div>
        <div><dt>Submissions</dt><dd>${mine.length}</dd></div>
      </dl>
    </section>
    <div className="stack">
      ${mine.map((application) => {
        const job = db.jobs.find((item) => item.id === application.jobId);
        return html`<article className="panel" key=${application.id}><h2>${job ? job.title : 'Brief'}</h2><p className="muted">${application.cvFileName} · ${formatWhen(application.createdAt)}</p><pre className="cv">${application.cvText}</pre><${BrdView} brd=${application.brd} /></article>`;
      })}
      ${mine.length ? null : html`<p className="muted">You have not submitted a solution yet.</p>`}
    </div>
  <//>`;
}

function ManagerHome({ db, user, go, note }) {
  const openings = db.jobs.filter((job) => job.managerId === user.id).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  return html`<${Shell} user=${user} active="manager" go=${go} logout=${() => go('logout')}>
    <${Banner} kind="good" text=${note} />
    <header className="page-head"><div><p className="eyebrow">Hiring manager</p><h1>Your shortlists</h1><p className="muted">Top three for each brief you posted. 70 solution, 30 CV, scored on this computer.</p></div></header>
    ${openings.map((job) => {
      const ranked = rankedFor(db, job);
      const top = ranked.slice(0, 3);
      const rest = ranked.slice(3);
      return html`<section className="opening" key=${job.id}>
        <div className="brief-top"><div><h2>${job.title}</h2><p className="muted">${ranked.length} submission${ranked.length === 1 ? '' : 's'} · ${formatWhen(job.createdAt)}</p></div><button className="button ghost" type="button" onClick=${() => go('manager-job', { id: job.id })}>Open brief</button></div>
        <p className="muted" style=${{ margin: '0.5rem 0 0.8rem' }}>${excerpt(job.problem, 240)}</p>
        ${top.length ? html`<div className="shortlist">${top.map((row) => html`<article className=${`short r${row.rank}`} key=${row.application.id} data-rank=${String(row.rank)} data-username=${row.candidate.username} data-score=${String(row.score.total)}>
          <div className="brief-top"><span className="pill-rank">${row.rank}</span><button className="linkish" type="button" onClick=${() => go('manager-person', { id: row.candidate.id })}><strong>${row.candidate.name}</strong></button></div>
          <p className="muted">${row.candidate.email}</p>
          <${ScoreBlock} score=${row.score} />
        </article>`)}</div>` : html`<p className="muted">No submissions yet. The top 3 will land here.</p>`}
        ${rest.length ? html`<h3>Other applicants</h3><ol className="rest">${rest.map((row) => html`<li key=${row.application.id} data-username=${row.candidate.username}>${row.candidate.name} · ${row.score.total}/100</li>`)}</ol>` : null}
      </section>`;
    })}
    ${openings.length ? null : html`<article className="panel"><h2>No briefs yet</h2><p className="muted">Post the role and the problem. Candidates answer it. You see three names, not a pile.</p><button className="button" type="button" onClick=${() => go('manager-new')}>Post a brief</button></article>`}
  <//>`;
}

function ManagerNew({ user, go, refresh }) {
  const [error, setError] = useState('');
  function onSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.target);
    const title = clean(data.get('title'), 140);
    const description = clean(data.get('description'), 8000);
    const problem = clean(data.get('problem'), 8000);
    if (title.length < 3 || description.length < 40 || problem.length < 40) {
      setError('Add a title, a job description of at least a short paragraph, and a problem statement.');
      return;
    }
    const next = loadDb();
    next.jobs.push({ id: uid(), managerId: user.id, title, description, problem, createdAt: new Date().toISOString() });
    localStorage.setItem(STORE_KEY, JSON.stringify(next));
    refresh(next);
    go('manager', { note: 'The brief is live. The top 3 appear as candidates submit.' });
  }
  return html`<${Shell} user=${user} active="manager-new" go=${go} logout=${() => go('logout')}>
    <p className="eyebrow">New brief</p>
    <h1>Post the role and the problem</h1>
    <p className="muted">Candidates see this text only. Your name, email, phone, and department stay off it.</p>
    <form className="panel" style=${{ marginTop: '1rem' }} onSubmit=${onSubmit}>
      <${Banner} kind="bad" text=${error} />
      <label className="field"><span>Job title</span><input name="title" required maxlength="140" /></label>
      <label className="field"><span>Job description</span><span className="hint">Skills, responsibilities, and the background you need.</span><textarea name="description" required></textarea></label>
      <label className="field"><span>Problem statement</span><span className="hint">The situation in the organisation or in this role. The solution is scored against this.</span><textarea name="problem" required></textarea></label>
      <button className="button" type="submit">Publish brief</button>
    </form>
  <//>`;
}

function ManagerJob({ db, user, jobId, go }) {
  const job = db.jobs.find((item) => item.id === jobId && item.managerId === user.id);
  if (!job) return html`<${ManagerHome} db=${db} user=${user} go=${go} note="" />`;
  const ranked = rankedFor(db, job);
  return html`<${Shell} user=${user} active="manager" go=${go} logout=${() => go('logout')}>
    <p className="eyebrow">Brief</p>
    <h1>${job.title}</h1>
    <div className="studio" style=${{ marginTop: '1rem' }}>
      <article className="panel"><h2>Job description</h2><div className="prose">${job.description}</div><h2 style=${{ marginTop: '1rem' }}>Problem</h2><div className="prose">${job.problem}</div></article>
      <div className="stack">${ranked.map((row) => html`<article className="panel" key=${row.application.id}><h2>${row.rank}. ${row.candidate.name}</h2><${ScoreBlock} score=${row.score} /><pre className="cv">${row.application.cvText}</pre><${BrdView} brd=${row.application.brd} /></article>`)}</div>
    </div>
  <//>`;
}

function People({ db, user, go, admin }) {
  const [query, setQuery] = useState('');
  const people = db.users.filter((item) => item.role === 'candidate' && `${item.name} ${item.email}`.toLowerCase().includes(query.toLowerCase())).sort((a, b) => a.name.localeCompare(b.name));
  return html`<${Shell} user=${user} active=${admin ? 'admin' : 'manager-people'} go=${go} logout=${() => go('logout')}>
    <header className="page-head"><div><p className="eyebrow">${admin ? 'Admin' : 'Directory'}</p><h1>Every candidate</h1><p className="muted">Contact details, CV, and each solution are open ${admin ? 'to you, with the manager who posted the brief.' : 'to every hiring manager.'}</p></div><label className="finder"><input placeholder="Search candidates" value=${query} onInput=${(event) => setQuery(event.target.value)} /></label></header>
    <div className="people">
      ${people.map((person) => html`<button className="person" type="button" key=${person.id} onClick=${() => go(admin ? 'admin-person' : 'manager-person', { id: person.id })}>
        <span className="avatar">${initials(person.name)}</span>
        <strong>${person.name}</strong>
        <span className="muted">${person.email} · ${person.phone}</span>
        <span>${db.applications.filter((item) => item.candidateId === person.id).length}</span>
      </button>`)}
    </div>
  <//>`;
}

function Dossier({ db, user, personId, go, showManager }) {
  const person = db.users.find((item) => item.id === personId && item.role === 'candidate');
  if (!person) return html`<${People} db=${db} user=${user} go=${go} admin=${showManager} />`;
  const items = db.applications.filter((item) => item.candidateId === person.id);
  return html`<${Shell} user=${user} active=${showManager ? 'admin' : 'manager-people'} go=${go} logout=${() => go('logout')}>
    <button className="textish" type="button" onClick=${() => go(showManager ? 'admin' : 'manager-people')}>Back</button>
    <h1>${person.name}</h1>
    <section className="panel" style=${{ margin: '1rem 0' }}><dl className="facts"><div><dt>Email</dt><dd>${person.email}</dd></div><div><dt>Phone</dt><dd>${person.phone}</dd></div><div><dt>Username</dt><dd>${person.username}</dd></div></dl></section>
    <div className="stack">${items.map((application) => {
      const job = db.jobs.find((item) => item.id === application.jobId);
      const manager = job && showManager ? db.users.find((item) => item.id === job.managerId) : null;
      const score = job ? rankedFor(db, job).find((row) => row.application.id === application.id) : null;
      return html`<article className="panel" key=${application.id}>
        <h2>${job ? job.title : 'Brief'}</h2>
        <p className="muted">${formatWhen(application.createdAt)}${manager ? ` · posted by ${manager.name}, ${manager.email}, ${manager.phone}, ${manager.department}` : ''}</p>
        ${score ? html`<${ScoreBlock} score=${score.score} />` : null}
        <pre className="cv">${application.cvText}</pre>
        <${BrdView} brd=${application.brd} />
      </article>`;
    })}</div>
  <//>`;
}

function AdminHome({ db, user, go }) {
  const managers = db.users.filter((item) => item.role === 'manager');
  const candidates = db.users.filter((item) => item.role === 'candidate');
  return html`<${Shell} user=${user} active="admin" go=${go} logout=${() => go('logout')}>
    <p className="eyebrow">Admin</p>
    <h1>The whole portal</h1>
    <p className="muted">Manager contact details on this desk are hidden from candidates.</p>
    <section className="stats">
      <article className="stat"><strong>${managers.length}</strong><span>Hiring managers</span></article>
      <article className="stat"><strong>${candidates.length}</strong><span>Candidates</span></article>
      <article className="stat"><strong>${db.jobs.length}</strong><span>Briefs</span></article>
      <article className="stat"><strong>${db.applications.length}</strong><span>Submissions</span></article>
    </section>
    <h2>Hiring managers</h2>
    <div className="table-wrap"><table className="managers"><thead><tr><th>Name</th><th>Username</th><th>Email</th><th>Phone</th><th>Department</th><th>Briefs</th></tr></thead><tbody>
      ${managers.map((manager) => html`<tr key=${manager.id}><td>${manager.name}</td><td>${manager.username}</td><td>${manager.email}</td><td>${manager.phone}</td><td>${manager.department}</td><td>${db.jobs.filter((job) => job.managerId === manager.id).length}</td></tr>`)}
    </tbody></table></div>
    <h2 style=${{ marginTop: '1.2rem' }}>Candidates</h2>
    <div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Submissions</th></tr></thead><tbody>
      ${candidates.map((person) => html`<tr key=${person.id}><td><button className="linkish" type="button" onClick=${() => go('admin-person', { id: person.id })}>${person.name}</button></td><td>${person.email}</td><td>${person.phone}</td><td>${db.applications.filter((item) => item.candidateId === person.id).length}</td></tr>`)}
    </tbody></table></div>
    <h2 style=${{ marginTop: '1.2rem' }}>Briefs and rankings</h2>
    <div className="stack">${db.jobs.map((job) => {
      const manager = db.users.find((item) => item.id === job.managerId);
      const top = rankedFor(db, job).slice(0, 3);
      return html`<article className="panel" key=${job.id}>
        <h3><button className="linkish" type="button" onClick=${() => go('admin-job', { id: job.id })}>${job.title}</button></h3>
        <p className="muted">Posted by ${manager.name} · ${manager.email} · ${manager.phone} · ${manager.department}</p>
        <ol>${top.map((row) => html`<li key=${row.application.id} data-rank=${String(row.rank)} data-username=${row.candidate.username}>${row.rank}. ${row.candidate.name} · ${row.score.total}/100 · solution ${row.score.solution}/70 · CV ${row.score.cv}/30</li>`)}</ol>
      </article>`;
    })}</div>
  <//>`;
}

function readable(text) {
  const cleaned = String(text || '').replace(/\u0000/g, '');
  return (cleaned.match(/[A-Za-z]/g) || []).length >= 40 ? cleaned.trim() : '';
}
async function inflateRaw(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
async function unzip(buffer) {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  const entries = new Map();
  let offset = 0;
  while (offset + 30 < bytes.length && view.getUint32(offset, true) === 0x04034b50) {
    const method = view.getUint16(offset + 8, true);
    const size = view.getUint32(offset + 18, true);
    const nameLen = view.getUint16(offset + 26, true);
    const extraLen = view.getUint16(offset + 28, true);
    const nameStart = offset + 30;
    const name = new TextDecoder().decode(bytes.slice(nameStart, nameStart + nameLen));
    const dataStart = nameStart + nameLen + extraLen;
    if (!size || dataStart + size > bytes.length) break;
    const compressed = bytes.slice(dataStart, dataStart + size);
    entries.set(name, method === 8 ? await inflateRaw(compressed) : compressed);
    offset = dataStart + size;
  }
  return entries;
}
async function readCv(file) {
  const name = file.name.toLowerCase();
  if (name.endsWith('.txt') || name.endsWith('.md')) {
    const text = readable(await file.text());
    if (!text) throw new Error('Could not read text from that file. Use a .txt, .md, or .docx CV.');
    return text.slice(0, 200000);
  }
  if (!name.endsWith('.docx') && !name.endsWith('.pdf')) throw new Error('Upload the CV as a .txt, .md, .docx, or text-based PDF file.');
  const buffer = await file.arrayBuffer();
  let text = '';
  if (name.endsWith('.docx')) {
    const xml = (await unzip(buffer)).get('word/document.xml');
    if (xml) text = new TextDecoder().decode(xml).replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, ' ');
  } else {
    const raw = new TextDecoder('latin1').decode(buffer);
    text = [...raw.matchAll(/\(((?:\\.|[^\\)])*)\)\s*Tj/g)].map((match) => match[1]).join(' ');
  }
  text = readable(text);
  if (!text) throw new Error('Could not read text from that file. Use a .txt, .md, or .docx CV.');
  return text.slice(0, 200000);
}

function App() {
  const [db, setDb] = useState(loadDb);
  const [userId, setUserId] = useState(() => sessionStorage.getItem(SESSION_KEY) || '');
  const [route, setRoute] = useState({ name: 'landing', id: '', role: 'candidate', error: '', note: '' });
  const user = db.users.find((item) => item.id === userId) || null;

  function go(name, extra = {}) {
    if (name === 'logout') {
      sessionStorage.removeItem(SESSION_KEY);
      setUserId('');
      setRoute({ name: 'landing', id: '', role: '', error: '', note: '' });
      return;
    }
    if (extra.userId) setUserId(extra.userId);
    setRoute({ name, id: extra.id || '', role: extra.role || route.role, error: extra.error || '', note: extra.note || '' });
    window.scrollTo(0, 0);
  }
  function commit(next) {
    localStorage.setItem(STORE_KEY, JSON.stringify(next));
    setDb(next);
  }
  function refresh(next) { commit(next); }

  useEffect(() => {
    const needs = NEEDS[route.name];
    if (needs && (!user || user.role !== needs)) setRoute({ name: user ? homeFor(user.role) : 'landing', id: '', role: '', error: '', note: '' });
    else if (user && ['landing', 'login', 'register'].includes(route.name)) setRoute({ name: homeFor(user.role), id: '', role: '', error: '', note: route.note });
  }, [route.name, userId]);

  const theme = route.name === 'landing' ? 'theme-landing'
    : route.name === 'login' || route.name === 'register' ? `theme-auth-${route.role || 'candidate'}`
      : user ? `theme-${user.role}` : 'theme-landing';

  let body;
  if (route.name === 'landing') body = html`<${Landing} db=${db} go=${go} resetDemo=${() => { localStorage.removeItem(STORE_KEY); sessionStorage.removeItem(SESSION_KEY); location.reload(); }} />`;
  else if (route.name === 'login') body = html`<${Login} role=${route.role || 'candidate'} go=${go} />`;
  else if (route.name === 'register') body = html`<${Register} role=${route.role === 'manager' ? 'manager' : 'candidate'} go=${go} commit=${commit} />`;
  else if (!user) body = html`<${Landing} db=${db} go=${go} resetDemo=${() => location.reload()} />`;
  else if (route.name === 'candidate') body = html`<${CandidateHome} db=${db} user=${user} go=${go} note=${route.note} />`;
  else if (route.name === 'candidate-job') body = html`<${CandidateJob} db=${db} user=${user} jobId=${route.id} go=${go} refresh=${refresh} />`;
  else if (route.name === 'candidate-profile') body = html`<${CandidateProfile} db=${db} user=${user} go=${go} />`;
  else if (route.name === 'manager') body = html`<${ManagerHome} db=${db} user=${user} go=${go} note=${route.note} />`;
  else if (route.name === 'manager-new') body = html`<${ManagerNew} user=${user} go=${go} refresh=${refresh} />`;
  else if (route.name === 'manager-job') body = html`<${ManagerJob} db=${db} user=${user} jobId=${route.id} go=${go} />`;
  else if (route.name === 'manager-people') body = html`<${People} db=${db} user=${user} go=${go} admin=${false} />`;
  else if (route.name === 'manager-person') body = html`<${Dossier} db=${db} user=${user} personId=${route.id} go=${go} showManager=${false} />`;
  else if (route.name === 'admin') body = html`<${AdminHome} db=${db} user=${user} go=${go} />`;
  else if (route.name === 'admin-job') {
    const job = db.jobs.find((item) => item.id === route.id);
    const manager = job && db.users.find((item) => item.id === job.managerId);
    const ranked = job ? rankedFor(db, job) : [];
    body = html`<${Shell} user=${user} active="admin" go=${go} logout=${() => go('logout')}>
      <button className="textish" type="button" onClick=${() => go('admin')}>Back</button>
      <h1>${job ? job.title : 'Brief'}</h1>
      ${manager ? html`<p className="muted">${manager.name} · ${manager.email} · ${manager.phone} · ${manager.department}</p>` : null}
      <div className="stack" style=${{ marginTop: '1rem' }}>${ranked.map((row) => html`<article className="panel" key=${row.application.id}><h2>${row.rank}. ${row.candidate.name}</h2><${ScoreBlock} score=${row.score} /><pre className="cv">${row.application.cvText}</pre><${BrdView} brd=${row.application.brd} /></article>`)}</div>
    <//>`;
  } else if (route.name === 'admin-person') body = html`<${Dossier} db=${db} user=${user} personId=${route.id} go=${go} showManager=${true} />`;
  else body = html`<${Landing} db=${db} go=${go} resetDemo=${() => location.reload()} />`;

  useEffect(() => { document.title = 'Quorum · Job portal'; });
  return html`<div className=${`quorum ${theme}`}>${body}</div>`;
}

ReactDOM.createRoot(document.getElementById('root')).render(html`<${App} />`);
