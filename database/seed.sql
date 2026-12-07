-- MediRescue Sample Development Data
-- Note: All hospitals, doctors, schedules, and patient records below are sample development data.

-- 1. Users (passwords hashed with bcryptjs)
INSERT INTO users (full_name, email, password_hash, phone, role)
VALUES
  ('MediRescue System Admin', 'admin@medirescue.dev', '$2a$10$KCVUF4t7jHUZrxlb3HWmDeWC2hXLvTC3S83ady1Ummuaa6CYNZT7u', '+91-9800000001', 'admin'),
  ('Dr. Aarav Sharma', 'aarav.sharma@medirescue.dev', '$2a$10$85/17NS6nOybtSLFoJlbm.s9LgVIpgyJCVT0CiveE8Ve5my3zjY5q', '+91-9800000101', 'doctor'),
  ('Dr. Priya Nair', 'priya.nair@medirescue.dev', '$2a$10$85/17NS6nOybtSLFoJlbm.s9LgVIpgyJCVT0CiveE8Ve5my3zjY5q', '+91-9800000102', 'doctor'),
  ('Ananya Verma', 'ananya.verma@medirescue.dev', '$2a$10$BIvYGrzDN59KmxFLNMWDXO6JDksQksWPRWbMNnulSXayAXecCVWVS', '+91-9800000201', 'patient'),
  ('Rohan Kulkarni', 'rohan.kulkarni@medirescue.dev', '$2a$10$BIvYGrzDN59KmxFLNMWDXO6JDksQksWPRWbMNnulSXayAXecCVWVS', '+91-9800000202', 'patient')
ON CONFLICT (email) DO NOTHING;

-- 2. Patients
INSERT INTO patients (user_id, date_of_birth, gender, blood_group, address, city, emergency_contact_name, emergency_contact_phone, allergies, medical_notes)
SELECT id, '1996-04-15', 'Female', 'O+', '42 Lakeview Residency, Indiranagar', 'Bengaluru', 'Suresh Verma', '+91-9800000901', 'Penicillin', 'Sample patient profile for development testing.'
FROM users WHERE email = 'ananya.verma@medirescue.dev'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO patients (user_id, date_of_birth, gender, blood_group, address, city, emergency_contact_name, emergency_contact_phone, allergies, medical_notes)
SELECT id, '1991-09-22', 'Male', 'B+', '18 Shivaji Nagar Road', 'Pune', 'Meera Kulkarni', '+91-9800000902', 'None reported', 'Sample patient profile for development testing.'
FROM users WHERE email = 'rohan.kulkarni@medirescue.dev'
ON CONFLICT (user_id) DO NOTHING;

