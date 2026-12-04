import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Mail, MapPin, Phone, Github, Linkedin, Download, Send } from 'lucide-react';
import { SectionHeader } from './ui/SectionHeader';
import { AnimatedSection } from './ui/AnimatedSection';
import { PERSONAL_INFO } from '../constants/data';
import { track } from '../lib/analytics';
import '../styles/components/contact.css';

type FormState = { name: string; email: string; subject: string; message: string };
const EMPTY: FormState = { name: '', email: '', subject: '', message: '' };

// No email service: the form composes a pre-filled email in the visitor's own mail app.
function buildMailto(form: FormState) {
  const subject = form.subject.trim() || `Portfolio enquiry from ${form.name.trim()}`;
  const body = `${form.message.trim()}\n\n— ${form.name.trim()}${form.email.trim() ? ` (${form.email.trim()})` : ''}`;
  return `mailto:${PERSONAL_INFO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

const CONTACT_ROWS = [
  { icon: Mail, label: 'Email', value: PERSONAL_INFO.email, href: `mailto:${PERSONAL_INFO.email}` },
  { icon: Phone, label: 'Mobile', value: PERSONAL_INFO.phone, href: `tel:${PERSONAL_INFO.phone.replace(/\s+/g, '')}` },
  { icon: MapPin, label: 'Location', value: PERSONAL_INFO.location },
];

export function Contact() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [sent, setSent] = useState(false);

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setSent(false);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    track('contact_form_submit');
    window.location.href = buildMailto(form);
    setSent(true);
  };

  return (
    <section id="contact" className="contact" aria-label="Contact section">
      <div className="container-lg contact-inner">
        <SectionHeader
          eyebrow="Contact"
          title="Get In Touch"
          subtitle="Have a project in mind or just want to say hello? I'd love to hear from you. Let's build something great together."
        />

        <div className="contact-grid">
          <AnimatedSection delay={0.1}>
            <div className="card-dark contact-card">
              <span className="label-xs contact-card-title">Contact Information</span>

              <div className="contact-rows">
                {CONTACT_ROWS.map(({ icon: Icon, label, value, href }) => (
                  <div key={label} className="contact-row">
                    <div className="contact-row-icon" aria-hidden="true">
                      <Icon size={18} />
                    </div>
                    <div className="contact-row-text">
                      <span className="label-xs contact-row-label">{label}</span>
                      {href ? (
                        <a href={href} className="body-base contact-row-value">
                          {value}
                        </a>
                      ) : (
                        <span className="body-base contact-row-value">{value}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="divider contact-divider" />

              <span className="label-xs contact-connect-title">Connect with me</span>
              <div className="contact-socials">
                <a href={PERSONAL_INFO.github} target="_blank" rel="noopener noreferrer" className="btn-icon" aria-label="GitHub">
                  <Github size={18} />
                </a>
                <a href={PERSONAL_INFO.linkedin} target="_blank" rel="noopener noreferrer" className="btn-icon" aria-label="LinkedIn">
                  <Linkedin size={18} />
                </a>
              </div>
              <a
                href={PERSONAL_INFO.cvUrl}
                download="Isuranga Herath - CV.pdf"
                className="btn-secondary contact-cv"
                onClick={() => track('cv_download', { from: 'contact' })}
              >
                <Download size={18} />
                Download Resume
              </a>
            </div>
          </AnimatedSection>

          <AnimatedSection delay={0.2}>
            <form className="card-dark contact-card contact-form" onSubmit={onSubmit}>
              <span className="label-xs contact-card-title">Send a Message</span>

              <div className="contact-field-row">
                <label className="contact-field">
                  <span className="contact-field-label">Name</span>
                  <input className="input-dark" name="name" value={form.name} onChange={onChange} required autoComplete="name" maxLength={100} />
                </label>
                <label className="contact-field">
                  <span className="contact-field-label">Email</span>
                  <input
                    className="input-dark"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={onChange}
                    autoComplete="email"
                    maxLength={150}
                  />
                </label>
              </div>

              <label className="contact-field">
                <span className="contact-field-label">Subject</span>
                <input className="input-dark" name="subject" value={form.subject} onChange={onChange} maxLength={150} />
              </label>

              <label className="contact-field">
                <span className="contact-field-label">Message</span>
                <textarea
                  className="input-dark contact-textarea"
                  name="message"
                  value={form.message}
                  onChange={onChange}
                  required
                  rows={5}
                  maxLength={2000}
                />
              </label>

              <button type="submit" className="btn-primary contact-submit">
                <Send size={16} /> Open in my email app
              </button>

              <p className="body-sm contact-note" role="status">
                {sent
                  ? `Your email app should now be open with the message ready to send. If nothing happened, email ${PERSONAL_INFO.email} directly.`
                  : 'This opens your own email app with the message filled in — nothing is stored on this site.'}
              </p>
            </form>
          </AnimatedSection>
        </div>
      </div>
    </section>
  );
}
