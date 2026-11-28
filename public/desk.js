const SEED = {"users":[{"id":"u-admin","role":"admin","username":"admin","password":"admin123","name":"Platform Admin","email":"admin@talentdesk.local","phone":"9800000001","department":"Platform","createdAt":"2026-11-20T04:30:00.000Z"},{"id":"u-meera","role":"manager","username":"meera.iyer","password":"manager123","name":"Meera Iyer","email":"meera.iyer@example.com","phone":"9845011122","department":"People and Credit Risk","createdAt":"2026-11-20T04:30:01.000Z"},{"id":"u-arjun","role":"candidate","username":"arjun.mehta","password":"candidate123","name":"Arjun Mehta","email":"arjun.mehta@example.com","phone":"9811111111","department":"","createdAt":"2026-11-20T04:30:02.000Z"},{"id":"u-neha","role":"candidate","username":"neha.kulkarni","password":"candidate123","name":"Neha Kulkarni","email":"neha.kulkarni@example.com","phone":"9822222222","department":"","createdAt":"2026-11-20T04:30:03.000Z"},{"id":"u-rohan","role":"candidate","username":"rohan.desai","password":"candidate123","name":"Rohan Desai","email":"rohan.desai@example.com","phone":"9833333333","department":"","createdAt":"2026-11-20T04:30:04.000Z"},{"id":"u-fatima","role":"candidate","username":"fatima.qureshi","password":"candidate123","name":"Fatima Qureshi","email":"fatima.qureshi@example.com","phone":"9844444444","department":"","createdAt":"2026-11-20T04:30:05.000Z"}],"jobs":[{"id":"job-seed","managerId":"u-meera","title":"Digital Lending Compliance Manager","description":"We are hiring a Digital Lending Compliance Manager to own partner oversight for digital loans. You will interpret Reserve Bank of India digital lending guidelines, design controls for lending service providers, and work with credit, legal, operations, and technology. Required experience includes KYC and CKYC, Key Fact Statement disclosures, the fair practices code, grievance redressal, loan origination systems, and policy writing for regulated lending. You should have led compliance reviews, drafted reporting for supervisory reviews, and worked with internal audit.","problem":"Our digital lending partners are drawing customer complaints about undisclosed fees and weak consent at sanction. Key Fact Statements are inconsistent across lending service providers, cooling-off handling is manual, and grievance redressal is not tracked through to closure. We need an operating control framework, aligned to the Reserve Bank of India digital lending guidelines, covering partner onboarding, fee disclosure, consent, credit bureau reporting, and a clear workflow in our loan origination system before the next supervisory review.","createdAt":"2026-11-20T05:30:00.000Z"}],"applications":[{"id":"app-arjun","jobId":"job-seed","candidateId":"u-arjun","cvText":"Arjun Mehta\nCompliance manager with 11 years in regulated retail lending.\nLed the digital lending policy refresh covering Reserve Bank of India guidelines, lending service provider due diligence, KYC and CKYC, Key Fact Statement disclosure, the fair practices code, and grievance redressal.\nHands-on with loan origination systems, partner onboarding checklists, internal audit responses, and board notes ahead of supervisory reviews.\nDesigned controls for consent capture and fee disclosure. Managed a team of four compliance officers.","cvFileName":"arjun-mehta-cv.txt","brd":{"objective":"Cut complaints about undisclosed fees and weak consent on digital lending by making every sanction pass a complete Key Fact Statement, captured consent, and a tracked grievance path, inside an operating control framework, before the next supervisory review.","scope":"In scope: lending service provider onboarding, fee disclosure, consent at sanction, cooling-off handling, credit bureau reporting checks, and the loan origination workflow that enforces them. Out of scope: changing the credit scorecard and branch cash products.","departments":"Compliance owns the framework. Credit, Legal, Operations, Technology, Customer Service, and Internal Audit each have a named part in the rollout.","rbiReference":"The Reserve Bank of India Digital Lending Guidelines of 2 September 2022, and later clarifications, require regulated entities to give an all-inclusive Key Fact Statement, stop lending service providers from adding undisclosed fees, take explicit consent, offer a cooling-off period, and keep grievance redressal with the regulated entity. The fair practices code supports transparent charges. These provisions are the basis for the controls.","workflow":"The loan origination system blocks sanction until the Key Fact Statement and consent are stored. Partner onboarding is a checklist in the same LOS workflow. Grievance cases move to a grievance tracker with a 30 day closure time. CKYC is checked before disbursement. Compliance is accountable for a monthly exception report. The core banking handoff stays as it is."},"createdAt":"2026-11-20T06:30:00.000Z"},{"id":"app-neha","jobId":"job-seed","candidateId":"u-neha","cvText":"Neha Kulkarni\nBusiness analyst with 6 years in retail banking change programmes.\nWrote requirements for lending journeys, ran workshops with credit and operations, and mapped loan origination workflows.\nPrepared complaint trend decks for service heads.\nMBA. Most of the work has been journey mapping rather than regulatory drafting.","cvFileName":"neha-kulkarni-cv.txt","brd":{"objective":"Reduce digital lending complaints on undisclosed fees and weak consent by standardising the Key Fact Statement and the consent step for every lending service provider before the next supervisory review.","scope":"Cover partner onboarding, fee disclosure, and grievance redressal tracking. Include the loan origination changes needed to hold the Key Fact Statement on every sanction. Do not reopen pricing for branch deposits.","departments":"Compliance leads. Credit, Operations, Technology, and Customer Service join the working group. Legal reviews the consent line.","rbiReference":"Reserve Bank of India digital lending guidelines require a Key Fact Statement and place grievance redressal on the regulated entity. That supports making disclosure and consent mandatory at sanction for lending service providers.","workflow":"The LOS requires the Key Fact Statement and consent before sanction. A grievance tracker records complaints through to closure. Technology configures the loan origination checks. Compliance reads a monthly report of exceptions."},"createdAt":"2026-11-20T07:30:00.000Z"},{"id":"app-rohan","jobId":"job-seed","candidateId":"u-rohan","cvText":"Rohan Desai\nCompliance officer with 8 years in retail lending.\nKYC, CKYC, fair practices code, Reserve Bank of India inspection support, policy writing, grievance redressal, digital lending circulars, loan origination oversight, and partner audits.\nLed responses to supervisory reviews and worked with internal audit on consent and disclosure samples.","cvFileName":"rohan-desai-cv.txt","brd":{"objective":"Improve compliance for the team and reduce avoidable issues.","scope":"Review the current process and suggest a few updates to the checklist.","departments":"Compliance will look at it.","rbiReference":"RBI guidelines should be followed.","workflow":"Use the existing process and a shared mailbox."},"createdAt":"2026-11-20T08:30:00.000Z"},{"id":"app-fatima","jobId":"job-seed","candidateId":"u-fatima","cvText":"Fatima Qureshi\nBranch sales executive with 5 years in liabilities.\nCASA targets, cross-sell of deposits and cards, customer meetings, and daily branch huddles.\nExperience is limited to branch campaigns and deposit drives.","cvFileName":"fatima-qureshi-cv.txt","brd":{"objective":"I will try to make customers happier with the service.","scope":"Talk to people and improve the way the branch handles visitors.","departments":"Sales and branch staff can help.","rbiReference":"Maybe a general RBI rule applies to this.","workflow":"We can use email and meetings."},"createdAt":"2026-11-20T09:30:00.000Z"}]};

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
const ERRORS = {
  bad_login: 'Those credentials do not match this role.',
  taken: 'That username is already registered.',
  missing: 'Fill in every field.',
  username: 'Usernames use 3 to 32 letters, numbers, dots, hyphens, or underscores.',
  email: 'Enter a valid email address.',
  phone: 'Enter a phone number with 8 to 15 digits.',
  short: 'Use a password of at least 6 characters.',
  mismatch: 'The two passwords do not match.',
  job: 'Add a title, a job description of at least a short paragraph, and a problem statement.',
  sections: 'Each BRD section needs at least a sentence.',
  duplicate: 'You have already submitted for this role.',
  cv_type: 'Upload the CV as a .txt, .md, .docx, or text-based PDF file.',
  cv_read: 'Could not read text from that file. Use a .txt, .md, or .docx CV.',
  cv: 'Upload a CV with the submission.'
};
const NOTES = {
  submitted: 'Your CV and BRD are in. Hiring managers can open your profile.',
  posted: 'The opening is live. The top 3 appear here as candidates submit.',
  registered: 'Account created. You are signed in.'
};

