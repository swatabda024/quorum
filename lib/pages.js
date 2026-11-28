const {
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
} = require('./ui');

function landingPage() {
  return document({
    title: 'Choose a role',
    bodyClass: 'landing',
    body: `<header class="land-top">
      <strong class="brand">Talent Desk</strong>
      <span>Local hiring workspace</span>
    </header>
    <main id="content" class="doors">
      <a class="door door-candidate" href="/login/candidate">
        <span class="num">01</span>
        <span>
          <h2>Candidate</h2>
          <p>Upload a CV and answer the role's problem with a five-part BRD.</p>
        </span>
        <span class="cta">Continue as candidate</span>
      </a>
      <a class="door door-manager" href="/login/manager">
        <span class="num">02</span>
        <span>
          <h2>Hiring manager</h2>
          <p>Post a job and the problem you need solved. See the top three scored responses.</p>
        </span>
        <span class="cta">Continue as hiring manager</span>
      </a>
      <a class="door door-admin" href="/login/admin">
        <span class="num">03</span>
        <span>
          <h2>Admin</h2>
          <p>Every candidate, every hiring manager, every job, submission, and ranking.</p>
        </span>
        <span class="cta">Continue as admin</span>
      </a>
    </main>`
  });
}

function loginPage({ role, error }) {
  const copy = {
    candidate: {
      eyebrow: 'Candidate',
      title: 'Sign in to apply',
      demo: `<aside class="demo">
        <h2>Seeded candidates</h2>
        <p>Password <code>candidate123</code></p>
        <ul>
          <li><code>arjun.mehta</code></li>
          <li><code>neha.kulkarni</code></li>
          <li><code>rohan.desai</code></li>
          <li><code>fatima.qureshi</code></li>
        </ul>
      </aside>`,
      alt: `<p class="alt"><a href="/register/candidate">Create a candidate account</a></p>`
    },
    manager: {
      eyebrow: 'Hiring manager',
      title: 'Sign in to your openings',
      demo: `<aside class="demo">
        <h2>Seeded hiring manager</h2>
        <p>Username <code>meera.iyer</code></p>
        <p>Password <code>manager123</code></p>
      </aside>`,
      alt: `<p class="alt"><a href="/register/manager">Register as a hiring manager</a></p>`
    },
    admin: {
      eyebrow: 'Admin',
      title: 'Sign in to the workspace',
      demo: `<aside class="demo demo-strong">
        <h2>Local demo login</h2>
        <p>Username <code>admin</code></p>
        <p>Password <code>admin123</code></p>
        <p>One admin account. It cannot be registered again.</p>
      </aside>`,
      alt: ''
    }
  }[role];

  return authPage({
    title: copy.title,
    theme: role,
    main: `<section class="auth-card">
      <p class="eyebrow">${copy.eyebrow}</p>
      <h1>${copy.title}</h1>
      ${banner(error, 'error')}
      <form method="post" action="/login/${role}" accept-charset="UTF-8">
        <label class="field"><span>Username</span><input name="username" autocomplete="username" required></label>
        <label class="field"><span>Password</span><input name="password" type="password" autocomplete="current-password" required></label>
        <button class="button" type="submit">Sign in</button>
      </form>
      ${copy.demo}
      ${copy.alt}
      <p class="alt"><a href="/">Choose a different role</a></p>
    </section>`
  });
}

function registerPage({ role, error }) {
  const manager = role === 'manager';
  return authPage({
    title: manager ? 'Register as a hiring manager' : 'Register as a candidate',
    theme: role,
    main: `<section class="auth-card">
      <p class="eyebrow">${manager ? 'Hiring manager' : 'Candidate'}</p>
      <h1>${manager ? 'Create a hiring manager account' : 'Create a candidate account'}</h1>
      <p class="lede">${manager
        ? 'Your name, email, phone, and department stay hidden from candidates. They see the job and the problem only.'
        : 'Hiring managers will see the contact details, CV, and BRD you submit. There is no admin registration.'}</p>
      ${banner(error, 'error')}
      <form method="post" action="/register/${role}" accept-charset="UTF-8">
        <label class="field"><span>Full name</span><input name="name" autocomplete="name" required></label>
        <label class="field"><span>Email</span><input name="email" type="email" autocomplete="email" required></label>
        <label class="field"><span>Phone</span><input name="phone" autocomplete="tel" required></label>
        ${manager ? '<label class="field"><span>Department</span><input name="department" required></label>' : ''}
        <label class="field"><span>Username</span><input name="username" autocomplete="username" required></label>
        <label class="field"><span>Password</span><input name="password" type="password" autocomplete="new-password" required></label>
        <label class="field"><span>Confirm password</span><input name="confirm" type="password" autocomplete="new-password" required></label>
        <button class="button" type="submit">Create account</button>
      </form>
      <p class="alt"><a href="/login/${role}">Already registered? Sign in</a></p>
      <p class="alt"><a href="/">Choose a different role</a></p>
    </section>`
  });
}

