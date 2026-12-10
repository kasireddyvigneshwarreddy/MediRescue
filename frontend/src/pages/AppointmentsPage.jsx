import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Info,
  XCircle,
} from 'lucide-react';
import { hospitalService } from '../services/hospitalService';
import { doctorService } from '../services/doctorService';
import { appointmentService } from '../services/appointmentService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import StatusBadge from '../components/StatusBadge';
import { filterAppointmentsByStatus } from '../utils/appointmentHistory';
import { sortAppointmentsByDate } from '../utils/appointmentSorting';

import { getLocalIsoDate } from '../utils/date';

function getTodayIso() {
  return getLocalIsoDate();
}

export default function AppointmentsPage() {
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuth();

  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [hospitalId, setHospitalId] = useState(searchParams.get('hospitalId') || '');
  const [doctorId, setDoctorId] = useState(searchParams.get('doctorId') || '');
  const [appointmentDate, setAppointmentDate] = useState(getTodayIso());
  const [timeSlot, setTimeSlot] = useState('');
  const [patientName, setPatientName] = useState(user?.fullName || '');
  const [patientPhone, setPatientPhone] = useState(user?.phone || '');
  const [patientEmail, setPatientEmail] = useState(user?.email || '');
  const [reason, setReason] = useState('');

  const [myAppointments, setMyAppointments] = useState([]);
  const [historyStatus, setHistoryStatus] = useState('all');
  const [historySort, setHistorySort] = useState('newest');
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setPatientName((prev) => prev || user.fullName || '');
      setPatientPhone((prev) => prev || user.phone || '');
      setPatientEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  useEffect(() => {
    Promise.all([hospitalService.list(), doctorService.list()])
      .then(([hospList, docList]) => {
        setHospitals(hospList);
        setDoctors(docList);
      })
      .catch((err) => {
        setError(getErrorMessage(err, 'Unable to load hospitals and doctors.'));
      });
  }, []);

  const loadMyAppointments = useCallback(async () => {
    if (!isAuthenticated) {
      setMyAppointments([]);
      return;
    }
    setLoadingHistory(true);
    try {
      const list = await appointmentService.getMine();
      setMyAppointments(list);
    } catch {
      // handled cleanly by empty state
    } finally {
      setLoadingHistory(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadMyAppointments();
  }, [loadMyAppointments]);

  const filteredDoctors = useMemo(() => {
    if (!hospitalId) return doctors;
    return doctors.filter((d) => String(d.hospital_id) === String(hospitalId));
  }, [doctors, hospitalId]);

  const filteredMyAppointments = useMemo(
    () => sortAppointmentsByDate(filterAppointmentsByStatus(myAppointments, historyStatus), historySort),
    [myAppointments, historyStatus, historySort]
  );

  const selectedDoctor = useMemo(
    () => doctors.find((d) => String(d.id) === String(doctorId)) || null,
    [doctors, doctorId]
  );

  // Sync hospitalId if doctorId was pre-selected
  useEffect(() => {
    if (selectedDoctor && !hospitalId) {
      setHospitalId(String(selectedDoctor.hospital_id));
    }
  }, [selectedDoctor, hospitalId]);

  const fetchSlots = useCallback(async () => {
    if (!doctorId || !appointmentDate) {
      setSlots([]);
      return;
    }
    setLoadingSlots(true);
    setTimeSlot('');
    try {
      const data = await doctorService.getAvailableSlots(doctorId, appointmentDate);
      setSlots(data.slots || []);
    } catch {
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }, [doctorId, appointmentDate]);

  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  const handleBook = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!isAuthenticated) {
      setError('Please log in as a patient to confirm your appointment.');
      return;
    }
    if (!hospitalId || !doctorId) {
      setError('Please select a hospital and doctor.');
      return;
    }
    if (!appointmentDate || !timeSlot) {
      setError('Please choose an appointment date and an available time slot.');
      return;
    }
    if (patientName.trim().length < 2) {
      setError('Please enter the patient name.');
      return;
    }
    if (!/^[+\d][\d\s-]{7,20}$/.test(patientPhone.trim())) {
      setError('Please enter a valid contact phone number.');
      return;
    }
    if (reason.trim().length < 5) {
      setError('Please describe the reason for your visit (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const created = await appointmentService.create({
        hospitalId: Number(hospitalId),
        doctorId: Number(doctorId),
        appointmentDate,
        timeSlot,
        patientName: patientName.trim(),
        patientPhone: patientPhone.trim(),
        patientEmail: patientEmail.trim(),
        reason: reason.trim(),
      });
      setSuccess(
        `Appointment confirmed with ${created.doctor_name} on ${String(created.appointment_date).slice(0, 10)} at ${created.time_slot}.`
      );
      setReason('');
      setTimeSlot('');
      await Promise.all([fetchSlots(), loadMyAppointments()]);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not complete appointment booking.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id) => {
    setError('');
    setSuccess('');
    try {
      await appointmentService.cancel(id, 'Cancelled via Appointments page');
      setSuccess('Appointment cancelled successfully.');
      await Promise.all([fetchSlots(), loadMyAppointments()]);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to cancel appointment.'));
    }
  };

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>Book &amp; Manage Appointments</h1>
          <p>
            Select your hospital, specialist, and an open time slot. MediRescue automatically prevents double booking.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container grid-2" style={{ alignItems: 'start' }}>
          {/* Booking Form */}
          <div className="card">
            <div className="card-body">
              <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CalendarCheck size={22} color="#1677D2" /> Schedule Consultation
              </h2>

              {!isAuthenticated && (
                <div className="alert alert-info">
                  <Info size={18} />
                  <span>
                    Browse available slots freely. To confirm a booking, please{' '}
                    <Link to="/login" style={{ fontWeight: 700 }}>Sign In</Link> or{' '}
                    <Link to="/register" style={{ fontWeight: 700 }}>Register</Link>.
                  </span>
                </div>
              )}

              {error && <div className="alert alert-error">{error}</div>}
              {success && (
                <div className="alert alert-success">
                  <CheckCircle2 size={18} />
                  <span>{success}</span>
                </div>
              )}

              <form onSubmit={handleBook} noValidate>
                <div className="form-group">
                  <label className="form-label" htmlFor="appt-hospital">1. Select Hospital</label>
                  <select
                    id="appt-hospital"
                    className="form-control"
                    value={hospitalId}
                    onChange={(e) => {
                      setHospitalId(e.target.value);
                      setDoctorId('');
                      setSlots([]);
                    }}
                    required
                  >
                    <option value="">Choose a hospital...</option>
                    {hospitals.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name} ({h.city})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="appt-doctor">2. Select Doctor</label>
                  <select
                    id="appt-doctor"
                    className="form-control"
                    value={doctorId}
                    onChange={(e) => setDoctorId(e.target.value)}
                    required
                  >
                    <option value="">Choose a specialist...</option>
                    {filteredDoctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.full_name} — {d.specialization} (₹{Number(d.consultation_fee).toFixed(0)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="appt-date">3. Select Date</label>
                  <input
                    id="appt-date"
                    type="date"
                    className="form-control"
                    min={getTodayIso()}
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <span className="form-label">4. Select Available Time Slot</span>
                  {!doctorId ? (
                    <div style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                      Select a doctor and date to view open slots.
                    </div>
                  ) : loadingSlots ? (
                    <div style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)' }}>
                      Checking doctor schedule...
                    </div>
                  ) : slots.length === 0 ? (
                    <div className="alert alert-warning" style={{ marginBottom: 0 }}>
                      No consultation slots scheduled for this day (Sunday or unavailable). Please pick another date.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.25rem' }}>
                      {slots.map((slot) => {
                        const selected = timeSlot === slot.time;
                        return (
                          <button
                            key={slot.time}
                            type="button"
                            disabled={!slot.available}
                            onClick={() => setTimeSlot(slot.time)}
                            className={`btn btn-sm ${
                              selected ? 'btn-primary' : slot.available ? 'btn-outline' : 'btn-ghost'
                            }`}
                            style={
                              !slot.available
                                ? { textDecoration: 'line-through', opacity: 0.45 }
                                : undefined
                            }
                          >
                            <Clock size={13} /> {slot.time}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)', margin: '1.25rem 0' }} />

                <div className="grid-2" style={{ gap: '0.85rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="appt-name">Patient Name</label>
                    <input
                      id="appt-name"
                      type="text"
                      className="form-control"
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      placeholder="Full name"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="appt-phone">Contact Phone</label>
                    <input
                      id="appt-phone"
                      type="tel"
                      className="form-control"
                      value={patientPhone}
                      onChange={(e) => setPatientPhone(e.target.value)}
                      placeholder="+91-9800000000"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="appt-email">Patient Email</label>
                  <input
                    id="appt-email"
                    type="email"
                    className="form-control"
                    value={patientEmail}
                    onChange={(e) => setPatientEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="appt-reason">Reason for Visit / Symptoms</label>
                  <textarea
                    id="appt-reason"
                    rows={3}
                    className="form-control"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Briefly describe your consultation reason..."
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
                  <CalendarCheck size={17} />
                  {submitting ? 'Booking Appointment...' : 'Confirm Appointment'}
                </button>
              </form>
            </div>
          </div>

          {/* Appointment History */}
          <div className="card">
            <div className="card-body">
              <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Calendar size={22} color="#1677D2" /> Your Appointment History
              </h2>

              {isAuthenticated && myAppointments.length > 0 && (
                <div className="form-group" style={{ maxWidth: 240, marginBottom: '1rem' }}>
                  <label className="form-label" htmlFor="history-status-filter">Filter by status</label>
                  <select id="history-status-filter" className="form-control" value={historyStatus}
                    onChange={(event) => setHistoryStatus(event.target.value)}>
                    <option value="all">All appointments</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <label className="form-label" htmlFor="history-sort">Sort by date</label>
                  <select id="history-sort" className="form-control" value={historySort} onChange={(event) => setHistorySort(event.target.value)}>
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                  </select>
                </div>
              )}
              {!isAuthenticated ? (
                <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
                  <p>Sign in to view, track, or cancel your scheduled appointments.</p>
                  <Link to="/login" className="btn btn-outline btn-sm">
                    Sign In to View History
                  </Link>
                </div>
              ) : loadingHistory ? (
                <div className="spinner-wrap">
                  <div className="spinner" />
                  <p>Loading appointments...</p>
                </div>
              ) : filteredMyAppointments.length === 0 ? (
                <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
                  {myAppointments.length === 0 ? 'No appointments booked yet. Use the booking form to schedule your first consultation.' : 'No appointments match this status filter.'}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  {filteredMyAppointments.map((appt) => (
                    <div
                      key={appt.id}
                      style={{
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-md)',
                        padding: '1rem',
                        background: 'var(--color-surface-alt)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.45rem' }}>
                        <div>
                          <strong style={{ display: 'block', fontSize: '1rem' }}>
                            {appt.doctor_name || appt.patient_name}
                          </strong>
                          <span style={{ fontSize: '0.84rem', color: 'var(--color-text-secondary)' }}>
                            {appt.doctor_specialization ? `${appt.doctor_specialization} • ` : ''}
                            {appt.hospital_name}
                          </span>
                        </div>
                        <StatusBadge status={appt.status} />
                      </div>

                      <div style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)', marginBottom: '0.5rem' }}>
                        <strong>Date:</strong> {String(appt.appointment_date).slice(0, 10)} at{' '}
                        <strong>{appt.time_slot}</strong>
                      </div>
                      <div style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)', marginBottom: '0.7rem' }}>
                        <strong>Reason:</strong> {appt.reason}
                      </div>

                      {['pending', 'confirmed'].includes(appt.status) && (
                        <button
                          type="button"
                          onClick={() => handleCancel(appt.id)}
                          className="btn btn-danger btn-sm"
                        >
                          <XCircle size={14} /> Cancel Appointment
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
