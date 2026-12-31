import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Ambulance,
  Building2,
  CheckCircle2,
  MapPin,
  PhoneCall,
  ShieldAlert,
} from 'lucide-react';
import { hospitalService } from '../services/hospitalService';
import EmergencyCallButton from '../components/EmergencyCallButton';
import EmergencyNotice from '../components/EmergencyNotice';
import CopyButton from '../components/CopyButton';

const HELPLINES = [
  { number: '112', label: 'National Emergency Helpline (India)', desc: 'Unified Police, Fire, and Medical Emergency' },
  { number: '108', label: 'Emergency Ambulance Service', desc: 'State emergency medical response & trauma transport' },
  { number: '102', label: 'Maternal & Child Ambulance', desc: 'Dedicated transport for expectant mothers and infants' },
  { number: '1073', label: 'Road Accident Helpline', desc: 'Highway & traffic trauma emergency support' },
];

const AMBULANCE_CHECKLIST = [
  'Stay calm and move the person away from immediate traffic, fire, or electrical hazards if safe to do so.',
  'Dial 112 or 108 immediately and keep your phone line free for callback instructions.',
  'Share your exact street address, nearest landmark, floor number, and a reachable callback phone number.',
  'Describe the person’s breathing status, consciousness, and visible symptoms clearly to the dispatcher.',
  'Keep identification, known allergies, and current medication lists ready for paramedics.',
];

