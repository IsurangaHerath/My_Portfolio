import { useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Download, Calendar, Award, ChevronRight, CheckCircle } from 'lucide-react';
import { Modal } from './ui/Modal';
import type { Certificate } from '../constants/data';
import '../styles/components/certificate-card.css';

interface CertificateCardProps {
  cert: Certificate;
}

// ─── Gradient thumbnail (fallback when image doesn't load) ────────────────────
function CertThumbnail({ cert }: { cert: Certificate }) {
  const [imgError, setImgError] = useState(false);

  if (!cert.image || imgError) {
    return (
      <div className="cert-thumb-fallback">
        <Award size={28} color="var(--text-muted)" />
        <span className="cert-thumb-fallback-label">
          {(cert.category || '').toUpperCase()}
        </span>
      </div>
    );
  }

  return (
    <img
      src={cert.image}
      alt={`${cert.title} certificate`}
      onError={() => setImgError(true)}
      className="cert-thumb-img"
      loading="lazy"
    />
  );
}
function CertificateCardThumbnail({ cert }: { cert: Certificate }) {
  const [imgError, setImgError] = useState(false);
  const showImage = !!cert.image && !imgError;

  return (
    <div className="cert-card-thumb">
      {showImage ? (
        <img
          src={cert.image}
          alt={`${cert.title} certificate`}
          onError={() => setImgError(true)}
          loading="lazy"
          className="cert-card-thumb-img"
        />
      ) : (
        <h2 className="cert-card-thumb-title">
          {cert.title}
        </h2>
      )}
    </div>
  );
}

// ─── Modal Content ─────────────────────────────────────────────────────────────
export function CertificateModal({ cert, onClose }: { cert: Certificate; onClose: () => void }) {
  const [showImageViewer, setShowImageViewer] = useState(false);
  
  return (
    <div className="cert-modal">
      {/* Image */}
      <div
        onClick={() => setShowImageViewer(true)}
        className="cert-modal-image"
      >
        <CertThumbnail cert={cert} />
      </div>

      {/* Header */}
      <div className="cert-modal-header">
        <span className="badge-primary cert-modal-category">
          {cert.category}
        </span>
        <h2 className="cert-modal-title">
          {cert.title}
        </h2>
        <p className="body-sm cert-modal-institute">{cert.institute}</p>
      </div>

      {/* Meta info */}
      <div className="cert-modal-meta">
        <div className="cert-modal-meta-item">
          <div className="cert-modal-meta-label">
            <Calendar size={12} color="var(--text-muted)" />
            <span className="label-xs">Issue Date</span>
          </div>
          <p className="cert-modal-meta-value">{cert.completionDate}</p>
        </div>
        <div className="cert-modal-meta-item">
          <div className="cert-modal-meta-label">
            <span className="label-xs">Credential ID</span>
          </div>
          <p className="cert-modal-meta-value cert-modal-meta-value--mono">
            {cert.credentialId}
          </p>
        </div>
      </div>

      {/* Description */}
      <div className="cert-modal-desc-section">
        <p className="label-xs cert-modal-desc-label">Description</p>
        <p className="body-base cert-modal-desc">{cert.description}</p>
      </div>

      {/* Skills */}
      <div className="cert-modal-skills-section">
        <p className="label-xs cert-modal-skills-label">Skills Learned</p>
        <div className="cert-modal-skills">
          {cert.skills.map((skill) => (
            <span key={skill} className="badge">{skill}</span>
          ))}
        </div>
      </div>

      {/* Buttons */}
      <div className="cert-modal-actions">
        <a
          href={cert.verificationUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary cert-modal-action"
        >
          <ExternalLink size={15} />
          Verify Certificate
        </a>
        <button
          onClick={() => alert('Download feature: Link your certificate PDF here.')}
          className="btn-secondary cert-modal-action"
        >
          <Download size={15} />
          Download
        </button>
        <button onClick={onClose} className="btn-ghost">
          Close
        </button>
      </div>
      {showImageViewer && (
  <div
    onClick={() => setShowImageViewer(false)}
    className="cert-viewer"
  >
    <img
      src={cert.image}
      alt={cert.title}
      onClick={(e) => e.stopPropagation()}
      className="cert-viewer-img"
    />
  </div>
)}
    </div>
  );
}

// ─── Certificate Card ─────────────────────────────────────────────────────────
export function CertificateCard({ cert }: CertificateCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const cardBorder = isHovered ? '1px solid var(--bg-hover)' : '1px solid var(--border)';
  const cardShadow = isHovered ? 'var(--shadow-lg)' : 'var(--shadow-md)';

  return (
    <>
      <motion.div
        whileHover={{ scale: 1.02 }}
        transition={{ duration: 0.25, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="card-glass cert-card"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => setIsModalOpen(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && setIsModalOpen(true)}
        aria-label={`View ${cert.title} certificate details`}
        style={{
          border: cardBorder,
          boxShadow: cardShadow,
        }}
      >
        {/* Card Thumbnail */}
        <div className="cert-card-media">
          <motion.div
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="cert-card-media-inner"
          >
            <CertificateCardThumbnail cert={cert} />  
          </motion.div>
        </div>

        {/* Card Body */}
        <div className="cert-card-body">
          <div className="cert-card-top">
            <span className="badge-primary">{cert.category}</span>
            <span className="badge">{cert.completionDate}</span>
          </div>

          <span
            className="cert-card-status"
            style={{ color: cert.status === 'Completed' ? 'var(--success)' : 'var(--text-muted)' }}
          >
            <CheckCircle size={11} />
            {cert.status}
          </span>

          <h3 className="heading-card cert-card-title">
            {cert.title}
          </h3>
          <p className="body-sm cert-card-institute">
            {cert.institute}
          </p>

          {/* Tech Badges */}
          <div className="cert-card-skills">
            {cert.skills.slice(0, 3).map((skill) => (
              <span key={skill} className="badge cert-card-skill">
                {skill}
              </span>
            ))}
            {cert.skills.length > 3 && (
              <span className="badge cert-card-skill cert-card-skill--more">
                +{cert.skills.length - 3}
              </span>
            )}
          </div>

          {/* Footer actions */}
          <div className="cert-card-footer">
            <span className="body-sm cert-card-footer-hint">
              <ExternalLink size={12} />
              View details
            </span>
            <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
              <button
                onClick={(e) => { e.stopPropagation(); setIsModalOpen(true); }}
                className="btn-ghost cert-card-view-btn"
              >
                View Certificate <ChevronRight size={14} />
              </button>
            </motion.div>
          </div>
        </div>
      </motion.div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidth="640px">
        <CertificateModal cert={cert} onClose={() => setIsModalOpen(false)} />
      </Modal>
    </>
  );
}
