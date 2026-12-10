const PROFILE_FIELDS = [
  ['full_name', 'Full name'],
  ['phone', 'Phone number'],
  ['date_of_birth', 'Date of birth'],
  ['gender', 'Gender'],
  ['blood_group', 'Blood group'],
  ['address', 'Address'],
  ['city', 'City'],
  ['emergency_contact_name', 'Emergency contact name'],
  ['emergency_contact_phone', 'Emergency contact phone'],
];

export function getProfileCompletion(profile = {}) {
  const missingFields = PROFILE_FIELDS
    .filter(([key]) => !String(profile[key] ?? '').trim())
    .map(([, label]) => label);
  const total = PROFILE_FIELDS.length;
  const completed = total - missingFields.length;
  return {
    completed,
    total,
    percentage: Math.round((completed / total) * 100),
    missingFields,
  };
}
