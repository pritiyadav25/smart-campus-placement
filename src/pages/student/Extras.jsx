import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, Printer, Save, Trash2 } from 'lucide-react';
import { Badge, Button, Card, Empty, Field, IconButton, Page, PageHeader, Progress } from '../../components/ui.jsx';
import { daysFromNow, SKILLS } from '../../data/seed.js';
import { analyzeResume, checkEligibility } from '../../lib/engine.js';
import { useStudent } from './shared.js';

const iso = (year, month, day) => new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
const daysUntil = (date) => Math.round((Date.parse(date) - Date.parse(daysFromNow(0))) / 86400000);
const KIND = { Interview: 'violet', Deadline: 'warn', Drive: 'info' };

export function Schedule() {
  const { data, student, applications, company } = useStudent();
  const today = daysFromNow(0);
  const [month, setMonth] = useState(() => ({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) - 1 }));
  const [day, setDay] = useState(today);

  const events = [
    ...applications.filter((a) => a.interview && a.stage === 'Interview Scheduled').map((a) => {
      const job = data.jobs.find((j) => j.id === a.jobId);
      return { kind: 'Interview', date: a.interview.date, title: `${job.title}, ${company(job.companyId).name}`, detail: `${a.interview.time} · ${a.interview.mode}` };
    }),
    ...data.jobs.filter((j) => j.status === 'Open' && checkEligibility(student, j).eligible && !applications.some((a) => a.jobId === j.id))
      .map((j) => ({ kind: 'Deadline', date: j.deadline, title: `Apply: ${j.title}`, detail: company(j.companyId).name })),
    ...data.drives.filter((d) => d.status === 'Scheduled').map((d) => ({ kind: 'Drive', date: d.date, title: d.name, detail: `${company(d.companyId).name} · ${d.venue}` })),
  ].sort((a, b) => a.date.localeCompare(b.date));

  const first = new Date(Date.UTC(month.y, month.m, 1)).getUTCDay();
  const length = new Date(Date.UTC(month.y, month.m + 1, 0)).getUTCDate();
  const shift = (by) => {
    const next = new Date(Date.UTC(month.y, month.m + by, 1));
    setMonth({ y: next.getUTCFullYear(), m: next.getUTCMonth() });
  };
  const title = new Date(Date.UTC(month.y, month.m, 1)).toLocaleString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const selected = events.filter((e) => e.date === day);
  const upcoming = events.filter((e) => e.date >= today).slice(0, 6);
  const Row = ({ e }) => (
    <li>
      <Badge tone={KIND[e.kind]}>{e.kind}</Badge>
      <div><strong>{e.title}</strong><small>{e.detail}</small></div>
      <em>{daysUntil(e.date) === 0 ? 'Today' : `in ${daysUntil(e.date)} d`}</em>
    </li>
  );

  return (
    <Page>
      <PageHeader title="Schedule" subtitle="Interviews, application deadlines and campus drives" />
      <div className="grid g2">
        <Card title={title} action={<div className="row nowrap"><IconButton icon={ChevronLeft} label="Previous month" onClick={() => shift(-1)} /><IconButton icon={ChevronRight} label="Next month" onClick={() => shift(1)} /></div>}>
          <motion.div key={title} className="calendar" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => <b key={d}>{d}</b>)}
            {Array.from({ length: first }, (_, i) => <span key={`gap${i}`} />)}
            {Array.from({ length }, (_, i) => {
              const date = iso(month.y, month.m, i + 1);
              const on = events.filter((e) => e.date === date);
              return (
                <button type="button" key={date} aria-pressed={date === day} aria-label={`${date}, ${on.length} event(s)`} className={`${date === day ? 'on' : ''} ${date === today ? 'today' : ''}`} onClick={() => setDay(date)}>
                  {i + 1}
                  <span>{on.slice(0, 3).map((e, n) => <i key={n} className={`k-${e.kind}`} />)}</span>
                </button>
              );
            })}
          </motion.div>
          <div className="row legend">{Object.keys(KIND).map((k) => <small key={k}><i className={`k-${k}`} /> {k}</small>)}</div>
        </Card>
        <div className="stack">
          <Card title={`On ${day}`}>
            {selected.length ? <ul className="events">{selected.map((e) => <Row key={e.kind + e.title} e={e} />)}</ul> : <p className="muted">Nothing on this day.</p>}
          </Card>
          <Card title="Coming up">
            {upcoming.length ? <ul className="events">{upcoming.map((e) => <Row key={e.date + e.kind + e.title} e={e} />)}</ul> : <Empty title="All clear">No upcoming events.</Empty>}
          </Card>
        </div>
      </div>
    </Page>
  );
}

