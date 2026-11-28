const ERRORS = {
  bad_login: 'Those credentials do not match this role.',
  taken: 'That username is already registered.',
  missing: 'Fill in every field.',
  username: 'Usernames use 3 to 32 letters, numbers, dots, hyphens, or underscores.',
  email: 'Enter a valid email address.',
  phone: 'Enter a phone number with 8 to 15 digits.',
  short: 'Use a password of at least 6 characters.',
  mismatch: 'The two passwords do not match.',
  role: 'Only candidates and hiring managers can register.',
  job: 'Add a title, a job description of at least a short paragraph, and a problem statement.',
  sections: 'Each BRD section needs at least a sentence.',
  duplicate: 'You have already submitted for this role.',
  cv_type: 'Upload the CV as a .txt, .md, .docx, or text-based PDF file.',
  cv_empty: 'The CV file was empty.',
  cv_large: 'The CV must be 4 MB or smaller.',
  cv_read: 'Could not read text from that file. Use a .txt, .md, or .docx CV.',
  cv: 'Upload a CV with the submission.'
};

const NOTES = {
  submitted: 'Your CV and BRD are in. Hiring managers can open your profile.',
  posted: 'The opening is live. The top 3 appear here as candidates submit.',
  registered: 'Account created. You are signed in.'
};

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

function formatWhen(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `${new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).format(date)} IST`;
}

function excerpt(text, length = 220) {
  const flat = String(text || '').replace(/\s+/g, ' ').trim();
  if (flat.length <= length) return flat;
  return `${flat.slice(0, length - 1).trim()}…`;
}

function banner(code, kind) {
  const text = kind === 'note' ? NOTES[code] : ERRORS[code];
  if (!text) return '';
  return `<p class="banner ${kind === 'note' ? 'good' : 'bad'}" role="status">${esc(text)}</p>`;
}

function prose(text) {
  return `<div class="prose">${esc(text)}</div>`;
}

function brdHtml(brd) {
  const sections = [
    ['Objective', brd.objective],
    ['Scope of work', brd.scope],
    ['Departments involved', brd.departments],
    ['RBI reference that supports the solution', brd.rbiReference],
    ['Workflow and systems required', brd.workflow]
  ];
  return `<div class="brd">${sections.map(([label, text]) => `<section><h3>${label}</h3>${prose(text)}</section>`).join('')}</div>`;
}

function breakdownHtml(score) {
  return `<dl class="parts">${score.breakdown.map((part) => `<div><dt>${esc(part.label)}</dt><dd>${part.points}/${part.max}</dd></div>`).join('')}</dl>`;
}

function scoreHtml(score) {
  return `<div class="score">
    <p class="total"><strong>${score.total}</strong><span>/100</span></p>
    <p class="split"><span>Solution ${score.solution}/70</span><span>CV ${score.cv}/30</span></p>
    <p class="why">${esc(score.solutionReason)}</p>
    <p class="why">${esc(score.cvReason)}</p>
    <details>
      <summary>Score breakdown</summary>
      ${breakdownHtml(score)}
    </details>
  </div>`;
}

function rubricHtml() {
  return `<details class="rubric">
    <summary>Scoring is 70 solution fit and 30 CV fit, on this computer</summary>
    <ul>
      <li>Section completeness, up to 15. Each of the five BRD sections scores up to 3 from its length.</li>
      <li>Problem coverage, up to 25. Shared themes count first, then the remaining wording.</li>
      <li>Objective alignment, up to 4. Full marks when the objective names at least three problem themes.</li>
      <li>Scope alignment, up to 4, on the same rule.</li>
      <li>Departments named, up to 4.</li>
      <li>RBI reference, up to 4, higher when a specific instrument is tied to the problem.</li>
      <li>Workflow and systems, up to 4.</li>
      <li>Specificity, up to 10, for a date, a measure, a named system, or an owner and cadence.</li>
      <li>CV overlap with the job description, up to 20, plus the job title, up to 6, and evidence of experience, up to 4.</li>
    </ul>
    <p>A BRD under 500 characters has its coverage points halved. Related wording counts together, such as complaint and grievance redressal, or RBI and Reserve Bank.</p>
  </details>`;
}

const HEAD = `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<link rel="icon" href="/favicon.svg">
<link rel="stylesheet" href="/styles.css">`;

function document({ title, bodyClass, body }) {
  return `<!doctype html>
<html lang="en">
<head>
${HEAD}
<title>${esc(title)} · Talent Desk</title>
</head>
<body class="${bodyClass}">
<a class="skip" href="#content">Skip to content</a>
${body}
</body>
</html>`;
}

function logoutForm() {
  return `<form method="post" action="/logout"><button class="linkish" type="submit">Log out</button></form>`;
}

function candidateBar(user, active) {
  const link = (href, id, label) => `<a class="${active === id ? 'active' : ''}" href="${href}">${label}</a>`;
  return `<header class="bar cand-bar">
    <a class="brand" href="/candidate">Talent Desk</a>
    <span class="role-pill">Candidate</span>
    <nav class="navlinks">
      ${link('/candidate', 'roles', 'Open roles')}
      ${link('/candidate/profile', 'profile', 'Your profile')}
    </nav>
    <span class="who">${esc(user.name)}</span>
    ${logoutForm()}
  </header>`;
}

function adminBar(user) {
  return `<header class="bar admin-bar">
    <a class="brand" href="/admin">Talent Desk</a>
    <span class="role-pill">Admin</span>
    <nav class="navlinks"><a href="/admin">Everyone</a></nav>
    <span class="who">${esc(user.name)}</span>
    ${logoutForm()}
  </header>`;
}

function appPage({ title, user, active, main }) {
  let chrome = '';
  let bodyClass = '';
  if (user.role === 'manager') {
    bodyClass = 'theme-manager';
    const item = (href, id, label) => `<a class="${active === id ? 'active' : ''}" href="${href}">${label}</a>`;
    chrome = `<div class="manager-frame">
      <aside class="side">
        <a class="side-brand" href="/manager">Talent Desk</a>
        <p class="side-role">Hiring manager</p>
        <p class="side-name">${esc(user.name)}</p>
        ${user.department ? `<p class="side-dept">${esc(user.department)}</p>` : ''}
        <nav class="side-nav">
          ${item('/manager', 'home', 'Your openings')}
          ${item('/manager/jobs/new', 'new', 'Post a job')}
          ${item('/manager/candidates', 'people', 'All candidates')}
        </nav>
        ${logoutForm()}
      </aside>
      <div class="manager-main">
        <main id="content" class="content">${main}</main>
        <footer class="foot">Talent Desk scores each opening on this computer. Candidates see the job and the problem only.</footer>
      </div>
    </div>`;
  } else if (user.role === 'admin') {
    bodyClass = 'theme-admin';
    chrome = `${adminBar(user)}<main id="content" class="content wide">${main}</main><footer class="foot">Admin view includes hiring manager contact details that candidates never see.</footer>`;
  } else {
    bodyClass = 'theme-candidate';
    chrome = `${candidateBar(user, active)}<main id="content" class="content">${main}</main><footer class="foot">Your profile is visible to hiring managers. Their personal details stay off the job posts.</footer>`;
  }
  return document({ title, bodyClass, body: chrome });
}

function authPage({ title, theme, main }) {
  return document({
    title,
    bodyClass: `auth theme-${theme}`,
    body: `<main id="content" class="auth-wrap">${main}</main>`
  });
}

module.exports = {
  esc,
  formatWhen,
  excerpt,
  banner,
  prose,
  brdHtml,
  scoreHtml,
  rubricHtml,
  appPage,
  authPage,
  document
};
