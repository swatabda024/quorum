function clean(value, max) {
  return String(value || '').replace(/\u0000/g, '').trim().slice(0, max);
}

function usernameOk(username) {
  return /^[a-z0-9][a-z0-9._-]{2,31}$/.test(username);
}

function emailOk(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 120;
}

function phoneOk(phone) {
  const digits = String(phone).replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15;
}

function validateRegistration(input, role) {
  const value = {
    role,
    name: clean(input.name, 80),
    email: clean(input.email, 120).toLowerCase(),
    phone: clean(input.phone, 20),
    department: clean(input.department, 80),
    username: clean(input.username, 32).toLowerCase(),
    password: String(input.password || ''),
    confirm: String(input.confirm || '')
  };
  if (role !== 'candidate' && role !== 'manager') return { error: 'role' };
  if (!value.name || value.name.length < 2 || !value.email || !value.phone || !value.username || !value.password) {
    return { error: 'missing' };
  }
  if (role === 'manager' && value.department.length < 2) return { error: 'missing' };
  if (!usernameOk(value.username)) return { error: 'username' };
  if (!emailOk(value.email)) return { error: 'email' };
  if (!phoneOk(value.phone)) return { error: 'phone' };
  if (value.password.length < 6 || value.password.length > 200) return { error: 'short' };
  if (value.password !== value.confirm) return { error: 'mismatch' };
  return { value };
}

function validateJob(input) {
  const value = {
    title: clean(input.title, 140),
    description: clean(input.description, 8000),
    problem: clean(input.problem, 8000)
  };
  if (value.title.length < 3 || value.description.length < 40 || value.problem.length < 40) return { error: 'job' };
  return { value };
}

function validateBrd(input) {
  const value = {
    objective: clean(input.objective, 8000),
    scope: clean(input.scope, 8000),
    departments: clean(input.departments, 8000),
    rbiReference: clean(input.rbiReference, 8000),
    workflow: clean(input.workflow, 8000)
  };
  const short = Object.values(value).some((section) => section.length < 20);
  if (short) return { error: 'sections' };
  return { value };
}

module.exports = { validateRegistration, validateJob, validateBrd, clean };
