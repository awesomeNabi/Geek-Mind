import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { LanguageSwitch, useLanguage } from '@/lib/i18n';
import './ChapterNavigation.css';

export const chapters = [
  ['harness', 'Robot trials'],
  ['overview', 'Runtime overview'],
  ['closed-loop', 'Task loop'],
  ['architecture', 'Architecture film'],
  ['demonstration', 'Field demonstration'],
  ['benchmarks', 'Benchmarks'],
  ['resources', 'Resources'],
] as const;

const folio = (number: number) => String(number).padStart(2, '0');

export function Wordmark() {
  return <span className="wordmark"><img src="./favicon.svg" alt="" width="30" height="30" />Geek Mind</span>;
}

export default function ChapterNavigation({ repo }: { repo: string }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const header = useRef<HTMLElement>(null);
  const guide = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sections = chapters.map(([id]) => document.getElementById(id)!);
    let frame = 0;

    function locate() {
      frame = 0;
      // A chapter occupies the reading area once its opening is near the top.
      // Allow room for font swaps and reflow after an anchor has been aligned.
      const headerBottom = header.current?.getBoundingClientRect().bottom ?? 0;
      const readableHeight = window.innerHeight - headerBottom;
      const line = headerBottom + Math.min(96, Math.max(24, readableHeight * .12));
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      let current = sections.length - 1;
      if (!bottom) {
        while (current >= 0 && sections[current].getBoundingClientRect().top > line) current--;
      }
      setActiveIndex(current);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(locate);
    }
    const resize = new ResizeObserver(schedule);
    for (const section of sections) resize.observe(section);
    if (header.current) resize.observe(header.current);
    const cover = document.getElementById('cover');
    if (cover) resize.observe(cover);
    locate();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('pageshow', schedule);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('pageshow', schedule);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onOutside = (event: PointerEvent | FocusEvent) => {
      if (event.target instanceof Node && !guide.current?.contains(event.target)) setOpen(false);
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const desktop = window.matchMedia('(min-width: 1040px)');
    const onDesktop = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener('change', onDesktop);
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('focusin', onOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      desktop.removeEventListener('change', onDesktop);
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('focusin', onOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, [open]);

  const current = chapters[activeIndex];
  const count = folio(chapters.length);
  const bookPosition = current
    ? `${t('Chapter')} ${folio(activeIndex + 1)} / ${count}`
    : t('{count} chapters').replace('{count}', count);
  const positionLabel = current ? t(current[1]) : t('Cover');
  const position = <div className="reading-position">
    <span className="reading-folio">{bookPosition}</span>
    <span className="reading-title">{positionLabel}</span>
  </div>;

  return <header ref={header} className="site-header" data-current-chapter={current?.[0] ?? 'cover'}>
    <div className="header-inner">
      <a className="guide-home" href="#top" aria-label={t('Geek Mind home')}><Wordmark /></a>
      {position}
      <div className="header-actions">
        <LanguageSwitch />
        <a className="header-github" href={repo} target="_blank" rel="noopener noreferrer">GitHub</a>
      </div>
    </div>
    <div className="chapter-guide" ref={guide}>
      <div className="guide-inner">
        {position}
        <button type="button" ref={toggle} className="index-toggle" aria-expanded={open} aria-controls="chapter-index" onClick={() => setOpen(value => !value)}>
          {t('Contents')}<ChevronDown size={16} aria-hidden="true" />
        </button>
        <nav id="chapter-index" className="page-toc" data-open={open} aria-label={t('On this page')}>
          {chapters.map(([id, title], index) =>
            <a key={id} href={`#${id}`} aria-current={index === activeIndex ? 'location' : undefined}
              onClick={event => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                setOpen(false);
                document.getElementById(id)?.focus({ preventScroll: true });
              }}>
              <span className="guide-tab-folio">{folio(index + 1)}</span>
              <span className="guide-tab-title">{t(title)}</span>
            </a>
          )}
        </nav>
      </div>
    </div>
  </header>;
}
