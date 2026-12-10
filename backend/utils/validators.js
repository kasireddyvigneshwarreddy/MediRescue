const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d][\d\s-]{7,20}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

export function isValidPhone(phone) {
  return typeof phone === 'string' && PHONE_REGEX.test(phone.trim());
}

export function isStrongPassword(password) {
  if (typeof password !== 'string' || password.length < 8) return false;
  const hasLetter = /[A-Za-z]/.test(password);
  const hasNumber = /\d/.test(password);
  return hasLetter && hasNumber;
}

export function isValidIsoDate(dateStr) {
  if (typeof dateStr !== 'string' || !DATE_REGEX.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(dateStr);
}

export function isFutureOrTodayDate(dateStr) {
  if (!isValidIsoDate(dateStr)) return false;
  const today = new Date();
  const todayIso = today.toISOString().slice(0, 10);
  return dateStr >= todayIso;
}

export function parsePositiveInt(value) {
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function normalizeFacilities(input) {
  if (Array.isArray(input)) {
    return input.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof input === 'string') {
    return input
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

const ALLOWED_GENDERS = new Set(['male', 'female', 'other', 'prefer not to say']);
const ALLOWED_BLOOD_GROUPS = new Set(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']);

export function getPatientProfileValidationError(payload = {}) {
  const textFields = [
    ['fullName', 120],
    ['city', 80],
    ['address', 500],
    ['emergencyContactName', 120],
    ['allergies', 2000],
    ['medicalNotes', 4000],
  ];

  for (const [field, maxLength] of textFields) {
    if (payload[field] != null && String(payload[field]).trim().length > maxLength) {
      return `${field} must be ${maxLength} characters or fewer.`;
    }
  }

  if (payload.fullName != null && String(payload.fullName).trim().length < 2) {
    return 'Full name must contain at least 2 characters.';
  }
  if (payload.phone && !isValidPhone(payload.phone)) return 'Please enter a valid phone number.';
  if (payload.emergencyContactPhone && !isValidPhone(payload.emergencyContactPhone)) {
    return 'Please enter a valid emergency contact phone number.';
  }
  if (payload.dateOfBirth) {
    if (!isValidIsoDate(payload.dateOfBirth)) return 'Date of birth must use YYYY-MM-DD format.';
    if (payload.dateOfBirth > new Date().toISOString().slice(0, 10)) return 'Date of birth cannot be in the future.';
  }
  if (payload.gender && !ALLOWED_GENDERS.has(String(payload.gender).toLowerCase())) {
    return 'Please select a valid gender option.';
  }
  if (payload.bloodGroup && !ALLOWED_BLOOD_GROUPS.has(String(payload.bloodGroup).toUpperCase())) {
    return 'Please select a valid blood group.';
  }
  return null;
}
