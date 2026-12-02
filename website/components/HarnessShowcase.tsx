import { Aperture, Code2, GitFork, Play, ScanLine } from 'lucide-react';
import { useRef, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLanguage } from '@/lib/i18n';
import './HarnessShowcase.css';

const revision = '803b9f1c919d73147f04573b96e51b9bf299196d';
const harness = `https://github.com/awesomeNabi/MAGIC/tree/${revision}`;
const source = `https://github.com/awesomeNabi/MAGIC/blob/${revision}/src/magic_harness`;

const clips = [
  { id: 'reel', name: 'Compare all three', scene: 'Three RoboVerse workcells', description: 'Watch three arms approach, grip, and lift in sync.' },
  { id: 'franka', name: 'Franka Panda', scene: 'Assembly bench', liftCm: 13.41, description: 'Franka Panda picks up the cube from a flat assembly bench.' },
  { id: 'yam', name: 'I2RT YAM', scene: 'Sorting station', liftCm: 12.16, description: 'I2RT YAM picks up the cube from a raised sorting surface.' },
  { id: 'piper', name: 'AgileX PiPER', scene: 'Inspection cell', liftCm: 13.15, description: 'AgileX PiPER picks up the cube from an inspection pad.' },
] as const;

const layers = [
  {
    id: 'observe', icon: Aperture, label: 'Observe', title: 'Ground the goal in the current scene',
    description: 'The agent receives public RGB-D, the tool-center pose, and gripper state. With a calibrated camera, locate_pixels projects image points into metres in the robot base frame.',
    code: `locate_pixels({\n  observation_id,\n  camera,\n  pixels_xy: [[u, v]]\n}) → robot_base metres`,
    file: 'hal/arm.py', link: 'Observation and grounding',
  },
  {
    id: 'schema', icon: Code2, label: 'Schema', title: 'Give the agent a stable action vocabulary',
    description: 'The runtime exposes tools supported by the active binding. execute_arm_batch accepts up to eight ordered stages and the current observation ID. The batch keeps the same shape across these three arms, with poses set per scene.',
    code: `execute_arm_batch({\n  observation_id,\n  stages: [\n    { tool: "move_tcp", arguments: { position_m } },\n    { tool: "set_gripper", arguments: { opened: false } },\n    { tool: "move_tcp", arguments: { position_m: lift_xyz } }\n  ]\n})`,
    file: 'hal/arm_batch.py', link: 'Batch schema',
  },
  {
    id: 'bind', icon: GitFork, label: 'Bind', title: 'Map semantic actions to native control',
    description: 'ArmPort defines what the runtime expects from each binding. It supplies capabilities, workspace limits, and measured robot state. In RoboVerse, inverse kinematics turns tool-center targets into joint-position commands for each arm.',
    code: `ArmPort\n  observe()\n  move_tcp(position_m, quaternion_xyzw, command_id)\n  set_gripper(opened, command_id)`,
    file: 'hal/arm.py', link: 'ArmPort interface',
  },
  {
    id: 'verify', icon: ScanLine, label: 'Verify', title: 'Check the motion and the task separately',
    description: 'The runtime journals a receipt for each stage. An observation checkpoint or a failed action returns control before the remaining stages run. The environment independently judges whether the object reached the required height.',
    code: `Franka · batch 1\n  status: awaiting_observation\n  observation_id: franka-frame:2\n  remaining: [move_tcp]\n\nTerminal checker · PositionShiftChecker`,
    file: 'runtime/arm_runtime.py', link: 'Independent task acceptance',
  },
] as const;

