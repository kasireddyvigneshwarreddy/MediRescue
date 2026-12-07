import { Link } from 'react-router-dom';
import { CalendarCheck, Globe, Mail, MapPin, Phone, PhoneCall, Share2, ShieldAlert } from 'lucide-react';
import Logo from './Logo';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-cta-bar">
          <div>
            <h3 style={{ color: '#FFFFFF', fontSize: '1.2rem', marginBottom: '0.25rem' }}>
              Ready to Schedule Your Consultation?
            </h3>
            <p style={{ margin: 0, color: 'rgba(255,255,255,0.82)', fontSize: '0.92rem' }}>
              Browse sample hospitals and specialist schedules, or review our first-aid awareness guide.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.7rem', flexWrap: 'wrap' }}>
            <Link to="/appointments" className="btn" style={{ background: '#FFFFFF', color: '#1677D2', fontWeight: 700 }}>
              <CalendarCheck size={16} /> Book Appointment
            </Link>
            <Link
              to="/emergency"
              className="btn"
              style={{ background: 'rgba(220,38,38,0.88)', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.2)' }}
            >
              <PhoneCall size={16} /> 112 Emergency Guide
            </Link>
          </div>
        </div>

        <div className="footer-grid">
          <div>
            <Logo light />
            <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: 'rgba(255,255,255,0.75)' }}>
              MediRescue connects patients, doctors, and hospitals on a unified digital healthcare
              platform with transparent appointment booking and educational first-aid guidance.
            </p>
            <div className="footer-social">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="social-pill"
                aria-label="MediRescue Web Portal"
              >
                <Globe size={16} />
              </a>
              <Link to="/contact" className="social-pill" aria-label="Contact MediRescue">
                <Mail size={16} />
              </Link>
              <Link to="/emergency" className="social-pill" aria-label="Emergency Resources">
                <Share2 size={16} />
              </Link>
            </div>
          </div>

          <div>
            <h4 className="footer-heading">Healthcare Modules</h4>
            <ul className="footer-links">
              <li><Link to="/services">Healthcare Services</Link></li>
              <li><Link to="/hospitals">Find Hospitals</Link></li>
              <li><Link to="/doctors">Explore Doctors</Link></li>
              <li><Link to="/appointments">Book Appointment</Link></li>
              <li><Link to="/first-aid">First Aid Guide</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Platform &amp; Access</h4>
            <ul className="footer-links">
              <li><Link to="/about">About MediRescue</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
              <li><Link to="/emergency">Emergency Assistance</Link></li>
              <li><Link to="/login">Patient / Staff Login</Link></li>
              <li><Link to="/register">Create Patient Account</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Contact &amp; Helpline</h4>
            <ul className="footer-links">
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <PhoneCall size={15} color="#FCA5A5" />
                <span>National Emergency (India): <strong style={{ color: '#FFFFFF' }}>112</strong></span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Phone size={15} color="#93C5FD" />
                <span>Support Desk: +91-80-4000-0112</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Mail size={15} color="#93C5FD" />
                <span>support@medirescue.dev</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                <MapPin size={15} color="#93C5FD" style={{ marginTop: 3 }} />
                <span>Bengaluru, Karnataka, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} MediRescue Healthcare Management System. Academic &amp; Portfolio Project.</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <ShieldAlert size={14} color="#FCA5A5" />
            Not a replacement for emergency services — dial 112 in medical emergencies.
          </span>
        </div>
      </div>
    </footer>
  );
}
