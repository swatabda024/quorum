const html = htm.bind(React.createElement);
const { useState, useEffect, useRef } = React;
const STORE_KEY = 'quorum-marketplace-v6';
const PREVIOUS_KEYS = ['quorum-marketplace-v1', 'quorum-marketplace-v2', 'quorum-marketplace-v3', 'quorum-marketplace-v4', 'quorum-marketplace-v5'];
const SESSION_KEY = 'quorum-user';

const STATUS_LABEL = {
  draft: 'Draft', submitted: 'Submitted', in_progress: 'In Progress', viewed: 'Viewed by Hiring Manager',
  shortlisted: 'Shortlisted', selected: 'Selected', rejected: 'Rejected', published: 'Published',
  in_review: 'Awaiting approval', suspended: 'Suspended', pending: 'Pending approval', approved: 'Approved', active: 'Active'
};
const SOLUTION_FIELDS = [
  ['overview', 'Overview', 'State the situation, what is at stake, and what you are being asked to change.'],
  ['systems', 'System used', 'Name the system or record you would trust, and what you would read from it.'],
  ['workflow', 'Workflow', 'Give the steps in order, with an owner and a check.']
];
const NEEDS = {};
['candidate-home', 'candidate-jobs', 'candidate-job', 'candidate-apply', 'candidate-application', 'candidate-profile', 'candidate-onboard'].forEach((name) => { NEEDS[name] = 'candidate'; });
['manager-home', 'manager-new', 'manager-edit', 'manager-job', 'manager-application'].forEach((name) => { NEEDS[name] = 'manager'; });
['admin-home', 'admin-candidates', 'admin-companies', 'admin-jobs', 'admin-applications', 'admin-application'].forEach((name) => { NEEDS[name] = 'admin'; });

function persist(db) {
  try {
    PREVIOUS_KEYS.forEach((key) => localStorage.removeItem(key));
    localStorage.setItem(STORE_KEY, JSON.stringify(db));
  } catch (error) {
    try {
      PREVIOUS_KEYS.forEach((key) => localStorage.removeItem(key));
      localStorage.setItem(STORE_KEY, JSON.stringify(db));
    } catch (again) { /* The page still opens from memory when storage is full. */ }
  }
}
function loadDb() {
  let db = null;
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.users && parsed.jobs && parsed.applications && parsed.companies) db = parsed;
    }
  } catch (error) { db = null; }
  if (!db) db = JSON.parse(JSON.stringify(SEED));
  const changed = attachEvaluations(db);
  try {
    if (!localStorage.getItem(STORE_KEY) || changed) persist(db);
  } catch (error) { /* Storage can be unavailable. The screen still renders. */ }
  return db;
}
function clone(value) { return JSON.parse(JSON.stringify(value)); }
function uid(prefix) {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return `${prefix}-${[...bytes].map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}
function clean(value) { return String(value || '').replace(/\u0000/g, '').trim(); }
function clip(text, n = 92) {
  const value = clean(text);
  if (!value) return 'No problem statement yet';
  if (value.length <= n) return value;
  return `${value.slice(0, n).replace(/\s+\S*$/, '')}…`;
}
function problemParts(problem) {
  if (!problem) return [];
  if (Array.isArray(problem.parts)) {
    return problem.parts
      .filter((part) => part && String(part.text || '').trim())
      .slice(0, 3)
      .map((part) => ({ label: String(part.label || 'Problem').trim(), text: String(part.text).trim() }));
  }
  return [
    ['Business background', problem.background],
    ['Problem to be solved', problem.description],
    ['Current challenges', problem.challenges]
  ].filter(([, text]) => String(text || '').trim()).slice(0, 3).map(([label, text]) => ({ label, text: String(text).trim() }));
}
function problemLead(problem) {
  const parts = problemParts(problem);
  return parts.length ? parts[0].text : '';
}
function BriefDialog({ title, subtitle, onClose, children }) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    function onKey(event) { if (event.key === 'Escape') closeRef.current(); }
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, []);
  return html`<div className="modal-back" role="dialog" aria-modal="true" aria-label=${title} onClick=${(event) => { if (event.target === event.currentTarget) closeRef.current(); }}>
    <div className="modal wide brief">
      <header className="modal-head">
        <div><h2>${title}</h2>${subtitle ? html`<p className="fine">${subtitle}</p>` : null}</div>
        <button className="btn modal-close" type="button" onClick=${() => closeRef.current()}>Close</button>
      </header>
      <div className="modal-scroll">${children}</div>
    </div>
  </div>`;
}
function hrefFor(name, extra = {}) {
  if (name === 'logout') return '#/landing';
  if (name === 'login') return `#/login/${extra.role || 'candidate'}`;
  let path = `#/${name}`;
  if (extra.id) path += `/${extra.id}`;
  if (extra.tab) path += `/${extra.tab}`;
  return path;
}
function parseHash() {
  const parts = String(location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);
  if (!parts.length) return { name: 'landing', id: '', role: '', tab: '' };
  const name = parts[0];
  if (name === 'login') return { name, id: '', role: parts[1] || 'candidate', tab: '' };
  return { name, id: parts[1] || '', role: '', tab: parts[2] || '' };
}
function PathLink({ api, name, extra = {}, className, children, onNavigate, title }) {
  return html`<a href=${hrefFor(name, extra)} className=${className || 'linkish'} title=${title || ''} data-job=${name === 'manager-job' && extra.id ? extra.id : undefined} onClick=${(event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
    event.preventDefault();
    if (onNavigate) onNavigate();
    api.go(name, extra);
  }}>${children}</a>`;
}
function DocIcons({ onJd, onProblem }) {
  return html`<div className="doc-icons">
    <button type="button" className="icon-pop" aria-label="Job description" title="Job description" onClick=${onJd}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h7.2L19 8.2V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" strokeWidth="1.6"/><path d="M14 3.5V8h5.2M8.5 13h7M8.5 16.5h5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
    </button>
    <button type="button" className="icon-pop" aria-label="Problem statement" title="Problem statement" onClick=${onProblem}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.6"/><path d="M9.6 9.2a2.4 2.4 0 1 1 3.1 2.3c-.8.4-1.2.9-1.2 1.7V14.4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/><circle cx="12" cy="17.2" r="0.8" fill="currentColor"/></svg>
    </button>
  </div>`;
}
function JdBrief({ job, onClose }) {
  const band = job ? experienceLabel(job) : '';
  return html`<${BriefDialog} title="Job description" subtitle=${job ? `${job.title}${band ? ` · ${band}` : ''}` : ''} onClose=${onClose}>
    <${JdView} job=${job} />
  <//>`;
}
function ProblemBrief({ job, onClose }) {
  const parts = problemParts(job && job.problem);
  return html`<${BriefDialog} title="Problem statement" subtitle=${job ? job.title : ''} onClose=${onClose}>
    ${parts.length ? parts.map((part, index) => html`<div className="block" key=${`${part.label}-${index}`}><h3>${part.label}</h3><p className="prose">${part.text}</p></div>`) : html`<p className="prose">No problem statement yet.</p>`}
  <//>`;
}
function formatWhen(iso) {
  const date = new Date(iso);
  if (!iso || Number.isNaN(date.getTime())) return '—';
  return `${new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' }).format(date)} IST`;
}
function homeFor(user) {
  if (!user) return 'landing';
  if (user.role === 'admin') return 'admin-home';
  if (user.role === 'manager') return 'manager-home';
  return user.onboarded ? 'candidate-home' : 'candidate-onboard';
}
function toneFor(status) {
  if (['shortlisted', 'selected', 'approved', 'published', 'active'].includes(status)) return 'good';
  if (['rejected', 'suspended'].includes(status)) return 'bad';
  if (['in_progress', 'pending', 'in_review', 'draft'].includes(status)) return 'amber';
  return 'neutral';
}
function companyById(db, id) { return db.companies.find((item) => item.id === id) || null; }
function liveJobs(db) {
  return db.jobs.filter((job) => job.status === 'published' && (companyById(db, job.companyId) || {}).status === 'approved');
}
function usernameFrom(email, users) {
  let base = email.split('@')[0].toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 24);
  if (base.length < 3) base = `user${base}`;
  let name = base;
  let n = 2;
  while (users.some((user) => user.username === name || user.email === email)) {
    if (users.some((user) => user.email === email)) return '';
    name = `${base}${n}`;
    n += 1;
  }
  return name;
}
function validEmail(value) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }
function validPhone(value) { const digits = value.replace(/\D/g, ''); return digits.length >= 8 && digits.length <= 15; }
function experienceLabel(job) { return `${job.minExp}–${job.maxExp} years`; }
function bucketOverlap(job, bucket) {
  if (!bucket) return true;
  const [min, max] = bucket.split('-').map(Number);
  return job.maxExp >= min && job.minExp <= max;
}
function profileMatch(job, user) {
  return evaluateApplication(job, user, { cvText: user.cvText || '', solution: {} }).cvScore;
}
function jobApplications(db, jobId) {
  return rankForJob(db.applications.filter((item) => item.jobId === jobId));
}
function ownRank(db, application) {
  if (!application || !application.evaluation || application.status === 'draft') return null;
  return jobApplications(db, application.jobId).evaluated.find((item) => item.id === application.id) || null;
}