-- 3. Sample Hospitals (Fictional sample records for development)
INSERT INTO hospitals (name, slug, description, address, city, state, pincode, phone, emergency_phone, email, image_url, facilities, bed_capacity, emergency_available, opening_hours, rating)
VALUES
  (
    'Sunrise Care Medical Center',
    'sunrise-care-medical-center',
    'A sample multi-specialty tertiary care facility featuring cardiology, orthopedics, emergency trauma care, and modern diagnostic imaging.',
    '120 Healthcare Avenue, Indiranagar',
    'Bengaluru',
    'Karnataka',
    '560038',
    '+91-80-4100-1001',
    '+91-80-4100-1112',
    'care@sunrisemedical-sample.dev',
    '/images/hospital-1.svg',
    ARRAY['24/7 Emergency', 'ICU', 'Cardiology', 'MRI & CT Scan', 'Pharmacy', 'Ambulance'],
    220,
    TRUE,
    '24/7 Emergency & OPD (08:00 - 21:00)',
    4.8
  ),
  (
    'GreenValley Multi-Specialty Hospital',
    'greenvalley-multi-specialty-hospital',
    'Sample regional hospital offering pediatrics, general medicine, obstetrics, pathology lab services, and outpatient surgical care.',
    '45 Parkside Boulevard, Banjara Hills',
    'Hyderabad',
    'Telangana',
    '500034',
    '+91-40-2300-2002',
    '+91-40-2300-2112',
    'info@greenvalley-sample.dev',
    '/images/hospital-2.svg',
    ARRAY['24/7 Emergency', 'NICU', 'Pediatrics', 'Pathology Lab', 'Blood Bank', 'Pharmacy'],
    180,
    TRUE,
    '24/7 Emergency & OPD (09:00 - 20:00)',
    4.7
  ),
  (
    'MetroCare Heart & Trauma Institute',
    'metrocare-heart-trauma-institute',
    'Sample cardiac and trauma care center with intensive coronary care units, orthopedic trauma bays, and rehabilitation support.',
    '78 Ring Road, Sector 14',
    'Pune',
    'Maharashtra',
    '411001',
    '+91-20-6600-3003',
    '+91-20-6600-3112',
    'contact@metrocare-sample.dev',
    '/images/hospital-3.svg',
    ARRAY['24/7 Emergency', 'ICU', 'Cardiac Cath Lab', 'Trauma Center', 'Ambulance', 'MRI & CT Scan'],
    260,
    TRUE,
    '24/7 Cardiac & Trauma Care',
    4.9
  ),
  (
    'RiverView General & Maternity Clinic',
    'riverview-general-maternity-clinic',
    'Sample community healthcare center focused on family medicine, women''s health, preventive diagnostics, and immunization clinics.',
    '14 Riverside Enclave, Adyar',
    'Chennai',
    'Tamil Nadu',
    '600020',
    '+91-44-2400-4004',
    '+91-44-2400-4112',
    'desk@riverview-sample.dev',
    '/images/hospital-4.svg',
    ARRAY['Maternity Care', 'Pediatrics', 'Pathology Lab', 'Pharmacy', 'Dialysis'],
    110,
    FALSE,
    'Mon-Sat: 08:00 - 21:00',
    4.6
  ),
  (
    'Horizon Neuro & Spine Hospital',
    'horizon-neuro-spine-hospital',
    'Sample neurology, neurosurgery, and physiotherapy hospital providing outpatient consultations and inpatient recovery wards.',
    '92 Central Link Road, Saket',
    'New Delhi',
    'Delhi',
    '110017',
    '+91-11-4500-5005',
    '+91-11-4500-5112',
    'neuro@horizon-sample.dev',
    '/images/hospital-5.svg',
    ARRAY['24/7 Emergency', 'ICU', 'Neurology', 'Physiotherapy', 'MRI & CT Scan'],
    150,
    TRUE,
    '24/7 Emergency & OPD (09:00 - 19:00)',
    4.7
  ),
  (
    'Coastal Care Diagnostic & General Hospital',
    'coastal-care-general-hospital',
    'Sample coastal general hospital offering internal medicine, dermatology, ENT, and emergency stabilization services.',
    '210 Marine Drive Extension',
    'Kochi',
    'Kerala',
    '682011',
    '+91-484-270-6006',
    '+91-484-270-6112',
    'hello@coastalcare-sample.dev',
    '/images/hospital-6.svg',
    ARRAY['24/7 Emergency', 'Pathology Lab', 'Pharmacy', 'Ambulance', 'Dialysis'],
    130,
    TRUE,
    '24/7 Emergency & OPD (08:30 - 20:30)',
    4.5
  )
ON CONFLICT (slug) DO NOTHING;

-- 4. Sample Doctors
INSERT INTO doctors (user_id, hospital_id, full_name, email, phone, specialization, qualifications, experience_years, consultation_fee, bio, image_url, rating, is_available)
VALUES
  (
    (SELECT id FROM users WHERE email = 'aarav.sharma@medirescue.dev'),
    (SELECT id FROM hospitals WHERE slug = 'sunrise-care-medical-center'),
    'Dr. Aarav Sharma',
    'aarav.sharma@medirescue.dev',
    '+91-9800000101',
    'Cardiology',
    'MBBS, MD (Internal Medicine), DM (Cardiology)',
    14,
    900.00,
    'Senior interventional cardiologist specializing in preventive heart care, hypertension management, and non-invasive cardiac diagnostics.',
    '/images/doctor-1.svg',
    4.9,
    TRUE
  ),
  (
    (SELECT id FROM users WHERE email = 'priya.nair@medirescue.dev'),
    (SELECT id FROM hospitals WHERE slug = 'greenvalley-multi-specialty-hospital'),
    'Dr. Priya Nair',
    'priya.nair@medirescue.dev',
    '+91-9800000102',
    'Pediatrics',
    'MBBS, MD (Pediatrics), Fellowship in Neonatology',
    11,
    650.00,
    'Pediatric specialist focused on child immunization schedules, developmental milestones, and acute pediatric care.',
    '/images/doctor-2.svg',
    4.8,
    TRUE
  ),
  (
    NULL,
    (SELECT id FROM hospitals WHERE slug = 'metrocare-heart-trauma-institute'),
    'Dr. Vikramaditya Rao',
    'vikram.rao@medirescue.dev',
    '+91-9800000103',
    'Orthopedics',
    'MBBS, MS (Orthopedics), Fellowship in Trauma Surgery',
    16,
    850.00,
    'Orthopedic and joint care specialist handling sports injuries, fracture rehabilitation, and spine alignment.',
    '/images/doctor-3.svg',
    4.8,
    TRUE
  ),
  (
    NULL,
    (SELECT id FROM hospitals WHERE slug = 'horizon-neuro-spine-hospital'),
    'Dr. Meenakshi Iyer',
    'meenakshi.iyer@medirescue.dev',
    '+91-9800000104',
    'Neurology',
    'MBBS, MD (Medicine), DM (Neurology)',
    12,
    1000.00,
    'Consultant neurologist treating migraine disorders, stroke recovery, and peripheral nerve conditions.',
    '/images/doctor-4.svg',
    4.9,
    TRUE
  ),
  (
    NULL,
    (SELECT id FROM hospitals WHERE slug = 'riverview-general-maternity-clinic'),
    'Dr. Kavita Deshmukh',
    'kavita.deshmukh@medirescue.dev',
    '+91-9800000105',
    'Gynecology',
    'MBBS, MS (Obstetrics & Gynecology)',
    10,
    700.00,
    'Obstetrician and gynecologist providing prenatal care, preventive screenings, and maternal wellness support.',
    '/images/doctor-5.svg',
    4.7,
    TRUE
  ),
  (
    NULL,
    (SELECT id FROM hospitals WHERE slug = 'coastal-care-general-hospital'),
    'Dr. Arjun Menon',
    'arjun.menon@medirescue.dev',
    '+91-9800000106',
    'General Medicine',
    'MBBS, MD (General Medicine)',
    9,
    500.00,
    'Primary care physician managing seasonal infections, diabetes care, thyroid screening, and chronic disease follow-ups.',
    '/images/doctor-6.svg',
    4.6,
    TRUE
  ),
  (
    NULL,
    (SELECT id FROM hospitals WHERE slug = 'sunrise-care-medical-center'),
    'Dr. Sneha Kapoor',
    'sneha.kapoor@medirescue.dev',
    '+91-9800000107',
    'Dermatology',
    'MBBS, MD (Dermatology, Venereology & Leprology)',
    8,
    600.00,
    'Clinical dermatologist treating skin allergies, eczema, pediatric rashes, and evidence-based skin care.',
    '/images/doctor-7.svg',
    4.7,
    TRUE
  ),
  (
    NULL,
    (SELECT id FROM hospitals WHERE slug = 'metrocare-heart-trauma-institute'),
    'Dr. Siddharth Bose',
    'siddharth.bose@medirescue.dev',
    '+91-9800000108',
    'Emergency Medicine',
    'MBBS, MD (Emergency Medicine)',
    13,
    750.00,
    'Emergency physician experienced in rapid triage, acute stabilization, and post-trauma follow-up planning.',
    '/images/doctor-8.svg',
    4.8,
    TRUE
  )
