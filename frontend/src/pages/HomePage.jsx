import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Ambulance,
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Clock,
  HeartPulse,
  PhoneCall,
  Quote,
  ShieldCheck,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { hospitalService } from '../services/hospitalService';
import { doctorService } from '../services/doctorService';
import HospitalCard from '../components/HospitalCard';
import DoctorCard from '../components/DoctorCard';
import './HomePage.css';

const SERVICES = [
  {
    icon: Building2,
    title: 'Hospital Directory',
    description: 'Search sample multi-specialty hospitals by city, bed capacity, and clinical facilities.',
    to: '/hospitals',
  },
  {
    icon: Stethoscope,
    title: 'Specialist Doctors',
    description: 'Explore qualified doctors across Cardiology, Pediatrics, Neurology, Orthopedics, and more.',
    to: '/doctors',
  },
  {
    icon: CalendarCheck,
    title: 'Instant Slot Booking',
    description: 'Select your hospital, doctor, date, and open time slot with conflict-free scheduling.',
    to: '/appointments',
  },
  {
    icon: HeartPulse,
    title: 'First-Aid Education',
    description: 'Step-by-step educational awareness guides for burns, fractures, bleeding, choking, and CPR.',
    to: '/first-aid',
  },
];

const WHY_CHOOSE = [
  {
    icon: ShieldCheck,
    title: 'Role-Based Security',
    desc: 'JWT authentication, hashed passwords, and dedicated workspaces for patients, doctors, and admins.',
  },
  {
    icon: Clock,
    title: 'Zero Double Booking',
    desc: 'Database-level slot uniqueness prevents overlapping appointments for the same doctor and time.',
  },
  {
    icon: UserCheck,
    title: 'Unified Patient Records',
    desc: 'Track upcoming, completed, and cancelled visits plus medical emergency contacts in one dashboard.',
  },
  {
    icon: Activity,
    title: 'Clear Medical Guidance',
    desc: 'Prominent 112 emergency guidance and structured first-aid education clearly separated from clinical care.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Ananya Verma',
    role: 'Patient • Bengaluru (Sample Story)',
    quote: 'Finding a cardiologist and booking an open morning slot took less than two minutes without phone queues.',
  },
  {
    name: 'Rohan Kulkarni',
    role: 'Patient • Pune (Sample Story)',
    quote: 'Having my upcoming visits, blood group, and emergency contact details organized in one dashboard is reassuring.',
  },
  {
    name: 'Dr. Priya Nair',
    role: 'Pediatrician (Sample Story)',
    quote: 'A structured schedule view helps our clinical team stay prepared for every outpatient consultation.',
  },
];

