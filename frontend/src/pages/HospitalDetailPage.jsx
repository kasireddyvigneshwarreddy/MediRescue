import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BedDouble,
  CalendarCheck,
  Clock,
  Mail,
  MapPin,
  Phone,
  PhoneCall,
  Star,
} from 'lucide-react';
import { hospitalService } from '../services/hospitalService';
import { getErrorMessage } from '../services/api';
import DoctorCard from '../components/DoctorCard';
import EmergencyCallButton from '../components/EmergencyCallButton';
import ShareButton from '../components/ShareButton';

export default function HospitalDetailPage() {
  const { id } = useParams();
  const [hospital, setHospital] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    hospitalService
      .getById(id)
      .then((data) => {
        if (active) setHospital(data);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to load hospital details.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="spinner-wrap">
        <div className="spinner" />
        <p>Loading hospital profile...</p>
      </div>
    );
  }

  if (error || !hospital) {
    return (
      <div className="container section">
        <div className="alert alert-error">{error || 'Hospital not found.'}</div>
        <Link to="/hospitals" className="btn btn-outline">
          <ArrowLeft size={16} /> Back to Hospitals
        </Link>
      </div>
    );
  }

  const facilities = Array.isArray(hospital.facilities) ? hospital.facilities : [];
  const doctors = Array.isArray(hospital.doctors) ? hospital.doctors : [];

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <Link to="/hospitals" style={{ color: '#DBEAFE', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.85rem', fontSize: '0.9rem' }}>
            <ArrowLeft size={16} /> Back to Hospital Directory
          </Link>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
            <h1>{hospital.name}</h1>
            <ShareButton title={hospital.name} text={`Hospital information for ${hospital.name} on MediRescue.`} />
          </div>
              <p>
                {hospital.address}, {hospital.city}, {hospital.state} {hospital.pincode || ''}
              </p>
            </div>
            <Link to={`/appointments?hospitalId=${hospital.id}`} className="btn" style={{ background: '#FFFFFF', color: '#1677D2', fontWeight: 700 }}>
              <CalendarCheck size={16} /> Book Appointment Here
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'start', marginBottom: '3rem' }}>
            <div className="card" style={{ overflow: 'hidden' }}>
              <img
                src={hospital.image_url || '/images/hospital-1.svg'}
                alt={hospital.name}
                style={{ width: '100%', height: 290, objectFit: 'cover' }}
              />
              <div className="card-body">
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                  <span className="badge badge-amber">
                    <Star size={12} fill="currentColor" /> {Number(hospital.rating || 4.5).toFixed(1)} Rating
                  </span>
                  {hospital.emergency_available && (
                    <span className="badge badge-green">24/7 Emergency Services</span>
                  )}
                  <span className="badge badge-blue">Sample Facility Record</span>
                </div>
                <h2 style={{ fontSize: '1.25rem' }}>Overview</h2>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.25rem' }}>
                  {hospital.description}
                </p>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.65rem' }}>Available Facilities</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                  {facilities.map((item) => (
                    <span key={item} className="badge badge-blue">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h2 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>Contact &amp; Operations</h2>

                <div style={{ display: 'flex', gap: '0.7rem', alignItems: 'flex-start' }}>
                  <MapPin size={18} color="#1677D2" style={{ marginTop: 2 }} />
                  <div>
                    <strong>Address</strong>
                    <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem' }}>
                      {hospital.address}, {hospital.city}, {hospital.state} {hospital.pincode || ''}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.7rem', alignItems: 'flex-start' }}>
                  <Phone size={18} color="#1677D2" style={{ marginTop: 2 }} />
                  <div>
                    <strong>Reception Phone</strong>
                    <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem' }}>
                      {hospital.phone}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.7rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                  <PhoneCall size={18} color="#DC2626" style={{ marginTop: 2 }} />
                  <div>
                    <strong>Emergency Desk (Sample)</strong>
                    <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem' }}>
                      {hospital.emergency_phone || hospital.phone} (In real emergencies dial 112)
                    </div>
                    <EmergencyCallButton phone={hospital.emergency_phone || hospital.phone} label="Call hospital desk" />
                  </div>
                </div>

                {hospital.email && (
                  <div style={{ display: 'flex', gap: '0.7rem', alignItems: 'flex-start' }}>
                    <Mail size={18} color="#1677D2" style={{ marginTop: 2 }} />
                    <div>
                      <strong>Email</strong>
                      <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem' }}>
                        {hospital.email}
                      </div>
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '0.7rem', alignItems: 'flex-start' }}>
                  <Clock size={18} color="#16A34A" style={{ marginTop: 2 }} />
                  <div>
                    <strong>Hours</strong>
                    <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem' }}>
                      {hospital.opening_hours}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.7rem', alignItems: 'flex-start' }}>
                  <BedDouble size={18} color="#1677D2" style={{ marginTop: 2 }} />
                  <div>
                    <strong>Configured Bed Capacity</strong>
                    <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem' }}>
                      {hospital.bed_capacity} beds (sample specification)
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1.25rem' }}>
              Doctors at {hospital.name} ({doctors.length})
            </h2>
            {doctors.length === 0 ? (
              <div className="card">
                <div className="card-body">No doctors listed for this hospital yet.</div>
              </div>
            ) : (
              <div className="grid-3">
                {doctors.map((doctor) => (
                  <DoctorCard key={doctor.id} doctor={doctor} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
