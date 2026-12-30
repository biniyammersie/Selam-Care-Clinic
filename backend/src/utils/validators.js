export function sanitizeString(val) {
  if (typeof val !== 'string') return '';
  return val.trim().replace(/[<>]/g, '');
}

export function isValidEmail(email) {
  return /^\S+@\S+\.\S+$/.test(String(email || '').trim());
}

export function isPositiveNumber(n) {
  return typeof Number(n) === 'number' && !Number.isNaN(Number(n)) && Number(n) > 0;
}