let db = loadDb();
let route = { name: 'landing', id: '', role: '', error: '', note: '' };

function loadDb() {
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.users && parsed.jobs && parsed.applications) return parsed;
    }
  } catch (error) {
    /* use the seeded copy */
  }
  const copy = JSON.parse(JSON.stringify(SEED));
  localStorage.setItem(STORE_KEY, JSON.stringify(copy));
  return copy;
}

function saveDb() {
  localStorage.setItem(STORE_KEY, JSON.stringify(db));
}

function uid() {
  const bytes = new Uint8Array(9);
  crypto.getRandomValues(bytes);
  return [...bytes].map((value) => value.toString(16).padStart(2, '0')).join('');
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function formatWhen(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `${new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true
  }).format(date)} IST`;
}

function excerpt(text, length = 220) {
  const flat = String(text || '').replace(/\s+/g, ' ').trim();
  if (flat.length <= length) return flat;
  return `${flat.slice(0, length - 1).trim()}…`;
}

function currentUser() {
  const id = sessionStorage.getItem(SESSION_KEY);
  return db.users.find((user) => user.id === id) || null;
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
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^| )${escaped}(?: |$)`).test(normalized);
}

function conceptsIn(text) {
  const normalized = normalize(text);
  return CONCEPTS.filter((concept) => concept.aliases.some((alias) => hasPhrase(normalized, alias))).map((concept) => concept.id);
}

function tokens(text) {
  return normalize(text).split(' ').filter((word) => word.length >= 4 && !STOP.has(word));
}

function unique(list) {
  return [...new Set(list)];
}

function coverage(sourceText, targetText) {
  const sourceConcepts = conceptsIn(sourceText);
  const targetConcepts = new Set(conceptsIn(targetText));
  const matched = sourceConcepts.filter((id) => targetConcepts.has(id));
  const missing = sourceConcepts.filter((id) => !targetConcepts.has(id));
  const conceptRatio = sourceConcepts.length ? matched.length / sourceConcepts.length : 0;
  const sourceTokens = unique(tokens(sourceText));
  const targetTokens = new Set(tokens(targetText));
  const tokenRatio = sourceTokens.length ? sourceTokens.filter((word) => targetTokens.has(word)).length / sourceTokens.length : 0;
  const ratio = sourceConcepts.length ? (0.8 * conceptRatio) + (0.2 * tokenRatio) : tokenRatio;
  return { ratio, matched, missing };
}

function clamp(n, max) {
  return Math.max(0, Math.min(max, Math.round(n)));
}

function sectionPoints(text) {
  const length = String(text || '').trim().length;
  if (length === 0) return 0;
  if (length < 40) return 1;
  if (length < 120) return 2;
  return 3;
}

function departmentScore(text) {
  const normalized = normalize(text);
  if (!normalized) return 0;
  const found = DEPARTMENTS.filter((name) => hasPhrase(normalized, name));
  if (found.length >= 3) return 4;
  if (found.length === 2) return 3;
  if (found.length === 1) return 2;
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
  let points = 0;
  if (systems >= 2) points += 2;
  else if (systems === 1) points += 1;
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
  const sections = {
    objective: String(brd?.objective || ''),
    scope: String(brd?.scope || ''),
    departments: String(brd?.departments || ''),
    rbiReference: String(brd?.rbiReference || ''),
    workflow: String(brd?.workflow || '')
  };
  const fullBrd = Object.values(sections).join('\n');
  const thin = fullBrd.trim().length < 500;
  const damp = thin ? 0.5 : 1;
  const problemCover = coverage(problem, fullBrd);
  const rbi = rbiScore(sections.rbiReference, problem);
  const solutionParts = fitPoints([
    { label: 'Section completeness', points: Object.values(sections).reduce((sum, text) => sum + sectionPoints(text), 0), max: 15 },
    { label: 'Problem coverage', points: clamp(problemCover.ratio * 25 * damp, 25), max: 25 },
    { label: 'Objective alignment', points: clamp(alignmentPoints(coverage(problem, sections.objective)) * damp, 4), max: 4 },
    { label: 'Scope alignment', points: clamp(alignmentPoints(coverage(problem, sections.scope)) * damp, 4), max: 4 },
    { label: 'Departments named', points: departmentScore(sections.departments), max: 4 },
    { label: 'RBI reference', points: rbi.points, max: 4 },
    { label: 'Workflow and systems', points: workflowScore(sections.workflow, problem), max: 4 },
    { label: 'Specificity', points: specificityScore(fullBrd), max: 10 }
  ], 70);
  const jd = `${job.title || ''}\n${job.description || ''}`;
  const cvCover = coverage(jd, cvText || '');
  const titleTokens = unique(tokens(job.title || ''));
  const cvTokenSet = new Set(tokens(cvText || ''));
  const titleHits = titleTokens.filter((word) => cvTokenSet.has(word));
  const titleRatio = titleTokens.length ? titleHits.length / titleTokens.length : 0;
  const hasYears = /\b\d+\+?\s*(years|yrs)\b/i.test(cvText || '');
  const hasVerbs = /\b(led|managed|owned|drafted|designed|implemented|responsible|wrote|built|ran)\b/i.test(cvText || '');
  let experience = 0;
  if (hasYears && hasVerbs) experience = 4;
  else if (hasYears || hasVerbs) experience = 2;
  const cvParts = fitPoints([
    { label: 'CV overlap with the job description', points: clamp(cvCover.ratio * 20, 20), max: 20 },
    { label: 'Role-title overlap', points: clamp(titleRatio * 6, 6), max: 6 },
    { label: 'Experience evidence', points: experience, max: 4 }
  ], 30);
  const solution = solutionParts.reduce((sum, part) => sum + part.points, 0);
  const cv = cvParts.reduce((sum, part) => sum + part.points, 0);
  const matched = problemCover.matched.slice(0, 5).join(', ');
  const missing = problemCover.missing.slice(0, 3).join(', ');
  const cvMatched = cvCover.matched.slice(0, 5).join(', ');
  const cvMissing = cvCover.missing.slice(0, 3).join(', ');
  let solutionReason = `Solution fit ${solution}/70. `;
  solutionReason += matched ? `It addresses ${matched}. ` : 'It does not address the concrete themes in the problem. ';
  if (missing) solutionReason += `Little on ${missing}. `;
  solutionReason += `${rbi.note}.`;
  if (thin) solutionReason += ' Several sections are too short to show how the work would run.';
  let cvReason = `CV fit ${cv}/30. `;
  cvReason += cvMatched ? `Overlaps the job description on ${cvMatched}. ` : 'Little overlap with the job description. ';
  if (cvMissing) cvReason += `Not visible on the CV: ${cvMissing}. `;
  cvReason += titleHits.length ? `Title language present: ${titleHits.join(', ')}.` : 'The job title is not reflected on the CV.';
  return {
    total: solution + cv,
    solution,
    cv,
    solutionReason: solutionReason.replace(/\s+/g, ' ').trim(),
    cvReason: cvReason.replace(/\s+/g, ' ').trim(),
    breakdown: [...solutionParts, ...cvParts]
  };
}

function rankedFor(job) {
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

function scoreHtml(score) {
  const parts = score.breakdown.map((part) => `<div><dt>${esc(part.label)}</dt><dd>${part.points}/${part.max}</dd></div>`).join('');
  return `<div class="score"><p class="total"><strong>${score.total}</strong><span>/100</span></p><p class="split"><span>Solution ${score.solution}/70</span><span>CV ${score.cv}/30</span></p><p class="why">${esc(score.solutionReason)}</p><p class="why">${esc(score.cvReason)}</p><details><summary>Score breakdown</summary><dl class="parts">${parts}</dl></details></div>`;
}

function rubricHtml() {
  return `<details class="rubric"><summary>Scoring is 70 solution fit and 30 CV fit, on this computer</summary><p>Seventy points compare the BRD with the problem. Thirty points compare the CV with the job description. Short BRDs score lower. Related wording counts together, such as complaint and grievance redressal.</p></details>`;
}

function go(name, extra = {}) {
  route = { name, id: extra.id || '', role: extra.role || '', error: extra.error || '', note: extra.note || '' };
  draw();
  window.scrollTo(0, 0);
}

function draw() {
  const user = currentUser();
  const needs = {
    candidate: 'candidate',
    'candidate-job': 'candidate',
    'candidate-profile': 'candidate',
    manager: 'manager',
    'manager-new': 'manager',
    'manager-job': 'manager',
    'manager-people': 'manager',
    'manager-person': 'manager',
    admin: 'admin',
    'admin-job': 'admin',
    'admin-person': 'admin'
  }[route.name];
  if (needs && (!user || user.role !== needs)) {
    route = { name: user ? homeFor(user.role) : 'landing', id: '', role: '', error: '', note: '' };
  }
  if ((route.name === 'landing' || route.name === 'login' || route.name === 'register') && user) {
    route = { name: homeFor(user.role), id: '', role: '', error: '', note: route.note };
  }
  const view = views[route.name] ? views[route.name](user) : views.landing(user);
  document.body.className = view.className;
  document.title = `${view.title} · Talent Desk`;
  document.getElementById('root').innerHTML = view.body;
}

function link(name, label, id = '', role = '') {
  return `<a href="#${esc(name)}" data-go="${esc(name)}" data-id="${esc(id)}" data-role="${esc(role)}">${label}</a>`;
}

function logoutButton() {
  return '<button class="linkish" type="button" data-go="logout">Log out</button>';
}

function candidateBar(user, active) {
  const item = (name, id, label) => `<a class="${active === id ? 'active' : ''}" href="#${name}" data-go="${name}">${label}</a>`;
  return `<header class="bar cand-bar"><a class="brand" href="#candidate" data-go="candidate">Talent Desk</a><span class="role-pill">Candidate</span><nav class="navlinks">${item('candidate', 'roles', 'Open roles')}${item('candidate-profile', 'profile', 'Your profile')}</nav><span class="who">${esc(user.name)}</span>${logoutButton()}</header>`;
}

function adminBar(user) {
  return `<header class="bar admin-bar"><a class="brand" href="#admin" data-go="admin">Talent Desk</a><span class="role-pill">Admin</span><nav class="navlinks"><a href="#admin" data-go="admin">Everyone</a></nav><span class="who">${esc(user.name)}</span>${logoutButton()}</header>`;
}

function shell(user, active, main) {
  if (user.role === 'manager') {
    const item = (name, id, label) => `<a class="${active === id ? 'active' : ''}" href="#${name}" data-go="${name}">${label}</a>`;
    return {
      className: 'theme-manager',
      body: `<div class="manager-frame"><aside class="side"><a class="side-brand" href="#manager" data-go="manager">Talent Desk</a><p class="side-role">Hiring manager</p><p class="side-name">${esc(user.name)}</p>${user.department ? `<p class="side-dept">${esc(user.department)}</p>` : ''}<nav class="side-nav">${item('manager', 'home', 'Your openings')}${item('manager-new', 'new', 'Post a job')}${item('manager-people', 'people', 'All candidates')}</nav>${logoutButton()}</aside><div class="manager-main"><main id="content" class="content">${main}</main><footer class="foot">Talent Desk scores each opening on this computer. Candidates see the job and the problem only.</footer></div></div>`
    };
  }
  if (user.role === 'admin') {
    return {
      className: 'theme-admin',
      body: `${adminBar(user)}<main id="content" class="content wide">${main}</main><footer class="foot">Admin view includes hiring manager contact details that candidates never see.</footer>`
    };
  }
  return {
    className: 'theme-candidate',
    body: `${candidateBar(user, active)}<main id="content" class="content">${main}</main><footer class="foot">Your profile is visible to hiring managers. Their personal details stay off the job posts.</footer>`
  };
}

function rankCard(row) {
  return `<li class="rank rank-${row.rank}" data-rank="${row.rank}" data-username="${esc(row.candidate.username)}" data-score="${row.score.total}"><span class="place">${row.rank}</span><div><h3><a href="#manager-person" data-go="manager-person" data-id="${esc(row.candidate.id)}">${esc(row.candidate.name)}</a></h3><p class="meta">${esc(row.candidate.email)} · ${esc(row.candidate.phone)}</p>${scoreHtml(row.score)}</div></li>`;
}

const views = {
  landing() {
    return {
      title: 'Choose a role',
      className: 'landing',
      body: `<header class="land-top"><strong class="brand">Talent Desk</strong><span>Local hiring workspace</span></header><main id="content" class="doors"><a class="door door-candidate" href="#login" data-go="login" data-role="candidate"><span class="num">01</span><span><h2>Candidate</h2><p>Upload a CV and answer the role's problem with a five-part BRD.</p></span><span class="cta">Continue as candidate</span></a><a class="door door-manager" href="#login" data-go="login" data-role="manager"><span class="num">02</span><span><h2>Hiring manager</h2><p>Post a job and the problem you need solved. See the top three scored responses.</p></span><span class="cta">Continue as hiring manager</span></a><a class="door door-admin" href="#login" data-go="login" data-role="admin"><span class="num">03</span><span><h2>Admin</h2><p>Every candidate, every hiring manager, every job, submission, and ranking.</p></span><span class="cta">Continue as admin</span></a></main>`
    };
  },
  login() {
    const role = route.role || 'candidate';
    const copy = {
      candidate: ['Candidate', 'Sign in to apply', `<aside class="demo"><h2>Seeded candidates</h2><p>Password <code>candidate123</code></p><ul><li><code>arjun.mehta</code></li><li><code>neha.kulkarni</code></li><li><code>rohan.desai</code></li><li><code>fatima.qureshi</code></li></ul></aside>`, true],
      manager: ['Hiring manager', 'Sign in to your openings', `<aside class="demo"><h2>Seeded hiring manager</h2><p>Username <code>meera.iyer</code></p><p>Password <code>manager123</code></p></aside>`, true],
      admin: ['Admin', 'Sign in to the workspace', `<aside class="demo demo-strong"><h2>Local demo login</h2><p>Username <code>admin</code></p><p>Password <code>admin123</code></p><p>One admin account. It cannot be registered again.</p></aside>`, false]
    }[role] || ['Candidate', 'Sign in', '', true];
    return {
      title: copy[1],
      className: `auth theme-${role}`,
      body: `<main id="content" class="auth-wrap"><section class="auth-card"><p class="eyebrow">${copy[0]}</p><h1>${copy[1]}</h1>${banner(route.error, 'error')}<form data-action="login" data-role="${esc(role)}"><label class="field"><span>Username</span><input name="username" autocomplete="username" required></label><label class="field"><span>Password</span><input name="password" type="password" autocomplete="current-password" required></label><button class="button" type="submit">Sign in</button></form>${copy[2]}${copy[3] ? `<p class="alt"><a href="#register" data-go="register" data-role="${esc(role)}">Create a ${role === 'manager' ? 'hiring manager' : 'candidate'} account</a></p>` : ''}<p class="alt"><a href="#landing" data-go="landing">Choose a different role</a></p></section></main>`
    };
  },
  register() {
    const role = route.role === 'manager' ? 'manager' : 'candidate';
    const manager = role === 'manager';
    return {
      title: manager ? 'Register as a hiring manager' : 'Register as a candidate',
      className: `auth theme-${role}`,
      body: `<main id="content" class="auth-wrap"><section class="auth-card"><p class="eyebrow">${manager ? 'Hiring manager' : 'Candidate'}</p><h1>${manager ? 'Create a hiring manager account' : 'Create a candidate account'}</h1><p class="lede">${manager ? 'Your name, email, phone, and department stay hidden from candidates. They see the job and the problem only.' : 'Hiring managers will see the contact details, CV, and BRD you submit. There is no admin registration.'}</p>${banner(route.error, 'error')}<form data-action="register" data-role="${role}"><label class="field"><span>Full name</span><input name="name" required></label><label class="field"><span>Email</span><input name="email" type="email" required></label><label class="field"><span>Phone</span><input name="phone" required></label>${manager ? '<label class="field"><span>Department</span><input name="department" required></label>' : ''}<label class="field"><span>Username</span><input name="username" required></label><label class="field"><span>Password</span><input name="password" type="password" required></label><label class="field"><span>Confirm password</span><input name="confirm" type="password" required></label><button class="button" type="submit">Create account</button></form><p class="alt"><a href="#login" data-go="login" data-role="${role}">Already registered? Sign in</a></p><p class="alt"><a href="#landing" data-go="landing">Choose a different role</a></p></section></main>`
    };
  },
  candidate(user) {
    const jobs = db.jobs.slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    const cards = jobs.length ? jobs.map((job) => {
      const applied = db.applications.some((item) => item.jobId === job.id && item.candidateId === user.id);
      return `<article class="role-card"><p class="kicker">${applied ? 'Submitted' : 'Open'}</p><h2>${esc(job.title)}</h2><p>${esc(excerpt(job.problem))}</p><a class="button" href="#candidate-job" data-go="candidate-job" data-id="${esc(job.id)}">${applied ? 'View your submission' : 'Read and submit'}</a></article>`;
    }).join('') : '<p class="empty">No openings yet.</p>';
    return {
      title: 'Open roles',
      ...shell(user, 'roles', `${banner(route.note, 'note')}<header class="page-head"><h1>Open roles</h1><p>Pick a role, read the problem, and send a CV plus a BRD. You will not see who posted it.</p></header><div class="stack">${cards}</div>`)
    };
  },
  'candidate-job'(user) {
    const job = db.jobs.find((item) => item.id === route.id);
    if (!job) return views.candidate(user);
    const application = db.applications.find((item) => item.jobId === job.id && item.candidateId === user.id);
    const submitted = application
      ? `<section class="panel"><h2>Your submission</h2><p class="meta">Sent ${esc(formatWhen(application.createdAt))}</p><h3>CV · ${esc(application.cvFileName)}</h3><pre class="cv">${esc(application.cvText)}</pre>${brdHtml(application.brd)}</section>`
      : `<section class="panel"><h2>Submit your CV and BRD</h2>${banner(route.error, 'error')}<form data-action="apply" data-id="${esc(job.id)}"><label class="field"><span>CV file</span><span class="hint">.txt, .md, .docx, or a text-based PDF.</span><input name="cv" type="file" accept=".txt,.md,.docx,.pdf,text/plain" required></label><label class="field"><span>Objective</span><span class="hint">The outcome you are aiming at, against the problem above.</span><textarea name="objective" required maxlength="8000"></textarea></label><label class="field"><span>Scope of work</span><span class="hint">What is in the work, and what is out.</span><textarea name="scope" required maxlength="8000"></textarea></label><label class="field"><span>Departments involved</span><span class="hint">Who has to take part.</span><textarea name="departments" required maxlength="8000"></textarea></label><label class="field"><span>RBI reference that supports the solution</span><span class="hint">The direction, circular, or guideline you are relying on.</span><textarea name="rbiReference" required maxlength="8000"></textarea></label><label class="field"><span>Workflow and systems required</span><span class="hint">The steps and the systems the solution needs.</span><textarea name="workflow" required maxlength="8000"></textarea></label><button class="button" type="submit">Submit application</button></form></section>`;
    return {
      title: job.title,
      ...shell(user, 'roles', `<article class="job-public"><p class="kicker"><a href="#candidate" data-go="candidate">Open roles</a></p><h1>${esc(job.title)}</h1><p class="meta">Posted ${esc(formatWhen(job.createdAt))}</p><section><h2>Job description</h2>${prose(job.description)}</section><section><h2>Problem statement</h2>${prose(job.problem)}</section>${submitted}</article>`)
    };
  },
  'candidate-profile'(user) {
    const blocks = db.applications.filter((item) => item.candidateId === user.id).map((application) => {
      const job = db.jobs.find((item) => item.id === application.jobId);
      return `<article class="panel"><h2>${esc(job ? job.title : 'Opening')}</h2><p class="meta">Submitted ${esc(formatWhen(application.createdAt))}</p><h3>CV · ${esc(application.cvFileName)}</h3><pre class="cv">${esc(application.cvText)}</pre>${brdHtml(application.brd)}</article>`;
    }).join('') || '<p class="empty">You have not submitted a CV or BRD yet.</p>';
    return {
      title: 'Your profile',
      ...shell(user, 'profile', `<header class="page-head"><h1>Your profile</h1><p>Hiring managers can see these contact details, your CV, and each BRD. You do not see their personal details.</p></header><section class="panel"><h2>${esc(user.name)}</h2><dl class="facts"><div><dt>Username</dt><dd>${esc(user.username)}</dd></div><div><dt>Email</dt><dd>${esc(user.email)}</dd></div><div><dt>Phone</dt><dd>${esc(user.phone)}</dd></div></dl></section>${blocks}`)
    };
  },
  manager(user) {
    const openings = db.jobs.filter((job) => job.managerId === user.id).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    const body = openings.length ? openings.map((job) => {
      const ranked = rankedFor(job);
      const top = ranked.slice(0, 3);
      const rest = ranked.slice(3);
      return `<section class="opening"><header class="page-head"><h2><a href="#manager-job" data-go="manager-job" data-id="${esc(job.id)}">${esc(job.title)}</a></h2><p class="meta">${ranked.length} submission${ranked.length === 1 ? '' : 's'} · posted ${esc(formatWhen(job.createdAt))}</p></header><p>${esc(excerpt(job.problem, 280))}</p>${top.length ? `<ol class="podium">${top.map(rankCard).join('')}</ol>` : '<p class="empty">No submissions yet. The top 3 will show here.</p>'}${rest.length ? `<h3>Other applicants</h3><ol class="rest">${rest.map((row) => `<li data-username="${esc(row.candidate.username)}" data-score="${row.score.total}">${link('manager-person', esc(row.candidate.name), row.candidate.id)} · ${row.score.total}/100</li>`).join('')}</ol>` : ''}</section>`;
    }).join('') : '<section class="empty-block"><h2>No openings yet</h2><p>Post a job description and the problem you need solved.</p><a class="button" href="#manager-new" data-go="manager-new">Post a job</a></section>';
    return {
      title: 'Your openings',
      ...shell(user, 'home', `${banner(route.note, 'note')}<header class="page-head"><h1>Top 3 for your openings</h1><p>Ranked for each job you posted. Every hiring manager can also open any candidate profile.</p></header>${rubricHtml()}${body}`)
    };
  },
  'manager-new'(user) {
    return {
      title: 'Post a job',
      ...shell(user, 'new', `<header class="page-head"><h1>Post a job</h1><p>Candidates see the description and the problem. They do not see your name, email, phone, or department.</p></header>${banner(route.error, 'error')}<form class="panel" data-action="post-job"><label class="field"><span>Job title</span><input name="title" required maxlength="140"></label><label class="field"><span>Job description</span><span class="hint">Skills, responsibilities, and the background you need.</span><textarea name="description" required maxlength="8000"></textarea></label><label class="field"><span>Problem statement</span><span class="hint">The situation in the organisation or in this role. The BRD is scored against this.</span><textarea name="problem" required maxlength="8000"></textarea></label><button class="button" type="submit">Publish opening</button></form>`)
    };
  },
  'manager-job'(user) {
    const job = db.jobs.find((item) => item.id === route.id && item.managerId === user.id);
    if (!job) return views.manager(user);
    const ranked = rankedFor(job);
    return {
      title: job.title,
      ...shell(user, 'home', `<article><p class="kicker"><a href="#manager" data-go="manager">Your openings</a></p><h1>${esc(job.title)}</h1><section class="panel"><h2>Job description</h2>${prose(job.description)}</section><section class="panel"><h2>Problem statement</h2>${prose(job.problem)}</section>${rubricHtml()}<h2>Top 3</h2>${ranked.slice(0, 3).length ? `<ol class="podium">${ranked.slice(0, 3).map(rankCard).join('')}</ol>` : '<p class="empty">No submissions yet.</p>'}${ranked.slice(3).length ? `<h2>Other applicants</h2><ol class="rest">${ranked.slice(3).map((row) => `<li data-username="${esc(row.candidate.username)}">${esc(row.candidate.name)} · ${row.score.total}/100</li>`).join('')}</ol>` : ''}${ranked.map((row) => `<section class="panel"><h2>${row.rank}. ${esc(row.candidate.name)}</h2>${scoreHtml(row.score)}<h3>CV · ${esc(row.application.cvFileName)}</h3><pre class="cv">${esc(row.application.cvText)}</pre>${brdHtml(row.application.brd)}</section>`).join('')}</article>`)
    };
  },
  'manager-people'(user) {
    const people = db.users.filter((item) => item.role === 'candidate').sort((a, b) => a.name.localeCompare(b.name));
    const list = people.map((person) => `<li><a href="#manager-person" data-go="manager-person" data-id="${esc(person.id)}"><strong>${esc(person.name)}</strong></a><span>${esc(person.email)}</span><span>${esc(person.phone)}</span><span>${db.applications.filter((item) => item.candidateId === person.id).length} submissions</span></li>`).join('');
    return {
      title: 'All candidates',
      ...shell(user, 'people', `<header class="page-head"><h1>All candidates</h1><p>Contact details, CVs, and BRDs are visible to every hiring manager.</p></header><ul class="people">${list}</ul>`)
    };
  },
  'manager-person'(user) {
    const person = db.users.find((item) => item.id === route.id && item.role === 'candidate');
    if (!person) return views['manager-people'](user);
    const blocks = submissionBlocks(person.id, false);
    return {
      title: person.name,
      ...shell(user, 'people', `<p class="kicker"><a href="#manager-people" data-go="manager-people">All candidates</a></p><h1>${esc(person.name)}</h1><section class="panel"><dl class="facts"><div><dt>Username</dt><dd>${esc(person.username)}</dd></div><div><dt>Email</dt><dd>${esc(person.email)}</dd></div><div><dt>Phone</dt><dd>${esc(person.phone)}</dd></div></dl></section>${blocks}`)
    };
  },
  admin(user) {
    const managers = db.users.filter((item) => item.role === 'manager');
    const candidates = db.users.filter((item) => item.role === 'candidate');
    const jobs = db.jobs.map((job) => {
      const manager = db.users.find((item) => item.id === job.managerId);
      const top = rankedFor(job).slice(0, 3);
      return `<article class="panel"><h3><a href="#admin-job" data-go="admin-job" data-id="${esc(job.id)}">${esc(job.title)}</a></h3><p class="meta">Posted by ${esc(manager.name)} · ${esc(manager.email)} · ${esc(manager.phone)} · ${esc(manager.department)}</p>${top.length ? `<ol class="admin-rank">${top.map((row) => `<li data-rank="${row.rank}" data-username="${esc(row.candidate.username)}" data-score="${row.score.total}">${row.rank}. ${esc(row.candidate.name)} · ${row.score.total}/100 · solution ${row.score.solution}/70 · CV ${row.score.cv}/30</li>`).join('')}</ol>` : '<p class="empty">No submissions yet.</p>'}</article>`;
    }).join('');
    return {
      title: 'Admin',
      ...shell(user, 'home', `<header class="page-head"><h1>Workspace</h1><p>Hiring manager contact details below are hidden from candidates.</p></header><section class="stats"><article><strong>${managers.length}</strong><span>Hiring managers</span></article><article><strong>${candidates.length}</strong><span>Candidates</span></article><article><strong>${db.jobs.length}</strong><span>Jobs</span></article><article><strong>${db.applications.length}</strong><span>Submissions</span></article></section><section><h2>Hiring managers</h2><div class="table-wrap"><table class="data managers"><thead><tr><th>Name</th><th>Username</th><th>Email</th><th>Phone</th><th>Department</th><th>Jobs</th></tr></thead><tbody>${managers.map((manager) => `<tr><td>${esc(manager.name)}</td><td>${esc(manager.username)}</td><td>${esc(manager.email)}</td><td>${esc(manager.phone)}</td><td>${esc(manager.department)}</td><td>${db.jobs.filter((job) => job.managerId === manager.id).length}</td></tr>`).join('')}</tbody></table></div></section><section><h2>Candidates</h2><div class="table-wrap"><table class="data candidates"><thead><tr><th>Name</th><th>Username</th><th>Email</th><th>Phone</th><th>Submissions</th></tr></thead><tbody>${candidates.map((person) => `<tr><td><a href="#admin-person" data-go="admin-person" data-id="${esc(person.id)}">${esc(person.name)}</a></td><td>${esc(person.username)}</td><td>${esc(person.email)}</td><td>${esc(person.phone)}</td><td>${db.applications.filter((item) => item.candidateId === person.id).length}</td></tr>`).join('')}</tbody></table></div></section><section><h2>Jobs and rankings</h2>${jobs || '<p class="empty">No jobs yet.</p>'}</section>${rubricHtml()}`)
    };
  },
  'admin-job'(user) {
    const job = db.jobs.find((item) => item.id === route.id);
    if (!job) return views.admin(user);
    const manager = db.users.find((item) => item.id === job.managerId);
    const ranked = rankedFor(job);
    return {
      title: job.title,
      ...shell(user, 'home', `<p class="kicker"><a href="#admin" data-go="admin">Workspace</a></p><h1>${esc(job.title)}</h1><section class="panel"><h2>Hiring manager</h2><dl class="facts"><div><dt>Name</dt><dd>${esc(manager.name)}</dd></div><div><dt>Email</dt><dd>${esc(manager.email)}</dd></div><div><dt>Phone</dt><dd>${esc(manager.phone)}</dd></div><div><dt>Department</dt><dd>${esc(manager.department)}</dd></div></dl></section><section class="panel"><h2>Job description</h2>${prose(job.description)}</section><section class="panel"><h2>Problem statement</h2>${prose(job.problem)}</section><h2>Full ranking</h2>${ranked.map((row) => `<section class="panel"><h3>${row.rank}. ${esc(row.candidate.name)}</h3>${scoreHtml(row.score)}<pre class="cv">${esc(row.application.cvText)}</pre>${brdHtml(row.application.brd)}</section>`).join('') || '<p class="empty">No submissions yet.</p>'}`)
    };
  },
  'admin-person'(user) {
    const person = db.users.find((item) => item.id === route.id && item.role === 'candidate');
    if (!person) return views.admin(user);
    return {
      title: person.name,
      ...shell(user, 'home', `<p class="kicker"><a href="#admin" data-go="admin">Workspace</a></p><h1>${esc(person.name)}</h1><section class="panel"><dl class="facts"><div><dt>Email</dt><dd>${esc(person.email)}</dd></div><div><dt>Phone</dt><dd>${esc(person.phone)}</dd></div></dl></section>${submissionBlocks(person.id, true)}`)
    };
  }
};

