import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { HeartPulse, LayoutDashboard, LogOut, Mail, Menu, Phone, PhoneCall, X } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../hooks/useAuth';
import './Navbar.css';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/services', label: 'Services' },
  { to: '/hospitals', label: 'Hospitals' },
  { to: '/doctors', label: 'Doctors' },
  { to: '/appointments', label: 'Appointments' },
  { to: '/first-aid', label: 'First Aid' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const dashboardPath =
    user?.role === 'admin'
      ? '/dashboard/admin'
      : user?.role === 'doctor'
        ? '/dashboard/doctor'
        : '/dashboard/patient';

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  return (
    <header className="navbar-header">
      <div className="navbar-topbar">
        <div className="container navbar-topbar-inner">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <HeartPulse size={14} color="#60A5FA" />
            Centralized Healthcare Access &amp; Appointment Network
          </span>
          <div className="navbar-topbar-links">
            <a href="tel:112">
              <PhoneCall size={13} color="#FCA5A5" />
              Emergency Helpline (India): <strong>112</strong>
            </a>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', opacity: 0.85 }}>
              <Phone size={13} color="#93C5FD" /> +91-80-4000-0112
            </span>
            <Link to="/contact">
              <Mail size={13} color="#93C5FD" /> Support Desk
            </Link>
          </div>
        </div>
      </div>

      <div className="container navbar-inner">
        <Link to="/" aria-label="MediRescue Home" onClick={() => setMobileOpen(false)}>
          <Logo />
        </Link>

        <nav className="navbar-links" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
          <NavLink
            to="/emergency"
            className={({ isActive }) => `nav-link nav-link-emergency${isActive ? ' active' : ''}`}
          >
            <PhoneCall size={14} />
            112 Emergency
          </NavLink>
        </nav>

        <div className="navbar-actions">
          {isAuthenticated ? (
            <>
              <Link to={dashboardPath} className="btn btn-outline btn-sm">
                <LayoutDashboard size={15} />
                {user?.role === 'admin'
                  ? 'Admin Panel'
                  : user?.role === 'doctor'
                    ? 'Doctor Desk'
                    : 'Dashboard'}
              </Link>
              <button type="button" onClick={handleLogout} className="btn btn-ghost btn-sm">
                <LogOut size={15} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            onClick={() => setMobileOpen(false)}
          >
            {item.label}
          </NavLink>
        ))}
        <NavLink
          to="/emergency"
          className={({ isActive }) => `nav-link nav-link-emergency${isActive ? ' active' : ''}`}
          onClick={() => setMobileOpen(false)}
        >
          <PhoneCall size={15} />
          Emergency Guidance (112)
        </NavLink>
        <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)', margin: '0.5rem 0' }} />
        {isAuthenticated ? (
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <Link
              to={dashboardPath}
              className="btn btn-outline btn-sm"
              onClick={() => setMobileOpen(false)}
            >
              <LayoutDashboard size={15} />
              Dashboard ({user?.fullName?.split(' ')[0]})
            </Link>
            <button type="button" onClick={handleLogout} className="btn btn-danger btn-sm">
              <LogOut size={15} />
              Logout
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <Link to="/login" className="btn btn-outline btn-sm" onClick={() => setMobileOpen(false)}>
              Login
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm" onClick={() => setMobileOpen(false)}>
              Register
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
