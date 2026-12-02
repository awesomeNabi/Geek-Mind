import { useEffect, useRef, useState } from 'react';
import { List, X } from 'lucide-react';
import { LanguageSwitch, useLanguage } from '@/lib/i18n';

export const chapters = [
  ['harness', 'Robot trials'],
  ['overview', 'Runtime overview'],
  ['closed-loop', 'Task loop'],
  ['architecture', 'Architecture film'],
  ['demonstration', 'Field demonstration'],
  ['benchmarks', 'Benchmarks'],
  ['resources', 'Resources'],
] as const;

export function Wordmark() {
  return <span className="wordmark"><img src="./favicon.svg" alt="" width="30" height="30" />Geek Mind</span>;
}

export default function ChapterNavigation({ repo }: { repo: string }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const menu = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(entry.target.id);
      }
    }, { rootMargin: '-15% 0px -65% 0px' });
    for (const id of ['cover', ...chapters.map(([id]) => id)]) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onOutside = (event: PointerEvent | FocusEvent) => {
      if (event.target instanceof Node && !menu.current?.contains(event.target)) setOpen(false);
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('focusin', onOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('focusin', onOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, [open]);

  return <header className="site-header">
    <div className="header-inner">
      <a href="#top" aria-label={t('Geek Mind home')}><Wordmark /></a>
      <div className="header-actions">
        <nav className="header-shortcuts" aria-label={t('Featured chapters')}>
          {([chapters[0], chapters[3]] as const).map(([id, title]) =>
            <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}>{t(title)}</a>)}
        </nav>
        <div className="index-menu" ref={menu}>
          <button type="button" ref={toggle} className="index-toggle" aria-expanded={open} aria-controls="chapter-index" onClick={() => setOpen(!open)}>
            {open ? <X size={17} aria-hidden="true" /> : <List size={17} aria-hidden="true" />} {t('Contents')}
          </button>
          <nav id="chapter-index" className="page-toc" aria-label={t('On this page')} hidden={!open}>
            {chapters.map(([id, title], i) => <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined} onClick={() => {
              setOpen(false);
              document.getElementById(id)?.focus({ preventScroll: true });
            }}><span>0{i + 1}</span>{t(title)}</a>)}
          </nav>
        </div>
        <LanguageSwitch />
        <a className="header-github" href={repo} target="_blank" rel="noopener noreferrer">GitHub</a>
      </div>
    </div>
  </header>;
}
