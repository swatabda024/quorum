const { load, save } = require('./db');
const { newId } = require('./password');

const COOKIE = 'td_session';
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function parseCookies(req) {
  const out = {};
  String(req.headers.cookie || '').split(';').forEach((part) => {
    const index = part.indexOf('=');
    if (index === -1) return;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    try {
      out[key] = decodeURIComponent(value);
    } catch {
      out[key] = value;
    }
  });
  return out;
}

function createSession(userId) {
  const db = load();
  const session = {
    id: newId(),
    userId,
    expiresAt: Date.now() + WEEK_MS
  };
  db.sessions.push(session);
  save();
  return session.id;
}

function destroySession(sessionId) {
  if (!sessionId) return;
  const db = load();
  db.sessions = db.sessions.filter((session) => session.id !== sessionId);
  save();
}

function currentUser(req) {
  const sessionId = parseCookies(req)[COOKIE];
  if (!sessionId) return null;
  const db = load();
  const now = Date.now();
  const session = db.sessions.find((item) => item.id === sessionId && item.expiresAt > now);
  if (!session) return null;
  return db.users.find((user) => user.id === session.userId) || null;
}

function sessionCookie(sessionId) {
  return `${COOKIE}=${encodeURIComponent(sessionId)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${WEEK_MS / 1000}`;
}

function clearCookie() {
  return `${COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`;
}

function sessionIdFrom(req) {
  return parseCookies(req)[COOKIE] || '';
}

module.exports = {
  createSession,
  destroySession,
  currentUser,
  sessionCookie,
  clearCookie,
  sessionIdFrom
};
