import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Check, Maximize2, Minus, Plus, X } from 'lucide-react';
import { Logo, ThemeToggle } from '../components/Layout.jsx';
import { Accordion, Button, Modal, Page, Reveal, Tabs } from '../components/ui.jsx';
import { BRANCHES, createSeed } from '../data/seed.js';
import { checkEligibility } from '../lib/engine.js';
// Real screenshots of this app, captured with the fictional demo data.
import dashboard from '../assets/landing/dashboard.jpg';
import jobs from '../assets/landing/jobs.jpg';
import roadmap from '../assets/landing/roadmap.jpg';
import interview from '../assets/landing/interview.jpg';
import recruiter from '../assets/landing/recruiter.jpg';
import admin from '../assets/landing/admin.jpg';
import mobile from '../assets/landing/mobile.jpg';
import './landing.css';

const WORDS = ['eligible', 'prepared', 'shortlisted', 'hired'];
const TICKER = ['Java', 'Spring Boot', 'Aptitude', 'React', 'SQL', 'Mock interviews', 'DSA', 'Python', 'Resume check', 'Communication', 'Git', 'Placement drives'];

const STEPS = [
  { title: 'See where you stand', text: 'Your skills are laid over the role you want, so the gap is visible on day one.', image: dashboard, alt: 'Student dashboard with readiness score and skill map' },
  { title: 'Find openings that fit', text: 'Every job shows a match score, what you already have and what is missing.', image: jobs, alt: 'Job cards with match scores and eligibility labels' },
  { title: 'Close the gap, week by week', text: 'The biggest gaps become a plan you can tick off, one week at a time.', image: roadmap, alt: 'Skill gap report and learning roadmap' },
  { title: 'Rehearse the interview', text: 'Answer, get a follow-up question, and see which part of your answer was thin.', image: interview, alt: 'Mock interview chat with a live scoring rubric' },
];

const ROLES = {
  Students: { image: dashboard, title: 'Know your next move', points: ['Check eligibility before you apply', 'Practise with tests that adapt to you', 'Follow every application in one place'] },
  Recruiters: { image: recruiter, title: 'Shortlist without spreadsheets', points: ['Set CGPA, branch, backlog and skill rules', 'Sort applicants by match score', 'Schedule interviews and record outcomes'] },
  'Placement officers': { image: admin, title: 'Run the season from one desk', points: ['Approve companies and plan drives', 'Compare branches and companies', 'Export reports as CSV'] },
};

const FAQ = [
  ['Is the AI real?', 'Not yet. This version scores resumes and interview answers with transparent rules that run in your browser. A server-side language model is part of the planned backend.'],
  ['Where is my data stored?', 'Only in this browser. There is no server, and you can reset the demo from the sign-in page.'],
  ['Does a high match score guarantee selection?', 'No. It tells you how your profile lines up with the stated requirements, and nothing more.'],
].map(([title, body]) => ({ title, body }));

const scrollTo = (id) => (e) => {
  e.preventDefault();
  document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
};

/* A stroke that draws itself, like a marker underline. */
const Scribble = ({ className = '' }) => (
  <svg className={`lp-scribble ${className}`} viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
    <motion.path d="M4 17C60 7 132 4 214 8c34 2 62 5 82 9M40 21c62-7 140-9 214-4" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, delay: 0.35, ease: 'easeInOut' }} />
  </svg>
);

const Frame = ({ src, alt, url = 'campusorbit / student', onZoom }) => (
  <figure className="lp-frame">
    <figcaption aria-hidden="true"><i /><i /><i /><span>{url}</span></figcaption>
    <img src={src} alt={alt} width="1792" height="1120" />
    {onZoom && <button type="button" className="lp-zoom" onClick={onZoom}><Maximize2 size={15} /> Enlarge</button>}
  </figure>
);