function candidateHome({ user, jobs, note }) {
  const cards = jobs.length
    ? jobs.map((job) => `<article class="role-card">
        <p class="kicker">${job.applied ? 'Submitted' : 'Open'}</p>
        <h2>${esc(job.title)}</h2>
        <p>${esc(excerpt(job.problem))}</p>
        <a class="button" href="/candidate/jobs/${esc(job.id)}">${job.applied ? 'View your submission' : 'Read and submit'}</a>
      </article>`).join('')
    : '<p class="empty">No openings yet. When a hiring manager posts one, it will show here without their contact details.</p>';

  return appPage({
    title: 'Open roles',
    user,
    active: 'roles',
    main: `${banner(note, 'note')}
      <header class="page-head">
        <h1>Open roles</h1>
        <p>Pick a role, read the problem, and send a CV plus a BRD. You will not see who posted it.</p>
      </header>
      <div class="stack">${cards}</div>`
  });
}

function candidateJob({ user, job, application, error }) {
  const submitted = application
    ? `<section class="panel">
        <h2>Your submission</h2>
        <p class="meta">Sent ${esc(formatWhen(application.createdAt))}</p>
        <h3>CV · ${esc(application.cvFileName)}</h3>
        <pre class="cv">${esc(application.cvText)}</pre>
        <p><a href="/cv/${esc(application.id)}">Download CV</a></p>
        ${brdHtml(application.brd)}
      </section>`
    : `<section class="panel">
        <h2>Submit your CV and BRD</h2>
        ${banner(error, 'error')}
        <form method="post" action="/candidate/jobs/${esc(job.id)}/apply" enctype="multipart/form-data" accept-charset="UTF-8">
          <label class="field"><span>CV file</span><span class="hint">.txt, .md, .docx, or a text-based PDF. Max 4 MB.</span><input name="cv" type="file" accept=".txt,.md,.docx,.pdf,text/plain" required></label>
          <label class="field"><span>Objective</span><span class="hint">The outcome you are aiming at, against the problem above.</span><textarea name="objective" required maxlength="8000"></textarea></label>
          <label class="field"><span>Scope of work</span><span class="hint">What is in the work, and what is out.</span><textarea name="scope" required maxlength="8000"></textarea></label>
          <label class="field"><span>Departments involved</span><span class="hint">Who has to take part.</span><textarea name="departments" required maxlength="8000"></textarea></label>
          <label class="field"><span>RBI reference that supports the solution</span><span class="hint">The direction, circular, or guideline you are relying on.</span><textarea name="rbiReference" required maxlength="8000"></textarea></label>
          <label class="field"><span>Workflow and systems required</span><span class="hint">The steps and the systems the solution needs.</span><textarea name="workflow" required maxlength="8000"></textarea></label>
          <button class="button" type="submit">Submit application</button>
        </form>
      </section>`;

  return appPage({
    title: job.title,
    user,
    active: 'roles',
    main: `<article class="job-public">
      <p class="kicker"><a href="/candidate">Open roles</a></p>
      <h1>${esc(job.title)}</h1>
      <p class="meta">Posted ${esc(formatWhen(job.createdAt))}</p>
      <section>
        <h2>Job description</h2>
        ${prose(job.description)}
      </section>
      <section>
        <h2>Problem statement</h2>
        ${prose(job.problem)}
      </section>
      ${submitted}
    </article>`
  });
}

function candidateProfile({ user, submissions }) {
  const blocks = submissions.length
    ? submissions.map((item) => `<article class="panel">
        <h2>${esc(item.jobTitle)}</h2>
        <p class="meta">Submitted ${esc(formatWhen(item.createdAt))}</p>
        <h3>CV · ${esc(item.cvFileName)}</h3>
        <pre class="cv">${esc(item.cvText)}</pre>
        <p><a href="/cv/${esc(item.applicationId)}">Download CV</a></p>
        ${brdHtml(item.brd)}
      </article>`).join('')
    : '<p class="empty">You have not submitted a CV or BRD yet.</p>';

  return appPage({
    title: 'Your profile',
    user,
    active: 'profile',
    main: `<header class="page-head">
        <h1>Your profile</h1>
        <p>Hiring managers can see these contact details, your CV, and each BRD. You do not see their personal details.</p>
      </header>
      <section class="panel profile-head">
        <h2>${esc(user.name)}</h2>
        <dl class="facts">
          <div><dt>Username</dt><dd>${esc(user.username)}</dd></div>
          <div><dt>Email</dt><dd>${esc(user.email)}</dd></div>
          <div><dt>Phone</dt><dd>${esc(user.phone)}</dd></div>
        </dl>
      </section>
      ${blocks}`
  });
}

