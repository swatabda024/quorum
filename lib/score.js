/**
 * Offline ranking rubric. No network calls.
 *
 * Total 100
 *   Solution fit 70 — BRD against the problem statement
 *   CV fit 30 — CV against the job title and description
 *
 * Solution fit
 *   15  section completeness (3 per BRD section, by length)
 *   25  problem coverage (shared themes, then remaining wording)
 *   4   objective alignment (full marks at three problem themes)
 *   4   scope alignment (full marks at three problem themes)
 *   4   departments named
 *   4   RBI reference quality
 *   4   workflow and named systems
 *   10  specificity (dates, measures, systems, an owner or cadence)
 *   A BRD under 500 characters has its coverage points halved.
 *
 * CV fit
 *   20  overlap with the job description
 *   6   overlap with the job title
 *   4   years of experience and hands-on verbs
 *
 * Related phrases count as the same theme (complaint and grievance redressal,
 * Key Fact Statement and KFS, Reserve Bank and RBI).
 */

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

const STOP = new Set(`
  a an the and or of to for in on at by with from as is are was were be been being
  this that these those it its their his her our your they them we you i not no nor
  but if then than so such into over under about after before between within without
  during per via using use used also can may will would should could each any all
  more most some only own same new have has had do does did other another there here
  when where what which who how why out up down off too very just already still
  across onto upon against through among both few many much than them into from
  your our their its onto because while whilst onto across customer need needs
  needed before next clear make making work working team teams role roles including
  include included across another really something someone people person within
  under over into onto shall must
`.trim().split(/\s+/));

const DEPARTMENTS = [
  'customer service',
  'information security',
  'internal audit',
  'compliance',
  'operations',
  'technology',
  'collections',
  'engineering',
  'legal',
  'credit',
  'finance',
  'audit',
  'product',
  'risk'
];

