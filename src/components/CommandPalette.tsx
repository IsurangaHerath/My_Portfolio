import { useEffect, useMemo, useRef, useState, type ComponentType, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTheme } from 'next-themes';
import {
  Search,
  Home,
  User,
  GraduationCap,
  FolderGit2,
  Award,
  Mail,
  Download,
  Github,
  Linkedin,
  Copy,
  SunMoon,
  MessageCircle,
  CornerDownLeft,
} from 'lucide-react';
import { PERSONAL_INFO, PROJECTS, CERTIFICATES } from '../constants/data';
import { EVENTS, onEvent, openChat, openProject, openCertificate, scrollToSection } from '../lib/events';
import { track } from '../lib/analytics';

type Item = {
  id: string;
  group: 'Navigate' | 'Projects' | 'Certifications' | 'Actions';
  label: string;
  hint?: string;
  keywords?: string;
  icon: ComponentType<{ size?: number }>;
  run: () => void;
};

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
export const PALETTE_SHORTCUT = isMac ? '⌘K' : 'Ctrl K';

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef<HTMLElement | null>(null);
  const { theme, setTheme } = useTheme();

  // Global shortcut + external "open" event (nav button)
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    const off = onEvent(EVENTS.openPalette, () => setOpen(true));
    return () => {
      window.removeEventListener('keydown', onKey);
      off();
    };
  }, []);

  useEffect(() => {
    if (open) {
      restoreFocus.current = document.activeElement as HTMLElement | null;
      setQuery('');
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      restoreFocus.current?.focus?.();
    }
  }, [open]);

  const items = useMemo<Item[]>(() => {
    const section = (id: string, label: string, icon: Item['icon']): Item => ({
      id: `nav-${id}`,
      group: 'Navigate',
      label,
      icon,
      run: () => scrollToSection(`#${id}`),
    });
    return [
      section('home', 'Home', Home),
      section('about', 'About', User),
      section('education', 'Education', GraduationCap),
      section('projects', 'Projects', FolderGit2),
      section('certifications', 'Certifications', Award),
      section('contact', 'Contact', Mail),
      ...PROJECTS.map<Item>((p) => ({
        id: `project-${p.id}`,
        group: 'Projects',
        label: p.title,
        hint: p.category,
        keywords: `${p.shortDescription} ${p.technologies.join(' ')}`,
        icon: FolderGit2,
        run: () => openProject(p.id),
      })),
      ...CERTIFICATES.map<Item>((c) => ({
        id: `cert-${c.id}`,
        group: 'Certifications',
        label: c.title,
        hint: c.institute.trim(),
        keywords: `${c.category} ${c.skills.join(' ')}`,
        icon: Award,
        run: () => openCertificate(c.id),
      })),
      { id: 'act-chat', group: 'Actions', label: 'Ask my AI assistant', icon: MessageCircle, keywords: 'chat bot help question', run: openChat },
      {
        id: 'act-cv',
        group: 'Actions',
        label: 'Download CV',
        icon: Download,
        keywords: 'resume pdf',
        run: () => {
          const a = document.createElement('a');
          a.href = PERSONAL_INFO.cvUrl;
          a.download = '';
          a.click();
        },
      },
      {
        id: 'act-email',
        group: 'Actions',
        label: 'Copy email address',
        hint: PERSONAL_INFO.email,
        icon: Copy,
        keywords: 'mail contact',
        run: () => void navigator.clipboard?.writeText(PERSONAL_INFO.email),
      },
      { id: 'act-github', group: 'Actions', label: 'Open GitHub', icon: Github, run: () => window.open(PERSONAL_INFO.github, '_blank', 'noopener') },
      { id: 'act-linkedin', group: 'Actions', label: 'Open LinkedIn', icon: Linkedin, run: () => window.open(PERSONAL_INFO.linkedin, '_blank', 'noopener') },
      {
        id: 'act-theme',
        group: 'Actions',
        label: theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme',
        icon: SunMoon,
        keywords: 'dark light mode theme',
        run: () => setTheme(theme === 'dark' ? 'light' : 'dark'),
      },
    ];
  }, [theme, setTheme]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    const terms = q.split(/\s+/);
    return items.filter((it) => {
      const hay = `${it.label} ${it.hint ?? ''} ${it.keywords ?? ''} ${it.group}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [items, query]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const runItem = (item: Item | undefined) => {
    if (!item) return;
    track('palette_action', { item: item.id });
    setOpen(false);
    // Let the palette unmount (and focus restore) before navigating/opening modals
    setTimeout(item.run, 60);
  };

  const onInputKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      runItem(results[active]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === 'Tab') {
      e.preventDefault(); // keep focus inside the dialog
    }
  };

  let lastGroup = '';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="cmdk-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <motion.div
            className="cmdk-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.21, 0.47, 0.32, 0.98] }}
          >
            <div className="cmdk-search">
              <Search size={18} aria-hidden="true" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onInputKey}
                placeholder="Search sections, projects, certificates…"
                aria-label="Search"
                role="combobox"
                aria-expanded="true"
                aria-controls="cmdk-list"
                aria-activedescendant={results[active] ? `cmdk-${results[active].id}` : undefined}
              />
              <kbd className="cmdk-kbd">Esc</kbd>
            </div>

            <div className="cmdk-list" id="cmdk-list" role="listbox" ref={listRef}>
              {results.length === 0 && <div className="cmdk-empty">No results for “{query}”</div>}
              {results.map((item, i) => {
                const showGroup = item.group !== lastGroup;
                lastGroup = item.group;
                const Icon = item.icon;
                return (
                  <div key={item.id}>
                    {showGroup && <div className="cmdk-group">{item.group}</div>}
                    <div
                      id={`cmdk-${item.id}`}
                      role="option"
                      aria-selected={i === active}
                      data-index={i}
                      className="cmdk-item"
                      onMouseMove={() => setActive(i)}
                      onClick={() => runItem(item)}
                    >
                      <span className="cmdk-item-icon">
                        <Icon size={16} />
                      </span>
                      <span className="cmdk-item-label">{item.label}</span>
                      {item.hint && <span className="cmdk-item-hint">{item.hint}</span>}
                      {i === active && <CornerDownLeft size={14} className="cmdk-item-enter" aria-hidden="true" />}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="cmdk-footer">
              <span>
                <kbd className="cmdk-kbd">↑</kbd> <kbd className="cmdk-kbd">↓</kbd> navigate
              </span>
              <span>
                <kbd className="cmdk-kbd">↵</kbd> open
              </span>
              <span>
                <kbd className="cmdk-kbd">{PALETTE_SHORTCUT}</kbd> toggle
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
