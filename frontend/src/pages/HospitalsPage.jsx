import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter } from 'lucide-react';
import { hospitalService } from '../services/hospitalService';
import { getErrorMessage } from '../services/api';
import HospitalCard from '../components/HospitalCard';
import SearchBar from '../components/SearchBar';

export default function HospitalsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [hospitals, setHospitals] = useState([]);
  const [filters, setFilters] = useState({ cities: [], facilities: [] });
  const [search, setSearch] = useState(() => searchParams.get('search') || '');
  const [city, setCity] = useState(() => searchParams.get('city') || '');
  const [facility, setFacility] = useState(() => searchParams.get('facility') || '');
  const [emergencyOnly, setEmergencyOnly] = useState(() => searchParams.get('emergencyOnly') === 'true');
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
    setSearchParams({});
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
