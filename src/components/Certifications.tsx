import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { SectionHeader } from './ui/SectionHeader';
import { FilterTabs } from './ui/FilterTabs';
import { Modal } from './ui/Modal';
import { EVENTS, onEvent, scrollToSection } from '../lib/events';
import { StaggerContainer, StaggerItem } from './ui/AnimatedSection';
import { CertificateCard, CertificateModal } from './CertificateCard';
import { CERTIFICATES } from '../constants/data';

const DOMAINS: Record<string, string> = {
  'Machine Learning': 'AI & ML',
  'Artificial Intelligence': 'AI & ML',
  'Prompt Engineering': 'AI & ML',
  Programming: 'Development',
  'Web Development': 'Development',
  'Version Control': 'Development',
  Database: 'Data',
};
const DOMAIN_ORDER = ['AI & ML', 'Development', 'Data', 'Other'];
const domainOf = (category: string) => DOMAINS[category] ?? 'Other';

// AI & ML first, then development, data, everything else (stable within a domain)
const SORTED = [...CERTIFICATES].sort(
  (a, b) => DOMAIN_ORDER.indexOf(domainOf(a.category)) - DOMAIN_ORDER.indexOf(domainOf(b.category)),
);

const ALL = 'All';
const INITIAL_COUNT = 6;

const FILTER_OPTIONS = [
  { value: ALL, label: 'All', count: CERTIFICATES.length },
  ...DOMAIN_ORDER.map((d) => ({ value: d, label: d, count: SORTED.filter((c) => domainOf(c.category) === d).length })).filter(
    (o) => o.count > 0,
  ),
];

export function Certifications() {
  const [filter, setFilter] = useState(ALL);
  const [expanded, setExpanded] = useState(false);
  const filtered = filter === ALL ? SORTED : SORTED.filter((c) => domainOf(c.category) === filter);
  const visible = expanded ? filtered : filtered.slice(0, INITIAL_COUNT);
  const [paletteCertId, setPaletteCertId] = useState<string | null>(null);
  const paletteCert = CERTIFICATES.find((c) => c.id === paletteCertId);

  // Opened from the command palette
  useEffect(
    () =>
      onEvent<string>(EVENTS.openCertificate, (id) => {
        setFilter(ALL);
        setExpanded(true);
        scrollToSection('#certifications');
        setPaletteCertId(id);
      }),
    [],
  );

  return (
    <section
      id="certifications"
      style={{ backgroundColor: 'var(--bg-primary)' }}
      className="section-padding"
      aria-label="Certifications section"
    >
      <div className="container-lg">
        <SectionHeader
          eyebrow="Certifications"
          title="Verified Credentials"
          subtitle="Professional certifications that demonstrate my commitment to continuous learning and skill development."
        />

        <FilterTabs
          options={FILTER_OPTIONS}
          value={filter}
          onChange={(v) => {
            setFilter(v);
            setExpanded(false);
          }}
          ariaLabel="Filter certifications by domain"
        />

        <StaggerContainer key={filter + String(expanded)} staggerDelay={0.06}>
          <div
            className="certifications-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(1, 1fr)',
              gap: '1.25rem',
            }}
          >
            {visible.map((cert) => (
              <StaggerItem key={cert.id}>
                <CertificateCard cert={cert} />
              </StaggerItem>
            ))}
          </div>
        </StaggerContainer>

        {filtered.length > INITIAL_COUNT && (
          <div className="show-more-wrap">
            <button type="button" className="btn-secondary" onClick={() => setExpanded((e) => !e)} aria-expanded={expanded}>
              {expanded ? (
                <>
                  Show less <ChevronUp size={16} />
                </>
              ) : (
                <>
                  Show all {filtered.length} <ChevronDown size={16} />
                </>
              )}
            </button>
          </div>
        )}

        {/* Bottom callout */}
        <div
          style={{
            marginTop: '4rem',
            padding: '2rem',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: '1rem',
            textAlign: 'center',
          }}
        >
          <p className="label-xs" style={{ marginBottom: '0.5rem' }}>Always Learning</p>
          <p className="body-base" style={{ color: 'var(--text-muted)', maxWidth: '38rem', margin: '0 auto' }}>
            Committed to staying current with the latest technologies and methodologies in computer science, data science, and artificial intelligence.
          </p>
        </div>
      </div>

      <Modal isOpen={!!paletteCert} onClose={() => setPaletteCertId(null)} maxWidth="640px" ariaLabel={paletteCert ? `${paletteCert.title} certificate` : undefined}>
        {paletteCert && <CertificateModal cert={paletteCert} onClose={() => setPaletteCertId(null)} />}
      </Modal>

      <style>{`
        @media (min-width: 640px) {
          #certifications .certifications-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
        @media (min-width: 1024px) {
          #certifications .certifications-grid {
            grid-template-columns: repeat(3, 1fr) !important;
          }
        }
      `}</style>
    </section>
  );
}
