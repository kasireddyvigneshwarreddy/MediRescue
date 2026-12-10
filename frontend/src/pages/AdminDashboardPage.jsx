import { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Mail,
  Pencil,
  Plus,
  Search,
  Stethoscope,
  Trash2,
  Users,
} from 'lucide-react';
import { adminService, patientService } from '../services/patientService';
import { hospitalService } from '../services/hospitalService';
import { doctorService } from '../services/doctorService';
import { appointmentService } from '../services/appointmentService';
import { getErrorMessage } from '../services/api';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { downloadCsv } from '../utils/csv';
import { formatDate, formatTime } from '../utils/date';
import Pagination from '../components/Pagination';
import ConfirmDialog from '../components/ConfirmDialog';

const EMPTY_HOSPITAL = {
  name: '',
  description: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
  phone: '',
  emergencyPhone: '',
  email: '',
  facilities: '24/7 Emergency, ICU, Pharmacy',
  bedCapacity: 100,
  emergencyAvailable: true,
  openingHours: '24/7 Emergency & OPD',
};

const EMPTY_DOCTOR = {
  hospitalId: '',
  fullName: '',
  email: '',
  phone: '',
  specialization: '',
  qualifications: '',
  experienceYears: 5,
  consultationFee: 600,
  bio: '',
  isAvailable: true,
};

