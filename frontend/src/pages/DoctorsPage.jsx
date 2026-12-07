import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter } from 'lucide-react';
import { doctorService } from '../services/doctorService';
import { getErrorMessage } from '../services/api';
import DoctorCard from '../components/DoctorCard';
import SearchBar from '../components/SearchBar';

export default function DoctorsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [search, setSearch] = useState(() => searchParams.get('search') || '');
  const [specialization, setSpecialization] = useState(() => searchParams.get('specialization') || '');
  const [availableOnly, setAvailableOnly] = useState(() => searchParams.get('availableOnly') === 'true');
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
    setSearchParams({});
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