function Replay({ clip }: { clip: typeof clips[number] }) {
  const { t } = useLanguage();
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const montage = clip.id === 'reel';
  const media = `./media/roboverse-${clip.id}`;
  const playLabel = t(montage ? 'Play comparison' : 'Play replay');

  return <figure className="harness-replay">
    <div className="harness-replay-screen">
      <video ref={video} preload="none" playsInline controls={started} muted
        poster={`${media}.jpg`} width="1920" height="1080" aria-label={t(clip.description)}
        onPlay={() => setStarted(true)} onError={() => setFailed(true)}>
        <source src={`${media}.mp4`} type="video/mp4" />
        {t('Your browser does not support video.')} <a href={`${media}.mp4`}>{t('Open video')}</a>
      </video>
      {!started && !failed && <button type="button" className="harness-play" aria-label={playLabel} onClick={() => {
        void video.current?.play().then(() => video.current?.focus()).catch(() => setFailed(true));
      }}><Play size={18} fill="currentColor" aria-hidden="true" /></button>}
    </div>
    <figcaption className="harness-replay-caption">
      <div>
        <strong>{t(clip.scene)}{'liftCm' in clip && <span className="harness-lift"> {t('{cm} cm lift').replace('{cm}', clip.liftCm.toFixed(2))}</span>}</strong>
        <p>{t(clip.description)}</p>
      </div>
      <a href={`${media}.mp4`} target="_blank" rel="noopener noreferrer">{t('Open video')}</a>
    </figcaption>
  </figure>;
}

export default function HarnessShowcase() {
  const { t } = useLanguage();

  return <section className="harness-showcase" aria-labelledby="harness-simulation-title">
    <div className="harness-introduction">
      <h3 id="harness-simulation-title" className="embodiment-subsection-title">{t('One schema, three robots')}</h3>
      <p className="section-intro">{t('Three robot arms share the same goal of picking up a cube and lifting it at least 10 cm. The agent uses one action schema. Each binding translates those actions to the robot and scene it controls.')}</p>
    </div>
    <Tabs defaultValue="reel" className="harness-screening">
      <TabsList variant="line" className="harness-clip-tabs" aria-label={t('RoboVerse replays')}>
        {clips.map(clip => <TabsTrigger value={clip.id} key={clip.id}>
          {clip.id === 'reel' && <Aperture size={16} aria-hidden="true" />}{t(clip.name)}
        </TabsTrigger>)}
      </TabsList>
      {clips.map(clip => <TabsContent value={clip.id} key={clip.id}><Replay clip={clip} /></TabsContent>)}
    </Tabs>
    <div className="harness-footage-note">
      <p>{t('Three paired robot and scene runs in RoboVerse. The same scripted reference policy uses RGB-D to compute waypoints with each binding’s grasp orientation. Video replays are rendered from recorded simulator states.')}</p>
      <a href="./media/roboverse-evidence.json" target="_blank" rel="noopener noreferrer">{t('Run evidence')}</a>
    </div>

    <h4 className="harness-mechanism-title">{t('How one action reaches three robots')}</h4>
    <Tabs defaultValue="schema" className="harness-mechanism">
      <TabsList variant="line" className="harness-layer-tabs" aria-label={t('Harness layers')}>
        {layers.map(({ icon: Icon, ...layer }) => <TabsTrigger value={layer.id} key={layer.id}>
          <Icon size={17} aria-hidden="true" />{t(layer.label)}
        </TabsTrigger>)}
      </TabsList>
      {layers.map(layer => <TabsContent value={layer.id} key={layer.id} className="harness-layer-panel">
        <div>
          <h5>{t(layer.title)}</h5>
          <p>{t(layer.description)}</p>
          <a className="inline-link" href={`${source}/${layer.file}`} target="_blank" rel="noopener noreferrer">{t(layer.link)}</a>
        </div>
        <figure className="harness-code">
          <figcaption>{t('Interface example')}</figcaption>
          <pre tabIndex={0}><code>{layer.code}</code></pre>
        </figure>
      </TabsContent>)}
    </Tabs>

    <aside className="harness-engine" aria-labelledby="harness-engine-title">
      <h4 id="harness-engine-title">{t('The same contract across simulators')}</h4>
      <div>
        <p>{t('In a separate check, RoboVerse MuJoCo joint-position control and LIBERO-Agent metric OSC compiled the same batch schema for their shared actions. The native verifiers passed a cube lift in RoboVerse and a soup-can placement in LIBERO.')}</p>
        <a className="inline-link" href={harness} target="_blank" rel="noopener noreferrer">{t('Harness source')}</a>
      </div>
    </aside>
  </section>;
}