function Button({ children, kind = '', busy = false, type = 'button', onClick, disabled }) {
  return html`<button className=${`btn ${kind}`} type=${type} disabled=${!!(disabled || busy)} onClick=${onClick}>${busy ? html`<span className="spinner"></span>` : null}${children}</button>`;
}
function StatusBadge({ status }) {
  return html`<span className=${`badge ${toneFor(status)}`}>${STATUS_LABEL[status] || status}</span>`;
}
function RankMark({ rank, total }) {
  if (!rank) return html`<span className="badge amber">Evaluation Pending</span>`;
  const tone = rank === 1 ? 'gold' : rank === 2 ? 'silver' : rank === 3 ? 'bronze' : 'neutral';
  return html`<span className=${`rank ${tone}`}>Rank ${rank} of ${total}</span>`;
}
function initials(name) {
  return String(name || '?').split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
}
function Avatar({ name, size = '' }) {
  return html`<span className=${`avatar ${size}`} aria-hidden="true">${initials(name)}</span>`;
}
function Logo({ href }) {
  return html`<a className="brand" href=${href || '#/landing'}><span className="mark">q</span>Quorum</a>`;
}
function ProblemDetail({ job }) {
  const parts = problemParts(job && job.problem);
  return html`<div className="problem-detail">
    ${parts.map((part, index) => html`<div key=${`${part.label}-${index}`}><h3>${part.label}</h3><p className="prose">${part.text}</p></div>`)}
  </div>`;
}
function RailWidgets({ api }) {
  if (api.user.role !== 'admin') return null;
  const pendingCompanies = api.db.companies.filter((item) => item.status === 'pending').length;
  const pendingJobs = api.db.jobs.filter((item) => item.status === 'in_review').length;
  return html`<aside className="fb-rail right">
    <div className="fb-widget"><h3>Approvals queue</h3><p>${pendingCompanies} compan${pendingCompanies === 1 ? 'y' : 'ies'} and ${pendingJobs} job${pendingJobs === 1 ? '' : 's'} waiting for review.</p></div>
    <div className="fb-widget"><h3>Admin note</h3><p>Hiring manager phone numbers and emails stay visible only in admin views.</p></div>
  </aside>`;
}
function PageHead({ eyebrow, title, lede, children }) {
  return html`<header className="page-head"><div><p className="eyebrow">${eyebrow}</p><h1>${title}</h1>${lede ? html`<p className="lede">${lede}</p>` : null}</div><div className="page-actions">${children}</div></header>`;
}
function Empty({ title, body, children }) {
  return html`<div className="panel empty"><h2>${title}</h2><p>${body}</p>${children}</div>`;
}
function MeritBars({ evaluation }) {
  if (!evaluation) return html`<p className="banner amber">Evaluation Pending. A rank is shown only after the preliminary score exists for this application.</p>`;
  return html`<div className="merit">
    <p className="fine">${evaluation.note}</p>
    <div className="merit-row"><span>Problem solution · 70%</span><strong className="num">${evaluation.solutionScore}/100</strong></div>
    <div className="bar" aria-hidden="true"><span style=${{ width: `${evaluation.solutionScore}%` }}></span></div>
    <div className="merit-row"><span>CV / JD match · 30%</span><strong className="num">${evaluation.cvScore}/100</strong></div>
    <div className="bar cv" aria-hidden="true"><span style=${{ width: `${evaluation.cvScore}%` }}></span></div>
    <div className="merit-row final"><span>Final merit score</span><strong className="num">${evaluation.finalScore}/100</strong></div>
    <details><summary>Component breakdown</summary>
      ${evaluation.breakdown.map((part) => html`<div className="part" key=${part.key}><span>${part.label} · weight ${part.weight}</span><span className="num">${part.score}/100</span></div>`)}
    </details>
    <p className="fine">Tied scores keep the stronger solution first, then the earlier submission. Nothing in the score uses a person's name or contact details.</p>
  </div>`;
}
function JobFacts({ job, company }) {
  return html`<div className="chips"><span className="chip">${company}</span><span className="chip">${job.industry}</span><span className="chip">${job.department}</span><span className="chip">${experienceLabel(job)}</span><span className="chip">${job.location}</span><span className="chip">${job.employmentType}</span><span className="chip">${job.vacancies} ${Number(job.vacancies) === 1 ? 'vacancy' : 'vacancies'}</span></div>`;
}
function Challenge({ job }) {
  const parts = problemParts(job && job.problem);
  const lead = parts.length ? parts[0].text : '';
  return html`<section className="challenge post">
    <div className=${`problem${lead.length > 140 ? ' long' : ''}`}><small>Your business challenge</small><p>${lead}</p></div>
    <p className="eyebrow">Separate from the job description</p>
    <h2>Your Business Challenge</h2>
    ${parts.map((part, index) => html`<div className="block" key=${`${part.label}-${index}`}><h3>${part.label}</h3><p className="prose">${part.text}</p></div>`)}
    ${job.document ? html`<div className="block"><h3>Supporting document</h3><p>${job.document.name}</p><pre className="preview">${job.document.text}</pre><button className="btn secondary" type="button" onClick=${() => downloadText(job.document.name, job.document.text)}>Download</button></div>` : null}
  </section>`;
}
function JdView({ job }) {
  const jd = job.jd || {};
  const blocks = [['Role overview', jd.overview], ['Key responsibilities', jd.responsibilities], ['Required experience', jd.experience], ['Required skills', jd.skills], ['Qualifications', jd.qualifications], ['Additional requirements', jd.additional]].filter(([, text]) => String(text || '').trim());
  return html`<div className="stack">${blocks.map(([title, text]) => html`<section className="block" key=${title}><h3>${title}</h3><p className="prose">${text}</p></section>`)}</div>`;
}
function Stepper({ steps, current }) {
  return html`<ol className="stepper">${steps.map((label, index) => html`<li key=${label} className=${index + 1 === current ? 'current' : index + 1 < current ? 'done' : ''}><span>${index + 1}</span>${label}</li>`)}</ol>`;
}
function Drawer({ title, children }) {
  return html`<details className="drawer"><summary>${title}</summary><div className="drawer-body">${children}</div></details>`;
}
function Shell({ api, active, children, wide }) {
  const [open, setOpen] = useState(false);
  const home = homeFor(api.user);
  const items = api.user.role === 'candidate'
    ? [['candidate-home', 'Home'], ['candidate-jobs', 'Jobs'], ['candidate-profile', 'Profile']]
    : api.user.role === 'manager'
      ? [['manager-home', 'Home'], ['manager-new', 'Create job']]
      : [['admin-home', 'Overview'], ['admin-candidates', 'Candidates'], ['admin-companies', 'Companies'], ['admin-jobs', 'Jobs'], ['admin-applications', 'Applications']];
  const profileTo = api.user.role === 'candidate' ? 'candidate-profile' : home;
  function submitSearch(event) {
    event.preventDefault();
    const q = clean(event.target.q.value);
    sessionStorage.setItem('quorum-q', q);
    if (api.user.role === 'candidate') api.go('candidate-jobs', { q });
    else if (api.user.role === 'admin') api.go('admin-jobs', { q });
    else api.go('manager-home', { q });
  }
  const shortcuts = html`<aside className="fb-rail left">
    ${items.map(([name, label]) => html`<${PathLink} key=${name} api=${api} name=${name} className=${`fb-shortcut ${active === name ? 'active' : ''}`} onNavigate=${() => setOpen(false)}>${label}<//>`)}
    <button type="button" className="fb-shortcut" data-go="logout" onClick=${() => api.go('logout')}>Log out</button>
  </aside>`;
  return html`<div className=${`shell fb-app ${open ? 'nav-open' : ''}`}>
    <a className="skip" href="#content" onClick=${(event) => { event.preventDefault(); const node = document.getElementById('content'); if (node) node.scrollIntoView(); }}>Skip to content</a>
    <header className="fb-topbar topbar">
      <div className="tb-left">
        <${Logo} href="#/landing" />
      </div>
      <div className="tb-right">
        <form className="fb-search" onSubmit=${submitSearch}><input name="q" placeholder="Search Quorum" aria-label="Search Quorum" defaultValue=${sessionStorage.getItem('quorum-q') || ''} /></form>
        <button className="menu" type="button" aria-expanded=${open ? 'true' : 'false'} onClick=${() => setOpen(!open)}>Menu</button>
        <span className="rolepill">${api.user.role === 'manager' ? 'Employer' : api.user.role === 'admin' ? 'Admin' : 'Candidate'}</span>
        <${PathLink} api=${api} name=${profileTo} className="fb-profile">
          <${Avatar} name=${api.user.name} />
          <span>${api.user.name.split(' ')[0]}</span>
        <//>
      </div>
    </header>
    <button className="scrim" type="button" aria-label="Close menu" onClick=${() => setOpen(false)}></button>
  <aside className="sidebar" aria-hidden="true">
      <nav className="side-nav">${items.map(([name, label]) => html`<${PathLink} key=${name} api=${api} name=${name} className=${active === name ? 'active' : ''} onNavigate=${() => setOpen(false)}>${label}<//>`)}</nav>
    </aside>
    <div className=${`fb-body ${wide || api.user.role !== 'admin' ? 'wide' : ''}`}>
      ${shortcuts}
      <main id="content" className="fb-feed"><div className="content">${children}</div></main>
      ${wide || api.user.role !== 'admin' ? null : html`<${RailWidgets} api=${api} />`}
    </div>
  </div>`;
}

function Portrait({ tone, small }) {
  const looks = {
    1: { skin: '#f0c3a0', hair: '#2c211c', shirt: '#3c4ed8' },
    2: { skin: '#e8b48f', hair: '#3a241c', shirt: '#7a4e86' },
    3: { skin: '#c98962', hair: '#1b140f', shirt: '#2f6b58' },
    4: { skin: '#f6d3b4', hair: '#4a3428', shirt: '#35507a' },
    5: { skin: '#deb08a', hair: '#241812', shirt: '#8a5a32' }
  };
  const look = looks[tone] || looks[1];
  return html`<svg className=${`portrait tone-${tone}${small ? ' tiny' : ''}`} viewBox="0 0 64 64" role="img" aria-label="Illustrated portrait">
    <circle cx="32" cy="32" r="32" fill="#eef3ff" />
    <path d="M8 66c4-18 14-26 24-26s20 8 24 26" fill=${look.shirt} />
    <circle cx="32" cy="27" r="13" fill=${look.skin} />
    <path d="M16 28c2-14 30-16 34 0-6-8-26-8-34 0z" fill=${look.hair} />
    <circle cx="27" cy="28" r="1.4" fill="#2a211c" />
    <circle cx="37" cy="28" r="1.4" fill="#2a211c" />
    <path d="M29 33.5c1.2 1.3 4.6 1.3 6 0" fill="none" stroke="#a56b52" strokeWidth="1.2" strokeLinecap="round" />
  </svg>`;
}
function ChallengeArt() {
  return html`<svg className="scene-art" viewBox="0 0 280 96" aria-hidden="true">
    <rect x="16" y="22" width="150" height="62" rx="12" fill="#d9e3ff" transform="rotate(-7 90 50)" />
    <rect x="34" y="12" width="156" height="70" rx="14" fill="#ffffff" stroke="#d5def5" />
    <rect x="48" y="28" width="86" height="8" rx="4" fill="#3c4ed8" />
    <rect x="48" y="44" width="120" height="6" rx="3" fill="#e6ebf6" />
    <rect x="48" y="56" width="96" height="6" rx="3" fill="#e6ebf6" />
    <rect x="196" y="18" width="64" height="64" rx="16" fill="#efe9ff" />
    <path d="M214 52l10 10 20-22" fill="none" stroke="#3c4ed8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>`;
}
function shortLines(text) {
  return String(text || '').split(/\. +/).map((line) => line.replace(/\.$/, '').trim()).filter(Boolean).slice(0, 3);
}
function Showcase({ api }) {
  const job = api.db.jobs.find((item) => item.id === 'job-lending') || api.db.jobs[0];
  const company = job ? companyById(api.db, job.companyId) : null;
  const ranked = job ? jobApplications(api.db, job.id) : { evaluated: [] };
  const top = ranked.evaluated.slice(0, 3);
  const rest = ranked.evaluated.slice(3);
  const [slide, setSlide] = useState(1);
  const [paused, setPaused] = useState(false);
  const [pane, setPane] = useState('jd');
  const [flashKey, setFlashKey] = useState(1);
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setTimeout(() => {
      setSlide((current) => (current === 0 ? 1 : 0));
      setFlashKey((key) => key + 1);
    }, 5500);
    return () => clearTimeout(timer);
  }, [slide, paused]);
  function show(next) {
    setSlide(next);
    setFlashKey((key) => key + 1);
  }
  function move(step) {
    setSlide((current) => (current + step + 2) % 2);
    setFlashKey((key) => key + 1);
  }
  return html`<div className="device-wrap" onMouseEnter=${() => setPaused(true)} onMouseLeave=${() => setPaused(false)} onFocus=${() => setPaused(true)} onBlur=${() => setPaused(false)}>
    <div className="device-stage">
    <div className="device-plate" aria-hidden="true"></div>
    <div className="device" data-slide=${String(slide)} role="region" aria-roledescription="carousel" aria-label="Quorum preview">
      <span className="flash-sheet" key=${flashKey} aria-hidden="true"></span>
      <div className="device-bar"><span className="device-back">← Back</span><span>${slide === 1 ? 'Top 3 candidates' : 'Job and challenge'}</span></div>
      <div className="slides">
        <article className=${slide === 0 ? 'on' : ''} aria-hidden=${slide === 0 ? 'false' : 'true'}>
          <${ChallengeArt} />
          <div className="device-job">
            <span className="job-ico">JD</span>
            <div><h2>${job ? job.title : 'Role'}</h2><p>${company ? company.name : 'Company'}${job ? ` · ${job.location}` : ''}</p></div>
          </div>
          <div className="device-tabs">
            <button type="button" className=${pane === 'jd' ? 'active' : ''} onClick=${() => setPane('jd')}>Job description</button>
            <button type="button" className=${pane === 'problem' ? 'active' : ''} onClick=${() => setPane('problem')}>Problem statement</button>
          </div>
          ${pane === 'jd' ? html`<div><h3>Job description</h3><ul>${shortLines(job && job.jd.responsibilities).map((line) => html`<li key=${line}>${line}</li>`)}</ul></div>` : html`<div className="challenge-mini"><h3>Your Business Challenge</h3><p>${job ? problemLead(job.problem) : ''}</p></div>`}
        </article>
        <article className=${slide === 1 ? 'on' : ''} aria-hidden=${slide === 1 ? 'false' : 'true'}>
          <h2>Top 3 candidates</h2>
          <p className="device-note">Preliminary rank for this role. Hiring status stays with the employer.</p>
          ${top.map((row) => {
            const person = api.db.users.find((user) => user.id === row.candidateId);
            return html`<div className="rank-row" key=${row.id}>
              <span className=${`spot s${row.rank}`}>${row.rank}</span>
              <${Portrait} tone=${row.rank} />
              <span className="who-line"><strong>${person ? person.name : 'Candidate'}</strong><small>${person ? person.designation : ''}</small></span>
              <span className=${`scorepill p${row.rank}`}><b className="num">${row.evaluation.finalScore}</b><small>/100</small></span>
              <span className=${`rankchip c${row.rank}`}>Rank #${row.rank}</span>
            </div>`;
          })}
          ${rest.length ? html`<div className="queue"><span className="queue-faces">${rest.slice(0, 3).map((row) => html`<${Portrait} key=${row.id} tone=${row.rank} small=${true} />`)}</span><span><strong>Other candidates</strong><small>Rank ${rest[0].rank}–${rest[rest.length - 1].rank}</small></span></div>` : null}
        </article>
      </div>
    </div>
    </div>
    <div className="carousel-nav">
      <button type="button" className="carousel-arrow" aria-label="Previous slide" onClick=${() => move(-1)}>←</button>
      <div className="dots">
        <button type="button" data-dot="0" className=${slide === 0 ? 'on' : ''} aria-label="Show the job and business challenge" aria-current=${slide === 0 ? 'true' : 'false'} onClick=${() => show(0)}></button>
        <button type="button" data-dot="1" className=${slide === 1 ? 'on' : ''} aria-label="Show the ranked candidates" aria-current=${slide === 1 ? 'true' : 'false'} onClick=${() => show(1)}></button>
      </div>
      <button type="button" className="carousel-arrow" aria-label="Next slide" onClick=${() => move(1)}>→</button>
    </div>
  </div>`;
}
const ROLE_REPLY = { candidate: 'Candidate seeking job', manager: 'Hiring manager looking out for candidates', admin: 'Admin' };
const TRAIL_DOTS = 5;
function GuideCursor() {
  const trailRef = useRef(null);
  const dotRefs = useRef([]);
  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return undefined;
    const points = Array.from({ length: TRAIL_DOTS }, () => ({ x: -80, y: -80 }));
    let tx = -80;
    let ty = -80;
    let seen = false;
    let frame = 0;
    function tick() {
      points[0].x = tx;
      points[0].y = ty;
      for (let i = 1; i < points.length; i += 1) {
        const prev = points[i - 1];
        const point = points[i];
        point.x += (prev.x - point.x) * 0.72;
        point.y += (prev.y - point.y) * 0.72;
        const dx = point.x - prev.x;
        const dy = point.y - prev.y;
        const dist = Math.hypot(dx, dy);
        const gap = 7;
        const limit = dist < gap ? gap : dist > 9 ? 9 : 0;
        if (limit) {
          const nx = dist < 0.4 ? 0 : dx / dist;
          const ny = dist < 0.4 ? 1 : dy / dist;
          point.x = prev.x + nx * limit;
          point.y = prev.y + ny * limit;
        }
      }
      points.forEach((point, index) => {
        const node = dotRefs.current[index];
        if (node) node.style.transform = `translate3d(${point.x}px, ${point.y}px, 0) translate(-50%, -50%)`;
      });
      frame = requestAnimationFrame(tick);
    }
    function follow(event) {
      tx = event.clientX;
      ty = event.clientY;
      if (!seen) {
        seen = true;
        points.forEach((point) => { point.x = tx; point.y = ty; });
        if (trailRef.current) trailRef.current.classList.add('on');
      }
    }
    window.addEventListener('pointermove', follow);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', follow);
    };
  }, []);
  return html`<div className="cursor-trail" ref=${trailRef} aria-hidden="true">${Array.from({ length: TRAIL_DOTS }, (_, index) => html`<span className="trail-dot" key=${index} style=${{ '--i': index }} ref=${(node) => { dotRefs.current[index] = node; }}></span>`)}</div>`;
}
function CategoryScene({ kind }) {
  const manager = kind === 'manager';
  const words = manager ? ['Hiring', 'manager', 'looking', 'out for', 'candidates'] : ['Candidate', 'seeking', 'job'];
  return html`<div className=${`diorama ${manager ? 'hire' : 'seek'}`} aria-hidden="true">
    <p className="magic-copy">${words.map((word, index) => html`<span key=${word} style=${{ '--n': index }}>${word}</span>`)}</p>
    <img className="solo-figure" src=${manager ? 'public/figures/hiring-manager.png' : 'public/figures/candidate.png'} alt="" />
  </div>`;
}
function Landing({ api }) {
  const [role, setRole] = useState('');
  const [mode, setMode] = useState('');
  const [error, setError] = useState('');
  const [cred, setCred] = useState({ username: '', password: '', picked: '' });
  const threadRef = useRef(null);
  useEffect(() => {
    const node = threadRef.current && threadRef.current.querySelector('.talk-latest');
    if (node) node.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [role, mode]);
  useEffect(() => {
    const field = threadRef.current && threadRef.current.querySelector('[name=username]');
    if (cred.picked && field) field.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [cred.picked]);
  function pick(next) {
    setRole(next);
    setMode('');
    setError('');
    setCred({ username: '', password: '', picked: '' });
  }
  function fillDemo(account) {
    setError('');
    setCred({ username: account.username, password: account.password, picked: account.username });
  }
  function onSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.target);
    const key = clean(data.get('username')).toLowerCase();
    const password = String(data.get('password') || '');
    const user = api.db.users.find((item) => (item.username === key || String(item.email || '').toLowerCase() === key) && item.password === password);
    if (!user || user.role !== role) { setError('Those details do not match this sign-in.'); return; }
    if (user.status === 'suspended') { setError('This account is suspended. An admin can activate it.'); return; }
    sessionStorage.setItem(SESSION_KEY, user.id);
    api.go(homeFor(user), { userId: user.id });
  }
  const follow = role === 'candidate'
    ? 'Then I will help you find a job.'
    : role === 'manager'
      ? 'Then I will help you find the right candidate.'
      : 'You look after Quorum.';
  return html`<div className=${`landing talk ${role ? 'talk-moved' : ''}`} data-screen="landing">
    <a className="skip" href="#content">Skip to content</a>
    <div className="land-glow g1" aria-hidden="true"></div>
    <div className="land-glow g2" aria-hidden="true"></div>
    <div className="land-glow g3" aria-hidden="true"></div>
    <${GuideCursor} />
    <div className=${`talk-stage open-show ${role ? 'settled' : ''}`} id="content" ref=${threadRef}>
      ${role ? null : html`<div className="burst" aria-hidden="true">
        <span className="fuse"></span>
        <span className="bomb"></span>
        <span className="ray r1"></span><span className="ray r2"></span><span className="ray r3"></span><span className="ray r4"></span><span className="ray r5"></span><span className="ray r6"></span>
      </div>`}
      <h1 className="welcome-pop">Welcome to Quorum</h1>
      ${role ? null : html`<p className="fly-ask">ARE YOU A:</p>
      <div className="choice-stage">
        <div className="talk-choices boxes">
          <button type="button" className="choice-card seeker" data-cta="candidate" data-role="candidate" aria-label="Candidate seeking job" onClick=${() => pick('candidate')}><${CategoryScene} kind="candidate" /></button>
          <button type="button" className="choice-card hirer" data-cta="employer" data-role="manager" aria-label="Hiring manager looking out for candidates" onClick=${() => pick('manager')}><${CategoryScene} kind="manager" /></button>
          <button type="button" className="talk-quiet" data-cta="admin" data-role="admin" onClick=${() => pick('admin')}>Admin</button>
        </div>
        <div className="handshake" aria-hidden="true">
          <img className="arrive candidate" src="public/figures/candidate.png" alt="" />
          <img className="arrive manager" src="public/figures/hiring-manager.png" alt="" />
          <img className="shake-pair" src="public/figures/handshake.png" alt="" />
        </div>
      </div>`}
      ${role ? html`<article className="talk-bubble from-you"><p>${ROLE_REPLY[role]}</p></article>
        <article className="talk-bubble from-q ${mode === 'signin' ? '' : 'talk-latest'}">
          <span className="mark sm" aria-hidden="true">q</span>
          <div>
            <p>${follow}</p>
            <p>${role === 'admin' ? 'Sign in to open the admin desk.' : 'Sign in, or create an account?'}</p>
          </div>
        </article>
        ${mode === 'signin' ? null : html`<div className="talk-choices">
          <button type="button" data-cta="signin" onClick=${() => setMode('signin')}>Sign in</button>
          ${role === 'admin' ? null : html`<button type="button" className="talk-ghost" onClick=${() => api.go(role === 'manager' ? 'register-employer' : 'register-candidate')}>Create an account</button>`}
        </div>`}
        ${mode === 'signin' ? html`<form className="talk-form talk-latest" onSubmit=${onSubmit}>
          <p className="talk-form-label">Sign in as ${ROLE_REPLY[role]}</p>
          <input key=${`user-${cred.picked}`} className="input-lg" name="username" autocomplete="off" placeholder="Email or username" defaultValue=${cred.username} required />
          <input key=${`pass-${cred.picked}`} className="input-lg" name="password" type=${cred.picked ? 'text' : 'password'} autocomplete="off" placeholder="Password" defaultValue=${cred.password} required />
          ${error ? html`<p className="banner bad">${error}</p>` : null}
          <${Button} type="submit">Continue<//>
          <${DemoAccess} role=${role} picked=${cred.picked} onPick=${fillDemo} />
        </form>` : null}` : null}
      <p className="fine center land-reset"><button className="textish" type="button" onClick=${api.reset}>Reset demo data</button></p>
    </div>
    <footer className="land-foot">Quorum · merit-based hiring · Runs in this browser on this device.</footer>
  </div>`;
}

