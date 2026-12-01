'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronUp, Code2, Copy, Expand, GitFork as Github, MoveRight, Pause, Play } from 'lucide-react';
import EmbodimentScene from '@/components/embodiment/EmbodimentScene';
import OptimusBenchmark from '@/components/OptimusBenchmark';
import MicroduckSimulation from '@/components/MicroduckSimulation';
import HarnessShowcase from '@/components/HarnessShowcase';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

import { LanguageSwitch, useLanguage } from '@/lib/i18n';

const repo = 'https://github.com/awesomeNabi/Geek-Mind';
const sections = [['harness', 'Cross-embodiment execution.'], ['overview', 'One runtime.'], ['closed-loop', 'Perception to action.'], ['architecture', 'Architecture.'], ['embodiments', 'Multiple embodiments.'], ['demonstration', 'In the real world.'], ['microduck', 'Microduck in simulation.'], ['benchmarks', 'Long-horizon benchmarks.'], ['resources', 'Explore the project.']];
const stages = [
  ['Observe', 'Voice · text · vision', 'Collect the instruction, the scene, and live robot state.'],
  ['Fuse', 'Language-aligned context', 'Bring observations, memory, and available tools into one context.'],
  ['Plan', 'Shared Cortex loop', 'Decompose the task and select tools for the next step.'],
  ['Execute', 'Embodiment adapters', 'Validate and route semantic actions to the appropriate robot.'],
  ['Verify', 'Execution feedback', 'Check the result and feed it back into the next planning cycle.'],
];
const profiles = [
  { id: 'go2', label: 'Unitree Go2', kind: 'MOBILE EMBODIMENT', title: 'Move through the world.', description: 'Voice interaction, live robot state, and visual perception meet a mobile base. Go2 supports native navigation or a Mid360-based navigation stack.', image: 'unitree-go2.png', alt: 'Unitree Go2 quadruped robot', tags: ['D435 vision', 'Native / Mid360 navigation', 'Voice interaction'], doc: 'HUMBLE_SETUP.md', note: 'Ubuntu 22.04 + ROS 2 Humble deployment focuses on Go2 + Mid360. ARX is disabled in this profile.' },
  { id: 'arx', label: 'ARX X5', kind: 'MANIPULATION EMBODIMENT', title: 'Turn intent into interaction.', description: 'RGB-D perception and grasp planning connect to arm and gripper execution. Joint and end-effector state return to the same high-level feedback path.', image: 'arx-x5.png', alt: 'ARX X5 robotic arm and gripper', tags: ['RGB-D perception', 'Grasp planning', 'Arm & gripper feedback'], doc: 'STARTUP.md', note: 'Arm deployment requires its own hardware, connectors, and compatible environment.' },
  { id: 'combined', label: 'Go2 + Arm', kind: 'MOBILE MANIPULATION', title: 'Navigate. Grasp. Deliver.', description: 'Combine mobility and manipulation through coordinated navigation, grasping, and delivery tasks. Each embodiment keeps its own execution path while sharing task context.', image: 'go2-piper-combined.jpg', alt: 'Project photo: Unitree Go2 with an AgileX PiPER arm mounted on its back', tags: ['Coordinated navigation', 'Grasping', 'Delivery tasks'], doc: 'STARTUP.md', note: 'Photo: Go2 + AgileX PiPER. The linked deployment guide covers the legacy Go2 + ARX / ROS 2 Foxy configuration, not the pictured PiPER setup.' },
];
function Heading({ number, title, id }: { number: string; title: string; id: string }) {
  return <div className="section-heading"><span className="section-number">{number}</span><h2 id={`${id}-title`}>{title}<span className="accent-dot">.</span></h2></div>;
}
export default function Home() {
  const { t } = useLanguage();
  const [active, setActive] = useState('harness');
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [demoPlaying, setDemoPlaying] = useState(false);
  const [frontendPlaying, setFrontendPlaying] = useState(false);
  const demoRef = useRef<HTMLVideoElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    const observer = new IntersectionObserver(entries => { entries.forEach(entry => { if (entry.isIntersecting) setActive(entry.target.id); }); }, { rootMargin: '-15% 0px -55% 0px' });
    sections.forEach(([id]) => { const el = document.getElementById(id); if (el) observer.observe(el); });
    return () => { observer.disconnect(); if (timer.current) clearTimeout(timer.current); };
  }, []);
  async function copyClone() {
    try { await navigator.clipboard.writeText(`git clone ${repo}.git`); setCopied(true); setCopyError(false); if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setCopied(false), 2500); }
    catch { setCopyError(true); }
  }
  return <>
    <a className="skip-link" href="#harness">{t("Skip to content")}</a>
    <header className="site-header"><div className="header-inner"><a href="#top" className="wordmark" aria-label={t("Geek Mind home")}>Geek Mind<span>↗</span></a><span className="header-caption">{t("UNIVERSAL EMBODIMENT AGENT RUNTIME")}</span><div className="header-actions"><LanguageSwitch /><a href={repo} target="_blank" rel="noopener noreferrer" className="header-github" aria-label="GitHub"><Github size={17} /><span>GitHub</span><ArrowUpRight size={14} /></a></div></div></header>
    <nav className="page-toc" aria-label={t("On this page")}><span className="toc-caption">{t("CONTENTS")}</span>{sections.map(([id, label], i) => <a href={`#${id}`} key={id} className={active === id ? 'is-active' : ''} aria-current={active === id ? 'location' : undefined}><span>0{i + 1}</span>{t(label)}</a>)}<div className="toc-bottom"><span className="status-dot" />{t("Perception → Action")}</div></nav>
    <main id="top" className="page-main">
      <section className="hero" aria-labelledby="project-title">
        <div className="hero-content"><div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-line" />{t("EMBODIED INTELLIGENCE / PROJECT")}</div>
        <h1 id="project-title">Geek Mind<span className="title-period">.</span></h1>
        <p className="hero-title">{t("One agent runtime.")}<br />{t("Multiple embodiments.")}</p>
        <p className="hero-summary">{t("Connecting multimodal perception, task planning,")}<br className="desktop-break" /> {t("and physical action in a shared closed loop.")}</p>
        <div className="hero-meta"><span>Go2</span><span>ARX X5</span><span>{t("Microduck / Sim")}</span></div>
        <div className="project-links"><a href={repo} target="_blank" rel="noopener noreferrer">[<Github size={17} /> {t("Code")}<ArrowUpRight size={15} />]</a><a href="#harness">[<Play size={16} /> {t("Cross-embodiment demos")}<ArrowDown size={15} />]</a><a href={`${repo}#architecture`} target="_blank" rel="noopener noreferrer">[<Code2 size={17} /> {t("Documentation")}<ArrowUpRight size={15} />]</a></div>
        </div><EmbodimentScene debug={import.meta.env.DEV && new URLSearchParams(window.location.search).has("scene-review")} fixedTime={import.meta.env.DEV && new URLSearchParams(window.location.search).has("t") ? Number(new URLSearchParams(window.location.search).get("t")) : undefined} /></div>
        <div className="hero-rule"><span>{t("A SHARED MIND. A PHYSICAL WORLD.")}</span><a href="#harness" aria-label={t("Read about cross-embodiment execution")}><ArrowDown size={19} /></a></div>
      </section>
      <section id="harness" className="content-section" aria-labelledby="harness-title">
        <Heading number="01" title={t("One schema, three robots")} id="harness" />
        <HarnessShowcase />
      </section>
      <section id="overview" className="content-section" aria-labelledby="overview-title">
        <Heading number="02" title={t("One runtime, from intent to action")} id="overview" />
        <p className="section-intro">{t("Robots have different bodies, sensors, and ways of acting.")} <strong>{t("Geek Mind gives them a shared high-level task loop.")}</strong> {t("Voice, text, vision, and robot state become semantic actions; embodiment adapters connect those actions to the physical world and return verified execution results.")}</p>
        <figure id="real-world-demo" className="real-world-figure">
          <div className="media-topline"><span><span className="status-dot" />{t("GEEK MIND / REAL-WORLD DEMONSTRATION")}</span><span className="real-world-meta">{t("02:34 · CHINESE DIALOGUE")}</span></div>
          <video controls playsInline preload="none" poster="./media/geek-mind-real-world-poster.jpg" width="960" height="544" aria-label={t("Real-world user–agent interaction: spoken requests, navigation, grasping, and delivery")} aria-describedby="real-world-caption">
            <source src="./media/geek-mind-real-world-demo.mp4" type="video/mp4" />{t("Your browser does not support video.")}<a href="./media/geek-mind-real-world-demo.mp4">{t("Download the real-world demonstration.")}</a>
          </video>
          <figcaption id="real-world-caption"><span>{t("01a / From a spoken request to a physical task")}</span><span>{t("Voice → Navigation → Grasping → Delivery")}</span></figcaption>
        </figure>
        <div className="overview-supporting">
          <figure className="frontend-figure frontend-figure-compact"><div className="media-topline"><span><span className="status-dot" />{t("GEEK MIND / OPERATOR INTERFACE")}</span><button onClick={() => setFrontendPlaying(!frontendPlaying)} aria-label={t(frontendPlaying ? 'Pause interface demonstration' : 'Play interface demonstration')}>{frontendPlaying ? <Pause size={14} /> : <Play size={14} />}{t(frontendPlaying ? 'Pause' : 'Play walkthrough')}</button></div><img src={frontendPlaying ? './media/geek-mind-frontend-demo.gif' : './media/frontend-poster.png'} alt={t("Geek Mind operator interface showing the task workspace, conversation, and robot controls")} width="2940" height="1596" className="frontend-image" />{!frontendPlaying && <button className="frontend-play" onClick={() => setFrontendPlaying(true)} aria-label={t("Play frontend walkthrough")}><Play size={22} fill="currentColor" /></button>}<figcaption><span>{t("01b / The operator interface")}</span><span>{t("Instruction → Context → Action → Feedback")}</span></figcaption></figure>
          <div className="overview-interface-copy"><span className="eyebrow">{t("THE OPERATOR'S VIEW")}</span><h3>{t("Inside the task workspace.")}</h3><p>{t("Explore the conversation, task context, and robot controls in the interface walkthrough.")}</p><p className="overview-interface-note">{t("Play the walkthrough to see the interface in action.")}</p></div>
        </div>
      </section>
      <section id="closed-loop" className="content-section" aria-labelledby="closed-loop-title"><Heading number="03" title={t("Perception is only the beginning")} id="closed-loop" /><p className="section-intro">{t("A shared Cortex loop connects what the robot observes to what it does next. Execution feedback updates the context, allowing the task to progress from the latest state.")}</p><div className="loop-grid">{stages.map(([name, detail, description], i) => <div className="loop-stage" key={name}><div className="stage-top"><span>0{i + 1}</span>{i < 4 ? <MoveRight size={20} /> : <span className="return-symbol">↲</span>}</div><h3>{t(name)}</h3><p className="stage-detail">{t(detail)}</p><p>{t(description)}</p></div>)}</div><div className="feedback-line"><span>↳</span><span>{t("Verified results return to context.")}</span><span className="line" /><span>↰</span></div><div className="guardrails"><div><span className="eyebrow">{t("THROUGHOUT THE LOOP")}</span><h3>{t("Execution with boundaries.")}</h3></div><p>{t("Configuration validation. Hardware preflight. Fresh inputs. Bounded execution. Result verification. Cancellation.")}</p></div></section>
      <section id="architecture" className="content-section" aria-labelledby="architecture-title">
        <Heading number="04" title={t("A shared mind, a layered system")} id="architecture" />
        <p className="section-intro">{t("Structured observations feed a task planner and persistent runtime. Task plans pass through an execution gateway to embodiment adapters; independent verifiers check progress and guide recovery.")}</p>
        <Dialog>
          <DialogTrigger className="architecture-trigger" aria-label={t("Enlarge Geek Mind architecture diagram")}>
            <img src="./media/geek-mind-architecture.svg" width="1800" height="1200" alt={t("Five-stage Geek Mind architecture: Perception, Cortex + Runtime, Skills / Tools, Robot Execution, and Verifier + Recovery, with persistent state and Go2 and ARX X5 embodiments")} loading="lazy" />
            <span className="enlarge-label"><Expand size={15} />{t("Explore full architecture")}</span>
          </DialogTrigger>
          <DialogContent className="architecture-dialog">
            <DialogTitle>{t("Geek Mind Architecture")}</DialogTitle>
            <DialogDescription>{t("Task planning, durable execution, persistent state and memory, and evidence-based verification form a shared feedback loop.")}</DialogDescription>
            <div className="architecture-scroll"><img src="./media/geek-mind-architecture.svg" width="1800" height="1200" alt={t("Full-size five-stage Geek Mind architecture diagram with task plans, persistent state, verifiers, recovery, and Go2 and ARX X5 embodiments")} /></div>
            <a href="./media/geek-mind-architecture.svg" target="_blank" rel="noopener noreferrer" className="inline-link">{t("Open SVG diagram")} <ArrowUpRight size={15} /></a>
            <a href="./media/geek-mind-architecture.pdf" target="_blank" rel="noopener noreferrer" className="inline-link">{t("Open original PDF")} <ArrowUpRight size={15} /></a>
          </DialogContent>
        </Dialog>
        <p className="figure-caption">{t("02 / System architecture. Perceive → Plan → Persist → Execute → Verify → Update / Recover.")}</p>
        <p className="figure-caption">{t("Implementation scope: the full plan–runtime–gateway path is implemented in MAGIC v2 / Optimus. Go2 and ARX X5 retain their existing hardware profiles; v2 gateway and domain-verifier integration is planned.")}</p>
      </section>
      <section id="embodiments" className="content-section" aria-labelledby="embodiments-title"><Heading number="05" title={t("Different bodies. The same task loop")} id="embodiments" /><p className="section-intro">{t("Configuration-driven providers and connectors adapt the runtime to each platform. Select a deployment profile to explore its role.")}</p><Tabs defaultValue="go2" className="embodiment-tabs"><TabsList variant="line" className="profile-tabs" aria-label={t("Deployment profiles")}>{profiles.map(p => <TabsTrigger value={p.id} key={p.id}>{t(p.label)}</TabsTrigger>)}</TabsList>{profiles.map(p => <TabsContent value={p.id} key={p.id} className="profile-panel"><div className={`hardware-visual ${p.id === 'combined' ? 'combined' : ''}`}><span className="hardware-label">{t(p.kind)}</span><img src={`./media/${p.image}`} alt={t(p.alt)} width={p.id === 'combined' ? 5712 : 600} height={p.id === 'combined' ? 4284 : 600} loading="lazy" /><span className="hardware-index">{p.id === 'go2' ? 'E—01' : p.id === 'arx' ? 'E—02' : 'Go2 + PiPER'}</span></div><div className="profile-copy"><span className="eyebrow">{t(p.kind)}</span><h3>{t(p.title)}</h3><p>{t(p.description)}</p><ul className="capability-list">{p.tags.map(tag => <li key={tag}><Check size={15} />{t(tag)}</li>)}</ul><a href={`${repo}/blob/main/${p.doc}`} target="_blank" rel="noopener noreferrer" className="inline-link">{t("Deployment guide")} <ArrowUpRight size={16} /></a><p className="profile-note">{t(p.note)}</p></div></TabsContent>)}</Tabs></section>
      <section id="demonstration" className="content-section" aria-labelledby="demonstration-title"><Heading number="06" title={t("Out of the interface. Into the world")} id="demonstration" /><div className="demo-layout"><div className="demo-copy"><span className="eyebrow">{t("PROJECT DEMONSTRATION")}</span><h3>{t("From a request")}<br />{t("to a real-world task.")}</h3><p>{t("See Geek Mind in a physical environment, bringing the runtime’s perception, planning, and execution path together.")}</p><button className="watch-button" onClick={() => { if (demoPlaying) demoRef.current?.pause(); else void demoRef.current?.play().catch(() => {}); }}>{demoPlaying ? <Pause size={17} /> : <Play size={17} />}{t(demoPlaying ? 'Pause demonstration' : 'Watch demonstration')}<ArrowRight size={17} /></button><p className="demo-note">{t("Original project video · Chinese narration")}</p></div><figure className="demo-video"><video ref={demoRef} controls playsInline preload="none" poster="./media/geek-mind-demo-cover.jpg" onPlay={() => setDemoPlaying(true)} onPause={() => setDemoPlaying(false)} onEnded={() => setDemoPlaying(false)} aria-label={t("Geek Mind real-world project demonstration")}><source src="./media/geek-mind-demo.mp4" type="video/mp4" />{t("Your browser does not support video.")} <a href="./media/geek-mind-demo.mp4">{t("Download the demonstration.")}</a></video><figcaption>{t("03 / Geek Mind project demonstration")}</figcaption></figure></div></section>
      <section id="microduck" className="content-section" aria-labelledby="microduck-title">
        <Heading number="07" title={t("A small robot. The same task loop")} id="microduck" />
        <MicroduckSimulation />
      </section>
      <section id="benchmarks" className="content-section" aria-labelledby="benchmarks-title">
        <Heading number="08" title={t("Measured in long-horizon benchmarks")} id="benchmarks" />
        <p className="section-intro">{t("Beyond physical robots, the shared Cortex loop connects to")} <strong>{t("Optimus-1 / Minecraft")}</strong> {t("and")} <strong>{t("StarDojo / Stardew Valley")}</strong>{t(". Each integration turns observed state into structured skills and checks the resulting game state against the task goal.")}</p>
        <OptimusBenchmark />
        <article id="stardojo" className="benchmark-block" aria-labelledby="stardojo-title">
          <div className="benchmark-heading"><div><span className="eyebrow">{t("STARDEW VALLEY / LITE-100")}</span><h3 id="stardojo-title">StarDojo</h3></div><a href="https://weihaotan.github.io/StarDojo/docs/" target="_blank" rel="noopener noreferrer" className="inline-link">{t("Official benchmark")} <ArrowUpRight size={15} /></a></div>
          <p className="section-intro">{t("The agent reads a text observation of the game world, plans multi-step tasks, and calls structured atomic skills; only the official task evaluator decides success. Mandating two-action batching and adding combat affordances lifted farming success from")} <strong>{t("4.8% to 23.8%")}</strong>.</p>
          <figure className="frontend-figure"><div className="media-topline"><span><span className="status-dot" />{t("STARDOJO / AGENT RUN")}</span><span>{t("LITE-100 · TEXT OBSERVATION")}</span></div><img src="./media/stardojo-agent-demo.gif" alt={t("StarDojo agent run: the agent reads a text observation, emits up to two atomic skills per decision, and the official evaluator judges task completion")} width="800" height="463" className="frontend-image" style={{ aspectRatio: '800 / 463' }} loading="lazy" /><figcaption><span>{t("StarDojo Lite evaluation")}</span><span>{t("Observe → Plan → Act → Verify")}</span></figcaption></figure>
          <ul className="capability-list"><li><Check size={15} />{t("9 native atomic skills")}</li><li><Check size={15} />{t("Relative-coordinate move")}</li><li><Check size={15} />{t("Two-action batching")}</li><li><Check size={15} />{t("Finish-evidence verifier")}</li><li><Check size={15} />{t("Official evaluator scoring")}</li></ul><a href={`${repo}/blob/main/STARDOJO.md`} target="_blank" rel="noopener noreferrer" className="inline-link">{t("StarDojo integration guide")} <ArrowUpRight size={16} /></a>
        </article>
      </section>
      <section id="resources" className="content-section resources" aria-labelledby="resources-title"><Heading number="09" title={t("Explore the project")} id="resources" /><div className="resource-grid"><a href={repo} target="_blank" rel="noopener noreferrer"><Github size={22} /><h3>{t("Source & documentation")}</h3><p>{t("Runtime, configurations, deployment guides, and project media.")}</p><span>{t("View on GitHub")} <ArrowUpRight size={18} /></span></a><a href="https://cn.chinadaily.com.cn/a/202608/04/WS6a718c1aa310d709c2fc1665.html" target="_blank" rel="noopener noreferrer"><span className="press-mark">{t("China Daily")}</span><h3>{t("Geek Mind at APEC Digital Week")}</h3><p>{t("Project coverage from China Daily.")}</p><span>{t("Read the coverage")} <ArrowUpRight size={18} /></span></a></div><div className="clone-row"><code>git clone https://github.com/awesomeNabi/Geek-Mind.git</code><button onClick={copyClone} aria-label={t(copied ? 'Clone command copied' : 'Copy clone command')}>{copied ? <Check size={17} /> : <Copy size={17} />}<span>{t(copied ? 'Copied' : 'Copy')}</span></button></div><span className="copy-feedback" role="status">{t(copyError ? 'Select the command above to copy it manually.' : copied ? 'Clone command copied to clipboard.' : '')}</span><p className="deployment-note">{t("Real-robot deployment is hardware-specific. Follow the matching guide, supervise operation, and keep a working emergency stop available.")}</p></section>
      <footer><div className="footer-main"><a href="#top" className="wordmark">Geek Mind<span>↗</span></a><span>{t("One Agent Runtime · Multiple Embodiments")}</span><a href="#top" className="back-top">{t("Back to top")} <ChevronUp size={16} /></a></div><div className="footer-notes"><p>{t("Combined embodiment photo: supplied by the project owner (Go2 + AgileX PiPER).")}</p><p>{t("Content & project media:")} <a href={repo} target="_blank" rel="noopener noreferrer">{t("Geek-Mind repository")}</a>{t(". Hardware imagery:")} <a href="https://shop.unitree.com/products/unitree-go2" target="_blank" rel="noopener noreferrer">{t("Unitree Robotics")}</a> & <a href="https://tidybot2.github.io/docs/bom/" target="_blank" rel="noopener noreferrer">TidyBot++</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>{t("; cropped in source).")}</p><p>{t("Page design inspired by")} <a href="https://robbyant-research.github.io/Zero-WAM/" target="_blank" rel="noopener noreferrer">Zero-WAM</a>.</p></div></footer>
    </main>
  </>;
}