export default function AdminDashboardPage() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [patientPage, setPatientPage] = useState(1);
  const [patientPagination, setPatientPagination] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [appointmentPage, setAppointmentPage] = useState(1);
  const [appointmentPagination, setAppointmentPagination] = useState(null);
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [userPage, setUserPage] = useState(1);
  const [userRoleFilter, setUserRoleFilter] = useState('');
  const [userPagination, setUserPagination] = useState(null);
  const [messagePage, setMessagePage] = useState(1);
  const [messagePagination, setMessagePagination] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [apptStatusFilter, setApptStatusFilter] = useState('');
  const [messageStatusFilter, setMessageStatusFilter] = useState('');
  const [messageDateFrom, setMessageDateFrom] = useState('');
  const [messageDateTo, setMessageDateTo] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pendingUserChange, setPendingUserChange] = useState(null);
  const [updatingUser, setUpdatingUser] = useState(false);

  // Modals
  const [hospitalModalOpen, setHospitalModalOpen] = useState(false);
  const [editingHospitalId, setEditingHospitalId] = useState(null);
  const [hospitalForm, setHospitalForm] = useState(EMPTY_HOSPITAL);

  const [doctorModalOpen, setDoctorModalOpen] = useState(false);
  const [editingDoctorId, setEditingDoctorId] = useState(null);
  const [doctorForm, setDoctorForm] = useState(EMPTY_DOCTOR);
  const [availabilityModalOpen, setAvailabilityModalOpen] = useState(false);
  const [availabilityDoctor, setAvailabilityDoctor] = useState(null);
  const [availabilityWindows, setAvailabilityWindows] = useState([]);
  const [savingAvailability, setSavingAvailability] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsData, hospData, docData, patData, apptData, msgData, userData] = await Promise.all([
        adminService.getStats(),
        hospitalService.list(),
        doctorService.list(),
        patientService.listAllPage({ page: patientPage, pageSize: 20, search: searchTerm.trim() }),
        appointmentService.listAllPage({ page: appointmentPage, pageSize: 20, search: searchTerm.trim(), status: apptStatusFilter }),
        adminService.listMessages({ page: messagePage, pageSize: 20, search: searchTerm.trim(), status: messageStatusFilter, dateFrom: messageDateFrom, dateTo: messageDateTo }),
        adminService.listUsersPage({ page: userPage, pageSize: 20, search: searchTerm.trim(), role: userRoleFilter }),
      ]);
      setStats(statsData.summary);
      setRecentAppointments(statsData.recentAppointments || []);
      setHospitals(hospData);
      setDoctors(docData);
      setPatients(patData.data || []);
      setPatientPagination(patData.pagination || null);
      setAppointments(apptData.data || []);
      setAppointmentPagination(apptData.pagination || null);
      setMessages(msgData.data || []);
      setMessagePagination(msgData.pagination || null);
      setUsers(userData.data || []);
      setUserPagination(userData.pagination || null);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load admin dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, [messagePage, searchTerm, messageStatusFilter, messageDateFrom, messageDateTo, patientPage, appointmentPage, apptStatusFilter, userPage, userRoleFilter]);

  useEffect(() => {
    setMessagePage(1);
    setPatientPage(1);
    setUserPage(1);
  }, [searchTerm, messageStatusFilter, messageDateFrom, messageDateTo]);

  useEffect(() => {
    setAppointmentPage(1);
  }, [searchTerm, apptStatusFilter]);

  useEffect(() => {
    setUserPage(1);
  }, [userRoleFilter]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Hospital CRUD
  const openAddHospital = () => {
    setEditingHospitalId(null);
    setHospitalForm(EMPTY_HOSPITAL);
    setHospitalModalOpen(true);
  };

  const openEditHospital = (h) => {
    setEditingHospitalId(h.id);
    setHospitalForm({
      name: h.name || '',
      description: h.description || '',
      address: h.address || '',
      city: h.city || '',
      state: h.state || '',
      pincode: h.pincode || '',
      phone: h.phone || '',
      emergencyPhone: h.emergency_phone || '',
      email: h.email || '',
      facilities: Array.isArray(h.facilities) ? h.facilities.join(', ') : '',
      bedCapacity: h.bed_capacity ?? 100,
      emergencyAvailable: Boolean(h.emergency_available),
      openingHours: h.opening_hours || '24/7 Emergency & OPD',
    });
    setHospitalModalOpen(true);
  };

  const handleSaveHospital = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const payload = {
        ...hospitalForm,
        bedCapacity: Number(hospitalForm.bedCapacity),
      };
      if (editingHospitalId) {
        await hospitalService.update(editingHospitalId, payload);
        setSuccess('Hospital updated successfully.');
      } else {
        await hospitalService.create(payload);
        setSuccess('Hospital added successfully.');
      }
      setHospitalModalOpen(false);
      await loadAll();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save hospital.'));
    }
  };

  const handleDeleteHospital = async (id, name) => {
    if (!window.confirm(`Delete hospital "${name}" and its linked schedules?`)) return;
    setError('');
    setSuccess('');
    try {
      await hospitalService.remove(id);
      setSuccess(`Hospital "${name}" removed.`);
      await loadAll();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete hospital.'));
    }
  };

  // Doctor CRUD
  const openAddDoctor = () => {
    setEditingDoctorId(null);
    setDoctorForm({
      ...EMPTY_DOCTOR,
      hospitalId: hospitals[0]?.id ? String(hospitals[0].id) : '',
    });
    setDoctorModalOpen(true);
  };

  const openEditDoctor = (d) => {
    setEditingDoctorId(d.id);
    setDoctorForm({
      hospitalId: String(d.hospital_id),
      fullName: d.full_name || '',
      email: d.email || '',
      phone: d.phone || '',
      specialization: d.specialization || '',
      qualifications: d.qualifications || '',
      experienceYears: d.experience_years ?? 5,
      consultationFee: Number(d.consultation_fee ?? 600),
      bio: d.bio || '',
      isAvailable: Boolean(d.is_available),
    });
    setDoctorModalOpen(true);
  };

  const handleSaveDoctor = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const payload = {
        ...doctorForm,
        hospitalId: Number(doctorForm.hospitalId),
        experienceYears: Number(doctorForm.experienceYears),
        consultationFee: Number(doctorForm.consultationFee),
      };
      if (editingDoctorId) {
        await doctorService.update(editingDoctorId, payload);
        setSuccess('Doctor profile updated successfully.');
      } else {
        await doctorService.create(payload);
        setSuccess('Doctor profile added successfully.');
      }
      setDoctorModalOpen(false);
      await loadAll();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save doctor profile.'));
    }
  };

  const openAvailabilityEditor = async (doctor) => {
    setError('');
    try {
      const profile = await doctorService.getById(doctor.id);
      setAvailabilityDoctor(doctor);
      setAvailabilityWindows((profile.availability || []).map((item) => ({
        dayOfWeek: Number(item.day_of_week),
        startTime: String(item.start_time).slice(0, 5),
        endTime: String(item.end_time).slice(0, 5),
        slotDurationMinutes: Number(item.slot_duration_minutes || 30),
      })));
      setAvailabilityModalOpen(true);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load doctor availability.'));
    }
  };

  const handleSaveAvailability = async (e) => {
    e.preventDefault();
    if (!availabilityDoctor) return;
    setSavingAvailability(true);
    setError('');
    setSuccess('');
    try {
      await doctorService.updateAvailability(availabilityDoctor.id, availabilityWindows);
      setSuccess(`Availability schedule updated for ${availabilityDoctor.full_name}.`);
      setAvailabilityModalOpen(false);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to update doctor availability.'));
    } finally {
      setSavingAvailability(false);
    }
  };

  const handleDeleteDoctor = async (id, name) => {
    if (!window.confirm(`Delete doctor "${name}"?`)) return;
    setError('');
    setSuccess('');
    try {
      await doctorService.remove(id);
      setSuccess(`Doctor "${name}" removed.`);
      await loadAll();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete doctor.'));
    }
  };

  // Appointment & User actions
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

  const handleAppointmentStatus = async (id, nextStatus) => {
    setError('');
    setSuccess('');
    try {
      await appointmentService.updateStatus(id, nextStatus);
      setSuccess(`Appointment #${id} updated to ${nextStatus}.`);
      await loadAll();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update appointment status.'));
    }
  };

  const handleMessageStatus = async (messageId, status) => {
    setError('');
    setSuccess('');
    try {
      await adminService.updateMessageStatus(messageId, status);
      setSuccess(`Contact message #${messageId} marked ${status}.`);
      await loadAll();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update contact message status.'));
    }
  };

  const handleToggleUser = (userId, currentActive) => {
    setPendingUserChange({ userId, nextActive: !currentActive });
  };

  const confirmToggleUser = async () => {
    if (!pendingUserChange) return;
    setError('');
    setSuccess('');
    setUpdatingUser(true);
    try {
      await adminService.toggleUserStatus(pendingUserChange.userId, pendingUserChange.nextActive);
      setSuccess(`User account ${pendingUserChange.nextActive ? 'activated' : 'deactivated'}.`);
      setPendingUserChange(null);
      await loadAll();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update user status.'));
    } finally {
      setUpdatingUser(false);
    }
  };

  const q = searchTerm.trim().toLowerCase();
  const filteredHospitals = hospitals.filter(
    (h) => !q || h.name.toLowerCase().includes(q) || h.city.toLowerCase().includes(q)
  );
  const filteredDoctors = doctors.filter(
    (d) =>
      !q ||
      d.full_name.toLowerCase().includes(q) ||
      d.specialization.toLowerCase().includes(q) ||
      (d.hospital_name || '').toLowerCase().includes(q)
  );
  const filteredPatients = patients.filter(
    (p) =>
      !q ||
      p.full_name.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      (p.city || '').toLowerCase().includes(q)
  );
  const filteredUsers = users.filter((u) => !q || u.full_name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.role.toLowerCase().includes(q));
  const filteredMessages = messages.filter((m) => {
    const matchesStatus = !messageStatusFilter || m.status === messageStatusFilter;
    const matchesSearch = !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q) || m.subject.toLowerCase().includes(q) || m.message.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });
  const filteredAppointments = appointments.filter((a) => {
    const matchesStatus = !apptStatusFilter || a.status === apptStatusFilter;
    const matchesSearch =
      !q ||
      a.patient_name.toLowerCase().includes(q) ||
      (a.doctor_name || '').toLowerCase().includes(q) ||
      (a.hospital_name || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  if (loading) {
    return (
      <div className="spinner-wrap">
        <div className="spinner" />
        <p>Loading administrator console...</p>
      </div>
    );
  }

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>Administrator Dashboard</h1>
          <p>
            Manage hospitals, doctors, registered patients, appointments, and platform statistics.
          </p>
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

          {/* Top Stats */}
          <div className="grid-4" style={{ marginBottom: '2rem' }}>
            <StatCard icon={Users} label="Total Patients" value={stats?.total_patients ?? 0} tone="blue" />
            <StatCard icon={Stethoscope} label="Total Doctors" value={stats?.total_doctors ?? 0} tone="green" />
            <StatCard icon={Building2} label="Total Hospitals" value={stats?.total_hospitals ?? 0} tone="blue" />
            <StatCard
              icon={Calendar}
              label="Total Appointments"
              value={stats?.total_appointments ?? 0}
              tone="amber"
              hint={`${stats?.confirmed_appointments ?? 0} confirmed • ${stats?.completed_appointments ?? 0} completed`}
            />
          </div>

          {/* Navigation Tabs & Global Filter */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '1.5rem',
            }}
          >
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {[
                { key: 'overview', label: 'Overview' },
                { key: 'hospitals', label: `Hospitals (${hospitals.length})` },
                { key: 'doctors', label: `Doctors (${doctors.length})` },
                { key: 'patients', label: `Patients (${patients.length})` },
                { key: 'appointments', label: `Appointments (${appointments.length})` },
                { key: 'messages', label: `Messages (${messages.length})` },
                { key: 'users', label: `Users (${users.length})` },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`btn btn-sm ${tab === item.key ? 'btn-primary' : 'btn-outline'}`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {tab !== 'overview' && tab !== 'messages' && (
              <div style={{ position: 'relative', minWidth: 250 }}>
                <Search
                  size={15}
                  style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}
                />
                <input
                  type="text"
                  className="form-control"
                  style={{ paddingLeft: '2.1rem', paddingTop: '0.5rem', paddingBottom: '0.5rem' }}
                  placeholder="Search records..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            )}
          </div>

          {/* Tab: Overview */}
          {tab === 'overview' && (
            <div className="grid-2" style={{ alignItems: 'start' }}>
              <div className="card">
                <div className="card-body">
                  <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Recent Appointments</h2>
                  {recentAppointments.length === 0 ? (
                    <p style={{ color: 'var(--color-text-secondary)' }}>No appointments yet.</p>
                  ) : (
                    <div className="table-wrap">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Patient</th>
                            <th>Doctor</th>
                            <th>Date</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentAppointments.map((a) => (
                            <tr key={a.id}>
                              <td>{a.patient_name}</td>
                              <td>{a.doctor_name}</td>
                              <td>{String(a.appointment_date).slice(0, 10)} {a.time_slot}</td>
                              <td><StatusBadge status={a.status} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              <div className="card">
                <div className="card-body">
                  <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Quick Management Actions</h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <button type="button" onClick={openAddHospital} className="btn btn-outline" style={{ justifyContent: 'flex-start' }}>
                      <Plus size={16} /> Add New Hospital Facility
                    </button>
                    <button type="button" onClick={openAddDoctor} className="btn btn-outline" style={{ justifyContent: 'flex-start' }}>
                      <Plus size={16} /> Add New Specialist Doctor
                    </button>
                    <button type="button" onClick={() => setTab('appointments')} className="btn btn-outline" style={{ justifyContent: 'flex-start' }}>
                      <Calendar size={16} /> Review &amp; Update Appointments
                    </button>
                    <button type="button" onClick={() => setTab('messages')} className="btn btn-outline" style={{ justifyContent: 'flex-start' }}>
                      <Mail size={16} /> View Contact Inquiries ({messages.length})
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab: Hospitals */}
          {tab === 'hospitals' && (
            <div className="card">
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Manage Hospitals</h2>
                  <button type="button" onClick={openAddHospital} className="btn btn-primary btn-sm">
                    <Plus size={15} /> Add Hospital
                  </button>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>City / State</th>
                        <th>Beds</th>
                        <th>Emergency</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredHospitals.map((h) => (
                        <tr key={h.id}>
                          <td><strong>{h.name}</strong></td>
                          <td>{h.city}, {h.state}</td>
                          <td>{h.bed_capacity}</td>
                          <td>
                            <span className={`badge ${h.emergency_available ? 'badge-green' : 'badge-amber'}`}>
                              {h.emergency_available ? '24/7 ER' : 'OPD Only'}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.45rem' }}>
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => openEditHospital(h)}>
                                <Pencil size={13} /> Edit
                              </button>
                              <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteHospital(h.id, h.name)}>
                                <Trash2 size={13} /> Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Tab: Doctors */}
          {tab === 'doctors' && (
            <div className="card">
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Manage Doctors</h2>
                  <button type="button" onClick={openAddDoctor} className="btn btn-primary btn-sm">
                    <Plus size={15} /> Add Doctor
                  </button>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Doctor</th>
                        <th>Specialization</th>
                        <th>Hospital</th>
                        <th>Fee</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDoctors.map((d) => (
                        <tr key={d.id}>
                          <td>
                            <strong>{d.full_name}</strong>
                            <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{d.qualifications}</div>
                          </td>
                          <td>{d.specialization}</td>
                          <td>{d.hospital_name}</td>
                          <td>₹{Number(d.consultation_fee).toFixed(0)}</td>
                          <td>
                            <span className={`badge ${d.is_available ? 'badge-green' : 'badge-red'}`}>
                              {d.is_available ? 'Available' : 'Unavailable'}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.45rem' }}>
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => openAvailabilityEditor(d)}>
                                <Clock size={13} /> Schedule
                              </button>
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => openEditDoctor(d)}>
                                <Pencil size={13} /> Edit
                              </button>
                              <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteDoctor(d.id, d.full_name)}>
                                <Trash2 size={13} /> Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Tab: Patients */}
          {tab === 'patients' && (
            <div className="card">
              <div className="card-body">
                <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Registered Patients</h2>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email &amp; Phone</th>
                        <th>City</th>
                        <th>Blood Group</th>
                        <th>Appointments</th>
                        <th>Account</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPatients.map((p) => (
                        <tr key={p.id}>
                          <td><strong>{p.full_name}</strong></td>
                          <td>
                            <div>{p.email}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{p.phone || '—'}</div>
                          </td>
                          <td>{p.city || '—'}</td>
                          <td>{p.blood_group || '—'}</td>
                          <td>{p.total_appointments}</td>
                          <td>
                            <button
                              type="button"
                              onClick={() => handleToggleUser(p.user_id, p.is_active)}
                              className={`btn btn-sm ${p.is_active ? 'btn-outline' : 'btn-success'}`}
                            >
                              {p.is_active ? 'Deactivate' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {patientPagination && (
                  <Pagination
                    page={patientPagination.page}
                    pageSize={patientPagination.pageSize}
                    totalItems={patientPagination.totalItems}
                    onPageChange={setPatientPage}
                    disabled={loading}
                  />
                )}
              </div>
            </div>
          )}

          {/* Tab: Users */}
          {tab === 'users' && (
            <div className="card">
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                  <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Platform User Accounts</h2>
                  <select className="form-control" style={{ maxWidth: 190 }} aria-label="Filter users by role" value={userRoleFilter} onChange={(e) => setUserRoleFilter(e.target.value)}>
                    <option value="">All roles</option>
                    <option value="patient">Patients</option>
                    <option value="doctor">Doctors</option>
                    <option value="admin">Administrators</option>
                  </select>
                </div>
                {filteredUsers.length === 0 ? (
                  <p style={{ color: 'var(--color-text-secondary)' }}>No user accounts match this search.</p>
                ) : (
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr><th>Name</th><th>Email</th><th>Role</th><th>Created</th><th>Status</th><th>Action</th></tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map((user) => (
                          <tr key={user.id}>
                            <td><strong>{user.full_name}</strong></td>
                            <td>{user.email}</td>
                            <td><span className="badge badge-blue">{user.role}</span></td>
                            <td>{String(user.created_at || '').slice(0, 10) || '—'}</td>
                            <td><StatusBadge status={user.is_active ? 'active' : 'inactive'} /></td>
                            <td>
                              <button type="button" className={`btn btn-sm ${user.is_active ? 'btn-outline' : 'btn-success'}`}
                                onClick={() => handleToggleUser(user.id, user.is_active)}>
                                {user.is_active ? 'Deactivate' : 'Activate'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {userPagination && (
                  <Pagination page={userPagination.page} pageSize={userPagination.pageSize}
                    totalItems={userPagination.totalItems} onPageChange={setUserPage} disabled={loading} />
                )}
              </div>
            </div>
          )}

          {/* Tab: Appointments */}
          {tab === 'appointments' && (
            <div className="card">
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Manage All Appointments</h2>
                  <select
                    aria-label="Filter appointments"
                    className="form-control"
                    style={{ maxWidth: 200 }}
                    value={apptStatusFilter}
                    onChange={(e) => setApptStatusFilter(e.target.value)}
                  >
                    <option value="">All Statuses</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Patient</th>
                        <th>Doctor &amp; Hospital</th>
                        <th>Date &amp; Slot</th>
                        <th>Status</th>
                        <th>Update Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAppointments.map((a) => (
                        <tr key={a.id}>
                          <td>
                            <strong>{a.patient_name}</strong>
                            <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{a.patient_phone}</div>
                          </td>
                          <td>
                            <strong>{a.doctor_name}</strong>
                            <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{a.hospital_name}</div>
                          </td>
                          <td>{formatDate(a.appointment_date)} at {formatTime(a.time_slot)}</td>
                          <td><StatusBadge status={a.status} /></td>
                          <td>
                            <select
                              aria-label={`Status for appointment ${a.id}`}
                              className="form-control"
                              style={{ minWidth: 135, padding: '0.38rem 0.6rem' }}
                              value={a.status}
                              onChange={(e) => handleAppointmentStatus(a.id, e.target.value)}
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                            <button type="button" className="btn btn-outline btn-sm" style={{ marginTop: '0.4rem' }}
                              onClick={() => handleDownloadCalendar(a.id)}
                              aria-label={`Download calendar event for appointment ${a.id}`}>
                              <CalendarPlus size={14} /> Calendar
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {appointmentPagination && (
                  <Pagination
                    page={appointmentPagination.page}
                    pageSize={appointmentPagination.pageSize}
                    totalItems={appointmentPagination.totalItems}
                    onPageChange={setAppointmentPage}
                    disabled={loading}
                  />
                )}
              </div>
            </div>
          )}

          {/* Tab: Contact Messages */}
          {tab === 'messages' && (
            <div className="card">
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.8rem', marginBottom: '1rem' }}>
                  <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Contact Inquiries</h2>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => downloadCsv('medirescue-contact-inquiries.csv', filteredMessages, ['id', 'name', 'email', 'phone', 'subject', 'message', 'status', 'created_at'])} disabled={filteredMessages.length === 0}>Export CSV</button>
                  <select className="form-control" style={{ maxWidth: 190 }} aria-label="Filter contact messages by status" value={messageStatusFilter} onChange={(e) => setMessageStatusFilter(e.target.value)}>
                    <option value="">All statuses</option>
                    <option value="new">New</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="resolved">Resolved</option>
                  </select>
                  <input type="date" className="form-control" aria-label="Contact messages received from" value={messageDateFrom} onChange={(e) => setMessageDateFrom(e.target.value)} />
                  <input type="date" className="form-control" aria-label="Contact messages received through" value={messageDateTo} onChange={(e) => setMessageDateTo(e.target.value)} />
                </div>
                {filteredMessages.length === 0 ? (
                  <p style={{ color: 'var(--color-text-secondary)' }}>No contact messages match these filters.</p>
                ) : (
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Sender</th>
                          <th>Subject</th>
                          <th>Message</th>
                          <th>Received</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredMessages.map((m) => (
                          <tr key={m.id}>
                            <td>
                              <strong>{m.name}</strong>
                              <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{m.email}</div>
                            </td>
                            <td>{m.subject}</td>
                            <td style={{ maxWidth: 320 }}>{m.message}</td>
                            <td>{String(m.created_at).slice(0, 10)}</td>
                            <td><StatusBadge status={m.status} /></td>
                            <td>
                              <select
                                className="form-control"
                                aria-label={`Update status for message ${m.id}`}
                                value={m.status}
                                onChange={(e) => handleMessageStatus(m.id, e.target.value)}
                              >
                                <option value="new">New</option>
                                <option value="reviewed">Reviewed</option>
                                <option value="resolved">Resolved</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {messagePagination && (
                  <Pagination
                    page={messagePagination.page}
                    pageSize={messagePagination.pageSize}
                    totalItems={messagePagination.totalItems}
                    onPageChange={setMessagePage}
                    disabled={loading}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <Modal
        isOpen={availabilityModalOpen}
        title={availabilityDoctor ? `Availability — ${availabilityDoctor.full_name}` : 'Doctor Availability'}
        onClose={() => setAvailabilityModalOpen(false)}
      >
        <form onSubmit={handleSaveAvailability}>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: 0 }}>
            Set weekly appointment windows. Overlapping windows and invalid times are rejected by the server.
          </p>
          {availabilityWindows.map((window, index) => (
            <div key={index} className="card" style={{ marginBottom: '0.8rem', border: '1px solid var(--color-border)' }}>
              <div className="card-body" style={{ padding: '0.85rem' }}>
                <div className="grid-2" style={{ gap: '0.7rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor={`availability-day-${index}`}>Day</label>
                    <select id={`availability-day-${index}`} className="form-control" value={window.dayOfWeek} onChange={(e) => setAvailabilityWindows((rows) => rows.map((row, i) => i === index ? { ...row, dayOfWeek: Number(e.target.value) } : row))}>
                      <option value={0}>Sunday</option><option value={1}>Monday</option><option value={2}>Tuesday</option><option value={3}>Wednesday</option><option value={4}>Thursday</option><option value={5}>Friday</option><option value={6}>Saturday</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor={`availability-duration-${index}`}>Slot duration (minutes)</label>
                    <input id={`availability-duration-${index}`} type="number" min="10" max="120" step="5" className="form-control" value={window.slotDurationMinutes} onChange={(e) => setAvailabilityWindows((rows) => rows.map((row, i) => i === index ? { ...row, slotDurationMinutes: Number(e.target.value) } : row))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor={`availability-start-${index}`}>Start time</label>
                    <input id={`availability-start-${index}`} type="time" className="form-control" value={window.startTime} onChange={(e) => setAvailabilityWindows((rows) => rows.map((row, i) => i === index ? { ...row, startTime: e.target.value } : row))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor={`availability-end-${index}`}>End time</label>
                    <input id={`availability-end-${index}`} type="time" className="form-control" value={window.endTime} onChange={(e) => setAvailabilityWindows((rows) => rows.map((row, i) => i === index ? { ...row, endTime: e.target.value } : row))} required />
                  </div>
                </div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAvailabilityWindows((rows) => rows.filter((_, i) => i !== index))}>Remove window</button>
              </div>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setAvailabilityWindows((rows) => [...rows, { dayOfWeek: 1, startTime: '09:00', endTime: '17:00', slotDurationMinutes: 30 }])} disabled={availabilityWindows.length >= 28}>Add time window</button>
            <span style={{ color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>{availabilityWindows.length} of 28 windows</span>
          </div>
          {availabilityWindows.length === 0 && <p className="alert alert-info">Add at least one weekly availability window before saving.</p>}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-ghost" onClick={() => setAvailabilityModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={savingAvailability || availabilityWindows.length === 0}>{savingAvailability ? 'Saving...' : 'Save Schedule'}</button>
          </div>
        </form>
      </Modal>

      {/* Add/Edit Hospital Modal */}
      <Modal
        isOpen={hospitalModalOpen}
        title={editingHospitalId ? 'Edit Hospital' : 'Add New Hospital'}
        onClose={() => setHospitalModalOpen(false)}
      >
        <form onSubmit={handleSaveHospital}>
          <div className="form-group">
            <label className="form-label" htmlFor="h-name">Hospital Name</label>
            <input
              id="h-name"
              type="text"
              className="form-control"
              value={hospitalForm.name}
              onChange={(e) => setHospitalForm((p) => ({ ...p, name: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="h-desc">Description</label>
            <textarea
              id="h-desc"
              rows={2}
              className="form-control"
              value={hospitalForm.description}
              onChange={(e) => setHospitalForm((p) => ({ ...p, description: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="h-addr">Street Address</label>
            <input
              id="h-addr"
              type="text"
              className="form-control"
              value={hospitalForm.address}
              onChange={(e) => setHospitalForm((p) => ({ ...p, address: e.target.value }))}
              required
            />
          </div>
          <div className="grid-2" style={{ gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="h-city">City</label>
              <input
                id="h-city"
                type="text"
                className="form-control"
                value={hospitalForm.city}
                onChange={(e) => setHospitalForm((p) => ({ ...p, city: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="h-state">State</label>
              <input
                id="h-state"
                type="text"
                className="form-control"
                value={hospitalForm.state}
                onChange={(e) => setHospitalForm((p) => ({ ...p, state: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="h-phone">Phone</label>
              <input
                id="h-phone"
                type="text"
                className="form-control"
                value={hospitalForm.phone}
                onChange={(e) => setHospitalForm((p) => ({ ...p, phone: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="h-beds">Bed Capacity</label>
              <input
                id="h-beds"
                type="number"
                min="1"
                className="form-control"
                value={hospitalForm.bedCapacity}
                onChange={(e) => setHospitalForm((p) => ({ ...p, bedCapacity: e.target.value }))}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="h-facilities">Facilities (comma separated)</label>
            <input
              id="h-facilities"
              type="text"
              className="form-control"
              value={hospitalForm.facilities}
              onChange={(e) => setHospitalForm((p) => ({ ...p, facilities: e.target.value }))}
            />
          </div>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', marginBottom: '1.1rem', fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={hospitalForm.emergencyAvailable}
              onChange={(e) => setHospitalForm((p) => ({ ...p, emergencyAvailable: e.target.checked }))}
            />
            24/7 Emergency Services Available
          </label>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-ghost" onClick={() => setHospitalModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingHospitalId ? 'Update Hospital' : 'Create Hospital'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add/Edit Doctor Modal */}
      <Modal
        isOpen={doctorModalOpen}
        title={editingDoctorId ? 'Edit Doctor Profile' : 'Add New Doctor'}
        onClose={() => setDoctorModalOpen(false)}
      >
        <form onSubmit={handleSaveDoctor}>
          <div className="form-group">
            <label className="form-label" htmlFor="d-hosp">Assigned Hospital</label>
            <select
              id="d-hosp"
              className="form-control"
              value={doctorForm.hospitalId}
              onChange={(e) => setDoctorForm((p) => ({ ...p, hospitalId: e.target.value }))}
              required
            >
              <option value="">Select hospital...</option>
              {hospitals.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.city})
                </option>
              ))}
            </select>
          </div>
          <div className="grid-2" style={{ gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="d-name">Full Name</label>
              <input
                id="d-name"
                type="text"
                className="form-control"
                value={doctorForm.fullName}
                onChange={(e) => setDoctorForm((p) => ({ ...p, fullName: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="d-email">Email</label>
              <input
                id="d-email"
                type="email"
                className="form-control"
                value={doctorForm.email}
                onChange={(e) => setDoctorForm((p) => ({ ...p, email: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="d-spec">Specialization</label>
              <input
                id="d-spec"
                type="text"
                className="form-control"
                placeholder="Cardiology"
                value={doctorForm.specialization}
                onChange={(e) => setDoctorForm((p) => ({ ...p, specialization: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="d-qual">Qualifications</label>
              <input
                id="d-qual"
                type="text"
                className="form-control"
                placeholder="MBBS, MD"
                value={doctorForm.qualifications}
                onChange={(e) => setDoctorForm((p) => ({ ...p, qualifications: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="d-exp">Experience (Years)</label>
              <input
                id="d-exp"
                type="number"
                min="0"
                className="form-control"
                value={doctorForm.experienceYears}
                onChange={(e) => setDoctorForm((p) => ({ ...p, experienceYears: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="d-fee">Consultation Fee (INR)</label>
              <input
                id="d-fee"
                type="number"
                min="0"
                className="form-control"
                value={doctorForm.consultationFee}
                onChange={(e) => setDoctorForm((p) => ({ ...p, consultationFee: e.target.value }))}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="d-bio">Short Bio</label>
            <textarea
              id="d-bio"
              rows={2}
              className="form-control"
              value={doctorForm.bio}
              onChange={(e) => setDoctorForm((p) => ({ ...p, bio: e.target.value }))}
            />
          </div>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', marginBottom: '1.1rem', fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={doctorForm.isAvailable}
              onChange={(e) => setDoctorForm((p) => ({ ...p, isAvailable: e.target.checked }))}
            />
            Accepting New Appointments
          </label>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-ghost" onClick={() => setDoctorModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingDoctorId ? 'Update Doctor' : 'Create Doctor'}
            </button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog
        open={Boolean(pendingUserChange)}
        title={pendingUserChange?.nextActive ? 'Activate this account?' : 'Deactivate this account?'}
        description={pendingUserChange?.nextActive
          ? 'This user will be able to sign in and use their assigned MediRescue features again.'
          : 'This user will lose access until an administrator activates the account again.'}
        confirmLabel={pendingUserChange?.nextActive ? 'Activate account' : 'Deactivate account'}
        cancelLabel="Keep current status"
        loading={updatingUser}
        onConfirm={confirmToggleUser}
        onCancel={() => setPendingUserChange(null)}
      />
    </div>
  );
}
