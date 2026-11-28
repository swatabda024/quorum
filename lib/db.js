const fs = require('fs');
const path = require('path');
const { applySeed } = require('./seed');

const ROOT = path.join(__dirname, '..');
const DATA_DIR = process.env.TALENT_DATA_DIR
  ? path.resolve(process.env.TALENT_DATA_DIR)
  : path.join(ROOT, 'data');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const DB_PATH = path.join(DATA_DIR, 'db.json');

let db = null;
let writing = Promise.resolve();

function empty() {
  return { users: [], jobs: [], applications: [], sessions: [] };
}

function load() {
  if (db) return db;
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    db = empty();
    applySeed(db, UPLOAD_DIR);
    save();
  } else {
    db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    db.users ||= [];
    db.jobs ||= [];
    db.applications ||= [];
    db.sessions ||= [];
  }
  return db;
}

function save() {
  const snapshot = JSON.stringify(db, null, 2);
  writing = writing.then(() => {
    const tmp = `${DB_PATH}.tmp`;
    fs.writeFileSync(tmp, snapshot);
    fs.renameSync(tmp, DB_PATH);
  });
  return writing;
}

module.exports = { load, save, DATA_DIR, UPLOAD_DIR, DB_PATH, ROOT };
