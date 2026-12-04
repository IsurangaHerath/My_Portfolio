import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Github, ExternalLink, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Project } from '../constants/data';
import '../styles/components/project-modal.css';

interface ProjectModalProps {
  project: Project;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'architecture' | 'lessons'>('overview');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const images = project.images?.length ? project.images : project.image ? [project.image] : [];

  const goToPrev = () => {
    setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const [isImageOpen, setIsImageOpen] = useState(false);

  return (
    <div className="pmodal">
      {/* Banner thumbnail */}
      <div className="pmodal-banner">
        {images.length > 0 && <img
          src={images[currentImageIndex]}
          alt={`${project.title} screenshot`}
          onClick={() => setIsImageOpen(true)}
          className="pmodal-banner-img"
        />}
        {images.length > 1 && (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation();
                goToPrev();
              }}
              className="pmodal-nav-btn pmodal-nav-btn--prev"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={(e) => {
                  e.stopPropagation();
                  goToNext();
                }}
              className="pmodal-nav-btn pmodal-nav-btn--next"
            >
              <ChevronRight size={20} />
            </button>
            <div className="pmodal-dots">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentImageIndex(i);
                  }}
                  className="pmodal-dot"
                  style={{
                    background: i === currentImageIndex ? 'var(--text-primary)' : 'color-mix(in srgb, var(--text-primary) 40%, transparent)',
                  }}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Header */}
      <div className="pmodal-header">
        <div className="pmodal-badges">
          <span className="badge-primary">{project.category}</span>
          <span
            className="badge"
            style={{
              color:
                project.status === 'Completed'
                  ? 'var(--success)'
                  : project.status === 'In Progress'
                    ? 'var(--warning)'
                    : project.status === 'Planning'
                      ? 'var(--info)'
                      : undefined,
            }}
          >
            {project.status}
          </span>
        </div>
        <h2 className="pmodal-title">
          {project.title}
        </h2>
        <p className="body-base pmodal-desc">{project.description}</p>
        {project.metrics && project.metrics.length > 0 && (
          <div className="metric-row pmodal-metrics">
            {project.metrics.map((m) => (
              <span key={m.label} className="metric-badge">
                <span className="metric-badge-value">{m.value}</span>
                <span className="metric-badge-label">{m.label}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Navigation tabs */}
      <div className="pmodal-tabs">
        {(['overview', 'architecture', 'lessons'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="btn-ghost pmodal-tab"
            style={{
              color: activeTab === tab ? 'var(--text-primary)' : 'var(--text-muted)',
              borderBottom: activeTab === tab ? '2px solid var(--accent)' : '2px solid transparent',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      {activeTab === 'overview' && (
        <div className="pmodal-panel">
          {/* Features */}
          <div>
            <h4 className="label-xs pmodal-label">Key Features</h4>
            <div className="pmodal-features">
              {project.features.map((feature, i) => (
                <div key={i} className="pmodal-feature">
                  <CheckCircle2 size={14} color="var(--success)" className="pmodal-feature-icon" />
                  <span className="body-sm pmodal-text-secondary">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tech Stack */}
          <div>
            <h4 className="label-xs pmodal-label">Technologies Used</h4>
            <div className="pmodal-tags">
              {project.technologies.map((tech) => (
                <span key={tech} className="badge">{tech}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'architecture' && (
        <div className="pmodal-panel">
          {project.architecture ? (
            <div>
              <h4 className="label-xs pmodal-label--tight">System Architecture</h4>
              <p className="body-sm pmodal-architecture">{project.architecture}</p>
            </div>
          ) : (
            <p className="body-sm pmodal-text-muted">Standard full-stack web application structure.</p>
          )}

          <div>
            <h4 className="label-xs pmodal-label">Challenges & Solutions</h4>
            <div className="pmodal-challenges">
              {project.challenges.map((challenge, i) => (
                <div key={i} className="pmodal-challenge">
                  <div className="pmodal-challenge-title">
                    Challenge: {challenge}
                  </div>
                  <div className="pmodal-challenge-solution">
                    Solution: {project.solutions[i] || 'Optimized code implementation and robust error handling.'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'lessons' && (
        <div className="pmodal-panel">
          <div>
            <h4 className="label-xs pmodal-label">Lessons Learned</h4>
            <ul className="pmodal-list">
              {project.lessonsLearned.map((lesson, i) => (
                <li key={i} className="body-sm pmodal-list-item pmodal-text-secondary">{lesson}</li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="label-xs pmodal-label">Future Roadmap</h4>
            <ul className="pmodal-list">
              {project.futureImprovements.map((imp, i) => (
                <li key={i} className="body-sm pmodal-list-item pmodal-text-muted">{imp}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="pmodal-actions">
        {project.github && (
          <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn-primary pmodal-action">
            <Github size={16} /> Source Code
          </a>
        )}
        {project.liveUrl && project.liveUrl !== '#' && (
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary pmodal-action">
            <ExternalLink size={16} /> Live Demo
          </a>
        )}
        <button onClick={onClose} className="btn-ghost">Close</button>
      </div>

      <AnimatePresence>
  {isImageOpen && (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={() => setIsImageOpen(false)}
      className="pmodal-viewer"
    >
      <motion.img
        src={images[currentImageIndex]}
        alt={project.title}
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.8 }}
        transition={{ duration: 0.25 }}
        onClick={(e) => e.stopPropagation()}
        className="pmodal-viewer-img"
      />
    </motion.div>
  )}
</AnimatePresence>
    </div>
  );
}