export default function EmergencyPage() {
  const [emergencyHospitals, setEmergencyHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [hospitalSearch, setHospitalSearch] = useState('');

  const loadEmergencyHospitals = useCallback(() => {
    setLoading(true);
    setLoadError(false);
    hospitalService
      .list({ emergencyOnly: 'true' })
      .then((data) => setEmergencyHospitals(data))
      .catch(() => {
        setEmergencyHospitals([]);
        setLoadError(true);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadEmergencyHospitals();
  }, [loadEmergencyHospitals]);

  const filteredHospitals = useMemo(() => {
    const query = hospitalSearch.trim().toLocaleLowerCase();
    if (!query) return emergencyHospitals;

    return emergencyHospitals.filter((hospital) =>
      [hospital.name, hospital.city, hospital.address, hospital.emergency_phone, hospital.phone]
        .filter(Boolean)
        .some((value) => String(value).toLocaleLowerCase().includes(query))
    );
  }, [emergencyHospitals, hospitalSearch]);

  return (
    <div>
      <section
        style={{
          background: 'linear-gradient(135deg, #991B1B 0%, #DC2626 100%)',
          color: '#FFFFFF',
          padding: '3.25rem 0',
        }}
      >
        <div className="container">
          <span
            className="badge"
            style={{ background: 'rgba(255,255,255,0.18)', color: '#FFFFFF', marginBottom: '0.85rem' }}
          >
            <AlertTriangle size={14} /> Urgent Medical Guidance
          </span>
          <h1 style={{ color: '#FFFFFF', fontSize: 'clamp(1.9rem, 3.2vw, 2.65rem)', marginBottom: '0.65rem' }}>
            Emergency Assistance &amp; Helpline 112
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.92)', maxWidth: 720, marginBottom: '1.5rem' }}>
            If someone is experiencing chest pain, severe bleeding, difficulty breathing, unconsciousness,
            or sudden trauma, call India&apos;s national emergency number <strong>112</strong> immediately.
          </p>
          <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
            <a href="tel:112" className="btn btn-lg" style={{ background: '#FFFFFF', color: '#B91C1C', fontWeight: 800 }}>
              <PhoneCall size={18} /> Dial 112 Now
            </a>
            <a
              href="tel:108"
              className="btn btn-lg"
              style={{ background: 'rgba(255,255,255,0.16)', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.45)' }}
            >
              <Ambulance size={18} /> Dial 108 Ambulance
            </a>
            <Link
              to="/first-aid"
              className="btn btn-lg"
              style={{ background: 'rgba(255,255,255,0.16)', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.45)' }}
            >
              View First-Aid Guide
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <EmergencyNotice />
          {/* Mandatory Safety Disclaimer */}
          <div className="alert alert-warning" style={{ marginBottom: '2.25rem' }}>
            <ShieldAlert size={22} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Important Notice:</strong> MediRescue is an informational healthcare portal and appointment
              scheduler. It is <strong>not a replacement for emergency services</strong>, does not dispatch
              ambulances, and does not provide live ambulance tracking. Always contact <strong>112</strong> or{' '}
              <strong>108</strong> directly during a medical emergency.
            </div>
          </div>

          {/* Helpline Cards */}
          <h2 style={{ fontSize: '1.45rem', marginBottom: '1.15rem' }}>Quick Emergency Helplines (India)</h2>
          <div className="grid-4" style={{ marginBottom: '2.75rem' }}>
            {HELPLINES.map((item) => (
              <div key={item.number} className="card">
                <div className="card-body">
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: '#DC2626', fontFamily: 'var(--font-heading)' }}>
                    {item.number}
                  </div>
                  <h3 style={{ fontSize: '1rem', marginBottom: '0.35rem' }}>{item.label}</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
                    {item.desc}
                  </p>
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                    <a href={`tel:${item.number}`} className="btn btn-danger btn-sm">
                      <PhoneCall size={14} /> Call {item.number}
                    </a>
                    <CopyButton value={item.number} label={`Copy helpline number ${item.number}`} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Ambulance Guidance */}
          <div className="grid-2" style={{ alignItems: 'start', marginBottom: '2.75rem' }}>
            <div className="card">
              <div className="card-body">
                <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Ambulance size={22} color="#1677D2" /> When Calling an Ambulance
                </h2>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {AMBULANCE_CHECKLIST.map((step) => (
                    <li key={step} style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start', fontSize: '0.92rem' }}>
                      <CheckCircle2 size={18} color="#16A34A" style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="card">
              <div className="card-body">
                <h2 style={{ fontSize: '1.25rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Building2 size={22} color="#1677D2" /> Red-Flag Symptoms Requiring Immediate 112 Care
                </h2>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem' }}>
                  Do not wait for an outpatient appointment if a person exhibits:
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.15rem' }}>
                  {[
                    'Severe chest pain or pressure',
                    'Difficulty breathing',
                    'Sudden weakness or slurred speech',
                    'Uncontrolled bleeding',
                    'Loss of consciousness',
                    'Major burns or electric shock',
                    'Seizures or severe allergic swelling',
                  ].map((symptom) => (
                    <span key={symptom} className="badge badge-red">
                      {symptom}
                    </span>
                  ))}
                </div>
                <Link to="/first-aid" className="btn btn-outline btn-sm">
                  Review First-Aid Awareness Steps
                </Link>
              </div>
            </div>
          </div>

          {/* Sample Emergency-Capable Hospitals */}
          <h2 style={{ fontSize: '1.45rem', marginBottom: '0.45rem' }}>
            24/7 Emergency-Capable Hospitals (Sample Directory)
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.25rem', fontSize: '0.92rem' }}>
            Sample hospital records marked with 24/7 emergency facilities. Confirm hospital availability directly by phone before travel.
          </p>

          {!loading && emergencyHospitals.length > 0 && (
            <div style={{ marginBottom: '1rem', maxWidth: 520 }}>
              <label htmlFor="emergency-hospital-search" style={{ display: 'block', fontWeight: 600, marginBottom: '0.4rem' }}>
                Find an emergency hospital
              </label>
              <input
                id="emergency-hospital-search"
                type="search"
                className="form-control"
                placeholder="Search by hospital name, city, or address"
                value={hospitalSearch}
                onChange={(event) => setHospitalSearch(event.target.value)}
                aria-describedby="emergency-hospital-search-count"
              />
              <p id="emergency-hospital-search-count" aria-live="polite" style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', marginTop: '0.4rem' }}>
                Showing {filteredHospitals.length} of {emergencyHospitals.length} emergency hospitals
              </p>
            </div>
          )}

          {loading ? (
            <div className="spinner-wrap">
              <div className="spinner" />
              <p>Loading emergency directory...</p>
            </div>
          ) : loadError ? (
            <div className="card" role="alert">
              <div className="card-body">
                <p style={{ marginBottom: '0.85rem' }}>
                  The emergency hospital directory could not be loaded. Check your connection and try again.
                </p>
                <button type="button" className="btn btn-outline btn-sm" onClick={loadEmergencyHospitals}>
                  Retry loading hospitals
                </button>
              </div>
            </div>
          ) : emergencyHospitals.length === 0 ? (
            <div className="card">
              <div className="card-body">
                Emergency-capable sample hospital listings will appear once the backend database is connected.
              </div>
            </div>
          ) : filteredHospitals.length === 0 ? (
            <div className="card" role="status">
              <div className="card-body">
                No emergency hospitals match “{hospitalSearch.trim()}”. Try another hospital name, city, or address.
              </div>
            </div>
          ) : (
            <div className="grid-3">
              {filteredHospitals.map((h) => (
                <div key={h.id} className="card">
                  <div className="card-body">
                    <span className="badge badge-green" style={{ marginBottom: '0.55rem' }}>
                      24/7 Emergency (Sample)
                    </span>
                    <h3 style={{ fontSize: '1.08rem', marginBottom: '0.35rem' }}>{h.name}</h3>
                    <p style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)', display: 'flex', gap: '0.35rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <MapPin size={14} color="#1677D2" />
                      {h.address}, {h.city}
                    </p>
                    <p style={{ fontSize: '0.88rem', marginBottom: '0.9rem' }}>
                      <strong>Emergency Desk:</strong> {h.emergency_phone || h.phone}
                    </p>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <EmergencyCallButton phone={h.emergency_phone || h.phone} label="Call hospital desk" className="btn btn-danger btn-sm" />
                      <Link to={`/hospitals/${h.id}`} className="btn btn-outline btn-sm">
                        View Hospital Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
