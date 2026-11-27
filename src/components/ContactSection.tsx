import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Github,
  Globe,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { PROFILE } from '../data/resumeData';

export const ContactSection: React.FC = () => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const emailTimerRef = useRef<number | null>(null);
  const msgTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (emailTimerRef.current !== null) window.clearTimeout(emailTimerRef.current);
      if (msgTimerRef.current !== null) window.clearTimeout(msgTimerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      if (emailTimerRef.current !== null) window.clearTimeout(emailTimerRef.current);
      emailTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setStatusNote(`Email address: ${PROFILE.email}`);
    }
  };

  const buildMailtoHref = () => {
    const cleanSubject = subject.trim() || `Holonet Transmission from ${senderName.trim() || 'Visitor'}`;
    const bodyLines = [
      `Sender: ${senderName.trim() || 'N/A'}`,
      `Reply-To: ${senderEmail.trim() || 'N/A'}`,
      '',
      message.trim(),
    ];
    return `mailto:${PROFILE.email}?subject=${encodeURIComponent(cleanSubject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
  };

  const handleTransmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (senderEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail.trim())) {
      setStatusNote('Please provide a valid return email address or leave it blank.');
      return;
    }
    if (!message.trim()) {
      setStatusNote('Please enter a transmission message before dispatching.');
      return;
    }
    const href = buildMailtoHref();
    setStatusNote('Opening your mail client with pre-filled subspace transmission...');
    window.location.href = href;
  };

  const handleCopyTransmission = async () => {
    const text = `To: ${PROFILE.email}\nSubject: ${subject || 'Portfolio Inquiry'}\nFrom: ${senderName} (${senderEmail})\n\n${message}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMessage(true);
      setStatusNote('Transmission copied to clipboard — ready to paste anywhere.');
      if (msgTimerRef.current !== null) window.clearTimeout(msgTimerRef.current);
      msgTimerRef.current = window.setTimeout(() => setCopiedMessage(false), 2400);
    } catch {
      setStatusNote(`Could not access clipboard. Email directly at ${PROFILE.email}`);
    }
  };

  return (
    <section id="contact" className="section contact-section">
      <div className="container">
        <div className="section-header align-right-offset">
          <span className="section-tag">SECTOR 08 // SUBSPACE COMMS</span>
          <h2 className="section-title">Initiate Transmission</h2>
          <p className="section-subtitle">
            Open to Robotics, Embedded Systems, Autonomous Navigation, AI/ML &amp; Space Tech internships, collaborations, and R&amp;D builds.
          </p>
        </div>

        <div className="contact-grid">
          <div className="holo-panel contact-channels">
            <div className="panel-header">
              <span className="panel-code">COMMS // DIRECT FREQUENCIES</span>
            </div>

            <div className="channel-list">
              <div className="channel-item">
                <Mail size={18} className="accent-icon" />
                <div className="channel-text">
                  <span>Email</span>
                  <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
                </div>
                <button
                  type="button"
                  className="icon-copy-btn"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  title="Copy email"
                >
                  {copiedEmail ? <Check size={15} /> : <Copy size={15} />}
                </button>
              </div>

              <div className="channel-item">
                <Phone size={18} className="accent-icon" />
                <div className="channel-text">
                  <span>Phone</span>
                  <a href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}>{PROFILE.phone}</a>
                </div>
              </div>

              <div className="channel-item">
                <MapPin size={18} className="accent-icon" />
                <div className="channel-text">
                  <span>Location</span>
                  <strong>{PROFILE.location}</strong>
                </div>
              </div>

              <div className="channel-item">
                <Globe size={18} className="accent-icon" />
                <div className="channel-text">
                  <span>Domain</span>
                  <a href={PROFILE.website} target="_blank" rel="noopener noreferrer">
                    109pratham77.tech <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            </div>

            <div className="contact-quick-links">
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                <Linkedin size={16} />
                <span>LinkedIn</span>
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                <Github size={16} />
                <span>GitHub</span>
              </a>
              <a
                href={PROFILE.resumePdfUrl}
                download="Pratham_Sharma_Resume.pdf"
                className="btn btn-primary"
              >
                <Download size={16} />
                <span>Resume PDF</span>
              </a>
            </div>
          </div>

          <form className="holo-panel contact-form" onSubmit={handleTransmit} noValidate>
            <div className="panel-header">
              <span className="panel-code">DISPATCH // ENCRYPTED MESSAGE</span>
            </div>

            <div className="form-row">
              <label className="field">
                <span>Your Name / Callsign</span>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Luke Skywalker / Recruiter Name"
                />
              </label>

              <label className="field">
                <span>Return Frequency (Email)</span>
                <input
                  type="email"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="you@organization.com"
                />
              </label>
            </div>

            <label className="field">
              <span>Subject</span>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Internship Opportunity / Robotics Collaboration"
              />
            </label>

            <label className="field">
              <span>Transmission Payload *</span>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message here..."
              />
            </label>

            {statusNote && (
              <p className="form-status" role="status">
                {statusNote}
              </p>
            )}

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                <Send size={16} />
                <span>Dispatch via Mail Client</span>
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleCopyTransmission}
              >
                {copiedMessage ? <Check size={15} /> : <Copy size={15} />}
                <span>{copiedMessage ? 'Copied!' : 'Copy Payload'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      <footer className="site-footer container">
        <div className="footer-left">
          <span className="footer-logo-wrap">
            <img
              src="/logo.png"
              alt="Pratham Sharma Logo"
              className="footer-logo-img"
              width={28}
              height={28}
            />
          </span>
          <span className="footer-brand">&lt;PS /&gt;</span>
          <span>
            Pratham Sharma • Crafted with live-action 3D polygon assembly &amp; Star Wars holocron telemetry.
          </span>
        </div>
        <div className="footer-right">
          <span>MAY THE FORCE BE WITH YOUR BUILDS</span>
        </div>
      </footer>
    </section>
  );
};
