
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  Ambulance,
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  HeartPulse,
  PhoneCall,
  ShieldCheck,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { hospitalService } from '../services/hospitalService';
import { doctorService } from '../services/doctorService';
import HospitalCard from '../components/HospitalCard';
import DoctorCard from '../components/DoctorCard';
import SearchBar from '../components/SearchBar';
import SectionHeader from '../components/SectionHeader';
import ServiceCard from '../components/ServiceCard';
import TestimonialCard from '../components/TestimonialCard';
import './HomePage.css';

const SERVICES = [
  {
    icon: Building2,
    title: 'Hospital Directory',
    badge: 'Discovery',
    description: 'Search sample multi-specialty hospitals by city, bed capacity, and clinical facilities.',
    to: '/hospitals',
  },
  {
    icon: Stethoscope,
    title: 'Specialist Doctors',
    badge: 'Specialists',
    description: 'Explore qualified doctors across Cardiology, Pediatrics, Neurology, Orthopedics, and more.',
    to: '/doctors',
  },
  {
    icon: CalendarCheck,
    title: 'Instant Slot Booking',
    badge: 'Scheduling',
    description: 'Select your hospital, doctor, date, and open time slot with conflict-free scheduling.',
    to: '/appointments',
  },
  {
    icon: ClipboardList,
    title: 'Patient Health Portal',
    badge: 'Records',
    description: 'Manage your blood group, emergency contacts, allergies, and full appointment history.',
    to: '/dashboard/patient',
  },
  {
    icon: Ambulance,
    title: 'Emergency 112 Guidance',
    badge: 'Urgent Info',
    description: 'Direct access to India’s 112 & 108 helpline info, triage red flags, and preparation tips.',
    to: '/emergency',
  },
  {
    icon: HeartPulse,
    title: 'First-Aid Education',
    badge: 'Awareness',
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
    role: 'Patient • Bengaluru',
    tag: 'Sample Story',
    rating: 5,
    quote:
      'Finding a cardiologist and booking an open morning slot took less than two minutes without waiting on phone queues.',
  },
  {
    name: 'Rohan Kulkarni',
    role: 'Patient • Pune',
    tag: 'Sample Story',
    rating: 5,
    quote:
      'Having my upcoming visits, blood group, and emergency contact details organized in one dashboard gives real peace of mind.',
  },
  {
    name: 'Dr. Priya Nair',
    role: 'Pediatrician • Hyderabad',
    tag: 'Sample Story',
    rating: 5,
    quote:
      'A structured schedule view helps our clinical team review upcoming visits and stay prepared for every outpatient consultation.',
  },
];