function rankCard(row) {
  return `<li class="rank rank-${row.rank}" data-rank="${row.rank}" data-username="${esc(row.candidate.username)}" data-score="${row.score.total}" data-solution="${row.score.solution}" data-cv="${row.score.cv}">
    <span class="place">${row.rank}</span>
    <div>
      <h3><a href="/manager/candidates/${esc(row.candidate.id)}">${esc(row.candidate.name)}</a></h3>
      <p class="meta">${esc(row.candidate.email)} · ${esc(row.candidate.phone)}</p>
      ${scoreHtml(row.score)}
    </div>
  </li>`;
}

function managerHome({ user, openings, note }) {
  const body = openings.length
    ? openings.map((opening) => {
      const podium = opening.top.length
        ? `<ol class="podium">${opening.top.map(rankCard).join('')}</ol>`
        : '<p class="empty">No submissions yet. The top 3 will show here.</p>';
      const rest = opening.rest.length
        ? `<h3>Other applicants</h3><ol class="rest">${opening.rest.map((row) => `<li data-username="${esc(row.candidate.username)}" data-score="${row.score.total}"><a href="/manager/candidates/${esc(row.candidate.id)}">${esc(row.candidate.name)}</a> · ${row.score.total}/100</li>`).join('')}</ol>`
        : '';
      return `<section class="opening">
        <header class="page-head">
          <h2><a href="/manager/jobs/${esc(opening.job.id)}">${esc(opening.job.title)}</a></h2>
          <p class="meta">${opening.total} submission${opening.total === 1 ? '' : 's'} · posted ${esc(formatWhen(opening.job.createdAt))}</p>
        </header>
        <p>${esc(excerpt(opening.job.problem, 280))}</p>
        ${podium}
        ${rest}
      </section>`;
    }).join('')
    : `<section class="empty-block">
        <h2>No openings yet</h2>
        <p>Post a job description and the problem you need solved.</p>
        <a class="button" href="/manager/jobs/new">Post a job</a>
      </section>`;

  return appPage({
    title: 'Your openings',
    user,
    active: 'home',
    main: `${banner(note, 'note')}
      <header class="page-head">
        <h1>Top 3 for your openings</h1>
        <p>Ranked for each job you posted. Every hiring manager can also open any candidate profile.</p>
      </header>
      ${rubricHtml()}
      ${body}`
  });
}

function managerNewJob({ user, error }) {
  return appPage({
    title: 'Post a job',
    user,
    active: 'new',
    main: `<header class="page-head">
        <h1>Post a job</h1>
        <p>Candidates see the description and the problem. They do not see your name, email, phone, or department.</p>
      </header>
      ${banner(error, 'error')}
      <form class="panel" method="post" action="/manager/jobs" accept-charset="UTF-8">
        <label class="field"><span>Job title</span><input name="title" required maxlength="140"></label>
        <label class="field"><span>Job description</span><span class="hint">Skills, responsibilities, and the background you need.</span><textarea name="description" required maxlength="8000"></textarea></label>
        <label class="field"><span>Problem statement</span><span class="hint">The situation in the organisation or in this role. The BRD is scored against this.</span><textarea name="problem" required maxlength="8000"></textarea></label>
        <button class="button" type="submit">Publish opening</button>
      </form>`
  });
}

