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

export function getDoctorProfileValidationError(payload = {}, { partial = false } = {}) {
  const required = ['hospitalId', 'fullName', 'email', 'specialization', 'qualifications'];
  if (!partial) {
    for (const field of required) {
      if (payload[field] == null || String(payload[field]).trim() === '') return `${field} is required.`;
    }
  }
  if (payload.hospitalId !== undefined && !parsePositiveInt(payload.hospitalId)) return 'Please select a valid hospital.';
  if (payload.fullName !== undefined && (String(payload.fullName).trim().length < 2 || String(payload.fullName).trim().length > 120)) return 'Doctor name must contain between 2 and 120 characters.';
  if (payload.email !== undefined && !isValidEmail(payload.email)) return 'Please enter a valid doctor email address.';
  if (payload.phone && !isValidPhone(payload.phone)) return 'Please enter a valid doctor phone number.';
  if (payload.specialization !== undefined && (String(payload.specialization).trim().length < 2 || String(payload.specialization).trim().length > 100)) return 'Specialization must contain between 2 and 100 characters.';
  if (payload.qualifications !== undefined && (String(payload.qualifications).trim().length < 2 || String(payload.qualifications).trim().length > 200)) return 'Qualifications must contain between 2 and 200 characters.';
  if (payload.experienceYears !== undefined) {
    const years = Number(payload.experienceYears);
    if (!Number.isInteger(years) || years < 0 || years > 70) return 'Experience must be a whole number between 0 and 70 years.';
  }
  if (payload.consultationFee !== undefined) {
    const fee = Number(payload.consultationFee);
    if (!Number.isFinite(fee) || fee < 0 || fee > 100000) return 'Consultation fee must be between 0 and 100000.';
  }
  if (payload.bio !== undefined && String(payload.bio).length > 3000) return 'Doctor bio must be 3000 characters or fewer.';
  return null;
}

export function getHospitalProfileValidationError(payload = {}, { partial = false } = {}) {
  const required = ['name', 'description', 'address', 'city', 'state', 'phone'];
  if (!partial) {
    for (const field of required) {
      if (payload[field] == null || String(payload[field]).trim() === '') return `${field} is required.`;
    }
  }
  const limits = { name: 180, description: 3000, address: 500, city: 80, state: 80, pincode: 15, openingHours: 120 };
  for (const [field, limit] of Object.entries(limits)) {
    if (payload[field] != null && String(payload[field]).trim().length > limit) return `${field} must be ${limit} characters or fewer.`;
  }
  for (const field of ['name', 'city', 'state']) {
    if (payload[field] !== undefined && String(payload[field]).trim().length < 2) return `${field} must contain at least 2 characters.`;
  }
  if (payload.phone && !isValidPhone(payload.phone)) return 'Please enter a valid hospital phone number.';
  if (payload.emergencyPhone && !isValidPhone(payload.emergencyPhone)) return 'Please enter a valid emergency phone number.';
  if (payload.email && !isValidEmail(payload.email)) return 'Please enter a valid hospital email address.';
  if (payload.pincode && !/^[A-Za-z0-9 -]{3,15}$/.test(String(payload.pincode).trim())) return 'Please enter a valid postal code.';
  if (payload.bedCapacity !== undefined) {
    const capacity = Number(payload.bedCapacity);
    if (!Number.isInteger(capacity) || capacity < 0 || capacity > 100000) return 'Bed capacity must be a whole number between 0 and 100000.';
  }
  if (payload.rating !== undefined) {
    const rating = Number(payload.rating);
    if (!Number.isFinite(rating) || rating < 0 || rating > 5) return 'Hospital rating must be between 0 and 5.';
  }
  if (payload.facilities !== undefined) {
    const facilities = normalizeFacilities(payload.facilities);
    if (facilities.length > 50 || facilities.some((facility) => facility.length > 80)) return 'Provide at most 50 facilities, each 80 characters or fewer.';
  }
  return null;
}

export function isValidTimeSlot(value) {
  return typeof value === 'string' && /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(value.trim());
}

export function getAppointmentReasonValidationError(reason) {
  if (typeof reason !== 'string' || reason.trim().length < 5) return 'Please briefly describe the reason for your visit.';
  if (reason.trim().length > 1000) return 'Appointment reason must be 1000 characters or fewer.';
  return null;
}