function submissionBlocks(candidateId, showManager) {
  const items = db.applications.filter((item) => item.candidateId === candidateId);
  if (!items.length) return '<p class="empty">No CV or BRD submitted yet.</p>';
  return items.map((application) => {
    const job = db.jobs.find((item) => item.id === application.jobId);
    const manager = job ? db.users.find((item) => item.id === job.managerId) : null;
    const score = job ? rankedFor(job).find((row) => row.application.id === application.id) : null;
    const byline = showManager && manager ? ` · posted by ${esc(manager.name)} (${esc(manager.email)})` : '';
    return `<article class="panel"><h2>${esc(job ? job.title : 'Opening')}</h2><p class="meta">Submitted ${esc(formatWhen(application.createdAt))}${byline}</p>${score ? scoreHtml(score.score) : ''}<h3>CV · ${esc(application.cvFileName)}</h3><pre class="cv">${esc(application.cvText)}</pre>${brdHtml(application.brd)}</article>`;
  }).join('');
}

function clean(value, max) {
  return String(value || '').replace(/\u0000/g, '').trim().slice(0, max);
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
    let data = compressed;
    if (method === 8) data = await inflateRaw(compressed);
    entries.set(name, data);
    offset = dataStart + size;
  }
  return entries;
}

function pdfStrings(text) {
  const out = [];
  const single = /\(((?:\\.|[^\\)])*)\)\s*Tj/g;
  let match = single.exec(text);
  while (match) {
    out.push(match[1]);
    match = single.exec(text);
  }
  return out.join(' ');
}

