import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BarChart3, Briefcase, Building2, FileText, GraduationCap, MessagesSquare, Route, ShieldCheck, Sparkles, Target } from 'lucide-react';
import { Logo, ThemeToggle } from '../components/Layout.jsx';
import { Accordion, Button, Counter, Item, Page, Reveal, Ring, Stagger } from '../components/ui.jsx';

const FEATURES = [
  [FileText, 'Resume analyzer', 'Upload a PDF, DOCX or text resume and get extracted skills plus a completeness checklist.'],
  [Briefcase, 'Explainable job matching', 'A weighted score that shows matched skills, missing skills and how each point was earned.'],
  [ShieldCheck, 'Eligibility engine', 'CGPA, branch, backlog and skill rules checked instantly, with a reason for every failure.'],
  [Target, 'Adaptive mock tests', 'Questions get harder when you answer well and ease off when you do not.'],
  [MessagesSquare, 'Mock interviews', 'Multi-turn technical, HR and role-based practice with rubric feedback.'],
  [Route, 'Learning roadmap', 'Your biggest skill gaps become a week-by-week plan you can tick off.'],
];

const ROLE_CARDS = [
  [GraduationCap, 'Students', 'See readiness, find matching roles, practise and track every application.'],
  [Building2, 'Recruiters', 'Publish openings, set criteria, shortlist and schedule interviews.'],
  [BarChart3, 'Placement officers', 'Approve companies, run drives and export placement reports.'],
];

const FAQ = [
  ['Is the AI real?', 'This front-end version simulates AI with transparent rules that run in your browser. A server-side LLM integration is part of the planned Spring Boot backend.'],
  ['Where is my data stored?', 'Only in this browser. There is no server, and you can reset the demo from the login page.'],
  ['Does a high match score guarantee selection?', 'No. Scores are advisory and explainable, not a promise of any outcome.'],
].map(([title, body]) => ({ title, body }));

export default function Landing() {
  const navigate = useNavigate();
  return (
    <Page>
      <div className="blobs" aria-hidden="true"><i /><i /><i /></div>
      <header className="land-nav">
        <Logo />
        <nav>
          <a href="#features" onClick={(e) => { e.preventDefault(); document.getElementById('features').scrollIntoView({ behavior: 'smooth' }); }}>Features</a>
          <a href="#roles" onClick={(e) => { e.preventDefault(); document.getElementById('roles').scrollIntoView({ behavior: 'smooth' }); }}>Who it's for</a>
          <ThemeToggle />
          <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
        </nav>
      </header>

      <section className="hero">
        <Stagger className="hero-copy">
          <Item><span className="pill"><Sparkles size={14} /> Smart campus placement platform</span></Item>
          <Item><h1>From classroom to <span className="gradient-text">offer letter</span>, in one orbit.</h1></Item>
          <Item><p>Placement drives, eligibility, resumes, mock interviews and analytics for students, recruiters and placement officers.</p></Item>
          <Item className="row">
            <Button variant="gradient" size="lg" icon={ArrowRight} onClick={() => navigate('/login')}>Try the live demo</Button>
            <Button variant="ghost" size="lg" onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}>Explore features</Button>
          </Item>
        </Stagger>
        <div className="hero-art" aria-hidden="true">
          <div className="glass float hero-ring"><Ring value={82} label="Readiness" /></div>
          <div className="glass float d1"><strong>Java Backend Developer</strong><span>91% match · Eligible</span></div>
          <div className="glass float d2"><strong>Interview scheduled</strong><span>Thursday, 10:30 · Video</span></div>
        </div>
      </section>

      <Reveal className="land-stats">
        {[[3, '', 'role-based workspaces'], [12, '', 'integrated modules'], [5, '', 'application stages tracked'], [100, '%', 'explainable scoring']].map(([v, s, label]) => (
          <div key={label}><strong><Counter value={v} suffix={s} /></strong><span>{label}</span></div>
        ))}
      </Reveal>

      <section className="land-section" id="features">
        <Reveal><h2>Everything between registration and selection</h2></Reveal>
        <div className="grid g3">
          {FEATURES.map(([Icon, title, text], i) => (
            <Reveal key={title} delay={(i % 3) * 0.08}>
              <article className="card card-hover feature"><span className="stat-icon"><Icon size={20} /></span><h3>{title}</h3><p>{text}</p></article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="land-section" id="roles">
        <Reveal><h2>One platform, three viewpoints</h2></Reveal>
        <div className="grid g3">
          {ROLE_CARDS.map(([Icon, title, text], i) => (
            <Reveal key={title} delay={i * 0.08}>
              <article className="card card-hover feature"><span className="stat-icon"><Icon size={20} /></span><h3>{title}</h3><p>{text}</p></article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="land-section narrow">
        <Reveal><h2>Questions</h2><Accordion items={FAQ} /></Reveal>
      </section>
      <footer className="land-foot">AI-Based Smart Campus Placement & Career Readiness System · College project · All data shown is fictional.</footer>
    </Page>
  );
}
