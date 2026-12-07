import { before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Configure test environment before importing app/env
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_only_jwt_secret_for_automated_suite_12345';

const { default: app } = await import('../../backend/app.js');
const { setPool } = await import('../../backend/config/db.js');

function createMockPool() {
  let samplePasswordHash = '';

  const hospitals = [
    {
      id: 1,
      name: 'Sunrise Care Medical Center',
      slug: 'sunrise-care-medical-center',
      description: 'Sample hospital',
      address: '120 Healthcare Avenue',
      city: 'Bengaluru',
      state: 'Karnataka',
      phone: '+91-80-4100-1001',
      facilities: ['24/7 Emergency', 'ICU'],
      bed_capacity: 220,
      emergency_available: true,
      is_active: true,
      doctor_count: 1,
    },
  ];

  const doctors = [
    {
      id: 1,
      user_id: 2,
      hospital_id: 1,
      full_name: 'Dr. Aarav Sharma',
      email: 'aarav.sharma@medirescue.dev',
      specialization: 'Cardiology',
      qualifications: 'MBBS, DM',
      experience_years: 14,
      consultation_fee: 900,
      image_url: '/images/doctor-1.svg',
      rating: 4.9,
      is_available: true,
      hospital_name: 'Sunrise Care Medical Center',
      hospital_city: 'Bengaluru',
      hospital_address: '120 Healthcare Avenue',
    },
  ];

  const bookedSlots = ['10:00'];

  const mockQuery = async (sql, params = []) => {
    const normalized = sql.replace(/\s+/g, ' ').trim();

    if (normalized.startsWith('SELECT NOW()')) {
      return { rows: [{ server_time: new Date().toISOString() }] };
    }
    if (normalized.includes('FROM users WHERE LOWER(email)')) {
      const email = String(params[0]).toLowerCase();
      if (email === 'ananya@test.dev') {
        return {
          rows: [
            {
              id: 10,
              full_name: 'Ananya Verma',
              email: 'ananya@test.dev',
              password_hash: samplePasswordHash,
              phone: '+91-9800000201',
              role: 'patient',
              is_active: true,
            },
          ],
        };
      }
      return { rows: [] };
    }
    if (normalized.includes('INSERT INTO users')) {
      return {
        rows: [
          {
            id: 11,
            full_name: params[0],
            email: String(params[1]).toLowerCase(),
            phone: params[3],
            role: params[4],
            is_active: true,
            created_at: new Date().toISOString(),
          },
        ],
      };
    }
    if (normalized.includes('INSERT INTO patients')) {
      return { rows: [{ id: 101, user_id: params[0] }] };
    }
    if (normalized.includes('FROM hospitals h') && normalized.includes('WHERE h.id = $1')) {
      const h = hospitals.find((item) => item.id === Number(params[0]));
      return { rows: h ? [h] : [] };
    }
    if (normalized.includes('FROM hospitals h')) {
      return { rows: hospitals };
    }
    if (normalized.includes('FROM doctors d') && normalized.includes('WHERE d.id = $1')) {
      const d = doctors.find((item) => item.id === Number(params[0]));
      return { rows: d ? [d] : [] };
    }
    if (normalized.includes('FROM doctors d')) {
      return { rows: doctors };
    }
    if (normalized.includes('FROM doctor_availability')) {
      return {
        rows: [
          {
            id: 1,
            doctor_id: 1,
            day_of_week: 1,
            start_time: '09:30:00',
            end_time: '11:30:00',
            slot_duration_minutes: 30,
            is_active: true,
          },
        ],
      };
    }
    if (normalized.includes('SELECT time_slot FROM appointments')) {
      return { rows: bookedSlots.map((slot) => ({ time_slot: slot })) };
    }
    if (normalized.includes('FROM patients p JOIN users u') && normalized.includes('WHERE p.user_id = $1')) {
      return { rows: [{ id: 101, user_id: params[0], full_name: 'Ananya Verma', email: 'ananya@test.dev', role: 'patient' }] };
    }
    if (normalized.includes('INSERT INTO appointments')) {
      bookedSlots.push(params[4]);
      return { rows: [{ id: 501 }] };
    }
    if (normalized.includes('FROM appointments a') && normalized.includes('WHERE a.id = $1')) {
      return {
        rows: [
          {
            id: 501,
            patient_id: 101,
            doctor_id: 1,
            hospital_id: 1,
            appointment_date: '2026-12-28',
            time_slot: '10:30',
            patient_name: 'Ananya Verma',
            status: 'confirmed',
            doctor_name: 'Dr. Aarav Sharma',
            hospital_name: 'Sunrise Care Medical Center',
            patient_user_id: 10,
          },
        ],
      };
    }
    if (normalized.includes('INSERT INTO contact_messages')) {
      return { rows: [{ id: 1, name: params[0], email: params[1], subject: params[3] }] };
    }

    return { rows: [] };
  };

  return {
    init: async () => {
      samplePasswordHash = await bcrypt.hash('Patient@123', 10);
    },
    pool: {
      query: mockQuery,
      connect: async () => ({
        query: async (sql, params) => {
          if (['BEGIN', 'COMMIT', 'ROLLBACK'].includes(sql)) return { rows: [] };
          return mockQuery(sql, params);
        },
        release: () => {},
      }),
    },
  };
}

describe('MediRescue Backend REST API', () => {
  const mock = createMockPool();

  before(async () => {
    await mock.init();
    setPool(mock.pool);
  });

  it('GET /api/health returns service and connected database status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.database, 'connected');
  });

  it('POST /api/auth/register validates weak passwords and creates valid users', async () => {
    const badRes = await request(app).post('/api/auth/register').send({
      fullName: 'Test User',
      email: 'newuser@test.dev',
      password: '123',
    });
    assert.equal(badRes.status, 400);

    const okRes = await request(app).post('/api/auth/register').send({
      fullName: 'New Patient',
      email: 'newpatient@test.dev',
      password: 'Password123',
      phone: '+91-9876543210',
    });
    assert.equal(okRes.status, 201);
    assert.equal(okRes.body.success, true);
    assert.ok(okRes.body.data.token);
    assert.equal(okRes.body.data.user.role, 'patient');
  });

  it('POST /api/auth/login authenticates valid user and rejects wrong password', async () => {
    const failRes = await request(app).post('/api/auth/login').send({
      email: 'ananya@test.dev',
      password: 'WrongPassword1',
    });
    assert.equal(failRes.status, 401);

    const okRes = await request(app).post('/api/auth/login').send({
      email: 'ananya@test.dev',
      password: 'Patient@123',
    });
    assert.equal(okRes.status, 200);
    assert.ok(okRes.body.data.token);
  });

  it('GET /api/hospitals returns hospitals list and enforces admin RBAC on POST', async () => {
    const listRes = await request(app).get('/api/hospitals');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.count, 1);

    const patientToken = jwt.sign(
      { sub: 10, email: 'ananya@test.dev', role: 'patient', fullName: 'Ananya Verma' },
      process.env.JWT_SECRET
    );
    const forbiddenRes = await request(app)
      .post('/api/hospitals')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({ name: 'Unauthorized Hospital' });
    assert.equal(forbiddenRes.status, 403);
  });

  it('prevents double booking of the same doctor and time slot', async () => {
    const patientToken = jwt.sign(
      { sub: 10, email: 'ananya@test.dev', role: 'patient', fullName: 'Ananya Verma' },
      process.env.JWT_SECRET
    );

    const doubleRes = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({
        hospitalId: 1,
        doctorId: 1,
        appointmentDate: '2026-12-28',
        timeSlot: '10:00',
        patientName: 'Ananya Verma',
        patientPhone: '+91-9800000201',
        reason: 'Follow-up consultation',
      });
    assert.equal(doubleRes.status, 409);

    const okRes = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({
        hospitalId: 1,
        doctorId: 1,
        appointmentDate: '2026-12-28',
        timeSlot: '10:30',
        patientName: 'Ananya Verma',
        patientPhone: '+91-9800000201',
        reason: 'Routine cardiac consultation',
      });
    assert.equal(okRes.status, 201);
    assert.equal(okRes.body.data.time_slot, '10:30');
  });

  it('POST /api/contact validates and records contact submissions', async () => {
    const res = await request(app).post('/api/contact').send({
      name: 'Kiran Rao',
      email: 'kiran@example.com',
      subject: 'Appointment inquiry',
      message: 'How do I update my emergency contact details?',
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
  });
});