async function readCvFile(file) {
  const name = file.name.toLowerCase();
  if (name.endsWith('.txt') || name.endsWith('.md')) {
    const text = readable(await file.text());
    if (!text) { const error = new Error('read'); error.code = 'cv_read'; throw error; }
    return { text, filename: file.name };
  }
  if (!name.endsWith('.docx') && !name.endsWith('.pdf')) {
    const error = new Error('type'); error.code = 'cv_type'; throw error;
  }
  const buffer = await file.arrayBuffer();
  let text = '';
  if (name.endsWith('.docx')) {
    const entries = await unzip(buffer);
    const xmlBytes = entries.get('word/document.xml');
    if (xmlBytes) {
      text = new TextDecoder().decode(xmlBytes).replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, ' ');
    }
  } else {
    const raw = new TextDecoder('latin1').decode(buffer);
    text = pdfStrings(raw);
  }
  text = readable(text);
  if (!text) { const error = new Error('read'); error.code = 'cv_read'; throw error; }
  return { text: text.slice(0, 200000), filename: file.name };
}

function validRegistration(form, role) {
  const value = {
    role,
    name: clean(form.name.value, 80),
    email: clean(form.email.value, 120).toLowerCase(),
    phone: clean(form.phone.value, 20),
    department: form.department ? clean(form.department.value, 80) : '',
    username: clean(form.username.value, 32).toLowerCase(),
    password: String(form.password.value || ''),
    confirm: String(form.confirm.value || '')
  };
  if (!value.name || value.name.length < 2 || !value.email || !value.phone || !value.username || !value.password) return { error: 'missing' };
  if (role === 'manager' && value.department.length < 2) return { error: 'missing' };
  if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(value.username)) return { error: 'username' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) return { error: 'email' };
  const digits = value.phone.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) return { error: 'phone' };
  if (value.password.length < 6) return { error: 'short' };
  if (value.password !== value.confirm) return { error: 'mismatch' };
  return { value };
}