function Hero() {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const [word, setWord] = useState(0);
  // The scene leans gently towards the pointer.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const spring = { stiffness: 90, damping: 18 };
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), spring);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), spring);
  const phoneX = useSpring(useTransform(mx, [-0.5, 0.5], [-26, 26]), spring);
  const noteX = useSpring(useTransform(mx, [-0.5, 0.5], [22, -22]), spring);

  useEffect(() => {
    if (reduced) return undefined;
    const t = setInterval(() => setWord((w) => (w + 1) % WORDS.length), 2200);
    return () => clearInterval(t);
  }, [reduced]);

  const move = (e) => {
    if (reduced || e.pointerType !== 'mouse') return;
    const box = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - box.left) / box.width - 0.5);
    my.set((e.clientY - box.top) / box.height - 0.5);
  };
  const rest = () => { mx.set(0); my.set(0); };

  return (
    <section className="lp-hero lp-wrap" onPointerMove={move} onPointerLeave={rest}>
      <div className="lp-copy">
        <motion.p className="lp-hand" initial={{ opacity: 0, rotate: -8, y: 10 }} animate={{ opacity: 1, rotate: -3, y: 0 }} transition={{ delay: 0.2 }}>for the placement season ahead</motion.p>
        <h1 aria-label="Walk into placements prepared.">
          <span aria-hidden="true">Walk into placements</span>
          <span className="lp-swap" aria-hidden="true">
            <span className="lp-roll">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.em key={WORDS[word]} initial={{ y: '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-100%', opacity: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
                  {WORDS[word]}.
                </motion.em>
              </AnimatePresence>
            </span>
            <Scribble />
          </span>
        </h1>
        <p className="lp-lead">One place for eligibility, resumes, practice interviews and drive tracking, shared by students, recruiters and the placement cell.</p>
        <div className="row">
          <Button size="lg" className="lp-cta" icon={ArrowRight} onClick={() => navigate('/register')}>Create your account</Button>
          <Link className="lp-textlink" to="/login">Try the demo</Link>
          <a className="lp-textlink" href="#check" onClick={scrollTo('check')}>Check your eligibility first</a>
        </div>
      </div>

      <div className="lp-scene">
        <motion.div className="lp-tilt" style={{ rotateX, rotateY }} initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.15 }}>
          <Frame src={dashboard} alt="CampusOrbit student dashboard" />
        </motion.div>
        <motion.div className="lp-phone" style={{ x: phoneX }} initial={{ opacity: 0, y: 80 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.45 }}>
          <img src={mobile} alt="The same dashboard on a phone" width="780" height="1560" />
        </motion.div>
        <motion.div className="lp-note" style={{ x: noteX }} initial={{ opacity: 0, scale: 0.6, rotate: 14 }} animate={{ opacity: 1, scale: 1, rotate: 5 }} transition={{ type: 'spring', delay: 0.9 }} aria-hidden="true">
          <span>works on your phone too!</span>
          <svg viewBox="0 0 80 50"><path d="M6 6c28 0 54 12 62 36M54 36l14 8 4-16" /></svg>
        </motion.div>
      </div>
    </section>
  );
}

const Ticker = () => (
  <div className="lp-ticker" aria-hidden="true">
    <div>
      {[...TICKER, ...TICKER].map((t, i) => <span key={`${t}-${i}`}>{t}<b>✦</b></span>)}
    </div>
  </div>
);

