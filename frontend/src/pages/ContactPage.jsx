import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, PhoneCall, Send } from 'lucide-react';
import { contactService } from '../services/patientService';
import { getErrorMessage } from '../services/api';
import CharacterCounter from '../components/CharacterCounter';
import EmergencyNotice from '../components/EmergencyNotice';
import CopyButton from '../components/CopyButton';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    website: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (form.name.trim().length < 2 || form.name.trim().length > 120) {
      setError('Please enter a name between 2 and 120 characters.');
      return;
    }
    if (form.email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address (maximum 254 characters).');
      return;
    }
    if (form.phone.trim() && !/^[+\d][\d\s-]{7,20}$/.test(form.phone.trim())) {
      setError('Please enter a valid phone number or leave the field empty.');
      return;
    }
    if (form.subject.trim().length < 3 || form.subject.trim().length > 120) {
      setError('Please enter a subject between 3 and 120 characters.');
      return;
    }
    if (form.message.trim().length < 10 || form.message.trim().length > 2000) {
      setError('Please write a message between 10 and 2000 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await contactService.submit({
        ...form,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
        website: form.website,
      });
      setSuccess(response.message || 'Your message has been submitted.');
      setForm({ name: '', email: '', phone: '', subject: '', message: '', website: '' });
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to send your message right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>Contact MediRescue</h1>
          <p>
            Questions about appointments, hospital listings, or technical support? Send us a message below.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <EmergencyNotice />
        </div>
        <div className="container grid-2" style={{ alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="card">
              <div className="card-body">
                <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Support &amp; Helpline Details</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <PhoneCall size={20} color="#DC2626" style={{ marginTop: 2 }} />
                    <div>
                      <strong>Medical Emergency (India)</strong>
                      <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem' }}>
                        Dial <strong>112</strong> (National Emergency) or <strong>108</strong> (Ambulance) immediately. Do not use this contact form for urgent medical emergencies.
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <Phone size={20} color="#1677D2" style={{ marginTop: 2 }} />
                    <div>
                      <strong>Platform Support Desk</strong>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', color: 'var(--color-text-secondary)', fontSize: '0.92rem' }}>
                        +91-80-4000-0112 (Mon–Sat, 09:00–19:00 IST)
                        <CopyButton value="+91-80-4000-0112" label="Copy support phone number" />
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <Mail size={20} color="#1677D2" style={{ marginTop: 2 }} />
                    <div>
                      <strong>Email</strong>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', color: 'var(--color-text-secondary)', fontSize: '0.92rem' }}>
                        support@medirescue.dev
                        <CopyButton value="support@medirescue.dev" label="Copy support email address" />
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <MapPin size={20} color="#1677D2" style={{ marginTop: 2 }} />
                    <div>
                      <strong>Office Address</strong>
                      <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem' }}>
                        MediRescue Digital Health Desk, Indiranagar, Bengaluru 560038
                        <CopyButton value="MediRescue Digital Health Desk, Indiranagar, Bengaluru 560038" label="Copy office address" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-body">
              <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Send Us a Message</h2>

              {error && <div className="alert alert-error" role="alert">{error}</div>}
              {success && (
                <div className="alert alert-success" role="status">
                  <CheckCircle2 size={18} />
                  <span>{success}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div aria-hidden="true" style={{ position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: 0 }}>
                  <label htmlFor="contact-website">Leave this field empty</label>
                  <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="contact-name">Full Name</label>
                  <input id="contact-name" name="name" type="text" className="form-control"
                    placeholder="Enter your name" value={form.name} onChange={handleChange}
                    maxLength={120} autoComplete="name" required />
                </div>
                <div className="grid-2" style={{ gap: '0.9rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="contact-email">Email Address</label>
                    <input id="contact-email" name="email" type="email" className="form-control"
                      placeholder="you@example.com" value={form.email} onChange={handleChange}
                      maxLength={254} autoComplete="email" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="contact-phone">Phone (Optional)</label>
                    <input id="contact-phone" name="phone" type="tel" className="form-control"
                      placeholder="+91-9800000000" value={form.phone} onChange={handleChange}
                      maxLength={21} autoComplete="tel" />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="contact-subject">Subject</label>
                  <input id="contact-subject" name="subject" type="text" className="form-control"
                    placeholder="How can we help?" value={form.subject} onChange={handleChange}
                    maxLength={120} aria-describedby="contact-subject-count" required />
                  <CharacterCounter id="contact-subject-count" value={form.subject} maxLength={120} />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="contact-message">Message</label>
                  <textarea id="contact-message" name="message" rows={4} className="form-control"
                    placeholder="Write your question or feedback..." value={form.message}
                    onChange={handleChange} maxLength={2000} aria-describedby="contact-message-count" required />
                  <CharacterCounter id="contact-message-count" value={form.message} maxLength={2000} />
                </div>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  <Send size={16} />
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
