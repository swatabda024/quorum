const fs = require('fs');
const path = require('path');
const { hashPassword, newId } = require('./password');
const { DEMO_ADMIN, DEMO_MANAGER, DEMO_JOB, DEMO_PEOPLE } = require('./demo-data');

function userRecord(person, at) {
  return {
    id: newId(),
    role: person.role,
    username: person.username,
    passwordHash: hashPassword(person.password),
    name: person.name,
    email: person.email,
    phone: person.phone,
    department: person.department || '',
    createdAt: new Date(at).toISOString()
  };
}

function applySeed(db, uploadDir) {
  if (db.users.length) return;
  const start = Date.parse('2026-11-20T04:30:00.000Z');
  const admin = userRecord(DEMO_ADMIN, start);
  const manager = userRecord(DEMO_MANAGER, start + 1000);
  db.users.push(admin, manager);

  const job = {
    id: newId(),
    managerId: manager.id,
    title: DEMO_JOB.title,
    description: DEMO_JOB.description,
    problem: DEMO_JOB.problem,
    createdAt: new Date(start + 60 * 60 * 1000).toISOString()
  };
  db.jobs.push(job);

  DEMO_PEOPLE.forEach((person, index) => {
    const candidate = userRecord(person, start + (index + 2) * 1000);
    db.users.push(candidate);
    const applicationId = newId();
    const stored = `${applicationId}-${person.cvFileName}`;
    fs.writeFileSync(path.join(uploadDir, stored), person.cvText, 'utf8');
    db.applications.push({
      id: applicationId,
      jobId: job.id,
      candidateId: candidate.id,
      cvText: person.cvText,
      cvFileName: person.cvFileName,
      cvStoredName: stored,
      brd: person.brd,
      createdAt: new Date(start + (index + 2) * 60 * 60 * 1000).toISOString()
    });
  });
}

module.exports = { applySeed };
