import { useState, type MouseEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Github, Linkedin, Mail, ArrowDown, ArrowRight, Download, MessageCircle } from 'lucide-react';
import { openChat } from '../lib/events';
import { track } from '../lib/analytics';
import { useTypingAnimation } from '../hooks/useTypingAnimation';
import { PERSONAL_INFO, TYPING_ROLES, STATS, PROJECTS } from '../constants/data';

const statValue = (label: string) => STATS.find((s) => s.label === label)?.value ?? '';

const bestR2 = PROJECTS.flatMap((p) => p.metrics ?? []).find((m) => m.label === 'Test R²')?.value;

const HERO_METRICS = [
  { value: statValue('Projects Built'), label: 'Projects shipped' },
  { value: statValue('Certifications'), label: 'Certifications' },
  ...(bestR2 ? [{ value: bestR2, label: 'Best model R²' }] : []),
  { value: statValue('Technologies'), label: 'Technologies' },
];

const scrollTo = (selector: string) => (e: MouseEvent) => {
  e.preventDefault();
  document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
};

export function Hero() {
  const reduceMotion = useReducedMotion();
  const typedText = useTypingAnimation(TYPING_ROLES, {
    typeSpeed: 75,
    deleteSpeed: 40,
    pauseDuration: 2200,
  });
  const [imgError, setImgError] = useState(false);

  const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] } },
  };

  const initials = PERSONAL_INFO.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <section id="home" className="hero" aria-label="Hero section">
      <div className="hero-grid-bg" aria-hidden="true" />
      <motion.div
        className="hero-orb"
        aria-hidden="true"
        animate={reduceMotion ? undefined : { y: [0, -24, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ width: 520, height: 520, top: -140, right: -120 }}
      />
      <motion.div
        className="hero-orb"
        aria-hidden="true"
        animate={reduceMotion ? undefined : { y: [0, 20, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        style={{ width: 400, height: 400, bottom: -120, left: -120, opacity: 0.6 }}
      />

      <div className="container-lg" style={{ position: 'relative', zIndex: 1, width: '100%' }}>
        <motion.div className="hero-layout" variants={containerVariants} initial="hidden" animate="visible">
          {/* Text column */}
          <div className="hero-text">
            <motion.span variants={itemVariants} className="hero-status">
              <span className="hero-status-dot" aria-hidden="true" />
              Available for internships &amp; opportunities
            </motion.span>

            <motion.p variants={itemVariants} className="hero-hello">
              Hi, I'm
            </motion.p>

            <motion.h1 variants={itemVariants} className="display-xl hero-name">
              {PERSONAL_INFO.name}
            </motion.h1>

            <motion.div variants={itemVariants} className="hero-role">
              {reduceMotion ? (
                <span className="hero-role-typed">{TYPING_ROLES.slice(0, 3).join(' · ')}</span>
              ) : (
                <>
                  <span className="hero-role-typed">{typedText}</span>
                  <span className="typing-cursor" aria-hidden="true" />
                </>
              )}
            </motion.div>

            <motion.p variants={itemVariants} className="body-lg hero-tagline">
              {PERSONAL_INFO.tagline} Computer Science undergraduate at the University of Vavuniya,
              specialising in Data Science and AI.
            </motion.p>

            <motion.div variants={itemVariants} className="hero-ctas">
              <a href="#projects" onClick={scrollTo('#projects')} className="btn-primary">
                View My Work <ArrowRight size={16} />
              </a>
              <a href={PERSONAL_INFO.cvUrl} download className="btn-secondary" onClick={() => track('cv_download', { from: 'hero' })}>
                <Download size={16} /> Download CV
              </a>
              <a href="#contact" onClick={scrollTo('#contact')} className="btn-secondary">
                Contact Me
              </a>
            </motion.div>

            <motion.div variants={itemVariants} className="hero-socials">
              <a href={PERSONAL_INFO.github} target="_blank" rel="noopener noreferrer" className="btn-icon" aria-label="GitHub profile">
                <Github size={18} />
              </a>
              <a href={PERSONAL_INFO.linkedin} target="_blank" rel="noopener noreferrer" className="btn-icon" aria-label="LinkedIn profile">
                <Linkedin size={18} />
              </a>
              <a href={`mailto:${PERSONAL_INFO.email}`} className="btn-icon" aria-label="Send email">
                <Mail size={18} />
              </a>
              <button type="button" onClick={openChat} className="btn-ghost hero-ask">
                <MessageCircle size={16} /> Ask my AI assistant
              </button>
            </motion.div>
          </div>

          {/* Photo column */}
          <motion.div variants={itemVariants} className="hero-visual">
            <div className="hero-photo-wrap">
              <div className="hero-photo-frame" aria-hidden="true" />
              <div className="hero-photo">
                {!imgError ? (
                  <img
                    src={PERSONAL_INFO.profileImage}
                    alt={`${PERSONAL_INFO.name} profile photo`}
                    loading="eager"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <div className="hero-photo-fallback">{initials}</div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Metrics strip */}
        <motion.div
          className="hero-metrics"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.6 }}
        >
          {HERO_METRICS.map((m) => (
            <div key={m.label} className="hero-metric">
              <div className="hero-metric-value">{m.value}</div>
              <div className="hero-metric-label">{m.label}</div>
            </div>
          ))}
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.6 }}
        style={{
          position: 'absolute',
          bottom: '1.25rem',
          left: '50%',
          transform: 'translateX(-50%)',
        }}
        aria-hidden="true"
      >
        <ArrowDown size={16} color="var(--text-muted)" className="scroll-indicator" />
      </motion.div>
    </section>
  );
}
