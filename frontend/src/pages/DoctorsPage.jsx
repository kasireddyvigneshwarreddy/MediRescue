
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search, X, Stethoscope } from 'lucide-react';
import { doctorService } from '../services/doctorService';
import { getErrorMessage } from '../services/api';
import DoctorCard from '../components/DoctorCard';
import SearchBar from '../components/SearchBar';
import Pagination from '../components/Pagination';

export default function DoctorsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [doctors, setDoctors] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const pageSize = 12;
  const [specializations, setSpecializations] = useState([]);
  const [search, setSearch] = useState(() => searchParams.get('search') || '');
  const [specialization, setSpecialization] = useState(
    () => searchParams.get('specialization') || ''
  );
  const [availableOnly, setAvailableOnly] = useState(
    () => searchParams.get('availableOnly') === 'true'
  );
  const [minExperience, setMinExperience] = useState('0');
  const [sortBy, setSortBy] = useState('rating');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await doctorService.listPage({
        search: search.trim(),
        specialization,
        availableOnly: availableOnly ? 'true' : 'false',
        minExperience,
        sortBy,
        page,
        pageSize,
      });

      setDoctors(response.data || []);
      setPagination(response.pagination || null);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load doctor profiles.'));
    } finally {
      setLoading(false);
    }
  }, [search, specialization, availableOnly, minExperience, sortBy, page]);

  useEffect(() => {
    doctorService
      .getSpecializations()
      .then((data) => {
        if (Array.isArray(data)) setSpecializations(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search, specialization, availableOnly, minExperience, sortBy]);

  useEffect(() => {
    const timer = setTimeout(loadDoctors, 250);
    return () => clearTimeout(timer);
  }, [loadDoctors]);

  const activeFilters = [
    search.trim() && { key: 'search', label: `Search: ${search.trim()}` },
    specialization && {
      key: 'specialization',
      label: `Specialization: ${specialization}`,
    },
    availableOnly && { key: 'available', label: 'Available Now' },
  ].filter(Boolean);

  const resetFilters = () => {
    setSearch('');
    setSpecialization('');
    setAvailableOnly(false);
    setMinExperience('0');
    setSortBy('rating');
    setSearchParams({});
  };

  const removeFilter = (key) => {
    if (key === 'search') setSearch('');
    if (key === 'specialization') setSpecialization('');
    if (key === 'available') setAvailableOnly(false);
  };

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>Doctors &amp; Specialists</h1>
          <p>
            Search specialist physicians, inspect qualifications and consultation
            fees, and book open slots.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '2.25rem' }}>
        <div className="container">
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card-body">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  marginBottom: '1.2rem',
                }}
              >
                <Search size={20} color="var(--color-primary)" />
                <h2 style={{ fontSize: '1.15rem', margin: 0 }}>
                  Find Your Specialist
                </h2>
              </div>

              <SearchBar
                searchId="doctor-search"
                searchLabel="Search Doctor or Hospital"
                searchPlaceholder="Doctor name, specialty, or hospital..."
                searchValue={search}
                onSearchChange={setSearch}
                selects={[
                  {
                    id: 'doctor-spec',
                    label: 'Specialization',
                    defaultOption: 'All Specializations',
                    value: specialization,
                    onChange: setSpecialization,
                    options: specializations,
                  },
                ]}
                checkbox={{
                  label: 'Available Now Only',
                  checked: availableOnly,
                  onChange: setAvailableOnly,
                }}
                onReset={resetFilters}
              />
              <div className="grid-2" style={{ marginTop: '1rem', gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="doctor-min-experience">Minimum experience (years)</label>
                  <input id="doctor-min-experience" className="form-control" type="number" min="0" max="70" value={minExperience} onChange={(e) => setMinExperience(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="doctor-sort">Sort doctors by</label>
                  <select id="doctor-sort" className="form-control" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                    <option value="rating">Highest rated</option>
                    <option value="fee">Lowest consultation fee</option>
                    <option value="experience">Most experienced</option>
                  </select>
                </div>
              </div>

              {activeFilters.length > 0 && (
                <div
                  style={{
                    borderTop: '1px solid var(--color-border)',
                    marginTop: '1.2rem',
                    paddingTop: '1rem',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.7rem',
                      marginBottom: '0.75rem',
                    }}
                  >
                    <strong style={{ fontSize: '0.88rem' }}>
                      Active Filters
                    </strong>

                    <button
                      type="button"
                      onClick={resetFilters}
                      className="btn btn-ghost btn-sm"
                    >
                      <X size={14} /> Clear All
                    </button>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.55rem',
                    }}
                  >
                    {activeFilters.map((item) => (
                      <span
                        key={item.key}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.45rem 0.75rem',
                          borderRadius: '20px',
                          background: 'var(--color-primary-soft)',
                          color: 'var(--color-primary)',
                          fontSize: '0.82rem',
                          fontWeight: 600,
                        }}
                      >
                        {item.label}

                        <button
                          type="button"
                          aria-label={`Remove ${item.label} filter`}
                          onClick={() => removeFilter(item.key)}
                          style={{
                            border: 0,
                            background: 'transparent',
                            color: 'inherit',
                            cursor: 'pointer',
                            padding: 0,
                            display: 'inline-flex',
                          }}
                        >
                          <X size={14} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginBottom: '1.25rem',
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                color: 'var(--color-text-secondary)',
                fontSize: '0.92rem',
              }}
            >
              <Filter size={15} />
              Showing <strong>{doctors.length}</strong> specialist profiles
            </span>

            <span
              style={{
                color: 'var(--color-text-muted)',
                fontSize: '0.82rem',
              }}
            >
              {activeFilters.length} active filters
            </span>
          </div>

          {loading ? (
            <div className="spinner-wrap">
              <div className="spinner" />
              <p>Loading doctor profiles...</p>
            </div>
          ) : doctors.length === 0 ? (
            <div className="card">
              <div
                className="card-body"
                style={{
                  textAlign: 'center',
                  padding: '3rem 1.5rem',
                }}
              >
                <Stethoscope
                  size={38}
                  color="var(--color-text-muted)"
                  style={{ marginBottom: '0.8rem' }}
                />

                <h3>No doctors found</h3>

                <p style={{ color: 'var(--color-text-secondary)' }}>
                  We couldn't find doctors matching your current search.
                  Try changing or removing some filters.
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="btn btn-primary btn-sm"
                >
                  <X size={15} /> Clear All Filters
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="grid-3">
                {doctors.map((doctor) => (
                  <DoctorCard key={doctor.id} doctor={doctor} />
                ))}
              </div>
              {pagination && (
                <Pagination
                  page={pagination.page}
                  pageSize={pagination.pageSize}
                  totalItems={pagination.totalItems}
                  onPageChange={setPage}
                  disabled={loading}
                />
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
