import { Link } from 'react-router-dom';
import { Award, Building2, Database, HeartHandshake, Lock, Users } from 'lucide-react';

export default function AboutPage() {
  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>About MediRescue</h1>
          <p>
            A centralized healthcare management system built to bridge patients, specialist physicians,
            and hospitals with transparent workflows.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'center', marginBottom: '3rem' }}>
            <div>
              <span className="section-eyebrow">Our Mission</span>
              <h2 className="section-title">Making Healthcare Navigation Clear &amp; Accessible</h2>
              <p style={{ color: 'var(--color-text-secondary)' }}>
                MediRescue was architected to eliminate fragmented healthcare discovery. Instead of juggling
                disconnected directories and phone lines, patients can locate appropriate hospitals, verify
                doctor specializations and fees, reserve open consultation slots, and access reliable
                first-aid education from one cohesive web application.
              </p>
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
                For hospital administrators and clinical staff, MediRescue enforces structured relational
                data in PostgreSQL, role-based access control, and conflict-free appointment management.
              </p>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Link to="/hospitals" className="btn btn-primary">
                  Explore Hospitals
                </Link>
                <Link to="/contact" className="btn btn-outline">
                  Get in Touch
                </Link>
              </div>
            </div>

            <div className="card">
              <div className="card-body">
                <img
                  src="/images/hero-healthcare.svg"
                  alt="MediRescue healthcare architecture"
                  style={{ borderRadius: 'var(--radius-md)' }}
                />
              </div>
            </div>
          </div>

          <div className="grid-3">
            <div className="card">
              <div className="card-body">
                <Database size={26} color="#1677D2" style={{ marginBottom: '0.75rem' }} />
                <h3>Relational Reliability</h3>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem', margin: 0 }}>
                  Backed by PostgreSQL with foreign keys, indexed lookups, and partial unique indexes that
                  guarantee no doctor can be double-booked.
                </p>
              </div>
            </div>

            <div className="card">
              <div className="card-body">
                <Lock size={26} color="#16A34A" style={{ marginBottom: '0.75rem' }} />
                <h3>Privacy &amp; Security First</h3>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem', margin: 0 }}>
                  Passwords are salted and hashed with bcryptjs, and protected routes enforce JWT token
                  verification and role authorization.
                </p>
              </div>
            </div>

            <div className="card">
              <div className="card-body">
                <HeartHandshake size={26} color="#1677D2" style={{ marginBottom: '0.75rem' }} />
                <h3>Responsible Guidance</h3>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem', margin: 0 }}>
                  All sample records are clearly labeled for development, and emergency resources direct users
                  to India&apos;s official 112 helpline for urgent care.
                </p>
              </div>
            </div>
          </div>

          <div className="grid-3" style={{ marginTop: '1.5rem' }}>
            <div className="card">
              <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <Building2 size={24} color="#1677D2" />
                <div>
                  <strong>Multi-Facility Network</strong>
                  <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>City &amp; specialty filtering</div>
                </div>
              </div>
            </div>
            <div className="card">
              <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <Users size={24} color="#1677D2" />
                <div>
                  <strong>Dedicated Portals</strong>
                  <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Patient, Doctor &amp; Admin views</div>
                </div>
              </div>
            </div>
            <div className="card">
              <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <Award size={24} color="#16A34A" />
                <div>
                  <strong>Full-Stack Standards</strong>
                  <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>React, Express &amp; PostgreSQL</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
