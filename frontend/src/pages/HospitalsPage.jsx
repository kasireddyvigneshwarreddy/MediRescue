
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search, X, MapPin, Building2 } from 'lucide-react';
import { hospitalService } from '../services/hospitalService';
import { getErrorMessage } from '../services/api';
import HospitalCard from '../components/HospitalCard';
import SearchBar from '../components/SearchBar';
import Pagination from '../components/Pagination';

export default function HospitalsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [hospitals, setHospitals] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const pageSize = 12;
  const [filters, setFilters] = useState({ cities: [], facilities: [] });
  const [search, setSearch] = useState(() => searchParams.get('search') || '');
  const [city, setCity] = useState(() => searchParams.get('city') || '');
  const [facility, setFacility] = useState(() => searchParams.get('facility') || '');
  const [emergencyOnly, setEmergencyOnly] = useState(
    () => searchParams.get('emergencyOnly') === 'true'
  );
  const [minBeds, setMinBeds] = useState('0');
  const [sortBy, setSortBy] = useState('rating');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHospitals = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await hospitalService.listPage({
        search: search.trim(),
        city,
        facility,
        emergencyOnly: emergencyOnly ? 'true' : 'false',
        minBeds,
        sortBy,
        page,
        pageSize,
      });

      setHospitals(response.data || []);
      setPagination(response.pagination || null);
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'Unable to load hospitals. Ensure the backend and PostgreSQL are running.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, [search, city, facility, emergencyOnly, minBeds, sortBy, page]);

  useEffect(() => {
    hospitalService
      .getFilters()
      .then((data) => setFilters(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search, city, facility, emergencyOnly, minBeds, sortBy]);

  useEffect(() => {
    const timer = setTimeout(loadHospitals, 250);
    return () => clearTimeout(timer);
  }, [loadHospitals]);

  const activeFilters = [
    search.trim() && { label: `Search: ${search.trim()}`, key: 'search' },
    city && { label: `City: ${city}`, key: 'city' },
    facility && { label: `Facility: ${facility}`, key: 'facility' },
    emergencyOnly && { label: '24/7 Emergency', key: 'emergency' },
  ].filter(Boolean);

  const resetFilters = () => {
    setSearch('');
    setCity('');
    setFacility('');
    setEmergencyOnly(false);
    setMinBeds('0');
    setSortBy('rating');
    setSearchParams({});
  };

  const removeFilter = (key) => {
    if (key === 'search') setSearch('');
    if (key === 'city') setCity('');
    if (key === 'facility') setFacility('');
    if (key === 'emergency') setEmergencyOnly(false);
  };

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>Hospital Directory</h1>
          <p>
            Search healthcare centers by name, city, clinical facilities,
            and 24/7 emergency readiness.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '2.25rem' }}>
        <div className="container">
          <div className="alert alert-info" style={{ marginBottom: '1.5rem' }}>
            <strong>Directory Notice:</strong> Hospital listings and bed
            capacities shown here are sample development records and do not
            represent live clinical bed availability.
          </div>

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
                  Find Your Hospital
                </h2>
              </div>

              <SearchBar
                searchId="hospital-search"
                searchLabel="Search Hospital"
                searchPlaceholder="Name, specialty, or city..."
                searchValue={search}
                onSearchChange={setSearch}
                selects={[
                  {
                    id: 'hospital-city',
                    label: 'Location (City)',
                    defaultOption: 'All Cities',
                    value: city,
                    onChange: setCity,
                    options: filters.cities,
                  },
                  {
                    id: 'hospital-facility',
                    label: 'Facility',
                    defaultOption: 'All Facilities',
                    value: facility,
                    onChange: setFacility,
                    options: filters.facilities,
                  },
                ]}
                checkbox={{
                  label: '24/7 Emergency',
                  checked: emergencyOnly,
                  onChange: setEmergencyOnly,
                }}
                onReset={resetFilters}
              />
              <div className="grid-2" style={{ marginTop: '1rem', gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="hospital-min-beds">Minimum bed capacity</label>
                  <input id="hospital-min-beds" className="form-control" type="number" min="0" max="100000" value={minBeds} onChange={(e) => setMinBeds(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="hospital-sort">Sort hospitals by</label>
                  <select id="hospital-sort" className="form-control" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                    <option value="rating">Highest rated</option>
                    <option value="name">Name (A–Z)</option>
                    <option value="beds">Largest capacity</option>
                  </select>
                </div>
              </div>

              {activeFilters.length > 0 && (
                <div
                  style={{
                    marginTop: '1.25rem',
                    paddingTop: '1rem',
                    borderTop: '1px solid var(--color-border)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.75rem',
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
                          gap: '0.45rem',
                          padding: '0.45rem 0.7rem',
                          borderRadius: 20,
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
                            display: 'inline-flex',
                            padding: 0,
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
              Showing <strong>{hospitals.length}</strong> hospitals
            </span>

            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: 'var(--color-text-muted)',
                fontSize: '0.82rem',
              }}
            >
              <MapPin size={14} />
              {activeFilters.length} active filters
            </span>
          </div>

          {loading ? (
            <div className="spinner-wrap">
              <div className="spinner" />
              <p>Loading hospital directory...</p>
            </div>
          ) : hospitals.length === 0 ? (
            <div className="card">
              <div
                className="card-body"
                style={{
                  textAlign: 'center',
                  padding: '3rem 1.5rem',
                }}
              >
                <Building2
                  size={38}
                  color="var(--color-text-muted)"
                  style={{ marginBottom: '0.8rem' }}
                />

                <h3>No hospitals found</h3>

                <p style={{ color: 'var(--color-text-secondary)' }}>
                  We couldn't find hospitals matching your current search.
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
                {hospitals.map((hospital) => (
                  <HospitalCard key={hospital.id} hospital={hospital} />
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
