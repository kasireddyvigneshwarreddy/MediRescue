import { useCallback, useEffect, useState } from 'react';
import { Calendar, CalendarPlus, CheckCircle2, Clock, Stethoscope, XCircle } from 'lucide-react';
import { doctorService } from '../services/doctorService';
import { appointmentService } from '../services/appointmentService';
import { getErrorMessage } from '../services/api';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { getLocalIsoDate, formatDate, formatTime } from '../utils/date';
import Pagination from '../components/Pagination';
import LoadingState from '../components/LoadingState';
import DateRangePresets from '../components/DateRangePresets';

export default function DoctorDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await doctorService.getDoctorDashboard({ page, pageSize: 20, search: searchTerm.trim(), status: statusFilter, dateFrom, dateTo });
      setData(res);
      setPagination(res.pagination || null);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load doctor workspace.'));
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, statusFilter, dateFrom, dateTo]);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, statusFilter, dateFrom, dateTo]);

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

  const handleStatusUpdate = async (appointmentId, status) => {
    setError('');
    setSuccess('');
    try {
      await appointmentService.updateStatus(appointmentId, status);
      setSuccess(`Appointment marked as ${status}.`);
      await loadDashboard();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not update appointment status.'));
    }
  };

  if (loading) {
    return (
      <LoadingState message="Loading doctor desk..." />
    );
  }

  const doctor = data?.doctor;
  const stats = data?.stats || { total: 0, upcoming: 0, completed: 0, cancelled: 0 };
  const appointments = (data?.appointments || []).filter((appointment) => {
    const date = String(appointment.appointment_date).slice(0, 10);
    const query = searchTerm.trim().toLowerCase();
    const matchesStatus = !statusFilter || appointment.status === statusFilter;
    const matchesSearch = !query || appointment.patient_name.toLowerCase().includes(query) || (appointment.patient_phone || '').toLowerCase().includes(query) || (appointment.reason || '').toLowerCase().includes(query);
    return matchesStatus && matchesSearch && (!dateFrom || date >= dateFrom) && (!dateTo || date <= dateTo);
  });

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>Doctor Consultation Desk</h1>
          <p>
            {doctor?.full_name} &bull; {doctor?.specialization} &bull; {doctor?.hospital_name}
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

          <div className="grid-4" style={{ marginBottom: '2rem' }}>
            <StatCard icon={Calendar} label="Total Consultations" value={stats.total} tone="blue" />
            <StatCard icon={Clock} label="Upcoming Visits" value={stats.upcoming} tone="amber" />
            <StatCard icon={CheckCircle2} label="Completed" value={stats.completed} tone="green" />
            <StatCard icon={XCircle} label="Cancelled" value={stats.cancelled} tone="red" />
          </div>

          <div className="card">
            <div className="card-body">
              <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Stethoscope size={20} color="#1677D2" /> Scheduled Patient Appointments
              </h2>
              <div className="grid-4" style={{ marginBottom: '1rem', gap: '0.7rem' }}>
                <input className="form-control" aria-label="Search patient appointments" placeholder="Search patient or reason" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                <select className="form-control" aria-label="Filter doctor appointments by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="">All statuses</option><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option>
                </select>
                <input className="form-control" type="date" aria-label="Appointments from date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
                <input className="form-control" type="date" aria-label="Appointments to date" min={dateFrom || undefined} value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
              </div>
              <DateRangePresets onChange={({ dateFrom: from, dateTo: to }) => { setDateFrom(from); setDateTo(to); }} />
              {(searchTerm || statusFilter || dateFrom || dateTo) && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setSearchTerm(''); setStatusFilter(''); setDateFrom(''); setDateTo(''); }}>Clear filters</button>}

              {appointments.length === 0 ? (
                <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
                  No patient appointments assigned yet.
                </div>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Patient</th>
                        <th>Date &amp; Slot</th>
                        <th>Reason</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.map((appt) => (
                        <tr key={appt.id}>
                          <td>
                            <strong>{appt.patient_name}</strong>
                            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                              {appt.patient_phone}
                            </div>
                          </td>
                          <td>
                            <strong>{formatDate(appt.appointment_date)}</strong> at {formatTime(appt.time_slot)}
                          </td>
                          <td style={{ maxWidth: 260 }}>{appt.reason}</td>
                          <td>
                            <StatusBadge status={appt.status} />
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                              <button type="button" className="btn btn-outline btn-sm"
                                onClick={() => handleDownloadCalendar(appt.id)}
                                aria-label={`Add appointment ${appt.id} to calendar`}>
                                <CalendarPlus size={14} /> Calendar
                              </button>
                              {appt.status !== 'completed' && appt.status !== 'cancelled' && (
                                <button
                                  type="button"
                                  className="btn btn-success btn-sm"
                                  onClick={() => handleStatusUpdate(appt.id, 'completed')}
                                >
                                  Complete
                                </button>
                              )}
                              {appt.status !== 'cancelled' && appt.status !== 'completed' && (
                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm"
                                  onClick={() => handleStatusUpdate(appt.id, 'cancelled')}
                                >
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
        </div>
      </section>
    </div>
  );
}
