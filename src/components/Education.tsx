import { useState } from 'react';
import { GraduationCap, BookOpen, Award, MapPin, Calendar, CheckCircle, BadgeCheck, ImageIcon } from 'lucide-react';
import { SectionHeader } from './ui/SectionHeader';
import { StaggerContainer, StaggerItem } from './ui/AnimatedSection';
import { EDUCATION } from '../constants/data';
import '../styles/components/education.css';

const typeConfig = {
  university: { icon: GraduationCap, label: 'University' },
  alevel: { icon: BookOpen, label: 'Advanced Level' },
  olevel: { icon: Award, label: 'Ordinary Level' },
  diploma: { icon: Award, label: 'Diploma' },
};

export function Education() {
  const [viewImage, setViewImage] = useState<string | null>(null);

  return (
    <section
      id="education"
      className="section-padding edu-section"
      aria-label="Education section"
    >
      <div className="container-lg">
        <SectionHeader
          eyebrow="Education"
          title="Academic Background"
          subtitle="My educational journey that shaped my passion for computer science and data science."
        />

        <div className="edu-wrapper">
          <StaggerContainer className="edu-timeline">
            {/* Timeline line */}
            <div
              aria-hidden="true"
              className="edu-timeline-line"
            />

            {EDUCATION.map((edu, index) => {
              const config = typeConfig[edu.type];
              const Icon = config.icon;

              return (
                <StaggerItem key={edu.id}>
                  <div
                    className="edu-item"
                    style={{
                      marginBottom: index < EDUCATION.length - 1 ? '2rem' : 0,
                    }}
                  >
                    {/* Timeline icon */}
                    <div className="edu-icon-wrap">
                      <div
                        className="edu-icon"
                        style={{
                          background: index === 0 ? 'var(--bg-card)' : 'var(--bg-secondary)',
                        }}
                      >
                        <Icon
                          size={18}
                          color={index === 0 ? 'var(--text-secondary)' : 'var(--text-muted)'}
                        />
                      </div>
                    </div>

                    {/* Card */}
                    <div
                      className="card-dark edu-card"
                      style={{
                        opacity: index === 0 ? 1 : 0.85,
                      }}
                    >
                      {/* Header */}
                      <div className="edu-card-header">
                        <span className="label-xs edu-type-label">
                          {config.label}
                        </span>
                        <span
                          className="edu-status"
                          style={{
                            color: edu.status === 'Completed' ? 'var(--success)' : 'var(--text-muted)',
                          }}
                        >
                          <CheckCircle size={11} />
                          {edu.status}
                        </span>
                      </div>

                      <h3 className="edu-degree">
                        {edu.degree}
                      </h3>

                      <div className="edu-meta">
                        <span className="edu-meta-item">
                          <MapPin size={12} />
                          {edu.institution}
                        </span>
                        <span className="edu-meta-item">
                          <Calendar size={12} />
                          {edu.duration}
                        </span>
                      </div>

                      {edu.faculty && (
                        <p className="body-sm edu-faculty">
                          {edu.faculty} · {edu.department}
                        </p>
                      )}

                      {edu.description && (
                        <p className="body-sm edu-description">
                          {edu.description}
                        </p>
                      )}

                      {/* CGPA */}
                      {edu.cgpa && (
                        <div className="edu-cgpa">
                          CGPA: {edu.cgpa}
                        </div>
                      )}

                      {/* Highlights */}
                      {edu.highlights.length > 0 && (
                        <div>
                            <p className="label-xs edu-subheading">
                            {edu.type === 'university' ? 'Relevant Coursework' : 'Details'}
                          </p>
                          <div className="edu-highlights">
                            {edu.highlights.map((item) => (
                              <span key={item} className="badge">
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Achievements */}
                      {edu.achievements && edu.achievements.length > 0 && (
                        <div className="edu-block">
                          {edu.achievements.map((ach) => (
                            <div
                              key={ach}
                              className="edu-achievement"
                            >
                              <span className="edu-achievement-dash">—</span>
                              {ach}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Diploma Certificates */}
                      {edu.certifications && edu.certifications.length > 0 && (
                        <div className="edu-block">
                          <p className="label-xs edu-subheading">
                            Diploma Courses &amp; Certificates
                          </p>
                          <div className="edu-cert-list">
                            {edu.certifications.map((cert) =>
                              cert.image ? (
                                <button
                                  key={cert.title}
                                  onClick={() => setViewImage(cert.image ?? null)}
                                  className="edu-cert-btn"
                                >
                                  <BadgeCheck size={14} className="edu-cert-icon" />
                                  <span className="edu-cert-title">{cert.title}</span>
                                  <ImageIcon size={13} className="edu-cert-image-icon" />
                                </button>
                              ) : (
                                <span
                                  key={cert.title}
                                  className="edu-cert-item"
                                >
                                  <BadgeCheck size={14} className="edu-cert-icon edu-cert-icon--muted" />
                                  {cert.title}
                                </span>
                              )
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </div>

      {viewImage && (
        <div
          onClick={() => setViewImage(null)}
          className="edu-lightbox"
        >
          <img
            src={viewImage}
            alt="Diploma certificate"
            onClick={(e) => e.stopPropagation()}
            className="edu-lightbox-img"
          />
        </div>
      )}
    </section>
  );
}
