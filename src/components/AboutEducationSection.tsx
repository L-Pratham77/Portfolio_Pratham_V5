import React from 'react';
import { Calendar, GraduationCap, Mail, MapPin, Phone, UserCheck } from 'lucide-react';
import { EDUCATION, PROFILE } from '../data/resumeData';

export const AboutEducationSection: React.FC = () => {
  return (
    <section id="about" className="section">
      <div className="container">
        <div className="section-header align-right-offset">
          <span className="section-tag">SECTOR 02 // IDENTITY &amp; ACADEMY</span>
          <h2 className="section-title">Pilot Dossier &amp; Education</h2>
          <p className="section-subtitle">
            Bridging hardware-level control systems with intelligent autonomy, computer vision, and full-stack software.
          </p>
        </div>

        <div className="about-layout">
          <article className="holo-panel dossier-card">
            <div className="panel-header">
              <span className="panel-code">DATA-PAD // BIO-01</span>
              <UserCheck size={18} className="accent-icon" />
            </div>

            <h3 className="card-heading">Engineering Across Hardware, AI &amp; Space</h3>
            <p className="body-copy">
              I&apos;m <strong>{PROFILE.name}</strong>, an Electronics Instrumentation &amp; Control undergraduate pursuing a Minor in Computer Science &amp; Engineering at{' '}
              <strong>Thapar Institute of Engineering and Technology, Patiala</strong>.
            </p>
            <p className="body-copy">
              My work spans bare-metal STM32 firmware and analytical Delta robot kinematics, multi-node ROS2 autonomous rovers with Explainable AI, Pixhawk UAV stabilization, CanSat telemetry ground control stations, and IBM Qiskit quantum machine learning.
            </p>

            <dl className="dossier-meta-grid">
              <div>
                <dt>
                  <MapPin size={13} /> Base Coordinates
                </dt>
                <dd>{PROFILE.location}</dd>
              </div>
              <div>
                <dt>
                  <Calendar size={13} /> Birth Cycle
                </dt>
                <dd>{PROFILE.dob}</dd>
              </div>
              <div>
                <dt>
                  <Mail size={13} /> Subspace Mail
                </dt>
                <dd>
                  <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
                </dd>
              </div>
              <div>
                <dt>
                  <Phone size={13} /> Direct Comms
                </dt>
                <dd>
                  <a href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}>{PROFILE.phone}</a>
                </dd>
              </div>
            </dl>
          </article>

          <div className="education-stack">
            {EDUCATION.map((edu, index) => (
              <article key={edu.id} className="holo-panel edu-card">
                <div className="panel-header">
                  <span className="panel-code">
                    ACADEMY // 0{index + 1} — {edu.tag}
                  </span>
                  <GraduationCap size={18} className="accent-icon" />
                </div>

                <h3 className="edu-degree">{edu.degree}</h3>
                <p className="edu-institution">{edu.institution}</p>

                <div className="edu-meta">
                  <span>
                    <Calendar size={13} /> {edu.period}
                  </span>
                  <span>
                    <MapPin size={13} /> {edu.location}
                  </span>
                </div>

                <div className="tag-row">
                  {edu.focus.map((f) => (
                    <span key={f} className="tech-tag">
                      {f}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