const SYSTEMS = [
  'loan origination',
  'grievance tracker',
  'core banking',
  'ckyc',
  'lms',
  'cbs',
  'crm',
  'los'
];

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasPhrase(normalized, phrase) {
  const needle = normalize(phrase);
  if (!needle) return false;
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^| )${escaped}(?: |$)`).test(normalized);
}

function conceptsIn(text) {
  const normalized = normalize(text);
  const found = [];
  for (const concept of CONCEPTS) {
    if (concept.aliases.some((alias) => hasPhrase(normalized, alias))) found.push(concept.id);
  }
  return found;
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
  const tokenHits = sourceTokens.filter((word) => targetTokens.has(word));
  const tokenRatio = sourceTokens.length ? tokenHits.length / sourceTokens.length : 0;

  const ratio = sourceConcepts.length ? (0.8 * conceptRatio) + (0.2 * tokenRatio) : tokenRatio;
  return { ratio, matched, missing, tokenHits };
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
  if (!normalized) return { points: 0, found: [] };
  const found = DEPARTMENTS.filter((name) => hasPhrase(normalized, name));
  let points = 0;
  if (found.length >= 3) points = 4;
  else if (found.length === 2) points = 3;
  else if (found.length === 1) points = 2;
  else if (normalized.length > 40) points = 1;
  return { points, found };
}

function rbiScore(text, problem) {
  const normalized = normalize(text);
  if (!normalized) return { points: 0, note: 'The RBI section is empty' };
  const mentionsRbi = hasPhrase(normalized, 'rbi') || normalized.includes('reserve bank');
  const instrument = /guideline|circular|master direction|direction|fair practices|key fact|kyc|digital lending/.test(normalized);
  const specific = /202\d|september|master direction|digital lending guidelines|fair practices code|key fact statement/.test(normalized);
  const tied = coverage(problem, text).ratio >= 0.2;
  if (!mentionsRbi && !instrument) {
    return { points: 0, note: 'No RBI or regulatory instrument is cited' };
  }
  if (mentionsRbi && specific && tied) {
    return { points: 4, note: 'The RBI reference names a specific instrument and ties it to the problem' };
  }
  if (mentionsRbi && (specific || instrument)) {
    return { points: 3, note: 'The RBI reference cites a regulatory instrument' };
  }
  if (mentionsRbi) return { points: 2, note: 'RBI is named, without a specific instrument' };
  return { points: 1, note: 'Regulatory language is present, without a clear RBI citation' };
}

function workflowScore(text, problem) {
  const normalized = normalize(text);
  if (!normalized) return { points: 0, systems: [] };
  const systems = SYSTEMS.filter((name) => hasPhrase(normalized, name));
  const ratio = coverage(problem, text).ratio;
  let points = 0;
  if (systems.length >= 2) points += 2;
  else if (systems.length === 1) points += 1;
  if (ratio >= 0.28) points += 2;
  else if (ratio >= 0.12) points += 1;
  return { points: Math.min(4, points), systems };
}

function alignmentPoints(cover) {
  const count = cover.matched.length;
  if (count >= 3) return 4;
  if (count === 2) return 3;
  if (count === 1) return 1;
  return 0;
}

function specificityScore(brdText) {
  const signals = [];
  if (/\b20\d{2}\b/.test(brdText)) signals.push('a dated reference');
  if (/\b\d+\s*-?\s*(day|days|percent|%)\b/i.test(brdText)) signals.push('a measurable timeline or target');
  if (/\b(LOS|LMS|CBS|CKYC|CRM|KFS|LSP)s?\b/.test(brdText)) signals.push('named systems or regulatory short forms');
  if (/\b(accountable|first-line|monthly|quarterly|weekly)\b/i.test(brdText)) signals.push('an owner or review cadence');
  const scale = [0, 4, 6, 8, 10];
  return { points: scale[Math.min(4, signals.length)], signals };
}

function fitPoints(partList, cap) {
  const parts = partList.map((part) => ({ ...part }));
  let extra = parts.reduce((sum, part) => sum + part.points, 0) - cap;
  if (extra > 0) {
    const order = [...parts].sort((a, b) => b.points - a.points);
    for (const part of order) {
      const cut = Math.min(extra, part.points);
      part.points -= cut;
      extra -= cut;
      if (extra <= 0) break;
    }
  }
  return parts;
}

function listPhrase(items) {
  return items.join(', ');
}

function solutionReason(points, matched, missing, rbiNote, thin) {
  let text = `Solution fit ${points}/70. `;
  if (matched.length) text += `It addresses ${listPhrase(matched.slice(0, 5))}. `;
  else text += 'It does not address the concrete themes in the problem. ';
  if (missing.length) text += `Little on ${listPhrase(missing.slice(0, 3))}. `;
  text += `${rbiNote}.`;
  if (thin) text += ' Several sections are too short to show how the work would run.';
  return text.replace(/\s+/g, ' ').trim();
}

function cvReason(points, matched, missing, titleHits) {
  let text = `CV fit ${points}/30. `;
  if (matched.length) text += `Overlaps the job description on ${listPhrase(matched.slice(0, 5))}. `;
  else text += 'Little overlap with the job description. ';
  if (missing.length) text += `Not visible on the CV: ${listPhrase(missing.slice(0, 3))}. `;
  if (titleHits.length) text += `Title language present: ${listPhrase(titleHits)}.`;
  else text += 'The job title is not reflected on the CV.';
  return text.replace(/\s+/g, ' ').trim();
}

function scoreApplication(job, cvText, brd) {
  const problem = String(job.problem || '');
  const description = String(job.description || '');
  const title = String(job.title || '');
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

  const completeness = Object.values(sections).reduce((sum, text) => sum + sectionPoints(text), 0);
  const problemCover = coverage(problem, fullBrd);
  const objectiveCover = coverage(problem, sections.objective);
  const scopeCover = coverage(problem, sections.scope);
  const departments = departmentScore(sections.departments);
  const rbi = rbiScore(sections.rbiReference, problem);
  const workflow = workflowScore(sections.workflow, problem);
  const specific = specificityScore(fullBrd);

  const solutionParts = fitPoints([
    { label: 'Section completeness', points: completeness, max: 15 },
    { label: 'Problem coverage', points: clamp(problemCover.ratio * 25 * damp, 25), max: 25 },
    { label: 'Objective alignment', points: clamp(alignmentPoints(objectiveCover) * damp, 4), max: 4 },
    { label: 'Scope alignment', points: clamp(alignmentPoints(scopeCover) * damp, 4), max: 4 },
    { label: 'Departments named', points: departments.points, max: 4 },
    { label: 'RBI reference', points: rbi.points, max: 4 },
    { label: 'Workflow and systems', points: workflow.points, max: 4 },
    { label: 'Specificity', points: specific.points, max: 10 }
  ], 70);

  const jd = `${title}\n${description}`;
  const cvCover = coverage(jd, cvText || '');
  const titleTokens = unique(tokens(title));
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

  return {
    total: solution + cv,
    solution,
    cv,
    solutionReason: solutionReason(solution, problemCover.matched, problemCover.missing, rbi.note, thin),
    cvReason: cvReason(cv, cvCover.matched, cvCover.missing, titleHits),
    breakdown: [...solutionParts, ...cvParts],
    matched: problemCover.matched,
    missing: problemCover.missing
  };
}

function rankForJob(job, applications) {
  const rows = applications
    .filter((application) => application.jobId === job.id)
    .map((application) => ({
      application,
      score: scoreApplication(job, application.cvText, application.brd)
    }));
  rows.sort((a, b) => {
    if (b.score.total !== a.score.total) return b.score.total - a.score.total;
    if (b.score.solution !== a.score.solution) return b.score.solution - a.score.solution;
    return String(a.application.createdAt).localeCompare(String(b.application.createdAt));
  });
  return rows;
}

module.exports = { scoreApplication, rankForJob, conceptsIn };