export default function HomePage() {
  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiNotice, setApiNotice] = useState('');

  useEffect(() => {
    let active = true;
    async function loadFeatured() {
      try {
        const [hospData, docData] = await Promise.all([
          hospitalService.list(),
          doctorService.list(),
        ]);
        if (!active) return;
        setHospitals(hospData.slice(0, 3));
        setDoctors(docData.slice(0, 3));
      } catch {
        if (active) {
          setApiNotice('Connect the backend and PostgreSQL database to load live hospital and doctor records.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadFeatured();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <span className="section-eyebrow">
              <HeartPulse size={14} /> Centralized Digital Healthcare Platform
            </span>
            <h1 className="hero-title">Your Health, Our Priority</h1>
            <p className="hero-subtitle">
              MediRescue connects patients, specialist doctors, and trusted healthcare facilities in one
              intuitive platform. Search hospitals, explore verified physician profiles, book conflict-free
              appointments, and access essential emergency &amp; first-aid guidance.
            </p>
            <div className="hero-actions">
              <Link to="/hospitals" className="btn btn-primary btn-lg">
                <Building2 size={18} />
                Find Hospitals
              </Link>
              <Link to="/appointments" className="btn btn-outline btn-lg">
                <CalendarCheck size={18} />
                Book Appointment
              </Link>
            </div>
            <div className="hero-metrics">
              <div>
                <div className="hero-metric-val">24/7</div>
                <div className="hero-metric-lbl">Emergency Guidance &amp; 112 Info</div>
              </div>
              <div>
                <div className="hero-metric-val">100%</div>
                <div className="hero-metric-lbl">Conflict-Free Slot Booking</div>
              </div>
              <div>
                <div className="hero-metric-val">3 Roles</div>
                <div className="hero-metric-lbl">Patient, Doctor &amp; Admin Portals</div>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <img
              src="/images/hero-healthcare.svg"
              alt="MediRescue centralized healthcare platform illustration"
              style={{ width: '100%', height: 'auto' }}
            />
          </div>
        </div>
      </section>

      {/* Healthcare Services */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Healthcare Services</span>
            <h2 className="section-title">Everything You Need for Organized Care</h2>
            <p className="section-subtitle">
              Navigate seamlessly from hospital discovery to specialist appointments and preparedness resources.
            </p>
          </div>
          <div className="grid-4">
            {SERVICES.map((srv) => {
              const Icon = srv.icon;
              return (
                <Link key={srv.title} to={srv.to} className="card card-hover" style={{ color: 'inherit' }}>
                  <div className="card-body">
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 12,
                        background: 'var(--color-primary-soft)',
                        color: 'var(--color-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '1rem',
                      }}
                    >
                      <Icon size={24} />
                    </div>
                    <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>{srv.title}</h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', marginBottom: '0.85rem' }}>
                      {srv.description}
                    </p>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        fontSize: '0.86rem',
                        fontWeight: 600,
                        color: 'var(--color-primary)',
                      }}
                    >
                      Explore <ArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Hospitals */}
      <section className="section" style={{ background: '#FFFFFF', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Featured Hospitals (Sample Directory)</span>
            <h2 className="section-title">Explore Healthcare Facilities</h2>
            <p className="section-subtitle">
              Browse sample multi-specialty hospitals with facility filters, bed capacities, and affiliated doctors.
            </p>
          </div>

          {apiNotice && <div className="alert alert-info">{apiNotice}</div>}

          {loading ? (
            <div className="spinner-wrap">
              <div className="spinner" />
              <p>Loading featured hospitals...</p>
            </div>
          ) : hospitals.length > 0 ? (
            <div className="grid-3">
              {hospitals.map((hospital) => (
                <HospitalCard key={hospital.id} hospital={hospital} />
              ))}
            </div>
          ) : (
            <div className="card">
              <div className="card-body" style={{ textAlign: 'center' }}>
                <p style={{ margin: 0, color: 'var(--color-text-secondary)' }}>
                  No hospital records available yet. Visit the <Link to="/hospitals">Hospitals directory</Link> once the database is initialized.
                </p>
              </div>
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Link to="/hospitals" className="btn btn-outline">
              View All Hospitals <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Doctors */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Featured Specialists</span>
            <h2 className="section-title">Consult Experienced Doctors</h2>
            <p className="section-subtitle">
              View qualifications, consultation fees, and open schedule windows before booking.
            </p>
          </div>

          {loading ? (
            <div className="spinner-wrap">
              <div className="spinner" />
              <p>Loading featured doctors...</p>
            </div>
          ) : doctors.length > 0 ? (
            <div className="grid-3">
              {doctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          ) : (
            <div className="card">
              <div className="card-body" style={{ textAlign: 'center' }}>
                <p style={{ margin: 0, color: 'var(--color-text-secondary)' }}>
                  Doctor profiles will appear here once PostgreSQL is seeded.
                </p>
              </div>
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Link to="/doctors" className="btn btn-outline">
              Browse All Doctors <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Emergency Assistance Section */}
      <section className="section" style={{ paddingTop: '1.5rem' }}>
        <div className="container">
          <div className="emergency-banner-box">
            <div>
              <span
                className="badge"
                style={{
                  background: 'rgba(255,255,255,0.18)',
                  color: '#FFFFFF',
                  marginBottom: '0.85rem',
                }}
              >
                <Ambulance size={14} /> Emergency Guidance Notice
              </span>
              <h2 style={{ color: '#FFFFFF', fontSize: 'clamp(1.5rem, 2.5vw, 2.1rem)', marginBottom: '0.65rem' }}>
                Medical Emergency? Call India&apos;s National Helpline: 112
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.92)', marginBottom: '1.25rem', maxWidth: 640 }}>
                MediRescue provides emergency contact guidance and first-aid awareness, but it is{' '}
                <strong>not a replacement for emergency services</strong>. In any life-threatening situation,
                dial <strong>112</strong> (or <strong>108</strong> for state ambulance services) immediately.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
                <a
                  href="tel:112"
                  className="btn"
                  style={{ background: '#FFFFFF', color: '#B91C1C', fontWeight: 700 }}
                >
                  <PhoneCall size={16} /> Call 112 Now
                </a>
                <Link
                  to="/emergency"
                  className="btn"
                  style={{ background: 'rgba(255,255,255,0.16)', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.4)' }}
                >
                  Emergency Guide &amp; Nearby Care
                </Link>
              </div>
            </div>

            <div
              style={{
                background: 'rgba(255,255,255,0.12)',
                borderRadius: 16,
                padding: '1.5rem',
                border: '1px solid rgba(255,255,255,0.22)',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.9 }}>
                National Emergency Number
              </div>
              <div style={{ fontSize: '3.4rem', fontWeight: 800, fontFamily: 'var(--font-heading)', lineHeight: 1.1 }}>
                112
              </div>
              <div style={{ fontSize: '0.86rem', opacity: 0.9, marginTop: '0.4rem' }}>
                Police • Fire • Ambulance (India)
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose MediRescue */}
      <section className="section" style={{ background: '#FFFFFF', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Why Choose MediRescue</span>
            <h2 className="section-title">Built for Clarity, Safety &amp; Speed</h2>
            <p className="section-subtitle">
              Engineered with modern web standards, PostgreSQL relational integrity, and patient-first UX.
            </p>
          </div>
          <div className="grid-4">
            {WHY_CHOOSE.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="card">
                  <div className="card-body">
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 10,
                        background: 'var(--color-success-soft)',
                        color: 'var(--color-success)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '0.85rem',
                      }}
                    >
                      <Icon size={22} />
                    </div>
                    <h3 style={{ fontSize: '1.04rem' }}>{item.title}</h3>
                    <p style={{ fontSize: '0.89rem', color: 'var(--color-text-secondary)', margin: 0 }}>
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Patient Testimonials */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Community Feedback</span>
            <h2 className="section-title">What Users Value About MediRescue</h2>
            <p className="section-subtitle">
              Illustrative user perspectives highlighting streamlined booking and emergency readiness.
            </p>
          </div>
          <div className="grid-3">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="card">
                <div className="card-body">
                  <Quote size={24} color="#1677D2" style={{ marginBottom: '0.75rem', opacity: 0.7 }} />
                  <p style={{ fontSize: '0.94rem', color: 'var(--color-text-secondary)', marginBottom: '1.1rem' }}>
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <CheckCircle2 size={16} color="#16A34A" />
                    <div>
                      <strong style={{ fontSize: '0.92rem', display: 'block' }}>{t.name}</strong>
                      <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{t.role}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