async function onSubmit(event) {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.dataset.action) return;
  event.preventDefault();
  const action = form.dataset.action;
  if (action === 'login') {
    const role = form.dataset.role;
    const username = clean(form.username.value, 32).toLowerCase();
    const user = db.users.find((item) => item.username === username && item.role === role && item.password === form.password.value);
    if (!user) return go('login', { role, error: 'bad_login' });
    sessionStorage.setItem(SESSION_KEY, user.id);
    go(homeFor(role));
    return;
  }
  if (action === 'register') {
    const role = form.dataset.role === 'manager' ? 'manager' : 'candidate';
    const parsed = validRegistration(form, role);
    if (parsed.error) return go('register', { role, error: parsed.error });
    if (db.users.some((item) => item.username === parsed.value.username)) return go('register', { role, error: 'taken' });
    const user = {
      id: uid(),
      role,
      username: parsed.value.username,
      password: parsed.value.password,
      name: parsed.value.name,
      email: parsed.value.email,
      phone: parsed.value.phone,
      department: role === 'manager' ? parsed.value.department : '',
      createdAt: new Date().toISOString()
    };
    db.users.push(user);
    saveDb();
    sessionStorage.setItem(SESSION_KEY, user.id);
    go(homeFor(role), { note: 'registered' });
    return;
  }
  if (action === 'post-job') {
    const user = currentUser();
    const title = clean(form.title.value, 140);
    const description = clean(form.description.value, 8000);
    const problem = clean(form.problem.value, 8000);
    if (title.length < 3 || description.length < 40 || problem.length < 40) return go('manager-new', { error: 'job' });
    db.jobs.push({ id: uid(), managerId: user.id, title, description, problem, createdAt: new Date().toISOString() });
    saveDb();
    go('manager', { note: 'posted' });
    return;
  }
  if (action === 'apply') {
    const user = currentUser();
    const job = db.jobs.find((item) => item.id === form.dataset.id);
    if (!job) return go('candidate');
    if (db.applications.some((item) => item.jobId === job.id && item.candidateId === user.id)) return go('candidate-job', { id: job.id, error: 'duplicate' });
    const brd = {
      objective: clean(form.objective.value, 8000),
      scope: clean(form.scope.value, 8000),
      departments: clean(form.departments.value, 8000),
      rbiReference: clean(form.rbiReference.value, 8000),
      workflow: clean(form.workflow.value, 8000)
    };
    if (Object.values(brd).some((section) => section.length < 20)) return go('candidate-job', { id: job.id, error: 'sections' });
    const file = form.cv.files && form.cv.files[0];
    if (!file) return go('candidate-job', { id: job.id, error: 'cv' });
    let cv;
    try {
      cv = await readCvFile(file);
    } catch (error) {
      return go('candidate-job', { id: job.id, error: error.code || 'cv_read' });
    }
    db.applications.push({
      id: uid(),
      jobId: job.id,
      candidateId: user.id,
      cvText: cv.text,
      cvFileName: cv.filename,
      brd,
      createdAt: new Date().toISOString()
    });
    saveDb();
    go('candidate', { note: 'submitted' });
  }
}

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-go]');
  if (!target) return;
  event.preventDefault();
  if (target.dataset.go === 'logout') {
    sessionStorage.removeItem(SESSION_KEY);
    go('landing');
    return;
  }
  go(target.dataset.go, { id: target.dataset.id || '', role: target.dataset.role || '' });
});
document.addEventListener('submit', onSubmit);
draw();
