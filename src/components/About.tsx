import { BookOpen, Brain, Code2, Database, Layers, Wrench, Palette } from 'lucide-react';
import { SectionHeader } from './ui/SectionHeader';
import { AnimatedSection } from './ui/AnimatedSection';
import { PERSONAL_INFO, SKILLS } from '../constants/data';

const featureCards = [
  {
    icon: BookOpen,
    title: 'Education Focus',
    desc: 'Specialized in Computer Science with emphasis on Data Science, Machine Learning, and AI technologies.',
  },
  {
    icon: Brain,
    title: 'Problem Solver',
    desc: 'Passionate about using data-driven approaches and machine learning to tackle complex challenges.',
  },
  {
    icon: Code2,
    title: 'Developer',
    desc: 'Proficient in both front-end and back-end technologies, with a strong foundation in modern development.',
  },
  {
    icon: Database,
    title: 'Data Driven',
    desc: 'Experienced with databases, SQL, and data analysis pipelines for extracting meaningful insights.',
  },
];

const skillGroups = [
  { category: 'AI/ML', label: 'Data & AI', icon: Brain },
  { category: 'Language', label: 'Languages', icon: Code2 },
  { category: 'Framework', label: 'Frameworks', icon: Layers },
  { category: 'Database', label: 'Databases', icon: Database },
  { category: 'Tools', label: 'Tools', icon: Wrench },
  { category: 'Design', label: 'Design', icon: Palette },
]
  .map((g) => ({ ...g, skills: SKILLS.filter((s) => s.category === g.category) }))
  .filter((g) => g.skills.length > 0);

export function About() {
  return (
    <section
      id="about"
      style={{ backgroundColor: 'var(--bg-primary)' }}
      className="section-padding"
      aria-label="About section"
    >
      <div className="container-lg">
        <SectionHeader
          eyebrow="About Me"
          title="Turning Data into Impact"
          subtitle="A Computer Science undergraduate passionate about leveraging AI and data science to solve real-world problems."
        />


        {/* Bio + Feature cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '4rem',
            marginBottom: '5rem',
          }}
        >
          {/* Bio text */}
          <AnimatedSection direction="left">
            <div>
              <h3
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  letterSpacing: '-0.02em',
                  marginBottom: '1.5rem',
                }}
              >
                My Journey
              </h3>
              {PERSONAL_INFO.bio.map((paragraph, i) => (
                <p
                  key={i}
                  className="body-lg"
                  style={{ marginBottom: i < PERSONAL_INFO.bio.length - 1 ? '1rem' : 0 }}
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </AnimatedSection>

          {/* Feature cards */}
          <AnimatedSection direction="right">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem',  paddingTop: '2rem' }}>
              {featureCards.map((card) => {
                const Icon = card.icon;
                return (
                  <div key={card.title} className="card-dark" style={{ padding: '1.25rem' }}>
                    <div
                      style={{
                        width: '2.25rem',
                        height: '2.25rem',
                        borderRadius: '0.5rem',
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '0.875rem',
                      }}
                    >
                      <Icon size={16} color="var(--text-muted)" />
                    </div>
                    <h4
                      style={{
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        marginBottom: '0.375rem',
                        letterSpacing: '-0.01em',
                      }}
                    >
                      {card.title}
                    </h4>
                    <p className="body-sm">{card.desc}</p>
                  </div>
                );
              })}
            </div>
          </AnimatedSection>
        </div>

        {/* Skills */}
        <AnimatedSection>
          <div
            style={{
              borderTop: '1px solid var(--bg-secondary)',
              paddingTop: '3rem',
            }}
          >
            <p className="label-xs" style={{ marginBottom: '1.5rem' }}>Technologies & Skills</p>
            <div className="skill-groups">
              {skillGroups.map(({ category, label, icon: Icon, skills }) => (
                <div key={category} className="skill-group">
                  <div className="skill-group-head">
                    <span className="skill-group-icon" aria-hidden="true">
                      <Icon size={16} />
                    </span>
                    {label}
                  </div>
                  <div className="skill-group-pills">
                    {skills.map((skill) => (
                      <span key={skill.name} className="skill-pill">
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}