ON CONFLICT (email) DO NOTHING;

-- 5. Sample Doctor Availability (Monday=1 through Saturday=6)
INSERT INTO doctor_availability (doctor_id, day_of_week, start_time, end_time, slot_duration_minutes)
SELECT d.id, day_num, '09:30'::TIME, '13:00'::TIME, 30
FROM doctors d
CROSS JOIN generate_series(1, 6) AS day_num
ON CONFLICT (doctor_id, day_of_week, start_time) DO NOTHING;

INSERT INTO doctor_availability (doctor_id, day_of_week, start_time, end_time, slot_duration_minutes)
SELECT d.id, day_num, '16:00'::TIME, '19:00'::TIME, 30
FROM doctors d
CROSS JOIN generate_series(1, 5) AS day_num
ON CONFLICT (doctor_id, day_of_week, start_time) DO NOTHING;

-- 6. Sample Appointments
INSERT INTO appointments (patient_id, doctor_id, hospital_id, appointment_date, time_slot, patient_name, patient_phone, patient_email, reason, status, notes)
SELECT
  p.id,
  d.id,
  d.hospital_id,
  CURRENT_DATE + INTERVAL '2 days',
  '10:00',
  u.full_name,
  u.phone,
  u.email,
  'Routine cardiac wellness checkup and ECG review',
  'confirmed',
  'Sample upcoming appointment'
FROM patients p
JOIN users u ON u.id = p.user_id
JOIN doctors d ON d.email = 'aarav.sharma@medirescue.dev'
WHERE u.email = 'ananya.verma@medirescue.dev'
AND NOT EXISTS (
  SELECT 1 FROM appointments a
  WHERE a.doctor_id = d.id AND a.appointment_date = (CURRENT_DATE + INTERVAL '2 days')::DATE AND a.time_slot = '10:00'
);

INSERT INTO appointments (patient_id, doctor_id, hospital_id, appointment_date, time_slot, patient_name, patient_phone, patient_email, reason, status, notes)
SELECT
  p.id,
  d.id,
  d.hospital_id,
  CURRENT_DATE - INTERVAL '5 days',
  '11:30',
  u.full_name,
  u.phone,
  u.email,
  'Annual general health consultation',
  'completed',
  'Vitals normal; advised routine hydration and follow-up in 6 months.'
FROM patients p
JOIN users u ON u.id = p.user_id
JOIN doctors d ON d.email = 'arjun.menon@medirescue.dev'
WHERE u.email = 'ananya.verma@medirescue.dev'
AND NOT EXISTS (
  SELECT 1 FROM appointments a
  WHERE a.doctor_id = d.id AND a.appointment_date = (CURRENT_DATE - INTERVAL '5 days')::DATE AND a.time_slot = '11:30'
);
