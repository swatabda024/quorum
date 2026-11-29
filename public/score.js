// Preliminary, deterministic merit score. Not a live AI service.
// Final = solution (0–100) × 70% + CV match (0–100) × 30%.
// Component weights are the shares of that 70 / 30 and can be changed here.
// The scorer reads the solution, the CV, and the job text only. It does not read name, age, gender, or contact details.

const MERIT_WEIGHTS = {
  solution: {
    overview: 30,
    systems: 15,
    workflow: 25
  },
  cv: {
    experience: 10,
    skills: 10,
    industry: 5,
    education: 5
  }
};

const MERIT_LABELS = {
  overview: 'Overview',
  systems: 'System used',
  workflow: 'Workflow',
  experience: 'Relevant Experience',
  skills: 'Skills Match',
  industry: 'Industry / Functional Relevance',
  education: 'Education / Qualifications'
};

const SCORE_STOP = new Set('a an the and or of to for in on at by with from as is are was were be been being this that these those it its their his her our your they them we you i not no nor but if then than so such into over under about after before between within without during per via using use used also can may will would should could each any all more most some only own same new have has had do does did other another there here when where what which who how why out up down off too very just already still across onto upon against through among both few many much than because while whilst need needs needed make making work working team teams role roles including include included people person shall must your our their its'.split(/\s+/));

