// Front-end-only accounts. This keeps plain passwords out of localStorage, but it is
// NOT real security: anyone with access to the browser can edit the stored data.
// Real authentication belongs on a server.

const toHex = (buffer) => [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');

export const newSalt = () => toHex(crypto.getRandomValues(new Uint8Array(16)));

export async function hashPassword(password, salt) {
  if (!crypto.subtle) throw new Error('Open the app on localhost or HTTPS to use passwords.');
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 100000 }, key, 256);
  return toHex(bits);
}

export const passwordChecks = (password) => [
  { label: '8 or more characters', ok: password.length >= 8 },
  { label: 'A letter', ok: /[a-z]/i.test(password) },
  { label: 'A number', ok: /\d/.test(password) },
];

export const strongEnough = (password) => passwordChecks(password).every((c) => c.ok);

export const normaliseEmail = (email) => email.trim().toLowerCase();

export function accountErrors({ name, email, password, confirm }, takenEmails) {
  const errors = {};
  if (name.trim().length < 2) errors.name = 'Enter your full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Enter a valid email address.';
  else if (takenEmails.includes(normaliseEmail(email))) errors.email = 'An account with this email already exists.';
  const missing = passwordChecks(password).filter((c) => !c.ok).map((c) => c.label.toLowerCase());
  if (missing.length) errors.password = `Password still needs: ${missing.join(', ')}.`;
  if (password !== confirm) errors.confirm = 'Passwords do not match.';
  return errors;
}
