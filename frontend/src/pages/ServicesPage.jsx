import { Link } from 'react-router-dom';
import {
  Activity,
  Ambulance,
  Building2,
  CalendarCheck,
  ClipboardList,
  HeartPulse,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';

const SERVICE_MODULES = [
  {
    icon: Building2,
    title: 'Hospital Directory & Facility Search',
    description:
      'Filter healthcare facilities by city, available clinical departments (ICU, NICU, Cath Lab, Pathology, MRI), and 24/7 emergency availability.',
    cta: 'Browse Hospitals',
    to: '/hospitals',
  },
  {
    icon: Stethoscope,
    title: 'Specialist Doctor Discovery',
    description:
      'Review doctor credentials, years of experience, consultation fees, affiliated hospitals, and weekly consultation schedules.',
    cta: 'Explore Doctors',
    to: '/doctors',
  },
  {
    icon: CalendarCheck,
    title: 'Conflict-Free Appointment Scheduling',
    description:
      'Pick a hospital, specialist, date, and open 30-minute time slot. Automated server-side and database validation blocks double booking.',
    cta: 'Book Appointment',
    to: '/appointments',
  },
  {
    icon: ClipboardList,
    title: 'Patient Health & Visit Dashboard',
    description:
      'Manage blood group, allergies, emergency contact details, and monitor upcoming, completed, or cancelled visits in one workspace.',
    cta: 'Patient Dashboard',
    to: '/dashboard/patient',
  },
  {
    icon: Ambulance,
    title: 'Emergency Guidance & 112 Access',
    description:
      'Quick access to India’s national emergency number 112, ambulance preparation steps, and emergency-capable hospitals.',
    cta: 'Emergency Info',
    to: '/emergency',
  },
  {
    icon: HeartPulse,
    title: 'First-Aid Educational Guides',
    description:
      'Clear, structured educational checklists for burns, wounds, fractures, choking, electric shock, and CPR awareness.',
    cta: 'Read First Aid',
    to: '/first-aid',
  },
];

export default function ServicesPage() {
  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>Healthcare Services</h1>
          <p>
            Comprehensive digital tools designed to connect patients, specialists, and hospital administrators
            with clarity and reliability.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-3">
            {SERVICE_MODULES.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="card card-hover" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div className="card-body" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div
                      style={{
                        width: 50,
                        height: 50,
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
                    <h2 style={{ fontSize: '1.15rem', marginBottom: '0.55rem' }}>{item.title}</h2>
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem', flex: 1 }}>
                      {item.description}
                    </p>
                    <Link to={item.to} className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-start' }}>
                      {item.cta}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="card" style={{ marginTop: '2.5rem', background: '#FFFFFF' }}>
            <div className="card-body" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    background: 'var(--color-success-soft)',
                    color: 'var(--color-success)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ShieldCheck size={24} />
                </div>
                <div>
                  <h3 style={{ marginBottom: '0.2rem' }}>Need Help Choosing a Department?</h3>
                  <p style={{ margin: 0, color: 'var(--color-text-secondary)', fontSize: '0.92rem' }}>
                    Reach out to our support team or browse specialists by department.
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <Link to="/doctors" className="btn btn-primary">
                  <Activity size={16} /> Explore Specialists
                </Link>
                <Link to="/contact" className="btn btn-outline">
                  Contact Support
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