function meritNormalize(text) {
  return String(text || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9+]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function meritTokens(text) {
  const seen = [];
  meritNormalize(text).split(' ').forEach((word) => {
    if (word.length >= 4 && !SCORE_STOP.has(word) && !seen.includes(word)) seen.push(word);
  });
  return seen;
}

function overlapRatio(reference, text) {
  const source = meritTokens(reference);
  if (!source.length) return 0;
  const target = meritNormalize(text);
  const hits = source.filter((word) => target.includes(word)).length;
  return hits / source.length;
}

function specificityRatio(text) {
  const raw = String(text || '');
  let hits = 0;
  if (/\d/.test(raw)) hits += 1;
  if (/\b(step|first|second|third|weekly|daily|owner|days|day)\b/i.test(raw)) hits += 1;
  if (/\b[A-Z]{2,6}\b/.test(raw)) hits += 1;
  if (raw.trim().length >= 280) hits += 1;
  return hits / 4;
}

function sectionQuality(text, reference) {
  const body = String(text || '').trim();
  if (body.length < 40) return Math.round((body.length / 40) * 20);
  const lengthScore = body.length >= 360 ? 100 : 45 + ((body.length - 40) / 320) * 55;
  const cover = overlapRatio(reference, body) * 100;
  const spec = specificityRatio(body) * 100;
  return Math.round(Math.max(0, Math.min(100, lengthScore * 0.3 + cover * 0.5 + spec * 0.2)));
}

function weightedQuality(parts, weights) {
  const keys = Object.keys(weights);
  const total = keys.reduce((sum, key) => sum + weights[key], 0);
  const raw = keys.reduce((sum, key) => sum + (Number(parts[key]) || 0) * weights[key], 0);
  return Math.round(raw / total);
}

function finalScore(solutionScore, cvScore) {
  const value = (Number(solutionScore) * 0.7) + (Number(cvScore) * 0.3);
  return Math.round(value * 10) / 10;
}

function problemReference(problem) {
  if (!problem) return '';
  if (Array.isArray(problem.parts)) return problem.parts.map((part) => `${part.label || ''} ${part.text || ''}`).join('\n');
  return [problem.background, problem.description, problem.challenges, problem.outcome, problem.instructions].filter(Boolean).join('\n');
}

function jobReference(job) {
  const jd = job.jd || {};
  return [
    job.title, job.industry, job.department, jd.overview, jd.responsibilities, jd.experience,
    jd.skills, jd.qualifications, jd.additional, problemReference(job.problem), (job.systems || []).join(' ')
  ].join('\n');
}

function experienceQuality(years, minExp, maxExp) {
  const value = Number(years);
  if (!Number.isFinite(value)) return 30;
  const min = Number(minExp) || 0;
  const max = Number(maxExp) || min;
  if (value >= min && value <= max + 2) return 100;
  const distance = value < min ? min - value : value - max;
  if (distance <= 2) return 72;
  if (distance <= 4) return 48;
  return 22;
}

function skillsQuality(candidate, job, cvText) {
  const required = (job.skillList || []).map(meritNormalize).filter(Boolean);
  if (!required.length) return 50;
  const hay = meritNormalize(`${cvText || ''} ${(candidate.skills || []).join(' ')} ${candidate.designation || ''}`);
  const hits = required.filter((skill) => hay.includes(skill)).length;
  return Math.round((hits / required.length) * 100);
}

function industryQuality(candidate, job) {
  const industry = meritNormalize(candidate.industry);
  const department = meritNormalize(candidate.department);
  const jobIndustry = meritNormalize(job.industry);
  const jobDepartment = meritNormalize(job.department);
  let score = 0;
  if (industry && jobIndustry && (industry === jobIndustry || jobIndustry.includes(industry) || industry.includes(jobIndustry))) score += 60;
  if (department && jobDepartment && (department === jobDepartment || jobDepartment.includes(department) || department.includes(jobDepartment))) score += 40;
  return score;
}

function educationQuality(cvText, qualifications) {
  const markers = ['mba', 'bachelor', 'master', 'b tech', 'btech', 'degree', 'chartered', 'engineer', 'phd', 'postgraduate', 'mbbs', 'm sc', 'msc', 'b com', 'bcom'];
  const cv = meritNormalize(cvText);
  const wanted = meritNormalize(qualifications);
  const asked = markers.filter((item) => wanted.includes(item));
  const held = markers.filter((item) => cv.includes(item));
  if (!asked.length) return held.length ? 75 : 40;
  const hits = asked.filter((item) => held.includes(item)).length;
  return Math.round(35 + (hits / asked.length) * 65);
}

function evaluateApplication(job, candidate, application) {
  const reference = jobReference(job);
  const solution = application.solution || {};
  const cvText = application.cvText || candidate.cvText || '';
  const overviewText = solution.overview || [solution.scope, solution.recommended].filter(Boolean).join('\n');
  const solutionParts = {
    overview: sectionQuality(overviewText, reference),
    systems: sectionQuality(solution.systems, `${reference}\n${(job.systems || []).join(' ')}`),
    workflow: sectionQuality(solution.workflow, reference)
  };
  const cvParts = {
    experience: experienceQuality(candidate.experienceYears, job.minExp, job.maxExp),
    skills: skillsQuality(candidate, job, cvText),
    industry: industryQuality(candidate, job),
    education: educationQuality(`${cvText}\n${candidate.education || ''}`, (job.jd && job.jd.qualifications) || '')
  };
  const solutionScore = weightedQuality(solutionParts, MERIT_WEIGHTS.solution);
  const cvScore = weightedQuality(cvParts, MERIT_WEIGHTS.cv);
  const breakdown = []
    .concat(Object.keys(MERIT_WEIGHTS.solution).map((key) => ({
      group: 'solution', key, label: MERIT_LABELS[key], weight: MERIT_WEIGHTS.solution[key], score: solutionParts[key]
    })))
    .concat(Object.keys(MERIT_WEIGHTS.cv).map((key) => ({
      group: 'cv', key, label: MERIT_LABELS[key], weight: MERIT_WEIGHTS.cv[key], score: cvParts[key]
    })));
  return {
    solutionScore,
    cvScore,
    finalScore: finalScore(solutionScore, cvScore),
    breakdown,
    method: 'Preliminary evaluation',
    note: 'Deterministic score on this computer. It is not a live AI service. The hiring manager makes the hiring decision.',
    at: application.submittedAt || application.createdAt || new Date().toISOString()
  };
}

function compareMerit(a, b) {
  const as = a.evaluation ? a.evaluation.finalScore : -1;
  const bs = b.evaluation ? b.evaluation.finalScore : -1;
  if (bs !== as) return bs - as;
  const aSol = a.evaluation ? a.evaluation.solutionScore : -1;
  const bSol = b.evaluation ? b.evaluation.solutionScore : -1;
  if (bSol !== aSol) return bSol - aSol;
  return String(a.submittedAt || a.createdAt || '').localeCompare(String(b.submittedAt || b.createdAt || ''));
}

function rankForJob(applications) {
  const list = (applications || []).filter((item) => item.status !== 'draft');
  const evaluated = list.filter((item) => item.evaluation).slice().sort(compareMerit);
  const pending = list.filter((item) => !item.evaluation);
  return {
    evaluated: evaluated.map((item, index) => ({ ...item, rank: index + 1, totalEvaluated: evaluated.length })),
    pending
  };
}

function attachEvaluations(db) {
  let changed = false;
  db.applications.forEach((application) => {
    if (application.status === 'draft' || application.holdEvaluation || application.evaluation) return;
    const job = db.jobs.find((item) => item.id === application.jobId);
    const candidate = db.users.find((item) => item.id === application.candidateId);
    if (!job || !candidate) return;
    application.evaluation = evaluateApplication(job, candidate, application);
    changed = true;
  });
  return changed;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    MERIT_WEIGHTS, finalScore, evaluateApplication, rankForJob, attachEvaluations, compareMerit
  };
}
