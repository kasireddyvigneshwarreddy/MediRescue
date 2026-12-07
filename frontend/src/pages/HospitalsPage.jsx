import { useCallback, useEffect, useState } from 'react';
import { Filter, RefreshCw, Search } from 'lucide-react';
import { hospitalService } from '../services/hospitalService';
import { getErrorMessage } from '../services/api';
import HospitalCard from '../components/HospitalCard';

export default function HospitalsPage() {
  const [hospitals, setHospitals] = useState([]);
  const [filters, setFilters] = useState({ cities: [], facilities: [] });
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [facility, setFacility] = useState('');
  const [emergencyOnly, setEmergencyOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHospitals = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await hospitalService.list({
        search: search.trim(),
        city,
        facility,
        emergencyOnly: emergencyOnly ? 'true' : 'false',
      });
      setHospitals(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load hospitals. Ensure the backend and PostgreSQL are running.'));
    } finally {
      setLoading(false);
    }
  }, [search, city, facility, emergencyOnly]);

  useEffect(() => {
    hospitalService
      .getFilters()
      .then((data) => setFilters(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadHospitals();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadHospitals]);

  const resetFilters = () => {
    setSearch('');
    setCity('');
    setFacility('');
    setEmergencyOnly(false);
  };

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>Hospital Directory</h1>
          <p>
            Search sample healthcare centers by name, city, clinical facilities, and 24/7 emergency readiness.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '2.25rem' }}>
        <div className="container">
          <div className="alert alert-info" style={{ marginBottom: '1.5rem' }}>
            <span>
              <strong>Directory Notice:</strong> Hospital listings and bed capacities shown here are sample
              development records and do not represent live clinical bed availability.
            </span>
          </div>

          <div className="card" style={{ marginBottom: '2rem' }}>
            <div className="card-body">
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '1rem',
                  alignItems: 'end',
                }}
              >
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="hospital-search">
                    Search Hospital
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Search
                      size={16}
                      style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}
                    />
                    <input
                      id="hospital-search"
                      type="text"
                      className="form-control"
                      style={{ paddingLeft: '2.3rem' }}
                      placeholder="Name, specialty, or city..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="hospital-city">
                    Location (City)
                  </label>
                  <select
                    id="hospital-city"
                    className="form-control"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  >
                    <option value="">All Cities</option>
                    {filters.cities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="hospital-facility">
                    Facility
                  </label>
                  <select
                    id="hospital-facility"
                    className="form-control"
                    value={facility}
                    onChange={(e) => setFacility(e.target.value)}
                  >
                    <option value="">All Facilities</option>
                    {filters.facilities.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={emergencyOnly}
                      onChange={(e) => setEmergencyOnly(e.target.checked)}
                    />
                    24/7 Emergency
                  </label>
                  <button type="button" onClick={resetFilters} className="btn btn-ghost btn-sm">
                    <RefreshCw size={14} /> Reset
                  </button>
                </div>
              </div>
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: 'var(--color-text-secondary)', fontSize: '0.92rem' }}>
              <Filter size={15} /> Showing <strong>{hospitals.length}</strong> hospitals
            </span>
          </div>

          {loading ? (
            <div className="spinner-wrap">
              <div className="spinner" />
              <p>Loading hospital directory...</p>
            </div>
          ) : hospitals.length === 0 ? (
            <div className="card">
              <div className="card-body" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
                <h3>No hospitals matched your filters</h3>
                <p style={{ color: 'var(--color-text-secondary)' }}>
                  Try clearing a location or facility filter to view all sample hospitals.
                </p>
                <button type="button" onClick={resetFilters} className="btn btn-primary btn-sm">
                  Show All Hospitals
                </button>
              </div>
            </div>
          ) : (
            <div className="grid-3">
              {hospitals.map((hospital) => (
                <HospitalCard key={hospital.id} hospital={hospital} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