export default function HomePage() {
  const navigate = useNavigate();

  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [cities, setCities] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiNotice, setApiNotice] = useState('');

  // Hospital quick search state
  const [hospSearch, setHospSearch] = useState('');
  const [hospCity, setHospCity] = useState('');
  const [hospFacility, setHospFacility] = useState('');
  const [hospEmergency, setHospEmergency] = useState(false);

  // Doctor quick search state
  const [docSearch, setDocSearch] = useState('');
  const [docSpec, setDocSpec] = useState('');
  const [docAvailable, setDocAvailable] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadLandingData() {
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
          setApiNotice(
            'Connect the backend and PostgreSQL database to load live hospital and doctor records.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }

      hospitalService
        .getFilters()
        .then((f) => {
          if (!active || !f) return;
          setCities(f.cities || []);
          setFacilities(f.facilities || []);
        })
        .catch(() => {});

      doctorService
        .getSpecializations()
        .then((specs) => {
          if (active && Array.isArray(specs)) {
            setSpecializations(specs);
          }
        })
        .catch(() => {});
    }

    loadLandingData();

    return () => {
      active = false;
    };
  }, []);

  const handleHospitalSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();

    if (hospSearch.trim()) params.set('search', hospSearch.trim());
    if (hospCity) params.set('city', hospCity);
    if (hospFacility) params.set('facility', hospFacility);
    if (hospEmergency) params.set('emergencyOnly', 'true');

    const qs = params.toString();
    navigate(`/hospitals${qs ? `?${qs}` : ''}`);
  };

  const handleDoctorSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();

    if (docSearch.trim()) params.set('search', docSearch.trim());
    if (docSpec) params.set('specialization', docSpec);
    if (docAvailable) params.set('availableOnly', 'true');

    const qs = params.toString();
    navigate(`/doctors${qs ? `?${qs}` : ''}`);
  };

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
              MediRescue connects patients, specialist doctors, and healthcare facilities in one unified
              platform. Search hospitals by facility, explore verified specialist profiles, book
              conflict-free appointments, and access essential 112 emergency &amp; first-aid guidance.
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

              <Link
                to="/emergency"
                className="btn btn-ghost btn-lg"
                style={{ color: 'var(--color-danger)' }}
              >
                <PhoneCall size={18} />
                Emergency 112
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
                <div className="hero-metric-val">3 Portals</div>
                <div className="hero-metric-lbl">Patient, Doctor &amp; Admin Dashboards</div>
              </div>
            </div>
          </div>

          <div className="hero-visual-wrap">
            <div className="hero-visual">
              <img
                src="/images/hero-healthcare.svg"
                alt="MediRescue centralized healthcare platform illustration"
                style={{ width: '100%', height: 'auto' }}
              />
            </div>

            <div className="hero-float-pill hero-float-top">
              <CheckCircle2 size={18} color="#16A34A" />
              <div>
                <strong style={{ display: 'block', lineHeight: 1.15 }}>
                  PostgreSQL Integrity
                </strong>
                <span style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>
                  Zero double-booked slots
                </span>
              </div>
            </div>

            <div className="hero-float-pill hero-float-bottom">
              <ShieldCheck size={18} color="#1677D2" />
              <div>
                <strong style={{ display: 'block', lineHeight: 1.15 }}>
                  Verified Workflows
                </strong>
                <span style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>
                  Sample care directory
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dual Hospital & Doctor Search Hub */}
      <section className="search-hub-section" aria-label="Quick Hospital and Doctor Search">
        <div className="container">
          <div className="search-hub-grid">
            <div className="search-hub-card">
              <h2 className="search-hub-title">
                <Building2 size={20} color="#1677D2" />
                Find a Hospital
              </h2>

              <p className="search-hub-sub">
                Search sample hospitals by name, city, clinical facility, or 24/7 emergency availability.
              </p>

              <SearchBar
                searchId="home-hospital-search"
                searchLabel="Hospital Name or Keyword"
                searchPlaceholder="e.g. Sunrise Care, Cardiology..."
                searchValue={hospSearch}
                onSearchChange={setHospSearch}
                selects={[
                  {
                    id: 'home-hospital-city',
                    label: 'City',
                    defaultOption: 'All Cities',
                    value: hospCity,
                    onChange: setHospCity,
                    options: cities,
                  },
                  {
                    id: 'home-hospital-facility',
                    label: 'Facility',
                    defaultOption: 'All Facilities',
                    value: hospFacility,
                    onChange: setHospFacility,
                    options: facilities,
                  },
                ]}
                checkbox={{
                  label: '24/7 Emergency',
                  checked: hospEmergency,
                  onChange: setHospEmergency,
                }}
                onSubmit={handleHospitalSearchSubmit}
                submitLabel="Search Hospitals"
              />
            </div>

            <div className="search-hub-card">
              <h2 className="search-hub-title">
                <Stethoscope size={20} color="#1677D2" />
                Find a Doctor
              </h2>

              <p className="search-hub-sub">
                Search specialists by name, medical department, and real-time booking availability.
              </p>

              <SearchBar
                searchId="home-doctor-search"
                searchLabel="Doctor or Hospital Name"
                searchPlaceholder="e.g. Dr. Aarav, Pediatrics..."
                searchValue={docSearch}
                onSearchChange={setDocSearch}
                selects={[
                  {
                    id: 'home-doctor-spec',
                    label: 'Specialization',
                    defaultOption: 'All Specializations',
                    value: docSpec,
                    onChange: setDocSpec,
                    options: specializations,
                  },
                ]}
                checkbox={{
                  label: 'Available Only',
                  checked: docAvailable,
                  onChange: setDocAvailable,
                }}
                onSubmit={handleDoctorSearchSubmit}
                submitLabel="Search Doctors"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Healthcare Services */}
      <section className="section">
        <div className="container">
          <SectionHeader
            eyebrow="Healthcare Services"
            title="Everything You Need for Organized Care"
            subtitle="Navigate seamlessly from hospital discovery to specialist appointments, patient portals, and preparedness resources."
          />

          <div className="grid-3">
            {SERVICES.map((srv) => (
              <ServiceCard key={srv.title} {...srv} />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Hospitals */}
      <section
        className="section"
        style={{
          background: '#FFFFFF',
          borderTop: '1px solid var(--color-border)',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div className="container">
          <SectionHeader
            eyebrow="Featured Hospitals (Sample Directory)"
            title="Explore Healthcare Facilities"
            subtitle="Browse sample multi-specialty hospitals with facility filters, bed capacities, and affiliated doctors."
          />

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
                  No hospital records available yet. Visit the{' '}
                  <Link to="/hospitals">Hospitals directory</Link> once the database is initialized.
                </p>
              </div>
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: '2.25rem' }}>
            <Link to="/hospitals" className="btn btn-outline">
              View All Hospitals <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Specialization Filters - New Feature */}
      <section className="section">
        <div className="container">
          <SectionHeader
            eyebrow="Find the Right Specialist"
            title="Explore Doctors by Specialization"
            subtitle="Choose a medical specialization to quickly find doctors and explore available consultation options."
          />

          {specializations.length > 0 ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '1rem',
              }}
            >
              {specializations.map((specialization) => (
                <Link
                  key={specialization}
                  to={`/doctors?specialization=${encodeURIComponent(specialization)}`}
                  className="card card-hover"
                  style={{
                    textDecoration: 'none',
                    color: 'var(--color-text)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.85rem',
                    padding: '1.2rem',
                    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  }}
                >
                  <span
                    style={{
                      width: 44,
                      height: 44,
                      minWidth: 44,
                      borderRadius: 12,
                      background: 'var(--color-primary-soft)',
                      color: 'var(--color-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Stethoscope size={22} />
                  </span>

                  <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                    {specialization}
                  </span>

                  <ArrowRight
                    size={17}
                    style={{ marginLeft: 'auto', color: 'var(--color-primary)' }}
                  />
                </Link>
              ))}
            </div>
          ) : (
            <div className="card">
              <div className="card-body" style={{ textAlign: 'center' }}>
                <p style={{ color: 'var(--color-text-secondary)', margin: 0 }}>
                  Doctor specializations will appear here when the doctor directory is available.
                </p>
                <Link
                  to="/doctors"
                  className="btn btn-outline"
                  style={{ marginTop: '1rem' }}
                >
                  Browse All Doctors <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Featured Doctors */}
      <section className="section">
        <div className="container">
          <SectionHeader
            eyebrow="Featured Specialists"
            title="Consult Experienced Doctors"
            subtitle="View qualifications, consultation fees, hospital affiliations, and open schedule windows before booking."
          />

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

          <div style={{ textAlign: 'center', marginTop: '2.25rem' }}>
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

              <h2
                style={{
                  color: '#FFFFFF',
                  fontSize: 'clamp(1.5rem, 2.5vw, 2.15rem)',
                  marginBottom: '0.65rem',
                }}
              >
                Medical Emergency? Call India&apos;s National Helpline: 112
              </h2>

              <p
                style={{
                  color: 'rgba(255,255,255,0.92)',
                  marginBottom: '1rem',
                  maxWidth: 650,
                }}
              >
                MediRescue provides emergency contact guidance and first-aid awareness, but it is{' '}
                <strong>not a replacement for emergency services</strong> and does not dispatch ambulances.
                In any life-threatening situation, dial <strong>112</strong> (or <strong>108</strong> for
                state ambulance services) immediately.
              </p>

              <div className="emergency-steps-row">
                <div className="emergency-step-pill">
                  <strong>1. Stay Safe</strong>
                  <div>Move away from traffic, fire, or electrical hazards.</div>
                </div>

                <div className="emergency-step-pill">
                  <strong>2. Dial 112 / 108</strong>
                  <div>Share exact landmarks, floor, and symptoms clearly.</div>
                </div>

                <div className="emergency-step-pill">
                  <strong>3. Basic First Aid</strong>
                  <div>Apply steady pressure or cool minor burns while waiting.</div>
                </div>
              </div>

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
                  style={{
                    background: 'rgba(255,255,255,0.16)',
                    color: '#FFFFFF',
                    borderColor: 'rgba(255,255,255,0.4)',
                  }}
                >
                  Emergency Guide &amp; Nearby Care
                </Link>

                <Link
                  to="/first-aid"
                  className="btn"
                  style={{
                    background: 'rgba(255,255,255,0.16)',
                    color: '#FFFFFF',
                    borderColor: 'rgba(255,255,255,0.4)',
                  }}
                >
                  First-Aid Steps
                </Link>
              </div>
            </div>

            <div
              style={{
                background: 'rgba(255,255,255,0.12)',
                borderRadius: 18,
                padding: '1.75rem 1.5rem',
                border: '1px solid rgba(255,255,255,0.24)',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  fontSize: '0.82rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  opacity: 0.92,
                }}
              >
                National Emergency Number
              </div>

              <div
                style={{
                  fontSize: '3.6rem',
                  fontWeight: 800,
                  fontFamily: 'var(--font-heading)',
                  lineHeight: 1.08,
                }}
              >
                112
              </div>

              <div
                style={{
                  fontSize: '0.86rem',
                  opacity: 0.92,
                  marginTop: '0.4rem',
                  marginBottom: '1rem',
                }}
              >
                Police • Fire • Ambulance (India)
              </div>

              <div
                style={{
                  background: 'rgba(255,255,255,0.14)',
                  borderRadius: 10,
                  padding: '0.6rem',
                  fontSize: '0.84rem',
                }}
              >
                State Ambulance Helpline: <strong>108</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose MediRescue */}
      <section
        className="section"
        style={{
          background: '#FFFFFF',
          borderTop: '1px solid var(--color-border)',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div className="container">
          <SectionHeader
            eyebrow="Why Choose MediRescue"
            title="Built for Clarity, Safety & Speed"
            subtitle="Engineered with modern web standards, PostgreSQL relational integrity, and patient-first UX."
          />

          <div className="grid-4">
            {WHY_CHOOSE.map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.title} className="card card-hover">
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

                    <p
                      style={{
                        fontSize: '0.89rem',
                        color: 'var(--color-text-secondary)',
                        margin: 0,
                      }}
                    >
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
          <SectionHeader
            eyebrow="Community Feedback"
            title="What Users Value About MediRescue"
            subtitle="Illustrative user perspectives highlighting streamlined booking, verified specialist discovery, and emergency readiness."
          />

          <div className="grid-3">
            {TESTIMONIALS.map((t) => (
              <TestimonialCard key={t.name} {...t} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