/* Runs the real eligibility engine against the demo openings. */
function Checker() {
  const [demo] = useState(createSeed);
  const [cgpa, setCgpa] = useState(7.6);
  const [branch, setBranch] = useState('CSE');
  const [backlogs, setBacklogs] = useState(0);
  const [skills, setSkills] = useState(['Java', 'SQL']);
  const pool = [...new Set(demo.jobs.flatMap((j) => j.required))];
  const student = { cgpa, branch, backlogs, skills: Object.fromEntries(skills.map((s) => [s, 60])) };
  const results = demo.jobs.map((job) => ({ job, ...checkEligibility(student, job), company: demo.companies.find((c) => c.id === job.companyId).name }));
  const open = results.filter((r) => r.eligible).length;
  const toggle = (s) => setSkills((list) => (list.includes(s) ? list.filter((x) => x !== s) : [...list, s]));

  return (
    <section className="lp-section lp-wrap" id="check">
      <Reveal className="lp-head">
        <p className="lp-hand">go on, try it</p>
        <h2>Which doors are open to you?</h2>
        <p>Change the details and watch the openings respond. No sign-in needed.</p>
      </Reveal>
      <div className="lp-check">
        <Reveal>
          <div className="lp-panel">
            <label className="lp-range">
              <span>CGPA <strong>{cgpa.toFixed(1)}</strong></span>
              <input type="range" min="5" max="10" step="0.1" value={cgpa} onChange={(e) => setCgpa(Number(e.target.value))} />
            </label>
            <div><p className="label">Branch</p><Tabs tabs={BRANCHES} value={branch} onChange={setBranch} /></div>
            <div className="row between">
              <p className="label">Active backlogs</p>
              <div className="row nowrap">
                <Button variant="ghost" size="sm" aria-label="Fewer backlogs" disabled={backlogs === 0} onClick={() => setBacklogs(backlogs - 1)}><Minus size={14} /></Button>
                <strong aria-live="polite">{backlogs}</strong>
                <Button variant="ghost" size="sm" aria-label="More backlogs" disabled={backlogs === 5} onClick={() => setBacklogs(backlogs + 1)}><Plus size={14} /></Button>
              </div>
            </div>
            <div>
              <p className="label">Skills you have</p>
              <div className="tags">
                {pool.map((s) => <button type="button" key={s} className={`chip ${skills.includes(s) ? 'on' : ''}`} aria-pressed={skills.includes(s)} onClick={() => toggle(s)}>{s}</button>)}
              </div>
            </div>
          </div>
        </Reveal>
        <div>
          <p className="lp-count" aria-live="polite">
            <motion.strong key={open} initial={{ scale: 1.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>{open}</motion.strong>
            of {results.length} openings unlocked
          </p>
          <ul className="lp-tickets">
            {results.map(({ job, eligible, checks, company }) => (
              <motion.li layout key={job.id} className={eligible ? 'yes' : 'no'} style={{ order: eligible ? 0 : 1 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }}>
                <span className="lp-stamp">{eligible ? <Check size={18} /> : <X size={18} />}</span>
                <div>
                  <strong>{job.title}</strong>
                  <small>{eligible ? `${company} · ₹${job.ctc} LPA` : `Needs: ${checks.find((c) => !c.ok).label}`}</small>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function TourStep({ step, index, active, onActive }) {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '-45% 0px -45% 0px' });
  useEffect(() => { if (inView) onActive(index); }, [inView, index, onActive]);
  return (
    <article ref={ref} className={`lp-step ${active ? 'on' : ''}`}>
      <span className="lp-num">{index + 1}</span>
      <h3>{step.title}</h3>
      <p>{step.text}</p>
      <div className="lp-inline"><Frame src={step.image} alt={step.alt} /></div>
    </article>
  );
}

/* The screenshot stays put and changes as each step scrolls past. */
function Tour() {
  const [active, setActive] = useState(0);
  return (
    <section className="lp-section lp-wrap" id="tour">
      <Reveal className="lp-head">
        <p className="lp-hand">from first login to interview day</p>
        <h2>A student's season, step by step</h2>
      </Reveal>
      <div className="lp-tour">
        <div>{STEPS.map((step, i) => <TourStep key={step.title} step={step} index={i} active={active === i} onActive={setActive} />)}</div>
        <div className="lp-sticky">
          <div>
            <AnimatePresence initial={false}>
              <motion.div key={active} initial={{ opacity: 0, y: 34, rotate: 2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.45 }}>
                <Frame src={STEPS[active].image} alt={STEPS[active].alt} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

function Roles() {
  const [tab, setTab] = useState('Students');
  const [zoom, setZoom] = useState(false);
  const role = ROLES[tab];
  return (
    <section className="lp-band" id="roles">
      <div className="lp-wrap">
        <Reveal className="lp-head">
          <p className="lp-hand">three people, one record</p>
          <h2>Built for everyone at the table</h2>
        </Reveal>
        <div className="center"><Tabs tabs={Object.keys(ROLES)} value={tab} onChange={setTab} /></div>
        <AnimatePresence mode="wait">
          <motion.div key={tab} className="lp-role" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.3 }}>
            <div>
              <h3>{role.title}</h3>
              <ul>
                {role.points.map((p, i) => (
                  <motion.li key={p} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.1 }}><Check size={17} /> {p}</motion.li>
                ))}
              </ul>
              <Link className="lp-textlink" to="/login">Sign in to look around <ArrowUpRight size={15} /></Link>
            </div>
            <Frame src={role.image} alt={`${tab} screen`} url={`campusorbit / ${tab.toLowerCase()}`} onZoom={() => setZoom(true)} />
          </motion.div>
        </AnimatePresence>
      </div>
      <Modal open={zoom} onClose={() => setZoom(false)} title={role.title} wide>
        <img className="lp-full" src={role.image} alt={`${tab} screen, enlarged`} />
      </Modal>
    </section>
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll();
  return (
    <>
      <motion.div className="lp-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
      <Page>
        <div className="lp">
          <header className="lp-nav">
            <div className="lp-wrap">
              <Logo />
              <nav aria-label="Sections">
                <a href="#check" onClick={scrollTo('check')}>Eligibility</a>
                <a href="#tour" onClick={scrollTo('tour')}>How it works</a>
                <a href="#roles" onClick={scrollTo('roles')}>Who it's for</a>
                <ThemeToggle />
                <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
              </nav>
            </div>
          </header>

          <Hero />
          <Ticker />
          <Checker />
          <Tour />
          <Roles />

          <section className="lp-section lp-wrap lp-faq">
            <Reveal>
              <p className="lp-hand">fair questions</p>
              <h2>Before you ask</h2>
            </Reveal>
            <Reveal delay={0.1}><Accordion items={FAQ} /></Reveal>
          </section>

          <Reveal className="lp-wrap">
            <section className="lp-final">
              <svg viewBox="0 0 400 400" aria-hidden="true">
                {[70, 120, 170].map((r, i) => (
                  <g key={r} className="lp-orbit" style={{ animationDuration: `${14 + i * 9}s` }}>
                    <circle cx="200" cy="200" r={r} />
                    <circle className="dot" cx={200 + r} cy="200" r={11 - i * 2} />
                  </g>
                ))}
              </svg>
              <h2>Your offer letter starts with an honest look at today.</h2>
              <Button size="lg" className="lp-cta" icon={ArrowRight} onClick={() => navigate('/login')}>Open the demo</Button>
            </section>
          </Reveal>
          <footer className="lp-foot lp-wrap">AI-Based Smart Campus Placement &amp; Career Readiness System · College project · Screens and data shown are fictional.</footer>
        </div>
      </Page>
    </>
  );
}