const lines = (value) => value.split('\n').map((l) => l.trim()).filter(Boolean);

export function ResumeBuilder() {
  const { student, data, saveDraft, toast } = useStudent();
  const [draft, setDraft] = useState(() => data.drafts?.[student.id] || {
    headline: student.targetRole,
    summary: '',
    links: [data.profiles?.[student.id]?.github, data.profiles?.[student.id]?.linkedin].filter(Boolean).join(' · '),
    education: `B.Tech ${student.branch}, CGPA ${student.cgpa} (batch of ${student.batch})`,
    experience: '',
    projects: [{ name: '', detail: '' }],
  });
  const set = (key) => (e) => setDraft({ ...draft, [key]: e.target.value });
  const setProject = (i, key) => (e) => setDraft({ ...draft, projects: draft.projects.map((p, n) => (n === i ? { ...p, [key]: e.target.value } : p)) });
  const projects = draft.projects.filter((p) => p.name || p.detail);
  const skills = Object.keys(student.skills);

  // Score the resume as it is being written, with the same rules as the analyzer.
  const text = [
    student.name, student.email, student.phone, draft.links, draft.headline, draft.summary,
    draft.education && `Education\n${draft.education}`,
    skills.length && `Skills\n${skills.join(', ')}`,
    projects.length && `Projects\n${projects.map((p) => `${p.name}: ${p.detail}`).join('\n')}`,
    draft.experience && `Experience\n${draft.experience}`,
  ].filter(Boolean).join('\n');
  const result = analyzeResume(text, SKILLS);
  const tip = result.checks.find((c) => !c.ok)?.tip;

  const Section = ({ title, children }) => <section><h4>{title}</h4>{children}</section>;

  return (
    <Page>
      <PageHeader title="Resume builder" subtitle="Write on the left, see your resume on the right">
        <Button variant="ghost" icon={Save} onClick={() => { saveDraft(student.id, draft); toast('Draft saved.'); }}>Save draft</Button>
        <Button variant="gradient" icon={Printer} onClick={() => window.print()}>Print / save PDF</Button>
      </PageHeader>
      <div className="grid g2 builder">
        <Card className="builder-form">
          <Progress label="Completeness" value={result.score} />
          {tip && <p className="callout">Next: {tip}</p>}
          <Field label="Headline"><input value={draft.headline} onChange={set('headline')} /></Field>
          <Field label="Summary"><textarea rows={3} value={draft.summary} onChange={set('summary')} placeholder="Two lines on what you build and what you want next." /></Field>
          <Field label="Links"><input value={draft.links} onChange={set('links')} placeholder="github.com/you · linkedin.com/in/you" /></Field>
          <Field label="Education"><textarea rows={2} value={draft.education} onChange={set('education')} /></Field>
          <p className="label">Projects</p>
          {draft.projects.map((p, i) => (
            <div className="project" key={i}>
              <input aria-label={`Project ${i + 1} name`} placeholder="Project name" value={p.name} onChange={setProject(i, 'name')} />
              <IconButton icon={Trash2} label="Remove" onClick={() => setDraft({ ...draft, projects: draft.projects.filter((_, n) => n !== i) })} />
              <textarea aria-label={`Project ${i + 1} details`} rows={2} placeholder="What you built, with what, and the result" value={p.detail} onChange={setProject(i, 'detail')} />
            </div>
          ))}
          <Button variant="ghost" size="sm" icon={Plus} onClick={() => setDraft({ ...draft, projects: [...draft.projects, { name: '', detail: '' }] })}>Add project</Button>
          <Field label="Experience or internships (one per line)"><textarea rows={3} value={draft.experience} onChange={set('experience')} /></Field>
          <small>Skills come from your profile.</small>
        </Card>

        <article className="paper" aria-label="Resume preview">
          <header>
            <h2>{student.name}</h2>
            <p>{draft.headline}</p>
            <small>{[student.email, student.phone, draft.links].filter(Boolean).join(' · ')}</small>
          </header>
          {draft.summary && <Section title="Summary"><p>{draft.summary}</p></Section>}
          {draft.education && <Section title="Education">{lines(draft.education).map((l, i) => <p key={i}>{l}</p>)}</Section>}
          {skills.length > 0 && <Section title="Skills"><p>{skills.join(' · ')}</p></Section>}
          {projects.length > 0 && <Section title="Projects">{projects.map((p, i) => <p key={i}><strong>{p.name}</strong>{p.name && p.detail ? ': ' : ''}{p.detail}</p>)}</Section>}
          {draft.experience && <Section title="Experience"><ul>{lines(draft.experience).map((l, i) => <li key={i}>{l}</li>)}</ul></Section>}
        </article>
      </div>
    </Page>
  );
}
