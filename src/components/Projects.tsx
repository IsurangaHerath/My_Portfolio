import { useState } from 'react';
import { SectionHeader } from './ui/SectionHeader';
import { StaggerContainer, StaggerItem } from './ui/AnimatedSection';
import { FilterTabs } from './ui/FilterTabs';
import { ProjectCard } from './ProjectCard';
import { PROJECTS } from '../constants/data';

const ALL = 'All';

// Featured projects first, original order otherwise
const SORTED_PROJECTS = [...PROJECTS].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));

const FILTER_OPTIONS = [
  { value: ALL, label: 'All', count: PROJECTS.length },
  ...Array.from(new Set(PROJECTS.map((p) => p.category))).map((cat) => ({
    value: cat,
    label: cat,
    count: PROJECTS.filter((p) => p.category === cat).length,
  })),
];

export function Projects() {
  const [filter, setFilter] = useState(ALL);
  const visible = filter === ALL ? SORTED_PROJECTS : SORTED_PROJECTS.filter((p) => p.category === filter);

  return (
    <section
      id="projects"
      style={{
        backgroundColor: 'var(--bg-primary)',
        paddingTop: '7rem',
        paddingBottom: '7rem',
      }}
    >
      <div className="container-lg">
        <SectionHeader
          eyebrow="Projects"
          title="Selected Works"
          subtitle="Machine learning pipelines with measurable results, and full-stack applications built end to end."
        />

        <FilterTabs options={FILTER_OPTIONS} value={filter} onChange={setFilter} ariaLabel="Filter projects by category" />

        <StaggerContainer key={filter} staggerDelay={0.08}>
          <div
            className="projects-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(1, 1fr)',
              gap: '1.25rem',
            }}
          >
            {visible.map((project) => (
              <StaggerItem key={project.id}>
                <ProjectCard project={project} />
              </StaggerItem>
            ))}
          </div>
        </StaggerContainer>

        <div
          style={{
            marginTop: '4rem',
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: '1rem',
            padding: '2rem',
            textAlign: 'center',
          }}
        >
          <p
            style={{
              fontSize: '0.6875rem',
              fontWeight: 600,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
              marginBottom: '0.75rem',
            }}
          >
            Always Building
          </p>
          <p
            style={{
              fontSize: '0.9375rem',
              lineHeight: 1.65,
              color: 'var(--text-secondary)',
              maxWidth: '40rem',
              marginLeft: 'auto',
              marginRight: 'auto',
            }}
          >
            I'm deeply committed to continuous learning and refining my craft. Every project teaches something new, and I'm passionate about creating applications that make a meaningful impact—always exploring new technologies and pushing boundaries.
          </p>
        </div>
      </div>

      <style>{`
        @media (min-width: 768px) {
          #projects .projects-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
        @media (min-width: 1024px) {
          #projects .projects-grid {
            grid-template-columns: repeat(3, 1fr) !important;
          }
        }
      `}</style>
    </section>
  );
}