function managerJob({ user, job, ranked }) {
  const top = ranked.slice(0, 3);
  const rest = ranked.slice(3);
  return appPage({
    title: job.title,
    user,
    active: 'home',
    main: `<article>
      <p class="kicker"><a href="/manager">Your openings</a></p>
      <h1>${esc(job.title)}</h1>
      <p class="meta">Posted ${esc(formatWhen(job.createdAt))} · ${ranked.length} submission${ranked.length === 1 ? '' : 's'}</p>
      <section class="panel"><h2>Job description</h2>${prose(job.description)}</section>
      <section class="panel"><h2>Problem statement</h2>${prose(job.problem)}</section>
      ${rubricHtml()}
      <h2>Top 3</h2>
      ${top.length ? `<ol class="podium">${top.map(rankCard).join('')}</ol>` : '<p class="empty">No submissions yet.</p>'}
      ${rest.length ? `<h2>Other applicants</h2><ol class="rest">${rest.map((row) => `<li data-username="${esc(row.candidate.username)}" data-score="${row.score.total}">${esc(row.candidate.name)} · ${row.score.total}/100 · solution ${row.score.solution}/70 · CV ${row.score.cv}/30</li>`).join('')}</ol>` : ''}
      ${ranked.map((row) => `<section class="panel" id="app-${esc(row.applicationId)}">
        <h2>${row.rank}. ${esc(row.candidate.name)}</h2>
        ${scoreHtml(row.score)}
        <h3>CV · ${esc(row.cvFileName)}</h3>
        <pre class="cv">${esc(row.cvText)}</pre>
        ${brdHtml(row.brd)}
      </section>`).join('')}
    </article>`
  });
}

function managerCandidates({ user, candidates }) {
  const cards = candidates.length
    ? `<ul class="people">${candidates.map((person) => `<li>
        <a href="/manager/candidates/${esc(person.id)}"><strong>${esc(person.name)}</strong></a>
        <span>${esc(person.email)}</span>
        <span>${esc(person.phone)}</span>
        <span>${person.submissions} submission${person.submissions === 1 ? '' : 's'}</span>
      </li>`).join('')}</ul>`
    : '<p class="empty">No candidates yet.</p>';
  return appPage({
    title: 'All candidates',
    user,
    active: 'people',
    main: `<header class="page-head">
        <h1>All candidates</h1>
        <p>Contact details, CVs, and BRDs are visible to every hiring manager.</p>
      </header>
      ${cards}`
  });
}

function submissionBlocks(submissions, { showManager }) {
  if (!submissions.length) return '<p class="empty">No CV or BRD submitted yet.</p>';
  return submissions.map((item) => `<article class="panel">
    <h2>${esc(item.jobTitle)}</h2>
    <p class="meta">Submitted ${esc(formatWhen(item.createdAt))}${showManager ? ` · posted by ${esc(item.managerName)} (${esc(item.managerEmail)})` : ''}</p>
    ${item.score ? scoreHtml(item.score) : ''}
    <h3>CV · ${esc(item.cvFileName)}</h3>
    <pre class="cv">${esc(item.cvText)}</pre>
    <p><a href="/cv/${esc(item.applicationId)}">Download CV</a></p>
    ${brdHtml(item.brd)}
  </article>`).join('');
}

function managerCandidate({ user, candidate, submissions }) {
  return appPage({
    title: candidate.name,
    user,
    active: 'people',
    main: `<p class="kicker"><a href="/manager/candidates">All candidates</a></p>
      <header class="page-head"><h1>${esc(candidate.name)}</h1></header>
      <section class="panel profile-head">
        <dl class="facts">
          <div><dt>Username</dt><dd>${esc(candidate.username)}</dd></div>
          <div><dt>Email</dt><dd>${esc(candidate.email)}</dd></div>
          <div><dt>Phone</dt><dd>${esc(candidate.phone)}</dd></div>
        </dl>
      </section>
      ${submissionBlocks(submissions, { showManager: false })}`
  });
}

