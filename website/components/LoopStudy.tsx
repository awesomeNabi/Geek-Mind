// Five ink studies of the successive transformations in the Cortex loop.
const studies = {
  Observe: <><path d="M9 34Q39 4 70 34Q39 63 9 34Z" /><circle cx="39" cy="34" r="12" /><circle cx="39" cy="34" r="6" className="study-fill" /><path d="M9 43q30 23 61-1M16 23l-3-4m13-1-2-5m14 3v-6m12 8 2-5m10 11 3-5" /></>,
  Fuse: <><ellipse cx="29" cy="35" rx="22" ry="18" transform="rotate(-26 29 35)" /><ellipse cx="51" cy="35" rx="22" ry="18" transform="rotate(26 51 35)" /><path d="M40 19q-20 12 0 32 19-19 0-32Z" className="study-wash" /><path d="m38 24-4 5m9-3-9 12m10-6-8 12m7-5-4 7" /></>,
  Plan: <><path d="M16 32 37 15l27 15M16 32l23 18 25-20M37 15l2 35" /><g className="study-node"><circle cx="16" cy="32" r="5" /><circle cx="37" cy="15" r="5" /><circle cx="39" cy="50" r="5" /><circle cx="64" cy="30" r="5" className="study-fill" /></g></>,
  Execute: <><path d="M12 51h27m-23-1 7-12 7 2 4 10m-9-11 6-22 7 2-7 22m7-25 20 10-3 6-20-10m24 7 7-3 4 3-4 5m-9-3 1 6 5 2 3-4" /><circle cx="28" cy="39" r="5" className="study-node" /><circle cx="35" cy="18" r="5" className="study-fill" /><circle cx="57" cy="29" r="3" className="study-node" /></>,
  Verify: <><circle cx="40" cy="32" r="23" /><circle cx="40" cy="32" r="19" strokeDasharray="1 2.7" /><path d="M9 32h13m36 0h13M40 5v9m0 36v9" /><path d="m31 32 6 6 13-14" className="study-check" /></>,
};

export default function LoopStudy({ stage }: { stage: keyof typeof studies }) {
  return <svg className="loop-study" viewBox="0 0 80 64" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{studies[stage]}</svg>;
}
