import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import './ArchitectureFilm.css';

const media = './media/geek-mind-architecture';
const film = `${media}-flow.mp4?v=vector`;
const source = 'https://github.com/awesomeNabi/MAGIC/blob/803b9f1c919d73147f04573b96e51b9bf299196d/src/magic_harness';
const filmSource = 'https://github.com/awesomeNabi/Geek-Mind/tree/main/website/scripts/architecture-film';
const chapters = [
  { start: 0, title: 'External inputs' },
  { start: 6, title: 'Durable DAG' },
  { start: 15, title: 'Embodiment routing' },
  { start: 24, title: 'Layered verification' },
  { start: 32, title: 'Failure recovery' },
];

function timestamp(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

export default function ArchitectureFilm() {
  const { locale, t } = useLanguage();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !started) return;
    for (const track of Array.from(video.textTracks)) {
      track.mode = track.language.toLowerCase() === locale.toLowerCase() ? 'showing' : 'disabled';
    }
  }, [locale, started]);

  function play(video: HTMLVideoElement, focusPlayer = false) {
    void video.play().then(() => {
      if (focusPlayer) video.focus();
    }).catch(() => setFailed(true));
  }

  function jumpToChapter(start: number) {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = start;
    setActiveChapter(start);
    if (!started) play(video);
  }

  function updateChapter(video: HTMLVideoElement) {
    let start = 0;
    for (const chapter of chapters) {
      if (video.currentTime < chapter.start) break;
      start = chapter.start;
    }
    setActiveChapter(start);
  }

  return <div className="architecture-film">
    <figure>
      <div className="architecture-screen">
        <video
          ref={videoRef}
          id="architecture-video"
          width="1600"
          height="900"
          playsInline
          preload="none"
          controls={started}
          poster={`${media}-flow.svg`}
          aria-label={t('Geek Mind architecture animation')}
          onPlay={() => setStarted(true)}
          onTimeUpdate={event => updateChapter(event.currentTarget)}
          onError={() => setFailed(true)}
        >
          <source src={film} type="video/mp4" />
          <track kind="captions" src={`${media}-en.vtt?v=vector`} srcLang="en" label="English" />
          <track kind="captions" src={`${media}-zh.vtt?v=vector`} srcLang="zh-CN" label="简体中文" />
          {t('Your browser does not support video.')} <a href={film}>{t('Open video')}</a>
        </video>
        {!started && !failed && <button className="architecture-play" type="button" onClick={() => {
          if (videoRef.current) play(videoRef.current, true);
        }}><Play size={19} fill="currentColor" aria-hidden="true" />{t('Play architecture film')}</button>}
        {failed && <a className="architecture-play" href={film}>{t('Open video')}</a>}
      </div>
      <figcaption>
        <span>{t('From external inputs to verified action')}</span>
        <a href={film} target="_blank" rel="noopener noreferrer">{t('Open video')}</a>
      </figcaption>
    </figure>

    <div className="architecture-cue-sheet">
      <p id="architecture-chapters-label">{t('Architecture film chapters')}</p>
      <ol className="architecture-chapters" aria-labelledby="architecture-chapters-label">
        {chapters.map(({ start, title }) => <li key={start}>
          <button type="button" data-architecture-time={start} aria-controls="architecture-video" aria-current={activeChapter === start ? 'true' : undefined} onClick={() => jumpToChapter(start)}>
            <span className="architecture-chapter-time">{timestamp(start)}</span>
            <span>{t(title)}</span>
          </button>
        </li>)}
      </ol>
    </div>

    <div className="architecture-scope">
      <p>{t('TaskRuntime schedules dependency-ready DAG nodes and saves plan and node state to SQLite. The RoboVerse and LIBERO arm runs use AgentRuntime with the same execution gateway and an independent checker for each environment.')}</p>
      <ul aria-label={t('Implementation sources')}>
        <li><a href={`${source}/tasks/runtime.py`} target="_blank" rel="noopener noreferrer" className="inline-link">{t('DAG runtime')}</a></li>
        <li><a href={`${source}/execution/gateway.py`} target="_blank" rel="noopener noreferrer" className="inline-link">{t('Execution gateway')}</a></li>
        <li><a href={`${source}/runtime/arm_runtime.py`} target="_blank" rel="noopener noreferrer" className="inline-link">{t('Arm runs and final verification')}</a></li>
        <li><a href={filmSource} target="_blank" rel="noopener noreferrer" className="inline-link">{t('SVG film source')}</a></li>
      </ul>
    </div>
  </div>;
}