const DEMO_ACCOUNTS = {
  candidate: [
    { name: 'Arjun Mehta', username: 'arjun.mehta', password: 'candidate123' },
    { name: 'Neha Kulkarni', username: 'neha.kulkarni', password: 'candidate123' },
    { name: 'Rohan Desai', username: 'rohan.desai', password: 'candidate123' },
    { name: 'Fatima Qureshi', username: 'fatima.qureshi', password: 'candidate123' }
  ],
  manager: [
    { name: 'Meera Iyer', username: 'meera.iyer', password: 'manager123', note: 'Axis Bank' },
    { name: 'Nalini Deshpande', username: 'nalini.deshpande', password: 'manager123', note: 'Northwind Credit' },
    { name: 'Kabir Shah', username: 'kabir.shah', password: 'manager123' },
    { name: 'Anika Rao', username: 'anika.rao', password: 'manager123' },
    { name: 'Dev Patel', username: 'dev.patel', password: 'manager123', note: 'Company pending' }
  ],
  admin: [
    { name: 'Platform Admin', username: 'admin', password: 'admin123' }
  ]
};
function DemoAccess({ role, picked, onPick }) {
  const accounts = DEMO_ACCOUNTS[role] || DEMO_ACCOUNTS.candidate;
  return html`<aside className="demo">
    <strong>Demo access</strong>
    <p>Choose an account. The username and password fill in above, then press Continue.</p>
    <div className="demo-accounts">
      ${accounts.map((account) => html`<button type="button" key=${account.username} className=${picked === account.username ? 'demo-account on' : 'demo-account'} aria-pressed=${picked === account.username} onClick=${() => onPick(account)}>
        <span className="demo-name">${account.name}</span>
        <span className="demo-id">${account.note ? `${account.username} · ${account.note}` : account.username}</span>
      </button>`)}
    </div>
  </aside>`;
}
function PasswordField({ label, name, error, autoComplete, defaultValue, fieldKey, revealed }) {
  const [show, setShow] = useState(Boolean(revealed));
  return html`<label className="field"><span>${label}</span><span className="pass-line"><input key=${fieldKey || name} name=${name} defaultValue=${defaultValue || ''} type=${show ? 'text' : 'password'} autocomplete=${autoComplete} required /><button className="btn secondary" type="button" onClick=${() => setShow(!show)}>${show ? 'Hide' : 'Show'}</button></span>${error ? html`<span className="error">${error}</span>` : null}</label>`;
}
function Login({ api, role }) {
  const [error, setError] = useState('');
  const [cred, setCred] = useState({ username: '', password: '', picked: '' });
  const title = role === 'manager' ? 'Employer sign in' : role === 'admin' ? 'Admin sign in' : 'Candidate sign in';
  function onSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.target);
    const key = clean(data.get('username')).toLowerCase();
    const password = String(data.get('password') || '');
    const user = api.db.users.find((item) => (item.username === key || String(item.email || '').toLowerCase() === key) && item.password === password);
    if (!user || user.role !== role) { setError('Those details do not match this sign-in.'); return; }
    if (user.status === 'suspended') { setError('This account is suspended. An admin can activate it.'); return; }
    sessionStorage.setItem(SESSION_KEY, user.id);
    api.go(homeFor(user), { userId: user.id });
  }
  return html`<div className="auth-screen fb-auth" data-screen="login"><form className="panel auth-card" onSubmit=${onSubmit}>
    <${Logo} href="#/landing" />
    <p className="eyebrow">${role || 'candidate'}</p>
    <h1>${title}</h1>
    ${error ? html`<p className="banner bad">${error}</p>` : null}
    <label className="field"><span>Email or username</span><input key=${`user-${cred.picked}`} name="username" autocomplete="off" defaultValue=${cred.username} required /></label>
    <${PasswordField} key=${cred.picked || 'password'} label="Password" name="password" autoComplete="off" defaultValue=${cred.password} fieldKey=${cred.picked || 'password'} revealed=${Boolean(cred.picked)} />
    <${Button} type="submit">Sign in<//>
    <${DemoAccess} role=${role || 'candidate'} picked=${cred.picked} onPick=${(account) => { setError(''); setCred({ username: account.username, password: account.password, picked: account.username }); }} />
    ${role === 'admin' ? null : html`<p className="fine">New here? <button className="textish" type="button" onClick=${() => api.go(role === 'manager' ? 'register-employer' : 'register-candidate')}>Create an account</button></p>`}
    <button className="textish" type="button" onClick=${() => api.go('landing')}>Back to Quorum</button>
  </form></div>`;
}
function RegisterCandidate({ api }) {
  const [errors, setErrors] = useState({});
  const [termsOpen, setTermsOpen] = useState(false);
  function onSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.target);
    const value = { name: clean(data.get('name')), email: clean(data.get('email')).toLowerCase(), phone: clean(data.get('phone')), password: String(data.get('password') || ''), confirm: String(data.get('confirm') || ''), terms: data.get('terms') === 'yes' };
    const next = {};
    if (value.name.length < 2) next.name = 'Enter your full name.';
    if (!validEmail(value.email)) next.email = 'Enter a valid email address.';
    if (!validPhone(value.phone)) next.phone = 'Enter a mobile number with 8 to 15 digits.';
    if (value.password.length < 8) next.password = 'Use at least 8 characters.';
    if (value.password !== value.confirm) next.confirm = 'The two passwords do not match.';
    if (!value.terms) next.terms = 'Accept the terms to create an account.';
    if (api.db.users.some((user) => user.email === value.email)) next.email = 'That email is already registered.';
    if (Object.keys(next).length) { setErrors(next); return; }
    const username = usernameFrom(value.email, api.db.users);
    const db = clone(api.db);
    const user = { id: uid('u'), role: 'candidate', username, password: value.password, name: value.name, email: value.email, phone: value.phone, designation: '', experienceYears: '', skills: [], industry: '', department: '', education: '', organisations: [], location: '', cvText: '', cvFileName: '', status: 'active', onboarded: false, termsAccepted: true, createdAt: new Date().toISOString() };
    db.users.push(user);
    api.commit(db);
    sessionStorage.setItem(SESSION_KEY, user.id);
    api.go('candidate-onboard', { userId: user.id });
  }
  return html`<div className="auth-screen" data-screen="register-candidate"><form className="panel auth-card" onSubmit=${onSubmit}>
    <p className="eyebrow">Candidate</p><h1>Create your account</h1>
    <p className="muted">After this you can upload a CV or search roles. Employers see the profile you choose to share.</p>
    <label className="field"><span>Full name</span><input name="name" required />${errors.name ? html`<span className="error">${errors.name}</span>` : null}</label>
    <label className="field"><span>Email address</span><input name="email" type="email" required />${errors.email ? html`<span className="error">${errors.email}</span>` : null}</label>
    <label className="field"><span>Mobile number</span><input name="phone" required />${errors.phone ? html`<span className="error">${errors.phone}</span>` : null}</label>
    <${PasswordField} label="Password" name="password" autoComplete="new-password" error=${errors.password} />
    <${PasswordField} label="Confirm password" name="confirm" autoComplete="new-password" error=${errors.confirm} />
    <label className="check"><input name="terms" type="checkbox" value="yes" /><span>I accept the <button className="textish" type="button" onClick=${(event) => { event.preventDefault(); setTermsOpen(true); }}>terms</button>. Quorum ranks applications for a single job and leaves the hiring decision with the employer.</span></label>
    ${errors.terms ? html`<span className="error">${errors.terms}</span>` : null}
    <${Button} type="submit">Create account<//>
    <p className="fine">Already registered? <button className="textish" type="button" onClick=${() => api.go('login', { role: 'candidate' })}>Sign in</button></p>
    ${termsOpen ? html`<div className="modal-back" role="dialog"><div className="modal"><h2>Terms</h2><p>Quorum stores your account on this computer for the demo. A preliminary score compares your solution with the problem and your CV with the job description. It is not an automated hiring decision. Do not submit information you are not willing to show an employer.</p><button className="btn" type="button" onClick=${() => setTermsOpen(false)}>Close</button></div></div>` : null}
  </form></div>`;
}
function RegisterEmployer({ api }) {
  const [errors, setErrors] = useState({});
  function onSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.target);
    const value = { name: clean(data.get('name')), email: clean(data.get('email')).toLowerCase(), phone: clean(data.get('phone')), designation: clean(data.get('designation')), company: clean(data.get('company')), industry: clean(data.get('industry')), website: clean(data.get('website')), password: String(data.get('password') || ''), confirm: String(data.get('confirm') || '') };
    const next = {};
    if (value.name.length < 2) next.name = 'Enter the hiring manager’s name.';
    if (!validEmail(value.email)) next.email = 'Enter a valid official email.';
    if (!validPhone(value.phone)) next.phone = 'Enter a mobile number with 8 to 15 digits.';
    if (value.designation.length < 2) next.designation = 'Enter your designation.';
    if (value.company.length < 2) next.company = 'Enter the company name.';
    if (!value.industry) next.industry = 'Choose an industry.';
    if (value.website && !value.website.includes('.')) next.website = 'Enter a website like company.com.';
    if (value.password.length < 8) next.password = 'Use at least 8 characters.';
    if (value.password !== value.confirm) next.confirm = 'The two passwords do not match.';
    if (api.db.users.some((user) => user.email === value.email)) next.email = 'That email is already registered.';
    if (Object.keys(next).length) { setErrors(next); return; }
    const db = clone(api.db);
    const company = { id: uid('co'), name: value.company, industry: value.industry, website: value.website, status: 'pending', createdAt: new Date().toISOString() };
    const user = { id: uid('u'), role: 'manager', username: usernameFrom(value.email, db.users), password: value.password, name: value.name, email: value.email, phone: value.phone, designation: value.designation, companyId: company.id, status: 'active', termsAccepted: true, createdAt: new Date().toISOString() };
    db.companies.push(company);
    db.users.push(user);
    api.commit(db);
    sessionStorage.setItem(SESSION_KEY, user.id);
    api.notify('Company submitted for approval.');
    api.go('manager-home', { userId: user.id });
  }
  const err = (name) => errors[name] ? html`<span className="error">${errors[name]}</span>` : null;
  return html`<div className="auth-screen" data-screen="register-employer"><form className="panel auth-card" onSubmit=${onSubmit}>
    <p className="eyebrow">Employer</p><h1>Register your company</h1>
    <p className="muted">An admin approves the company before jobs can be published. Your phone and email are not shown on the job.</p>
    <label className="field"><span>Manager name</span><input name="name" required />${err('name')}</label>
    <label className="field"><span>Official email</span><input name="email" type="email" required />${err('email')}</label>
    <label className="field"><span>Mobile number</span><input name="phone" required />${err('phone')}</label>
    <label className="field"><span>Designation</span><input name="designation" required />${err('designation')}</label>
    <label className="field"><span>Company name</span><input name="company" required />${err('company')}</label>
    <label className="field"><span>Industry</span><select name="industry" required><option value="">Choose</option>${CATALOG.industries.map((item) => html`<option key=${item} value=${item}>${item}</option>`)}</select>${err('industry')}</label>
    <label className="field"><span>Company website</span><input name="website" placeholder="company.com" />${err('website')}</label>
    <${PasswordField} label="Password" name="password" autoComplete="new-password" error=${errors.password} />
    <${PasswordField} label="Confirm password" name="confirm" autoComplete="new-password" error=${errors.confirm} />
    <${Button} type="submit">Submit for approval<//>
    <p className="fine">Already registered? <button className="textish" type="button" onClick=${() => api.go('login', { role: 'manager' })}>Sign in</button></p>
  </form></div>`;
}