function adminHome({ user, stats, managers, candidates, jobs }) {
  return appPage({
    title: 'Admin',
    user,
    active: 'home',
    main: `<header class="page-head">
        <h1>Workspace</h1>
        <p>Hiring manager contact details below are hidden from candidates.</p>
      </header>
      <section class="stats">
        <article><strong>${stats.managers}</strong><span>Hiring managers</span></article>
        <article><strong>${stats.candidates}</strong><span>Candidates</span></article>
        <article><strong>${stats.jobs}</strong><span>Jobs</span></article>
        <article><strong>${stats.submissions}</strong><span>Submissions</span></article>
      </section>
      <section>
        <h2>Hiring managers</h2>
        <div class="table-wrap"><table class="data managers">
          <thead><tr><th>Name</th><th>Username</th><th>Email</th><th>Phone</th><th>Department</th><th>Jobs</th></tr></thead>
          <tbody>${managers.map((manager) => `<tr>
            <td>${esc(manager.name)}</td>
            <td>${esc(manager.username)}</td>
            <td>${esc(manager.email)}</td>
            <td>${esc(manager.phone)}</td>
            <td>${esc(manager.department)}</td>
            <td>${manager.jobs}</td>
          </tr>`).join('') || '<tr><td colspan="6">No hiring managers yet.</td></tr>'}</tbody>
        </table></div>
      </section>
      <section>
        <h2>Candidates</h2>
        <div class="table-wrap"><table class="data candidates">
          <thead><tr><th>Name</th><th>Username</th><th>Email</th><th>Phone</th><th>Submissions</th></tr></thead>
          <tbody>${candidates.map((person) => `<tr>
            <td><a href="/admin/candidates/${esc(person.id)}">${esc(person.name)}</a></td>
            <td>${esc(person.username)}</td>
            <td>${esc(person.email)}</td>
            <td>${esc(person.phone)}</td>
            <td>${person.submissions}</td>
          </tr>`).join('') || '<tr><td colspan="5">No candidates yet.</td></tr>'}</tbody>
        </table></div>
      </section>
      <section>
        <h2>Jobs and rankings</h2>
        ${jobs.map((job) => `<article class="panel">
          <h3><a href="/admin/jobs/${esc(job.id)}">${esc(job.title)}</a></h3>
          <p class="meta">Posted by ${esc(job.manager.name)} · ${esc(job.manager.email)} · ${esc(job.manager.phone)} · ${esc(job.manager.department)}</p>
          ${job.top.length ? `<ol class="admin-rank">${job.top.map((row) => `<li data-rank="${row.rank}" data-username="${esc(row.candidate.username)}" data-score="${row.score.total}">${row.rank}. ${esc(row.candidate.name)} · ${row.score.total}/100 · solution ${row.score.solution}/70 · CV ${row.score.cv}/30</li>`).join('')}</ol>` : '<p class="empty">No submissions yet.</p>'}
        </article>`).join('') || '<p class="empty">No jobs yet.</p>'}
      </section>
      ${rubricHtml()}`
  });
}

function adminJob({ user, job, manager, ranked }) {
  return appPage({
    title: job.title,
    user,
    active: 'home',
    main: `<p class="kicker"><a href="/admin">Workspace</a></p>
      <h1>${esc(job.title)}</h1>
      <section class="panel">
        <h2>Hiring manager</h2>
        <dl class="facts">
          <div><dt>Name</dt><dd>${esc(manager.name)}</dd></div>
          <div><dt>Username</dt><dd>${esc(manager.username)}</dd></div>
          <div><dt>Email</dt><dd>${esc(manager.email)}</dd></div>
          <div><dt>Phone</dt><dd>${esc(manager.phone)}</dd></div>
          <div><dt>Department</dt><dd>${esc(manager.department)}</dd></div>
        </dl>
      </section>
      <section class="panel"><h2>Job description</h2>${prose(job.description)}</section>
      <section class="panel"><h2>Problem statement</h2>${prose(job.problem)}</section>
      <h2>Full ranking</h2>
      ${ranked.length ? ranked.map((row) => `<section class="panel">
        <h3>${row.rank}. ${esc(row.candidate.name)}</h3>
        <p class="meta">${esc(row.candidate.email)} · ${esc(row.candidate.phone)}</p>
        ${scoreHtml(row.score)}
        <h3>CV · ${esc(row.cvFileName)}</h3>
        <pre class="cv">${esc(row.cvText)}</pre>
        ${brdHtml(row.brd)}
      </section>`).join('') : '<p class="empty">No submissions yet.</p>'}`
  });
}

function adminCandidate({ user, candidate, submissions }) {
  return appPage({
    title: candidate.name,
    user,
    active: 'home',
    main: `<p class="kicker"><a href="/admin">Workspace</a></p>
      <h1>${esc(candidate.name)}</h1>
      <section class="panel">
        <dl class="facts">
          <div><dt>Username</dt><dd>${esc(candidate.username)}</dd></div>
          <div><dt>Email</dt><dd>${esc(candidate.email)}</dd></div>
          <div><dt>Phone</dt><dd>${esc(candidate.phone)}</dd></div>
        </dl>
      </section>
      ${submissionBlocks(submissions, { showManager: true })}`
  });
}

function notFoundPage() {
  return document({
    title: 'Not found',
    bodyClass: 'auth theme-candidate',
    body: `<main id="content" class="auth-wrap"><section class="auth-card"><h1>Page not found</h1><p class="alt"><a href="/">Back to the start</a></p></section></main>`
  });
}

module.exports = {
  landingPage,
  loginPage,
  registerPage,
  candidateHome,
  candidateJob,
  candidateProfile,
  managerHome,
  managerNewJob,
  managerJob,
  managerCandidates,
  managerCandidate,
  adminHome,
  adminJob,
  adminCandidate,
  notFoundPage
};
