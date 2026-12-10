import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CalendarCheck,
  CalendarPlus,
  CheckCircle2,
  Clock,
  KeyRound,
  User,
  XCircle,
} from 'lucide-react';
import { patientService } from '../services/patientService';
import { appointmentService } from '../services/appointmentService';
import { authService } from '../services/authService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { downloadCsv } from '../utils/csv';
import { getLocalIsoDate } from '../utils/date';
import Pagination from '../components/Pagination';
import EmergencyCallButton from '../components/EmergencyCallButton';
import { getProfileCompletion } from '../utils/profileCompletion';
import LoadingState from '../components/LoadingState';
import ConfirmDialog from '../components/ConfirmDialog';

export default function PatientDashboardPage() {
  const { refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboard, setDashboard] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [appointmentToCancel, setAppointmentToCancel] = useState(null);
  const [cancellingAppointment, setCancellingAppointment] = useState(false);

  const [profileForm, setProfileForm] = useState({
    fullName: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    bloodGroup: '',
    address: '',
    city: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    allergies: '',
    medicalNotes: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await patientService.getDashboard({ page, pageSize: 20, status: statusFilter, dateFrom, dateTo });
      setDashboard(data);
      setPagination(data.pagination || null);
      const p = data.profile;
      setProfileForm({
        fullName: p.full_name || '',
        phone: p.phone || '',
        dateOfBirth: p.date_of_birth ? String(p.date_of_birth).slice(0, 10) : '',
        gender: p.gender || '',
        bloodGroup: p.blood_group || '',
        address: p.address || '',
        city: p.city || '',
        emergencyContactName: p.emergency_contact_name || '',
        emergencyContactPhone: p.emergency_contact_phone || '',
        allergies: p.allergies || '',
        medicalNotes: p.medical_notes || '',
      });
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load patient dashboard.'));
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, dateFrom, dateTo]);

  useEffect(() => {
    setPage(1);
  }, [statusFilter, dateFrom, dateTo]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleDownloadCalendar = async (appointmentId) => {
    setError('');
    try {
      const blob = await appointmentService.getCalendar(appointmentId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `medirescue-appointment-${appointmentId}.ics`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to download the appointment calendar file.'));
    }
  };

  const handleCancelAppointment = async () => {
    if (!appointmentToCancel) return;
    setError('');
    setSuccess('');
    setCancellingAppointment(true);
    try {
      await appointmentService.cancel(appointmentToCancel, 'Cancelled from Patient Dashboard');
      setSuccess('Appointment cancelled successfully.');
      setAppointmentToCancel(null);
      await loadDashboard();
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to cancel appointment.'));
    } finally {
      setCancellingAppointment(false);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (profileForm.fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    setSavingProfile(true);
    try {
      await patientService.updateProfile({
        ...profileForm,
        dateOfBirth: profileForm.dateOfBirth || null,
      });
      await refreshUser();
      await loadDashboard();
      setSuccess('Patient profile updated successfully.');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (passwordForm.newPassword.length < 8 || !/[A-Za-z]/.test(passwordForm.newPassword) || !/\d/.test(passwordForm.newPassword)) {
      setError('New password must be at least 8 characters with both letters and numbers.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await authService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setSuccess('Password changed successfully.');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update password.'));
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <LoadingState message="Loading your patient dashboard..." />
    );
  }

  const stats = dashboard?.stats || { total: 0, upcoming: 0, completed: 0, cancelled: 0 };
  const appointments = (dashboard?.appointments || []).filter((a) => {
    const appointmentDate = String(a.appointment_date).slice(0, 10);
    const matchesStatus = !statusFilter || a.status === statusFilter;
    const matchesStart = !dateFrom || appointmentDate >= dateFrom;
    const matchesEnd = !dateTo || appointmentDate <= dateTo;
    return matchesStatus && matchesStart && matchesEnd;
  });
  const profile = dashboard?.profile;
  const profileCompletion = getProfileCompletion(profile || {});

  return (
    <div>
      <section className="page-banner">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1>Patient Dashboard</h1>
            <p>
              Welcome, {profile?.full_name || 'Patient'} &bull; Blood Group:{' '}
              <strong>{profile?.blood_group || 'Not specified'}</strong>
            </p>
          </div>
          <Link to="/appointments" className="btn" style={{ background: '#FFFFFF', color: '#1677D2', fontWeight: 700 }}>
            <CalendarCheck size={16} /> Book New Appointment
          </Link>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '2rem' }}>
        <div className="container">
          {error && <div className="alert alert-error">{error}</div>}
          {success && (
            <div className="alert alert-success">
              <CheckCircle2 size={18} />
              <span>{success}</span>
            </div>
          )}

          {/* KPI Cards */}
          <div className="grid-4" style={{ marginBottom: '2rem' }}>
            <StatCard icon={Calendar} label="Total Appointments" value={stats.total} tone="blue" />
            <StatCard icon={Clock} label="Upcoming Visits" value={stats.upcoming} tone="amber" />
            <StatCard icon={CheckCircle2} label="Completed Visits" value={stats.completed} tone="green" />
            <StatCard icon={XCircle} label="Cancelled Visits" value={stats.cancelled} tone="red" />
          </div>

          <section className="card" style={{ marginBottom: '1.5rem' }} aria-label="Emergency contact">
            <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h2 style={{ fontSize: '1.05rem', marginBottom: '0.3rem' }}>Emergency Contact</h2>
                {profile?.emergency_contact_name || profile?.emergency_contact_phone ? (
                  <>
                    <strong>{profile.emergency_contact_name || 'Saved contact'}</strong>
                    <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
                      {profile.emergency_contact_phone || 'No phone number saved'}
                    </div>
                  </>
                ) : (
                  <p style={{ color: 'var(--color-text-secondary)', margin: 0 }}>
                    Add a trusted contact so their details are easy to find when needed.
                  </p>
                )}
              </div>
              <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
                {profile?.emergency_contact_phone && (
                  <EmergencyCallButton phone={profile.emergency_contact_phone} label="Call contact" className="btn btn-danger btn-sm" />
                )}
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveTab('profile')}>
                  {profile?.emergency_contact_name || profile?.emergency_contact_phone ? 'Edit contact' : 'Add contact'}
                </button>
              </div>
            </div>
          </section>

          <section className="card" style={{ marginBottom: '1.5rem' }} aria-label="Profile completion">
            <div className="card-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '0.65rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.05rem', marginBottom: '0.2rem' }}>Profile completeness</h2>
                  <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.88rem', margin: 0 }}>
                    {profileCompletion.completed} of {profileCompletion.total} important details added
                  </p>
                </div>
                <strong style={{ color: 'var(--color-primary)', fontSize: '1.25rem' }}>{profileCompletion.percentage}%</strong>
              </div>
              <div role="progressbar" aria-label="Profile completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={profileCompletion.percentage}
                style={{ height: 9, borderRadius: 99, background: 'var(--color-surface-alt)', overflow: 'hidden' }}>
                <div style={{ width: `${profileCompletion.percentage}%`, height: '100%', borderRadius: 99, background: 'var(--color-primary)', transition: 'width 180ms ease' }} />
              </div>
              {profileCompletion.missingFields.length > 0 && (
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.84rem', margin: '0.65rem 0 0' }}>
                  Still needed: {profileCompletion.missingFields.slice(0, 3).join(', ')}
                  {profileCompletion.missingFields.length > 3 ? ' and more' : ''}
                </p>
              )}
              <button type="button" className="btn btn-outline btn-sm" style={{ marginTop: '0.75rem' }} onClick={() => setActiveTab('profile')}>
                Complete profile
              </button>
            </div>
          </section>

          {/* Dashboard Tabs */}
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
            <button
              type="button"
              className={`btn btn-sm ${activeTab === 'overview' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveTab('overview')}
            >
              <Calendar size={15} /> Appointment History
            </button>
            <button
              type="button"
              className={`btn btn-sm ${activeTab === 'profile' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveTab('profile')}
            >
              <User size={15} /> Profile &amp; Medical Details
            </button>
            <button
              type="button"
              className={`btn btn-sm ${activeTab === 'settings' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveTab('settings')}
            >
              <KeyRound size={15} /> Account Settings
            </button>
          </div>

          {activeTab === 'overview' && (
            <div className="card">
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.15rem' }}>
                  <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Appointment History</h2>
                  <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'end' }}>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label" htmlFor="patient-date-from">From</label>
                      <input id="patient-date-from" type="date" className="form-control" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
                    </div>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label" htmlFor="patient-date-to">To</label>
                      <input id="patient-date-to" type="date" className="form-control" value={dateTo} min={dateFrom || undefined} onChange={(e) => setDateTo(e.target.value)} />
                    </div>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => downloadCsv('medirescue-my-appointments.csv', appointments, ['id', 'appointment_date', 'time_slot', 'doctor_name', 'hospital_name', 'status', 'reason'])} disabled={appointments.length === 0}>Export CSV</button>
                  <select
                    aria-label="Filter appointments by status"
                    className="form-control"
                    style={{ maxWidth: 210 }}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="">All Statuses</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setStatusFilter(''); setDateFrom(''); setDateTo(''); }}>Clear filters</button>
                  </div>
                </div>

                {appointments.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--color-text-secondary)' }}>
                    No appointments match this view.
                  </div>
                ) : (
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Doctor</th>
                          <th>Hospital</th>
                          <th>Date &amp; Slot</th>
                          <th>Reason</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {appointments.map((appt) => (
                          <tr key={appt.id}>
                            <td>
                              <strong>{appt.doctor_name}</strong>
                              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                                {appt.doctor_specialization}
                              </div>
                            </td>
                            <td>
                              {appt.hospital_name}
                              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                                {appt.hospital_city}
                              </div>
                            </td>
                            <td>
                              <strong>{String(appt.appointment_date).slice(0, 10)}</strong>
                              <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                                {appt.time_slot}
                              </div>
                            </td>
                            <td style={{ maxWidth: 240 }}>{appt.reason}</td>
                            <td>
                              <StatusBadge status={appt.status} />
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                                <button type="button" className="btn btn-outline btn-sm"
                                  onClick={() => handleDownloadCalendar(appt.id)}
                                  aria-label={`Add appointment ${appt.id} to calendar`}>
                                  <CalendarPlus size={14} /> Calendar
                                </button>
                                {['pending', 'confirmed'].includes(appt.status) && (
                                  <button type="button" onClick={() => setAppointmentToCancel(appt.id)} className="btn btn-danger btn-sm">
                                    Cancel
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {pagination && (
                  <Pagination
                    page={pagination.page}
                    pageSize={pagination.pageSize}
                    totalItems={pagination.totalItems}
                    onPageChange={setPage}
                    disabled={loading}
                  />
                )}
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="card">
              <div className="card-body">
                <h2 style={{ fontSize: '1.2rem', marginBottom: '1.2rem' }}>Edit Patient Profile</h2>
                <form onSubmit={handleProfileSave}>
                  <div className="grid-2" style={{ gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="p-name">Full Name</label>
                      <input
                        id="p-name"
                        type="text"
                        className="form-control"
                        value={profileForm.fullName}
                        onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="p-phone">Phone Number</label>
                      <input
                        id="p-phone"
                        type="tel"
                        className="form-control"
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="p-dob">Date of Birth</label>
                      <input
                        id="p-dob"
                        type="date"
                        className="form-control"
                        value={profileForm.dateOfBirth}
                        onChange={(e) => setProfileForm((p) => ({ ...p, dateOfBirth: e.target.value }))}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="p-gender">Gender</label>
                      <select
                        id="p-gender"
                        className="form-control"
                        value={profileForm.gender}
                        onChange={(e) => setProfileForm((p) => ({ ...p, gender: e.target.value }))}
                      >
                        <option value="">Select</option>
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="p-blood">Blood Group</label>
                      <select
                        id="p-blood"
                        className="form-control"
                        value={profileForm.bloodGroup}
                        onChange={(e) => setProfileForm((p) => ({ ...p, bloodGroup: e.target.value }))}
                      >
                        <option value="">Select</option>
                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                          <option key={bg} value={bg}>
                            {bg}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="p-city">City</label>
                      <input
                        id="p-city"
                        type="text"
                        className="form-control"
                        value={profileForm.city}
                        onChange={(e) => setProfileForm((p) => ({ ...p, city: e.target.value }))}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="p-ec-name">Emergency Contact Name</label>
                      <input
                        id="p-ec-name"
                        type="text"
                        className="form-control"
                        value={profileForm.emergencyContactName}
                        onChange={(e) => setProfileForm((p) => ({ ...p, emergencyContactName: e.target.value }))}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="p-ec-phone">Emergency Contact Phone</label>
                      <input
                        id="p-ec-phone"
                        type="tel"
                        className="form-control"
                        value={profileForm.emergencyContactPhone}
                        onChange={(e) => setProfileForm((p) => ({ ...p, emergencyContactPhone: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="p-address">Address</label>
                    <input
                      id="p-address"
                      type="text"
                      className="form-control"
                      value={profileForm.address}
                      onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
                    />
                  </div>

                  <div className="grid-2" style={{ gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="p-allergies">Known Allergies</label>
                      <textarea
                        id="p-allergies"
                        rows={2}
                        className="form-control"
                        value={profileForm.allergies}
                        onChange={(e) => setProfileForm((p) => ({ ...p, allergies: e.target.value }))}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="p-notes">Medical Notes</label>
                      <textarea
                        id="p-notes"
                        rows={2}
                        className="form-control"
                        value={profileForm.medicalNotes}
                        onChange={(e) => setProfileForm((p) => ({ ...p, medicalNotes: e.target.value }))}
                      />
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                    {savingProfile ? 'Saving Changes...' : 'Save Profile'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="card" style={{ maxWidth: 520 }}>
              <div className="card-body">
                <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Account Security Settings</h2>
                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', marginBottom: '1.2rem' }}>
                  Signed in as <strong>{profile?.email}</strong> ({profile?.role}).
                </p>

                <form onSubmit={handlePasswordChange}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="pw-current">Current Password</label>
                    <input
                      id="pw-current"
                      type="password"
                      className="form-control"
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="pw-new">New Password</label>
                    <input
                      id="pw-new"
                      type="password"
                      className="form-control"
                      placeholder="Min 8 chars with letters & numbers"
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="pw-confirm">Confirm New Password</label>
                    <input
                      id="pw-confirm"
                      type="password"
                      className="form-control"
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={savingPassword}>
                    {savingPassword ? 'Updating Password...' : 'Update Password'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </section>
      <ConfirmDialog
        open={Boolean(appointmentToCancel)}
        title="Cancel this appointment?"
        description="This will release the selected appointment slot. You can book another available time later."
        confirmLabel="Cancel appointment"
        cancelLabel="Keep appointment"
        loading={cancellingAppointment}
        onConfirm={handleCancelAppointment}
        onCancel={() => setAppointmentToCancel(null)}
      />
    </div>
  );
}