function CandidateHome({ api }) {
  const mine = api.db.applications.filter((item) => item.candidateId === api.user.id && item.status !== 'draft');
  const [openId, setOpenId] = useState('');
  const cards = [
    ['Total applications', mine.length],
    ['Under review', mine.filter((item) => item.status === 'submitted' || item.status === 'in_progress').length],
    ['Viewed', mine.filter((item) => item.status === 'viewed').length],
    ['Shortlisted', mine.filter((item) => item.status === 'shortlisted').length]
  ];
  return html`<${Shell} api=${api} active="candidate-home"><div data-screen="candidate-home">
    <${PageHead} eyebrow="Candidate" title="Your applications" lede="Ranks are for you alone. A rank is not a hiring decision."><${Button} onClick=${() => api.go('candidate-jobs')}>Find jobs<//><//>
    <section className="stats">${cards.map(([label, value]) => html`<article className="panel stat" key=${label}><strong className="num">${value}</strong><span>${label}</span></article>`)}</section>
    ${mine.length ? html`<section className="desk-sheet" aria-label="Applications">
      <p className="sheet-label">Problem statement</p>
      <ol className="desk-jobs">
        ${mine.map((application) => {
          const job = api.db.jobs.find((item) => item.id === application.jobId);
          const company = job ? companyById(api.db, job.companyId) : null;
          const rank = ownRank(api.db, application);
          const applicants = api.db.applications.filter((item) => item.jobId === application.jobId && item.status !== 'draft').length;
          const open = openId === application.id;
          return html`<li className="desk-job" key=${application.id}>
            <div className="desk-job-main">
              <p className="desk-title">${job ? job.title : 'Role'}</p>
              <p className="desk-meta">${[application.publicId, company ? company.name : '—', formatWhen(application.submittedAt), `${applicants} applicants`].join(' · ')}</p>
              <button type="button" className="linkish problem-clip" data-problem=${application.id} aria-expanded=${open ? 'true' : 'false'} onClick=${() => setOpenId(open ? '' : application.id)}>${clip(job ? problemLead(job.problem) : '')}</button>
              ${open ? html`<${ProblemDetail} job=${job} />` : null}
            </div>
            <div className="desk-job-side">
              <${RankMark} rank=${rank && rank.rank} total=${rank && rank.totalEvaluated} />
              <${StatusBadge} status=${application.status} />
              <button className="btn secondary" type="button" onClick=${() => api.go('candidate-application', { id: application.id })}>View</button>
            </div>
          </li>`;
        })}
      </ol>
    </section>` : html`<${Empty} title="No applications yet" body="Find a role, read the business challenge, and submit a CV with Overview, System used, and Workflow."><${Button} onClick=${() => api.go('candidate-jobs')}>Find jobs<//><//>`}
  </div><//>`;
}
function CandidateJobs({ api }) {
  const [applied, setApplied] = useState({ q: sessionStorage.getItem('quorum-q') || '', industry: '', department: '', experience: '', location: '', type: '' });
  const [sort, setSort] = useState('new');
  const jobs = liveJobs(api.db).filter((job) => {
    const blob = `${job.title} ${job.industry} ${job.department} ${job.location}`.toLowerCase();
    if (applied.q && !blob.includes(applied.q.toLowerCase())) return false;
    if (applied.industry && job.industry !== applied.industry) return false;
    if (applied.department && job.department !== applied.department) return false;
    if (applied.location && job.location !== applied.location) return false;
    if (applied.type && job.employmentType !== applied.type) return false;
    return bucketOverlap(job, applied.experience);
  }).slice().sort((a, b) => sort === 'title' ? a.title.localeCompare(b.title) : String(b.createdAt).localeCompare(String(a.createdAt)));
  const recommended = api.user.cvText ? liveJobs(api.db).map((job) => ({ job, match: profileMatch(job, api.user) })).filter((item) => item.match >= 40).sort((a, b) => b.match - a.match).slice(0, 3) : [];
  function onSearch(event) {
    event.preventDefault();
    const data = new FormData(event.target);
    setApplied({ q: clean(data.get('q')), industry: data.get('industry'), department: data.get('department'), experience: data.get('experience'), location: data.get('location'), type: data.get('type') });
  }
  return html`<${Shell} api=${api} active="candidate-jobs"><div data-screen="candidate-jobs">
    <${PageHead} eyebrow="Find jobs" title="Open roles" lede="Search by the work, or start from the roles closest to your profile." />
    ${recommended.length && !applied.q && !applied.industry ? html`<section className="section"><h2>Recommended opportunities</h2><p className="fine">Based on the CV and profile on this account. This is not a merit rank.</p>${recommended.map(({ job }) => html`<${JobCard} key=${job.id} api=${api} job=${job} />`)}</section>` : null}
    <form className="panel feed-post" data-role="job-filters" onSubmit=${onSearch}>
      <div className="composer feed-composer">
        <${Avatar} name=${api.user.name} size="sm" />
        <input name="q" placeholder="Search jobs, companies, skills..." aria-label="Search jobs" />
      </div>
      <div className="filters">
        <select name="industry"><option value="">Industry</option>${CATALOG.industries.map((item) => html`<option key=${item}>${item}</option>`)}</select>
        <select name="department"><option value="">Department</option>${CATALOG.departments.map((item) => html`<option key=${item}>${item}</option>`)}</select>
        <select name="experience"><option value="">Experience</option><option value="0-3">0–3 years</option><option value="4-7">4–7 years</option><option value="8-12">8–12 years</option><option value="13-40">13+ years</option></select>
        <select name="location"><option value="">Location</option>${CATALOG.locations.map((item) => html`<option key=${item}>${item}</option>`)}</select>
        <select name="type"><option value="">Employment type</option>${CATALOG.employmentTypes.map((item) => html`<option key=${item}>${item}</option>`)}</select>
      </div>
      <div className="row"><${Button} type="submit">Search jobs<//><button className="btn secondary" type="button" onClick=${() => setApplied({ q: '', industry: '', department: '', experience: '', location: '', type: '' })}>Clear</button>
        <label className="fine">Sort <select value=${sort} onChange=${(event) => setSort(event.target.value)}><option value="new">Newest</option><option value="title">Title</option></select></label>
      </div>
    </form>
    <p className="fine" style=${{ margin: '0.8rem 0' }}>${jobs.length} role${jobs.length === 1 ? '' : 's'}</p>
    ${jobs.length ? jobs.map((job) => html`<${JobCard} key=${job.id} api=${api} job=${job} />`) : html`<${Empty} title="No roles match" body="Clear a filter or try another industry." />`}
  </div><//>`;
}
function JobCard({ api, job }) {
  const company = companyById(api.db, job.companyId);
  const [popup, setPopup] = useState('');
  return html`<article className="panel feed-post job-card">
    <header className="feed-head">
      <${Avatar} name=${company ? company.name : 'Company'} size="sm" />
      <div className="feed-meta"><strong>${company ? company.name : 'Company'}</strong><small>${job.location} · ${formatWhen(job.createdAt)}</small></div>
    </header>
    <div className="feed-body">
      <h3>${job.title}</h3>
      <${DocIcons} onJd=${() => setPopup('jd')} onProblem=${() => setPopup('problem')} />
      <${JobFacts} job=${job} company=${company ? company.name : 'Company'} />
      <p className="muted">${job.jd.overview}</p>
    </div>
    <div className="feed-actions">
      <button className="btn" type="button" onClick=${() => api.go('candidate-job', { id: job.id })}>View role</button>
      <button className="btn secondary" type="button" onClick=${() => api.go('candidate-job', { id: job.id })}>Read challenge</button>
    </div>
    ${popup === 'jd' ? html`<${JdBrief} job=${job} onClose=${() => setPopup('')} />` : null}
    ${popup === 'problem' ? html`<${ProblemBrief} job=${job} onClose=${() => setPopup('')} />` : null}
  </article>`;
}
function CandidateJob({ api }) {
  const [popup, setPopup] = useState('');
  const job = liveJobs(api.db).find((item) => item.id === api.route.id) || api.db.jobs.find((item) => item.id === api.route.id && item.status === 'published');
  if (!job || (companyById(api.db, job.companyId) || {}).status !== 'approved') {
    return html`<${Shell} api=${api} active="candidate-jobs"><${Empty} title="This role is not open" body="It may be awaiting approval or no longer published."><${Button} onClick=${() => api.go('candidate-jobs')}>Back to jobs<//><//><//>`;
  }
  const company = companyById(api.db, job.companyId);
  const existing = api.db.applications.find((item) => item.jobId === job.id && item.candidateId === api.user.id);
  const label = existing && existing.status !== 'draft' ? 'Track application' : existing ? 'Resume application' : 'Apply now';
  const goApply = () => existing && existing.status !== 'draft' ? api.go('candidate-application', { id: existing.id }) : api.go('candidate-apply', { id: job.id });
  return html`<${Shell} api=${api} active="candidate-jobs"><div data-screen="candidate-job">
    <${PageHead} eyebrow=${company.name} title=${job.title}><${Button} onClick=${goApply}>${label}<//><//>
    <${DocIcons} onJd=${() => setPopup('jd')} onProblem=${() => setPopup('problem')} />
    <${JobFacts} job=${job} company=${company.name} />
    <div className="two" style=${{ marginTop: '0.8rem' }}>
      <div className="stack">
        <article className="panel"><h2>Job description</h2><${JdView} job=${job} /></article>
        <${Challenge} job=${job} />
      </div>
      <aside className="panel sticky">
        <p className="eyebrow">Apply with a solution</p>
        <h2>The challenge is required</h2>
        <p>A CV alone does not complete the application. You will answer in three parts: Overview, System used, and Workflow.</p>
        <${Button} onClick=${goApply}>${label}<//>
      </aside>
    </div>
    ${popup === 'jd' ? html`<${JdBrief} job=${job} onClose=${() => setPopup('')} />` : null}
    ${popup === 'problem' ? html`<${ProblemBrief} job=${job} onClose=${() => setPopup('')} />` : null}
  </div><//>`;
}
function CandidateApply({ api }) {
  const job = api.db.jobs.find((item) => item.id === api.route.id);
  const company = job ? companyById(api.db, job.companyId) : null;
  const existing = job ? api.db.applications.find((item) => item.jobId === job.id && item.candidateId === api.user.id) : null;
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [done, setDone] = useState(existing && existing.status !== 'draft' ? existing : null);
  const [form, setForm] = useState(() => {
    const solution = (existing && existing.solution) || {};
    return {
      cvText: (existing && existing.cvText) || api.user.cvText || '',
      cvFileName: (existing && existing.cvFileName) || api.user.cvFileName || '',
      overview: solution.overview || [solution.scope, solution.recommended].filter(Boolean).join('\n\n'),
      systems: solution.systems || '',
      workflow: solution.workflow || ''
    };
  });
  if (!job || !company) return html`<${Shell} api=${api} active="candidate-jobs"><${Empty} title="Role not found" body="Go back to open roles."><${Button} onClick=${() => api.go('candidate-jobs')}>Find jobs<//><//><//>`;
  function patch(key, value) { setForm((current) => ({ ...current, [key]: value })); }
  async function onFile(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    setBusy(true); setError(''); setProgress(30);
    try {
      const text = await readDocument(file);
      setProgress(100);
      patch('cvText', text);
      patch('cvFileName', file.name);
    } catch (readError) { setError(readError.message); setProgress(0); }
    finally { setBusy(false); }
  }
  function saveDraft() {
    const db = clone(api.db);
    let application = db.applications.find((item) => item.jobId === job.id && item.candidateId === api.user.id);
    const payload = { cvText: form.cvText, cvFileName: form.cvFileName, solution: { overview: form.overview, systems: form.systems, workflow: form.workflow }, files: {} };
    if (application && application.status !== 'draft') { api.notify('This application is already submitted.', 'bad'); return; }
    if (!application) {
      application = { id: uid('app'), publicId: `QR-${db.nextNumber}`, jobId: job.id, candidateId: api.user.id, status: 'draft', holdEvaluation: true, notes: [], history: [], createdAt: new Date().toISOString(), submittedAt: '', evaluation: null, ...payload };
      db.nextNumber += 1;
      db.applications.push(application);
    } else Object.assign(application, payload);
    api.commit(db);
    api.notify('Draft saved.');
  }
  function submit() {
    const missing = SOLUTION_FIELDS.filter(([key]) => form[key].trim().length < 40).map(([, label]) => label);
    if (form.cvText.trim().length < 40) missing.unshift('CV');
    if (missing.length) { setError(`Complete ${missing.join(', ')} before submitting.`); setStep(form.cvText.trim().length < 40 ? 1 : 2); return; }
    api.ask({
      title: 'Submit this application?',
      body: `${job.title} at ${company.name}. A preliminary score is calculated on this computer. You will not be able to file a second application for this role.`,
      confirmLabel: 'Submit application',
      onConfirm: () => {
        const db = clone(api.db);
        const candidate = db.users.find((item) => item.id === api.user.id);
        let application = db.applications.find((item) => item.jobId === job.id && item.candidateId === api.user.id && item.status === 'draft');
        const now = new Date().toISOString();
        if (!application) {
          application = { id: uid('app'), publicId: `QR-${db.nextNumber}`, jobId: job.id, candidateId: api.user.id, notes: [], history: [], createdAt: now };
          db.nextNumber += 1;
          db.applications.push(application);
        }
        Object.assign(application, {
          cvText: form.cvText, cvFileName: form.cvFileName,
          solution: { overview: form.overview, systems: form.systems, workflow: form.workflow },
          files: {}, status: 'submitted', holdEvaluation: false, submittedAt: now
        });
        application.history = application.history || [];
        application.history.push({ at: now, status: 'submitted', by: api.user.id });
        application.evaluation = evaluateApplication(job, candidate, application);
        if (!candidate.cvText) { candidate.cvText = form.cvText; candidate.cvFileName = form.cvFileName; }
        api.commit(db);
        setDone(application);
        api.notify('Application submitted.');
      }
    });
  }
  if (done) {
    return html`<${Shell} api=${api} active="candidate-home"><div className="panel" data-screen="apply-success"><p className="eyebrow">Submitted</p><h1>Your application is in.</h1><p className="lede">Application ${done.publicId} for ${job.title} at ${company.name}.</p><p className="fine">The preliminary score is on the tracking page. It is separate from any hiring decision.</p><div className="hero-actions"><${Button} onClick=${() => api.go('candidate-application', { id: done.id })}>Track application<//></div></div><//>`;
  }
  return html`<${Shell} api=${api} active="candidate-jobs"><div data-screen="candidate-apply">
    <${PageHead} eyebrow=${company.name} title="Apply" lede=${job.title} />
    <${Stepper} steps=${['CV', 'Solution', 'Review', 'Submit']} current=${step} />
    ${error ? html`<p className="banner bad">${error}</p>` : null}
    ${step === 1 ? html`<section className="panel">
      <h2>CV</h2>
      ${api.user.cvText ? html`<p className="fine">A CV is already on your profile.</p><button className="btn secondary" type="button" onClick=${() => { patch('cvText', api.user.cvText); patch('cvFileName', api.user.cvFileName || 'profile-cv.txt'); }}>Use profile CV</button>` : null}
      <label className="field drop"><span>Upload a PDF, DOCX, or TXT file</span><span className="hint">${form.cvFileName || 'No file yet.'} ${busy ? `Reading ${progress}%` : ''}</span><input type="file" accept=".pdf,.docx,.txt,.md,application/pdf" onChange=${onFile} /></label>
      ${progress && busy ? html`<div className="bar"><span style=${{ width: `${progress}%` }}></span></div>` : null}
      ${form.cvText ? html`<pre className="preview">${form.cvText}</pre><button className="btn ghost" type="button" onClick=${() => { patch('cvText', ''); patch('cvFileName', ''); }}>Remove CV</button>` : null}
      <div className="row"><${Button} onClick=${() => setStep(2)} disabled=${!form.cvText}>Continue<//><${Button} kind="secondary" onClick=${saveDraft}>Save draft<//></div>
    </section>` : null}
    ${step === 2 ? html`<section className="panel">
      <h2>Problem solution</h2>
      <p className="fine">Three parts are required: Overview, System used, and Workflow. This is your answer to the business challenge, not a second copy of your CV.</p>
      ${SOLUTION_FIELDS.map(([key, label, hint]) => html`<label className="field" key=${key}><span>${label}</span><span className="hint">${hint}</span><textarea value=${form[key]} onInput=${(event) => patch(key, event.target.value)}></textarea><span className=${`count ${form[key].trim().length < 40 ? 'low' : ''}`}>${form[key].length} characters · at least 40 to submit</span></label>`)}
      <div className="row"><${Button} kind="secondary" onClick=${() => setStep(1)}>Back<//><${Button} onClick=${() => setStep(3)}>Review<//><${Button} kind="secondary" onClick=${saveDraft}>Save draft<//></div>
    </section>` : null}
    ${step === 3 ? html`<section className="stack">
      <article className="panel"><h2>Review</h2><p>${api.user.name} · ${form.cvFileName || 'CV'}</p><pre className="preview">${form.cvText}</pre></article>
      ${SOLUTION_FIELDS.map(([key, label]) => html`<article className="panel" key=${key}><h3>${label}</h3><p className="prose">${form[key] || '—'}</p><button className="btn ghost" type="button" onClick=${() => setStep(2)}>Edit</button></article>`)}
      <div className="row"><${Button} kind="secondary" onClick=${() => setStep(2)}>Back<//><${Button} onClick=${() => setStep(4)}>Continue to submit<//></div>
    </section>` : null}
    ${step === 4 ? html`<section className="panel">
      <h2>Submit</h2>
      <p>Application for ${job.title} at ${company.name}. The preliminary evaluation runs on this computer when you submit.</p>
      <div className="row"><${Button} kind="secondary" onClick=${saveDraft}>Save draft<//><${Button} kind="secondary" onClick=${() => setStep(3)}>Preview application<//><${Button} onClick=${submit}>Submit application<//></div>
    </section>` : null}
  </div><//>`;
}
function CandidateApplication({ api }) {
  const application = api.db.applications.find((item) => item.id === api.route.id && item.candidateId === api.user.id);
  if (!application) return html`<${Shell} api=${api} active="candidate-home"><${Empty} title="Application not found" body="It may belong to another account."><${Button} onClick=${() => api.go('candidate-home')}>Back<//><//><//>`;
  const job = api.db.jobs.find((item) => item.id === application.jobId);
  const company = job ? companyById(api.db, job.companyId) : null;
  const rank = ownRank(api.db, application);
  return html`<${Shell} api=${api} active="candidate-home"><div data-screen="candidate-application">
    <${PageHead} eyebrow=${application.publicId} title=${job ? job.title : 'Application'} lede=${company ? company.name : ''} />
    <div className="row"><${StatusBadge} status=${application.status} /><${RankMark} rank=${rank && rank.rank} total=${rank && rank.totalEvaluated} /><span className="fine">Submitted ${formatWhen(application.submittedAt)}</span></div>
    <p className="callout" style=${{ margin: '0.8rem 0' }}>Rank describes the preliminary merit score for this job only. Status describes the employer's decision. You can be rank 1 and still be in progress. You only see your own score.</p>
    <div className="two">
      <article className="panel"><h2>Your submission</h2><h3>CV · ${application.cvFileName}</h3><pre className="cv">${application.cvText}</pre>${SOLUTION_FIELDS.map(([key, label]) => html`<section className="block" key=${key}><h3>${label}</h3><p className="prose">${application.solution[key]}</p></section>`)}</article>
      <article className="panel"><h2>70 / 30 score</h2><${MeritBars} evaluation=${application.evaluation} /></article>
    </div>
  </div><//>`;
}
function CandidateProfile({ api }) {
  const [form, setForm] = useState(() => ({
    designation: api.user.designation || '', experienceYears: api.user.experienceYears || '', industry: api.user.industry || '',
    department: api.user.department || '', education: api.user.education || '', location: api.user.location || '',
    skills: (api.user.skills || []).join(', '), organisations: (api.user.organisations || []).join(', '),
    cvText: api.user.cvText || '', cvFileName: api.user.cvFileName || ''
  }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  function patch(key, value) { setForm((current) => ({ ...current, [key]: value })); }
  async function onFile(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    setBusy(true); setError('');
    try {
      const text = await readDocument(file);
      const extracted = extractProfile(text);
      setForm((current) => ({
        ...current, cvText: text, cvFileName: file.name,
        designation: extracted.designation || current.designation,
        experienceYears: extracted.experienceYears || current.experienceYears,
        industry: extracted.industry || current.industry,
        department: extracted.department || current.department,
        education: extracted.education || current.education,
        skills: extracted.skills.length ? extracted.skills.join(', ') : current.skills,
        organisations: extracted.organisations.length ? extracted.organisations.join(', ') : current.organisations
      }));
    } catch (readError) { setError(readError.message); }
    finally { setBusy(false); }
  }
  function save() {
    const db = clone(api.db);
    const user = db.users.find((item) => item.id === api.user.id);
    Object.assign(user, {
      designation: clean(form.designation), experienceYears: form.experienceYears === '' ? '' : Number(form.experienceYears),
      industry: form.industry, department: form.department, education: clean(form.education), location: clean(form.location),
      skills: form.skills.split(',').map((item) => item.trim()).filter(Boolean),
      organisations: form.organisations.split(',').map((item) => item.trim()).filter(Boolean),
      cvText: form.cvText, cvFileName: form.cvFileName, onboarded: true
    });
    api.commit(db);
    api.notify('Profile saved.');
  }
  return html`<${Shell} api=${api} active="candidate-profile"><div data-screen="candidate-profile">
    <${PageHead} eyebrow="Profile" title="CV and profile" lede="What we read from a file is a draft. Correct it before you rely on recommendations." />
    ${error ? html`<p className="banner bad">${error}</p>` : null}
    <div className="two">
      <section className="panel">
        <label className="field drop"><span>Replace CV</span><span className="hint">${busy ? 'Reading the file…' : (form.cvFileName || 'PDF, DOCX, or TXT')}</span><input type="file" accept=".pdf,.docx,.txt,.md,application/pdf" onChange=${onFile} /></label>
        ${form.cvText ? html`<pre className="preview">${form.cvText}</pre>` : html`<p className="fine">No CV yet.</p>`}
      </section>
      <section className="panel">
        <p className="fine">Preliminary read from the file. This is not an AI service.</p>
        <label className="field"><span>Current designation</span><input value=${form.designation} onInput=${(event) => patch('designation', event.target.value)} /></label>
        <label className="field"><span>Total experience (years)</span><input value=${form.experienceYears} onInput=${(event) => patch('experienceYears', event.target.value)} /></label>
        <label className="field"><span>Industry</span><select value=${form.industry} onChange=${(event) => patch('industry', event.target.value)}><option value="">Choose</option>${CATALOG.industries.map((item) => html`<option key=${item}>${item}</option>`)}</select></label>
        <label className="field"><span>Department</span><select value=${form.department} onChange=${(event) => patch('department', event.target.value)}><option value="">Choose</option>${CATALOG.departments.map((item) => html`<option key=${item}>${item}</option>`)}</select></label>
        <label className="field"><span>Skills, comma separated</span><input value=${form.skills} onInput=${(event) => patch('skills', event.target.value)} /></label>
        <label className="field"><span>Education</span><input value=${form.education} onInput=${(event) => patch('education', event.target.value)} /></label>
        <label className="field"><span>Previous organisations</span><input value=${form.organisations} onInput=${(event) => patch('organisations', event.target.value)} /></label>
        <label className="field"><span>Location</span><input value=${form.location} onInput=${(event) => patch('location', event.target.value)} /></label>
        <${Button} onClick=${save} busy=${busy}>Save profile<//>
      </section>
    </div>
  </div><//>`;
}
function CandidateOnboard({ api }) {
  return html`<${Shell} api=${api} active="candidate-onboard"><div data-screen="candidate-onboard">
    <${PageHead} eyebrow="Start" title="How do you want to look?" lede="Upload a CV and we will suggest roles, or search the open jobs yourself." />
    <div className="split">
      <article className="panel"><h2>Upload a CV</h2><p>PDF or DOCX. You can edit everything we pick out of the file.</p><${Button} onClick=${() => api.go('candidate-profile')}>Upload CV<//></article>
      <article className="panel"><h2>Search jobs</h2><p>Filter by industry, department, experience, location, and employment type.</p><${Button} kind="secondary" onClick=${() => api.go('candidate-jobs')}>Search jobs<//></article>
    </div>
  </div><//>`;
}

function blankJob() {
  return { title: '', industry: CATALOG.industries[0], department: CATALOG.departments[0], minExp: 3, maxExp: 8, location: 'Mumbai', employmentType: 'Full-time', vacancies: 1, overview: '', responsibilities: '', experience: '', skills: '', qualifications: '', additional: '', skillList: '', systems: '', part1Label: '', part1Text: '', part2Label: '', part2Text: '', part3Label: '', part3Text: '', jdFile: '', problemFile: '' };
}
function fromJob(job) {
  const parts = problemParts(job.problem);
  const form = { ...blankJob(), ...job, ...job.jd, skillList: (job.skillList || []).join(', '), systems: (job.systems || []).join(', ') };
  [0, 1, 2].forEach((index) => {
    form[`part${index + 1}Label`] = parts[index] ? parts[index].label : '';
    form[`part${index + 1}Text`] = parts[index] ? parts[index].text : '';
  });
  return form;
}
function partsFromForm(form) {
  return [1, 2, 3].map((index) => ({
    label: clean(form[`part${index}Label`]),
    text: clean(form[`part${index}Text`])
  })).filter((part) => part.text).slice(0, 3);
}
function ManagerHome({ api }) {
  const company = companyById(api.db, api.user.companyId);
  const jobs = api.db.jobs.filter((job) => job.managerId === api.user.id);
  const applications = api.db.applications.filter((item) => jobs.some((job) => job.id === item.jobId) && item.status !== 'draft');
  const [query, setQuery] = useState(() => sessionStorage.getItem('quorum-q') || '');
  const [status, setStatus] = useState('');
  const [popup, setPopup] = useState(null);
  const shown = jobs.filter((job) => (!query || job.title.toLowerCase().includes(query.toLowerCase())) && (!status || job.status === status)).slice().sort((a, b) => {
    const mira = (job) => String(job.id).startsWith('job-mira-') ? 0 : 1;
    return mira(a) - mira(b);
  });
  if (!company || company.status !== 'approved') {
    return html`<${Shell} api=${api} active="manager-home"><div data-screen="manager-home"><${PageHead} eyebrow="Employer" title=${company ? company.name : 'Company'} lede="Jobs stay closed until an admin approves the company." />
      <p className="banner amber">${company ? `${company.name} is ${STATUS_LABEL[company.status] || company.status}.` : 'No company is linked to this account.'} You can sign in, but publishing waits on that review.</p>
    </div><//>`;
  }
  const cards = [['Jobs posted', jobs.length], ['Active jobs', jobs.filter((job) => job.status === 'published').length], ['Applications', applications.length], ['Shortlisted', applications.filter((item) => item.status === 'shortlisted').length]];
  return html`<${Shell} api=${api} active="manager-home"><div className="desk" data-screen="manager-home">
    <header className="desk-mast">
      <div>
        <p className="desk-kicker">${company.name}</p>
        <h1>Jobs</h1>
        <p className="desk-lede">Ranks are preliminary. Hiring status is yours.</p>
      </div>
      <${PathLink} api=${api} name="manager-new" className="btn">Create new job<//>
    </header>
    <section className="desk-ledger" aria-label="Hiring figures">${cards.map(([label, value]) => html`<article className="desk-figure" key=${label}><strong className="num">${value}</strong><span>${label}</span></article>`)}</section>
    <section className="desk-sheet">
      <div className="filters desk-tools"><input placeholder="Search jobs" aria-label="Search jobs" value=${query} onInput=${(event) => setQuery(event.target.value)} /><select aria-label="Job status" value=${status} onChange=${(event) => setStatus(event.target.value)}><option value="">All statuses</option><option value="draft">Draft</option><option value="in_review">Awaiting approval</option><option value="published">Published</option><option value="suspended">Suspended</option></select></div>
      ${shown.length ? html`<ol className="desk-jobs">
        ${shown.map((job) => {
          const count = applications.filter((item) => item.jobId === job.id).length;
          const dest = job.status === 'draft' ? 'manager-edit' : 'manager-job';
          return html`<li className="desk-job" key=${job.id}>
            <div className="desk-job-main">
              <${PathLink} api=${api} name=${dest} extra=${{ id: job.id }} className="desk-title">${job.title}<//>
              <${DocIcons} onJd=${() => setPopup({ job, kind: 'jd' })} onProblem=${() => setPopup({ job, kind: 'problem' })} />
              <p className="desk-meta">${[job.department, job.location, experienceLabel(job)].filter(Boolean).join(' · ')}</p>
            </div>
            <div className="desk-job-side">
              <${PathLink} api=${api} name="manager-job" extra=${{ id: job.id }} className="desk-count"><strong className="num">${count}</strong><span>Applications</span><//>
              <${StatusBadge} status=${job.status} />
              ${job.status === 'draft' ? html`<${PathLink} api=${api} name="manager-edit" extra=${{ id: job.id }} className="btn secondary">Continue draft<//>` : html`<${PathLink} api=${api} name="manager-job" extra=${{ id: job.id }} className="btn secondary">View applications<//>`}
            </div>
          </li>`;
        })}
      </ol>` : html`<${Empty} title="No jobs yet" body="Create a job with both a description and a business problem."><${PathLink} api=${api} name="manager-new" className="btn">Create new job<//><//>`}
    </section>
    ${popup && popup.kind === 'jd' ? html`<${JdBrief} job=${popup.job} onClose=${() => setPopup(null)} />` : null}
    ${popup && popup.kind === 'problem' ? html`<${ProblemBrief} job=${popup.job} onClose=${() => setPopup(null)} />` : null}
  </div><//>`;
}
function JobEditor({ api }) {
  const existing = api.db.jobs.find((job) => job.id === api.route.id && job.managerId === api.user.id);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(() => existing ? fromJob(existing) : blankJob());
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const company = companyById(api.db, api.user.companyId);
  function patch(key, value) { setForm((current) => ({ ...current, [key]: value })); }
  async function take(event, target) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    setBusy(true); setError('');
    try {
      const text = await readDocument(file);
      setForm((current) => target === 'jd' ? { ...current, overview: current.overview || text.slice(0, 5000), jdFile: file.name } : { ...current, part1Text: current.part1Text || text.slice(0, 5000), problemFile: file.name });
    } catch (readError) { setError(readError.message); }
    finally { setBusy(false); }
  }
  function build(db, status) {
    const skills = form.skillList.split(',').map((item) => item.trim()).filter(Boolean);
    const systems = form.systems.split(',').map((item) => item.trim()).filter(Boolean);
    const payload = {
      title: clean(form.title), industry: form.industry, department: form.department, minExp: Number(form.minExp) || 0, maxExp: Number(form.maxExp) || 0,
      location: form.location, employmentType: form.employmentType, vacancies: Number(form.vacancies) || 1, skillList: skills, systems, status,
      jd: { overview: clean(form.overview), responsibilities: clean(form.responsibilities), experience: clean(form.experience), skills: clean(form.skills), qualifications: clean(form.qualifications), additional: clean(form.additional) },
      problem: { parts: partsFromForm(form) },
      document: form.problemFile ? { name: form.problemFile, text: partsFromForm(form).map((part) => part.text).join('\n\n') } : (existing && existing.document) || null
    };
    let job = existing && db.jobs.find((item) => item.id === existing.id);
    if (!job) {
      job = { id: uid('job'), companyId: api.user.companyId, managerId: api.user.id, createdAt: new Date().toISOString(), publishedAt: '' };
      db.jobs.push(job);
    }
    Object.assign(job, payload);
    if (status === 'in_review') job.publishedAt = '';
    return job;
  }
  function save(status) {
    if (clean(form.title).length < 3) { setError('Add a job title.'); setStep(1); return; }
    const jdOk = clean(form.overview).length >= 40 && clean(form.responsibilities).length >= 40;
    const parts = partsFromForm(form);
    const problemOk = parts.length > 0 && parts.length <= 3 && parts.every((part) => part.label.length >= 2) && parts[0].text.length >= 40;
    if (status === 'in_review' && (!jdOk || !problemOk)) {
      setError('Publish needs a job description and a problem statement. Overview and responsibilities need a short paragraph. The problem needs one to three parts, each with a heading, and the first part needs a short paragraph.');
      setStep(jdOk ? 3 : 2);
      return;
    }
    api.ask({
      title: status === 'in_review' ? 'Send this job for approval?' : 'Save this draft?',
      body: status === 'in_review' ? 'An admin publishes it. Candidates will not see it before then.' : 'You can continue the draft later. Candidates cannot see it.',
      confirmLabel: status === 'in_review' ? 'Submit job' : 'Save draft',
      onConfirm: () => {
        const db = clone(api.db);
        build(db, status);
        api.commit(db);
        api.notify(status === 'in_review' ? 'Job sent for admin approval.' : 'Draft saved.');
        api.go('manager-home');
      }
    });
  }
  if (!company || company.status !== 'approved') return html`<${ManagerHome} api=${api} />`;
  const previewParts = partsFromForm(form);
  const preview = { ...form, jd: form, problem: { parts: previewParts }, minExp: form.minExp, maxExp: form.maxExp, vacancies: form.vacancies, document: previewParts.length ? { name: form.problemFile || 'problem.txt', text: previewParts.map((part) => part.text).join('\n\n') } : null };
  return html`<${Shell} api=${api} active="manager-new"><div data-screen="job-editor">
    <${PageHead} eyebrow="Create job" title=${form.title || 'New role'} lede="A job is not publishable without both a description and a business problem." />
    <${Stepper} steps=${['Role', 'Job description', 'Problem', 'Preview']} current=${step} />
    ${error ? html`<p className="banner bad">${error}</p>` : null}
    ${step === 1 ? html`<section className="panel">
      <label className="field"><span>Job title</span><input value=${form.title} onInput=${(event) => patch('title', event.target.value)} /></label>
      <div className="grid-2">
        <label className="field"><span>Industry</span><select value=${form.industry} onChange=${(event) => patch('industry', event.target.value)}>${CATALOG.industries.map((item) => html`<option key=${item}>${item}</option>`)}</select></label>
        <label className="field"><span>Department</span><select value=${form.department} onChange=${(event) => patch('department', event.target.value)}>${CATALOG.departments.map((item) => html`<option key=${item}>${item}</option>`)}</select></label>
        <label className="field"><span>Minimum experience</span><input type="number" min="0" value=${form.minExp} onInput=${(event) => patch('minExp', event.target.value)} /></label>
        <label className="field"><span>Maximum experience</span><input type="number" min="0" value=${form.maxExp} onInput=${(event) => patch('maxExp', event.target.value)} /></label>
        <label className="field"><span>Location</span><select value=${form.location} onChange=${(event) => patch('location', event.target.value)}>${CATALOG.locations.map((item) => html`<option key=${item}>${item}</option>`)}</select></label>
        <label className="field"><span>Employment type</span><select value=${form.employmentType} onChange=${(event) => patch('employmentType', event.target.value)}>${CATALOG.employmentTypes.map((item) => html`<option key=${item}>${item}</option>`)}</select></label>
      </div>
      <label className="field"><span>Number of vacancies</span><input type="number" min="1" value=${form.vacancies} onInput=${(event) => patch('vacancies', event.target.value)} /></label>
      <label className="field"><span>Skills used for CV match, comma separated</span><input value=${form.skillList} onInput=${(event) => patch('skillList', event.target.value)} /></label>
      <label className="field"><span>Systems a strong solution would name</span><input value=${form.systems} onInput=${(event) => patch('systems', event.target.value)} /></label>
      <${Button} onClick=${() => setStep(2)}>Continue<//>
    </section>` : null}
    ${step === 2 ? html`<section className="panel">
      <h2>Job description</h2>
      <label className="field drop"><span>Or upload a PDF, DOCX, or TXT file</span><span className="hint">${busy ? 'Reading…' : (form.jdFile || 'Extracted text fills an empty overview. Not an AI service.')}</span><input type="file" accept=".pdf,.docx,.txt,.md,application/pdf" onChange=${(event) => take(event, 'jd')} /></label>
      ${['overview', 'responsibilities', 'experience', 'skills', 'qualifications', 'additional'].map((key) => html`<label className="field" key=${key}><span>${key[0].toUpperCase()}${key.slice(1)}</span><textarea value=${form[key]} onInput=${(event) => patch(key, event.target.value)}></textarea></label>`)}
      <div className="row"><${Button} kind="secondary" onClick=${() => setStep(1)}>Back<//><${Button} onClick=${() => setStep(3)}>Continue<//><${Button} kind="secondary" onClick=${() => save('draft')}>Save draft<//></div>
    </section>` : null}
    ${step === 3 ? html`<section className="panel">
      <h2>Business problem statement</h2>
      <p className="fine">Up to three parts, in the shape this role needs. Candidates answer separately: Overview, System used, Workflow.</p>
      <label className="field drop"><span>Or upload the problem as PDF, DOCX, or TXT</span><span className="hint">${form.problemFile || 'Extracted text fills an empty first part.'}</span><input type="file" accept=".pdf,.docx,.txt,.md,application/pdf" onChange=${(event) => take(event, 'problem')} /></label>
      ${[1, 2, 3].map((index) => html`<div key=${index}>
        <label className="field"><span>Part ${index} heading</span><input value=${form[`part${index}Label`]} onInput=${(event) => patch(`part${index}Label`, event.target.value)} /></label>
        <label className="field"><span>Part ${index}</span><textarea value=${form[`part${index}Text`]} onInput=${(event) => patch(`part${index}Text`, event.target.value)}></textarea></label>
      </div>`)}
      <div className="row"><${Button} kind="secondary" onClick=${() => setStep(2)}>Back<//><${Button} onClick=${() => setStep(4)}>Preview job<//><${Button} kind="secondary" onClick=${() => save('draft')}>Save draft<//></div>
    </section>` : null}
    ${step === 4 ? html`<section className="stack">
      <article className="panel"><h2>${form.title || 'Untitled role'}</h2><${JobFacts} job=${preview} company=${company.name} /><h3>Job description</h3><${JdView} job=${preview} /></article>
      <${Challenge} job=${preview} />
      <div className="row"><${Button} kind="secondary" onClick=${() => setStep(3)}>Back<//><${Button} kind="secondary" onClick=${() => save('draft')}>Save draft<//><${Button} onClick=${() => save('in_review')}>Publish job<//></div>
    </section>` : null}
  </div><//>`;
}
function ManagerJob({ api }) {
  const job = api.db.jobs.find((item) => item.id === api.route.id && item.managerId === api.user.id);
  if (!job) return html`<${Shell} api=${api} active="manager-home"><${Empty} title="Job not found" body="It is not on your account."><${Button} onClick=${() => api.go('manager-home')}>Back<//><//><//>`;
  const company = companyById(api.db, job.companyId);
  const ranked = jobApplications(api.db, job.id);
  const people = ranked.evaluated.map((item) => decorate(api.db, item)).concat(ranked.pending.map((item) => decorate(api.db, item)));
  const [filters, setFilters] = useState({ q: '', rank: '', exp: '', industry: '', department: '', status: '', evaluation: '' });
  const [sort, setSort] = useState('score');
  const top = ranked.evaluated.slice(0, 3);
  const filtered = people.filter((item) => {
    if (filters.q && !item.candidate.name.toLowerCase().includes(filters.q.toLowerCase())) return false;
    if (filters.rank && String(item.rank || '') !== filters.rank) return false;
    if (filters.exp === '0-5' && !(item.candidate.experienceYears <= 5)) return false;
    if (filters.exp === '6-9' && !(item.candidate.experienceYears >= 6 && item.candidate.experienceYears <= 9)) return false;
    if (filters.exp === '10+' && !(item.candidate.experienceYears >= 10)) return false;
    if (filters.industry && item.candidate.industry !== filters.industry) return false;
    if (filters.department && item.candidate.department !== filters.department) return false;
    if (filters.status && item.status !== filters.status) return false;
    if (filters.evaluation === 'pending' && item.evaluation) return false;
    if (filters.evaluation === 'done' && !item.evaluation) return false;
    return true;
  }).slice().sort((a, b) => {
    if (sort === 'name') return a.candidate.name.localeCompare(b.candidate.name);
    if (sort === 'date') return String(b.submittedAt).localeCompare(String(a.submittedAt));
    const as = a.evaluation ? a.evaluation.finalScore : -1;
    const bs = b.evaluation ? b.evaluation.finalScore : -1;
    return bs - as;
  });
  const extrasOn = filters.q || filters.status || filters.evaluation || filters.rank || filters.exp || filters.industry || filters.department;
  const rest = filtered.filter((item) => extrasOn || !top.some((row) => row.id === item.id));
  return html`<${Shell} api=${api} active="manager-home" wide=${true}><div data-screen="manager-job">
    <${PageHead} eyebrow=${company ? company.name : ''} title=${job.title} lede=${`${people.length} applications · ranks are Preliminary. Unevaluated applications stay out of the rank.`}><${StatusBadge} status=${job.status} /><//>
    <${Drawer} title="Role details"><${JobFacts} job=${job} company=${company ? company.name : ''} /><p className="fine">Posted ${formatWhen(job.createdAt)}. Unevaluated applications stay out of the rank.</p><//>
    <h2 style=${{ margin: '0.4rem 0 0.4rem' }}>Top 3 ranked candidates</h2>
    ${top.length ? html`<div className="top3">${top.map((item) => {
      const row = decorate(api.db, item);
      return html`<article className=${`panel person-card r${row.rank}`} key=${row.id} data-rank=${String(row.rank)} data-username=${row.candidate.username} data-score=${String(row.evaluation.finalScore)}>
        <div className="row"><${RankMark} rank=${row.rank} total=${row.totalEvaluated} /><${StatusBadge} status=${row.status} /></div>
        <h3>${row.candidate.name}</h3>
        <p className="scoreline num">${row.evaluation.finalScore}<small>/100</small></p>
        <button className="btn" type="button" onClick=${() => api.go('manager-application', { id: row.id, tab: 'summary' })}>Open</button>
        <${Drawer} title="More">
          <p className="fine">${row.candidate.designation} · ${row.candidate.experienceYears} years · ${row.candidate.industry}</p>
          <p className="fine">${(row.candidate.skills || []).slice(0, 4).join(', ')}</p>
          <p className="num">Solution ${row.evaluation.solutionScore} · CV ${row.evaluation.cvScore}</p>
          <p className="fine">${formatWhen(row.submittedAt)}</p>
          <div className="row"><button className="btn secondary" type="button" onClick=${() => api.go('manager-application', { id: row.id, tab: 'cv' })}>View CV</button><button className="btn secondary" type="button" onClick=${() => api.go('manager-application', { id: row.id, tab: 'overview' })}>View solution</button></div>
        <//>
      </article>`;
    })}</div>` : html`<p className="banner amber">No evaluated applications yet.</p>`}
    <h2>All applicants</h2>
    <div className="compact-filters">
      <input placeholder="Search name" value=${filters.q} onInput=${(event) => setFilters({ ...filters, q: event.target.value })} />
      <select value=${filters.status} onChange=${(event) => setFilters({ ...filters, status: event.target.value })}><option value="">Status</option>${['submitted', 'in_progress', 'viewed', 'shortlisted', 'selected', 'rejected'].map((item) => html`<option key=${item} value=${item}>${STATUS_LABEL[item]}</option>`)}</select>
    </div>
    <${Drawer} title="More filters">
      <div className="filters">
        <input placeholder="Rank" value=${filters.rank} onInput=${(event) => setFilters({ ...filters, rank: event.target.value })} />
        <select value=${filters.exp} onChange=${(event) => setFilters({ ...filters, exp: event.target.value })}><option value="">Experience</option><option value="0-5">0–5</option><option value="6-9">6–9</option><option value="10+">10+</option></select>
        <select value=${filters.industry} onChange=${(event) => setFilters({ ...filters, industry: event.target.value })}><option value="">Industry</option>${CATALOG.industries.map((item) => html`<option key=${item}>${item}</option>`)}</select>
        <select value=${filters.department} onChange=${(event) => setFilters({ ...filters, department: event.target.value })}><option value="">Department</option>${CATALOG.departments.map((item) => html`<option key=${item}>${item}</option>`)}</select>
        <select value=${filters.evaluation} onChange=${(event) => setFilters({ ...filters, evaluation: event.target.value })}><option value="">Evaluation</option><option value="done">Evaluated</option><option value="pending">Evaluation pending</option></select>
        <select value=${sort} onChange=${(event) => setSort(event.target.value)}><option value="score">Highest score</option><option value="date">Newest</option><option value="name">Name</option></select>
      </div>
    <//>
    <div className="table-wrap"><table className="grid-table"><thead><tr><th>Rank</th><th>Candidate</th><th>Score</th><th>Status</th><th></th></tr></thead><tbody>
      ${rest.map((row) => html`<tr key=${row.id}>
        <td data-label="Rank">${row.rank ? row.rank : '—'}</td>
        <td data-label="Candidate">${row.candidate.name}</td>
        <td data-label="Score" className="num">${row.evaluation ? row.evaluation.finalScore : '—'}</td>
        <td data-label="Status"><${StatusBadge} status=${row.status} /></td>
        <td data-label="Action"><button className="btn secondary" type="button" onClick=${() => api.go('manager-application', { id: row.id })}>Open</button></td>
      </tr>`)}
    </tbody></table></div>
  </div><//>`;
}
function decorate(db, application) {
  return { ...application, candidate: db.users.find((user) => user.id === application.candidateId) || { name: 'Candidate', skills: [] } };
}
function setHiringStatus(api, applicationId, status) {
  const db = clone(api.db);
  const application = db.applications.find((item) => item.id === applicationId);
  application.status = status;
  application.history.push({ at: new Date().toISOString(), status, by: api.user.id });
  api.commit(db);
  api.notify(`Hiring status set to ${STATUS_LABEL[status]}. The merit score is unchanged.`);
}
function Review({ api, mode }) {
  const application = api.db.applications.find((item) => item.id === api.route.id);
  const job = application && api.db.jobs.find((item) => item.id === application.jobId);
  const allowed = application && job && (mode === 'admin' || job.managerId === api.user.id);
  const [tab, setTab] = useState(api.route.tab || 'summary');
  const [note, setNote] = useState('');
  useEffect(() => { if (api.route.tab) setTab(api.route.tab); }, [api.route.tab]);
  if (!allowed) return html`<${Shell} api=${api} active=${mode === 'admin' ? 'admin-applications' : 'manager-home'}><${Empty} title="Application not available" body="It is not on an account you can review."><${Button} onClick=${() => api.go(mode === 'admin' ? 'admin-applications' : 'manager-home')}>Back<//><//><//>`;
  const row = decorate(api.db, application);
  const rank = application.evaluation ? jobApplications(api.db, job.id).evaluated.find((item) => item.id === application.id) : null;
  const tabs = [['summary', 'Candidate'], ['cv', 'CV'], ['overview', 'Overview'], ['systems', 'System used'], ['workflow', 'Workflow'], ['evaluation', 'Evaluation']];
  function act(status, danger) {
    const run = () => setHiringStatus(api, application.id, status);
    if (!danger) { run(); return; }
    api.ask({ title: `${STATUS_LABEL[status]} ${row.candidate.name}?`, body: 'This changes the hiring status only. The preliminary rank stays as calculated.', confirmLabel: STATUS_LABEL[status], danger: status === 'rejected', onConfirm: run });
  }
  function addNote() {
    if (clean(note).length < 2) return;
    const db = clone(api.db);
    db.applications.find((item) => item.id === application.id).notes.push({ at: new Date().toISOString(), by: api.user.id, text: clean(note) });
    api.commit(db);
    setNote('');
    api.notify('Note added. Candidates cannot see internal notes.');
  }
  return html`<${Shell} api=${api} active=${mode === 'admin' ? 'admin-applications' : 'manager-home'}><div data-screen="review">
    <${PageHead} eyebrow=${application.publicId} title=${row.candidate.name} lede=${`${job.title} · ${row.candidate.designation || 'Candidate'}`} />
    <div className="row"><${RankMark} rank=${rank && rank.rank} total=${rank && rank.totalEvaluated} /><${StatusBadge} status=${application.status} /></div>
    ${mode === 'manager' ? html`<div className="row" style=${{ margin: '0.8rem 0' }}>
      <${Button} kind="secondary" onClick=${() => act('viewed', false)}>Mark as viewed<//>
      <${Button} kind="secondary" onClick=${() => act('in_progress', false)}>Mark in progress<//>
      <${Button} kind="secondary" onClick=${() => act('shortlisted', true)}>Shortlist<//>
      <${Button} kind="danger" onClick=${() => act('rejected', true)}>Reject<//>
      <${Button} onClick=${() => act('selected', true)}>Select<//>
    </div>` : html`<p className="fine">Admin view. Hiring actions stay with the employer.</p>`}
    <div className="tabs">${tabs.map(([id, label]) => html`<${PathLink} key=${id} api=${api} name=${mode === 'admin' ? 'admin-application' : 'manager-application'} extra=${{ id: application.id, tab: id }} className=${tab === id ? 'active' : ''}>${label}<//>`)}</div>
    <div className="two">
      <article className="panel">
        ${tab === 'summary' ? html`<div><p>${row.candidate.email} · ${row.candidate.phone}</p><p className="fine">${row.candidate.experienceYears || '—'} years · ${row.candidate.industry || '—'} · ${row.candidate.department || '—'}</p><p className="fine">${(row.candidate.skills || []).join(', ')}</p><p className="fine">${row.candidate.education || ''}</p><p className="fine">Applied ${formatWhen(application.submittedAt)}</p></div>` : null}
        ${tab === 'cv' ? html`<div><div className="row"><h2>CV</h2><button className="btn secondary" type="button" onClick=${() => downloadText(application.cvFileName || 'cv.txt', application.cvText)}>Download text</button></div><pre className="cv">${application.cvText}</pre></div>` : null}
        ${['overview', 'systems', 'workflow'].includes(tab) ? html`<div><h2>${(SOLUTION_FIELDS.find((item) => item[0] === tab) || [, tab])[1]}</h2><p className="prose">${(application.solution && application.solution[tab]) || '—'}</p></div>` : null}
        ${tab === 'evaluation' ? html`<div><h2>Preliminary evaluation</h2><${MeritBars} evaluation=${application.evaluation} /><h3 style=${{ marginTop: '1rem' }}>Internal notes</h3>${(application.notes || []).map((item, index) => html`<p key=${index} className="fine">${formatWhen(item.at)} · ${item.text}</p>`)}
          ${mode === 'manager' ? html`<label className="field"><span>Add a note</span><textarea value=${note} onInput=${(event) => setNote(event.target.value)}></textarea></label><${Button} onClick=${addNote}>Save note<//>` : null}
        </div>` : null}
      </article>
      <article className="panel"><h2>Score and decision</h2><p className="fine">The bar is the preliminary merit score. The badge is the human decision. They are stored separately.</p><${MeritBars} evaluation=${application.evaluation} /><div style=${{ marginTop: '0.8rem' }}><${StatusBadge} status=${application.status} /></div></article>
    </div>
  </div><//>`;
}

function AdminHome({ api }) {
  const candidates = api.db.users.filter((user) => user.role === 'candidate');
  const companies = api.db.companies;
  const jobs = api.db.jobs;
  const applications = api.db.applications.filter((item) => item.status !== 'draft');
  const cards = [['Candidates', candidates.length], ['Companies', companies.length], ['Jobs', jobs.length], ['Applications', applications.length]];
  return html`<${Shell} api=${api} active="admin-home"><div data-screen="admin-home">
    <${PageHead} eyebrow="Admin" title="Platform" lede="Counts come from the records, not from a fixed label." />
    <section className="stats">${cards.map(([label, value]) => html`<article className="panel stat" key=${label}><strong className="num">${value}</strong><span>${label}</span></article>`)}</section>
    <div className="trio">
      <article className="panel"><h3>Registrations</h3><p className="num">${api.db.users.filter((user) => user.role !== 'admin').length}</p><p className="fine">Candidates and employers, excluding the admin account.</p></article>
      <article className="panel"><h3>Jobs posted</h3><p className="num">${jobs.length}</p><p className="fine">${jobs.filter((job) => job.status === 'in_review').length} waiting for a decision.</p></article>
      <article className="panel"><h3>Applications submitted</h3><p className="num">${applications.length}</p><p className="fine">${applications.filter((item) => !item.evaluation).length} still pending evaluation.</p></article>
    </div>
  </div><//>`;
}
function AdminTable({ columns, rows }) {
  return html`<div className="table-wrap"><table className="grid-table"><thead><tr>${columns.map((column) => html`<th key=${column.key}>${column.label}</th>`)}</tr></thead><tbody>
    ${rows.map((row) => html`<tr key=${row.id}>${columns.map((column) => html`<td key=${column.key} data-label=${column.label}>${column.render(row)}</td>`)}</tr>`)}
  </tbody></table></div>`;
}
function AdminCandidates({ api }) {
  const [query, setQuery] = useState('');
  const rows = api.db.users.filter((user) => user.role === 'candidate' && `${user.name} ${user.email}`.toLowerCase().includes(query.toLowerCase()));
  function toggle(user) {
    const next = user.status === 'suspended' ? 'active' : 'suspended';
    api.ask({
      title: next === 'suspended' ? `Suspend ${user.name}?` : `Activate ${user.name}?`,
      body: next === 'suspended' ? 'They will not be able to sign in.' : 'They will be able to sign in again.',
      confirmLabel: next === 'suspended' ? 'Suspend' : 'Activate',
      danger: next === 'suspended',
      onConfirm: () => {
        const db = clone(api.db);
        db.users.find((item) => item.id === user.id).status = next;
        api.commit(db);
        api.notify(next === 'suspended' ? 'Account suspended.' : 'Account activated.');
      }
    });
  }
  return html`<${Shell} api=${api} active="admin-candidates"><div data-screen="admin-candidates">
    <${PageHead} eyebrow="Admin" title="Candidates" />
    <div className="filters"><input placeholder="Search candidates" value=${query} onInput=${(event) => setQuery(event.target.value)} /></div>
    <${AdminTable} columns=${[
      { key: 'name', label: 'Name', render: (row) => row.name },
      { key: 'email', label: 'Email', render: (row) => row.email },
      { key: 'phone', label: 'Phone', render: (row) => row.phone },
      { key: 'status', label: 'Status', render: (row) => html`<${StatusBadge} status=${row.status} />` },
      { key: 'action', label: 'Action', render: (row) => html`<button className="btn secondary" type="button" onClick=${() => toggle(row)}>${row.status === 'suspended' ? 'Activate' : 'Suspend'}</button>` }
    ]} rows=${rows} />
  </div><//>`;
}
function AdminCompanies({ api }) {
  function setStatus(company, status) {
    api.ask({
      title: `${STATUS_LABEL[status]} ${company.name}?`,
      body: status === 'approved' ? 'Approved companies can publish jobs for admin review.' : 'Candidates will not see jobs from a company that is not approved.',
      confirmLabel: STATUS_LABEL[status],
      danger: status !== 'approved',
      onConfirm: () => {
        const db = clone(api.db);
        db.companies.find((item) => item.id === company.id).status = status;
        api.commit(db);
        api.notify(`${company.name} is now ${STATUS_LABEL[status]}.`);
      }
    });
  }
  return html`<${Shell} api=${api} active="admin-companies"><div data-screen="admin-companies">
    <${PageHead} eyebrow="Admin" title="Companies" />
    <${AdminTable} columns=${[
      { key: 'name', label: 'Company', render: (row) => row.name },
      { key: 'industry', label: 'Industry', render: (row) => row.industry },
      { key: 'website', label: 'Website', render: (row) => row.website || '—' },
      { key: 'status', label: 'Status', render: (row) => html`<${StatusBadge} status=${row.status} />` },
      { key: 'action', label: 'Action', render: (row) => html`<span className="row">${row.status !== 'approved' ? html`<button className="btn" type="button" onClick=${() => setStatus(row, 'approved')}>Approve</button>` : null}${row.status === 'pending' ? html`<button className="btn secondary" type="button" onClick=${() => setStatus(row, 'rejected')}>Reject</button>` : null}${row.status === 'approved' ? html`<button className="btn secondary" type="button" onClick=${() => setStatus(row, 'suspended')}>Suspend</button>` : null}</span>` }
    ]} rows=${api.db.companies} />
  </div><//>`;
}
function AdminJobs({ api }) {
  function setStatus(job, status) {
    api.ask({
      title: `${STATUS_LABEL[status]} ${job.title}?`,
      body: status === 'published' ? 'Candidates will be able to read the description and the problem.' : 'Candidates will stop seeing this role.',
      confirmLabel: STATUS_LABEL[status],
      danger: status !== 'published',
      onConfirm: () => {
        const db = clone(api.db);
        const record = db.jobs.find((item) => item.id === job.id);
        record.status = status;
        if (status === 'published') record.publishedAt = new Date().toISOString();
        api.commit(db);
        api.notify(`${job.title} is now ${STATUS_LABEL[status]}.`);
      }
    });
  }
  return html`<${Shell} api=${api} active="admin-jobs"><div data-screen="admin-jobs">
    <${PageHead} eyebrow="Admin" title="Jobs" />
    <${AdminTable} columns=${[
      { key: 'title', label: 'Job', render: (row) => row.title },
      { key: 'company', label: 'Company', render: (row) => (companyById(api.db, row.companyId) || {}).name || '—' },
      { key: 'status', label: 'Status', render: (row) => html`<${StatusBadge} status=${row.status} />` },
      { key: 'apps', label: 'Applications', render: (row) => api.db.applications.filter((item) => item.jobId === row.id && item.status !== 'draft').length },
      { key: 'action', label: 'Action', render: (row) => html`<span className="row">${row.status === 'in_review' ? html`<button className="btn" type="button" onClick=${() => setStatus(row, 'published')}>Approve</button><button className="btn secondary" type="button" onClick=${() => setStatus(row, 'rejected')}>Reject</button>` : null}${row.status === 'published' ? html`<button className="btn secondary" type="button" onClick=${() => setStatus(row, 'suspended')}>Suspend</button>` : null}${row.status === 'suspended' ? html`<button className="btn" type="button" onClick=${() => setStatus(row, 'published')}>Reinstate</button>` : null}</span>` }
    ]} rows=${api.db.jobs} />
  </div><//>`;
}
function AdminApplications({ api }) {
  const rows = api.db.applications.filter((item) => item.status !== 'draft').map((item) => {
    const rank = item.evaluation ? jobApplications(api.db, item.jobId).evaluated.find((row) => row.id === item.id) : null;
    return { ...item, rank };
  });
  return html`<${Shell} api=${api} active="admin-applications"><div data-screen="admin-applications">
    <${PageHead} eyebrow="Admin" title="Applications" lede="Evaluation status and hiring status are separate columns." />
    <${AdminTable} columns=${[
      { key: 'id', label: 'Application', render: (row) => row.publicId },
      { key: 'job', label: 'Job', render: (row) => (api.db.jobs.find((job) => job.id === row.jobId) || {}).title || '—' },
      { key: 'candidate', label: 'Candidate', render: (row) => (api.db.users.find((user) => user.id === row.candidateId) || {}).name || '—' },
      { key: 'status', label: 'Hiring status', render: (row) => html`<${StatusBadge} status=${row.status} />` },
      { key: 'eval', label: 'Evaluation', render: (row) => row.evaluation ? row.evaluation.finalScore : 'Evaluation Pending' },
      { key: 'rank', label: 'Rank', render: (row) => row.rank ? `${row.rank.rank} of ${row.rank.totalEvaluated}` : 'Evaluation Pending' },
      { key: 'action', label: 'Action', render: (row) => html`<button className="btn secondary" type="button" onClick=${() => api.go('admin-application', { id: row.id })}>View</button>` }
    ]} rows=${rows} />
  </div><//>`;
}

function App() {
  const [db, setDb] = useState(loadDb);
  const [userId, setUserId] = useState(() => sessionStorage.getItem(SESSION_KEY) || '');
  const [route, setRoute] = useState(parseHash);
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState(null);
  const user = db.users.find((item) => item.id === userId) || null;
  function commit(next) {
    persist(next);
    setDb(next);
  }
  function go(name, extra = {}) {
    if (name === 'logout') {
      sessionStorage.removeItem(SESSION_KEY);
      setUserId('');
      setToast(null);
      setRoute({ name: 'landing', id: '', role: '', tab: '' });
      if (location.hash !== '#/landing') location.hash = '#/landing';
      return;
    }
    if (extra.userId) setUserId(extra.userId);
    const next = { name, id: extra.id || '', role: extra.role || '', tab: extra.tab || '' };
    setRoute(next);
    const hash = hrefFor(name, extra);
    if (location.hash !== hash) location.hash = hash;
    window.scrollTo(0, 0);
  }
  function notify(text, tone = 'good') { setToast({ text, tone, id: Date.now() }); }
  function ask(options) { setModal(options); }
  function reset() {
    try {
      localStorage.removeItem(STORE_KEY);
      PREVIOUS_KEYS.forEach((key) => localStorage.removeItem(key));
    } catch (error) { /* Reload still starts from the built-in jobs. */ }
    sessionStorage.removeItem(SESSION_KEY);
    location.reload();
  }
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timer);
  }, [toast && toast.id]);
  useEffect(() => {
    const needs = NEEDS[route.name];
    if (needs && (!user || user.role !== needs)) setRoute({ name: user ? homeFor(user) : 'landing', id: '', role: '', tab: '' });
    else if (user && ['login', 'register-candidate', 'register-employer'].includes(route.name)) setRoute({ name: homeFor(user), id: '', role: '', tab: '' });
  }, [route.name, userId]);
  useEffect(() => {
    function onHash() {
      const next = parseHash();
      setRoute((current) => (current.name === next.name && current.id === next.id && current.role === next.role && current.tab === next.tab ? current : next));
    }
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const api = { db, user, route, go, commit, notify, ask, reset };
  let body;
  if (route.name === 'landing') body = html`<${Landing} api=${api} />`;
  else if (route.name === 'login') body = html`<${Login} api=${api} role=${route.role || 'candidate'} />`;
  else if (route.name === 'register-candidate') body = html`<${RegisterCandidate} api=${api} />`;
  else if (route.name === 'register-employer') body = html`<${RegisterEmployer} api=${api} />`;
  else if (!user) body = html`<${Landing} api=${api} />`;
  else if (route.name === 'candidate-home') body = html`<${CandidateHome} api=${api} />`;
  else if (route.name === 'candidate-jobs') body = html`<${CandidateJobs} api=${api} />`;
  else if (route.name === 'candidate-job') body = html`<${CandidateJob} api=${api} />`;
  else if (route.name === 'candidate-apply') body = html`<${CandidateApply} api=${api} />`;
  else if (route.name === 'candidate-application') body = html`<${CandidateApplication} api=${api} />`;
  else if (route.name === 'candidate-profile') body = html`<${CandidateProfile} api=${api} />`;
  else if (route.name === 'candidate-onboard') body = html`<${CandidateOnboard} api=${api} />`;
  else if (route.name === 'manager-home') body = html`<${ManagerHome} api=${api} />`;
  else if (route.name === 'manager-new' || route.name === 'manager-edit') body = html`<${JobEditor} api=${api} />`;
  else if (route.name === 'manager-job') body = html`<${ManagerJob} api=${api} />`;
  else if (route.name === 'manager-application') body = html`<${Review} api=${api} mode="manager" />`;
  else if (route.name === 'admin-home') body = html`<${AdminHome} api=${api} />`;
  else if (route.name === 'admin-candidates') body = html`<${AdminCandidates} api=${api} />`;
  else if (route.name === 'admin-companies') body = html`<${AdminCompanies} api=${api} />`;
  else if (route.name === 'admin-jobs') body = html`<${AdminJobs} api=${api} />`;
  else if (route.name === 'admin-applications') body = html`<${AdminApplications} api=${api} />`;
  else if (route.name === 'admin-application') body = html`<${Review} api=${api} mode="admin" />`;
  else body = html`<${Landing} api=${api} />`;
  return html`<div>${body}${toast ? html`<div className=${`toast ${toast.tone}`} role="status">${toast.text}</div>` : null}${modal ? html`<div className="modal-back" role="dialog" aria-modal="true"><div className="modal"><h2>${modal.title}</h2><p>${modal.body}</p><div className="row"><button className="btn secondary" type="button" onClick=${() => setModal(null)}>Cancel</button><button className=${`btn ${modal.danger ? 'danger' : ''}`} type="button" onClick=${() => { const run = modal.onConfirm; setModal(null); run(); }}>${modal.confirmLabel || 'Confirm'}</button></div></div></div>` : null}</div>`;
}

ReactDOM.createRoot(document.getElementById('root')).render(html`<${App} />`);
