import { MotionConfig } from 'framer-motion';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Education } from './components/Education';
import { Certifications } from './components/Certifications';
import { Projects } from './components/Projects';
import { Contact } from './components/Contact';
import { Navigation } from './components/Navigation';
import { ChatWidget } from './components/ChatWidget';
import { CommandPalette } from './components/CommandPalette';
import { ScrollProgress } from './components/ui/ScrollProgress';
import { BackToTop } from './components/ui/BackToTop';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <ScrollProgress />
        <Navigation />
        <main id="main" tabIndex={-1} style={{ outline: 'none' }}>
          <Hero />
          <About />
          <Education />
          <Projects />
          <Certifications />
          <Contact />
        </main>
        <BackToTop />
        <ChatWidget />
        <CommandPalette />
      </div>
    </MotionConfig>
  );
}
