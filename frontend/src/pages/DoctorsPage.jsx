import { useCallback, useEffect, useState } from 'react';
import { Filter, RefreshCw, Search } from 'lucide-react';
import { doctorService } from '../services/doctorService';
import { getErrorMessage } from '../services/api';
import DoctorCard from '../components/DoctorCard';

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await doctorService.list({
        search: search.trim(),
        specialization,
        availableOnly: availableOnly ? 'true' : 'false',
      });
      setDoctors(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load doctor profiles.'));
    } finally {
      setLoading(false);
    }
  }, [search, specialization, availableOnly]);

  useEffect(() => {
    doctorService
      .getSpecializations()
      .then((data) => setSpecializations(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadDoctors();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadDoctors]);

  const resetFilters = () => {
    setSearch('');
    setSpecialization('');
    setAvailableOnly(false);
  };

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>Doctors &amp; Specialists</h1>
          <p>
            Search specialist physicians, inspect qualifications and consultation fees, and book open slots.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '2.25rem' }}>
        <div className="container">
          <div className="card" style={{ marginBottom: '2rem' }}>
            <div className="card-body">
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '1rem',
                  alignItems: 'end',
                }}
              >
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="doctor-search">
                    Search Doctor or Hospital
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Search
                      size={16}
                      style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}
                    />
                    <input
                      id="doctor-search"
                      type="text"
                      className="form-control"
                      style={{ paddingLeft: '2.3rem' }}
                      placeholder="Doctor name, specialty, or hospital..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="doctor-spec">
                    Specialization
                  </label>
                  <select
                    id="doctor-spec"
                    className="form-control"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                  >
                    <option value="">All Specializations</option>
                    {specializations.map((spec) => (
                      <option key={spec} value={spec}>
                        {spec}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={availableOnly}
                      onChange={(e) => setAvailableOnly(e.target.checked)}
                    />
                    Available Now Only
                  </label>
                  <button type="button" onClick={resetFilters} className="btn btn-ghost btn-sm">
                    <RefreshCw size={14} /> Reset
                  </button>
                </div>
              </div>
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <div style={{ marginBottom: '1.25rem', color: 'var(--color-text-secondary)', fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Filter size={15} /> Showing <strong>{doctors.length}</strong> specialist profiles
          </div>

          {loading ? (
            <div className="spinner-wrap">
              <div className="spinner" />
              <p>Loading doctor profiles...</p>
            </div>
          ) : doctors.length === 0 ? (
            <div className="card">
              <div className="card-body" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
                <h3>No doctors found</h3>
                <p style={{ color: 'var(--color-text-secondary)' }}>
                  Try adjusting your search query or specialization filter.
                </p>
                <button type="button" onClick={resetFilters} className="btn btn-primary btn-sm">
                  Show All Doctors
                </button>
              </div>
            </div>
          ) : (
            <div className="grid-3">
              {doctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
