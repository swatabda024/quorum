const { SEED } = require('../public/seed.js');
const { finalScore, attachEvaluations, rankForJob } = require('../public/score.js');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const examples = [
  [92, 80, 88.4],
  [85, 95, 88],
  [90, 75, 85.5],
  [78, 95, 83.1]
];
examples.forEach(([solution, cv, expected]) => {
  const got = finalScore(solution, cv);
  assert(got === expected, `finalScore(${solution}, ${cv}) = ${got}, expected ${expected}`);
});
const order = examples.map(([solution, cv]) => finalScore(solution, cv));
const sorted = order.slice().sort((a, b) => b - a);
assert(JSON.stringify(order) === JSON.stringify(sorted), `example order ${order}`);

const db = JSON.parse(JSON.stringify(SEED));
assert(db.users.filter((user) => user.role === 'candidate').length >= 20, 'candidates');
assert(db.users.filter((user) => user.role === 'manager').length >= 3, 'managers');
assert(db.jobs.length >= 8, 'jobs');
assert(db.applications.length >= 40, 'applications');
assert(db.jobs.every((job) => db.applications.filter((item) => item.jobId === job.id).length >= 99), 'about 100 applications per job');
assert(db.jobs.every((job) => job.jd && job.jd.overview && job.problem && job.problem.description), 'jd and problem');
assert(new Set(db.applications.map((item) => item.publicId)).size === db.applications.length, 'unique application ids');
db.applications.forEach((item) => {
  assert(db.jobs.some((job) => job.id === item.jobId), `job ${item.jobId}`);
  assert(db.users.some((user) => user.id === item.candidateId), `candidate ${item.candidateId}`);
});

attachEvaluations(db);
const lending = db.applications.filter((item) => item.jobId === 'job-lending');
const ranked = rankForJob(lending);
assert(ranked.evaluated.length >= 3, 'evaluated lending');
assert(ranked.evaluated.every((item, index) => index === 0 || item.evaluation.finalScore <= ranked.evaluated[index - 1].evaluation.finalScore), 'descending');
const top = ranked.evaluated.slice(0, 3).map((item) => {
  const user = db.users.find((person) => person.id === item.candidateId);
  return `${item.rank}:${user.username}:${item.evaluation.finalScore}`;
});
assert(ranked.evaluated[0].candidateId === 'u-arjun', `arjun should lead lending, got ${top.join(', ')}`);
const pending = db.applications.filter((item) => item.holdEvaluation && item.status !== 'draft');
assert(pending.length >= 1 && pending.every((item) => !item.evaluation), 'pending stay unevaluated');
console.log(top.join(' | '));
console.log('Merit checks passed.');
