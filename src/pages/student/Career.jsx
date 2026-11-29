import { useState } from 'react';
import { CheckCircle2, ClipboardList, FileText, Heart, Save, Send, Sparkles, UploadCloud, XCircle } from 'lucide-react';
import { Accordion, Badge, Button, Card, Chips, Empty, IconButton, Item, Modal, Page, PageHeader, Progress, Ring, SearchBox, Stagger, Tabs } from '../../components/ui.jsx';
import { ROLES, SKILLS } from '../../data/seed.js';
import { analyzeResume, buildRoadmap, checkEligibility, matchScore, overallReadiness, STAGES } from '../../lib/engine.js';
import { readResume } from '../../lib/resumeFile.js';
import { useStudent } from './shared.js';

const SAMPLE = `Aarav Sharma
aarav@campus.example | +91 90000 00000 | github.com/aarav-demo

Education
B.Tech Computer Science, CGPA 8.4

Skills
Java, SQL, JavaScript, React, Git, HTML/CSS

Projects
Library portal: built with React and Java, used by 300 students.
Expense tracker: SQL schema and reports, cut report time by 40%.
`;

export function Resume() {
  const { student, data, saveResume, updateStudent, toast } = useStudent();
  const [text, setText] = useState(data.resumes[student.id]?.text || '');
  const [result, setResult] = useState(null);
  const [picked, setPicked] = useState([]);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [fileName, setFileName] = useState(data.resumes[student.id]?.fileName || '');

  const analyse = (value) => {
    if (!value.trim()) return toast('Add some resume text first.', 'error');
    const next = analyzeResume(value, SKILLS);
    setResult(next);
    setPicked(next.skills);
    return undefined;
  };

  const take = async (file) => {
    if (!file) return;
    setBusy(true);
    try {
      const value = await readResume(file);
      if (!value.trim()) throw new Error('No text found. Scanned images are not supported.');
      setText(value);
      setFileName(file.name);
      analyse(value);
    } catch (error) {
      toast(error.message || 'Could not read that file.', 'error');
    } finally {
      setBusy(false);
    }
  };

  // Nothing is saved until the student has reviewed the extracted skills.
  const save = () => {
    const added = picked.filter((s) => !(s in student.skills));
    updateStudent(student.id, { skills: { ...student.skills, ...Object.fromEntries(added.map((s) => [s, 50])) } });
    saveResume(student.id, { text, fileName, score: result.score });
    toast(added.length ? `Saved. Added ${added.length} skill(s) to your profile.` : 'Resume saved.');
  };

  return (
    <Page>
      <PageHeader title="Resume analyzer" subtitle="Your file is read in this browser and never uploaded">
        <Button variant="ghost" icon={FileText} onClick={() => { setText(SAMPLE); setFileName('sample.txt'); analyse(SAMPLE); }}>Try a sample</Button>
      </PageHeader>
      <div className="grid g2">
        <Card title="Your resume">
          <label
            className={`drop ${over ? 'over' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setOver(true); }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); }}
          >
            <UploadCloud size={30} className="float" aria-hidden="true" />
            <strong>{busy ? 'Reading…' : 'Drop a file or click to browse'}</strong>
            <span>{fileName || 'PDF, DOCX or TXT, up to 2 MB'}</span>
            <input type="file" accept=".pdf,.docx,.txt" onChange={(e) => { take(e.target.files[0]); e.target.value = ''; }} />
          </label>
          <textarea rows={12} value={text} onChange={(e) => setText(e.target.value)} placeholder="…or paste your resume text here" aria-label="Resume text" />
          <Button variant="gradient" icon={Sparkles} disabled={busy} onClick={() => analyse(text)}>Analyse resume</Button>
        </Card>

        <Card title="Analysis" subtitle={result ? `${result.words} words · advisory only` : undefined}>
          {!result && <Empty icon={Sparkles} title="No analysis yet">Upload or paste a resume to see your completeness score.</Empty>}
          {result && (
            <>
              <div className="center"><Ring value={result.score} label="complete" /></div>
              <ul className="checks">
                {result.checks.map((c) => (
                  <li key={c.label} className={c.ok ? 'ok' : 'no'}>
                    {c.ok ? <CheckCircle2 size={17} /> : <XCircle size={17} />}
                    <span>{c.label}{!c.ok && <small>{c.tip}</small>}</span>
                  </li>
                ))}
              </ul>
              {result.skills.length > 0 && <Chips label="Detected skills (untick any that are wrong)" options={result.skills} value={picked} onChange={setPicked} />}
              <Button icon={Save} onClick={save}>Confirm & save</Button>
            </>
          )}
        </Card>
      </div>
    </Page>
  );
}

export function Jobs() {
  const { data, student, company, applications, apply, toast, toggleSaved } = useStudent();
  const saved = data.saved?.[student.id] || [];
  const [query, setQuery] = useState('');
  const [view, setView] = useState('All');
  const [open, setOpen] = useState(null);

  const list = data.jobs
    .filter((j) => j.status === 'Open')
    .map((job) => ({ job, match: matchScore(student, job), elig: checkEligibility(student, job), applied: applications.find((a) => a.jobId === job.id) }))
    .filter(({ job, elig, applied }) => (view === 'All' || (view === 'Eligible' && elig.eligible) || (view === 'Applied' && applied) || (view === 'Saved' && saved.includes(job.id)))
      && `${job.title} ${company(job.companyId).name} ${job.required.join(' ')}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => b.match.score - a.match.score);
  const current = list.find((x) => x.job.id === open);

  const submit = (job) => {
    apply(student.id, job.id);
    toast(`Application sent for ${job.title}.`);
  };

  return (
    <Page>
      <PageHeader title="Jobs & matching" subtitle="Ranked by how well your profile fits" />
      <div className="toolbar">
        <SearchBox value={query} onChange={setQuery} placeholder="Search title, company or skill" />
        <Tabs tabs={['All', 'Eligible', 'Applied', 'Saved']} value={view} onChange={setView} />
      </div>
      <Stagger className="grid g3" key={view}>
        {list.map(({ job, match, elig, applied }) => (
          <Item key={job.id} className="card card-hover job">
            <div className="row between">
              <span className="avatar">{company(job.companyId).name.slice(0, 2)}</span>
              <div className="row nowrap">
                <Badge tone={elig.eligible ? 'good' : 'bad'}>{elig.eligible ? 'Eligible' : 'Not eligible'}</Badge>
                <IconButton icon={Heart} className={`save-btn ${saved.includes(job.id) ? 'on' : ''}`} label={saved.includes(job.id) ? 'Remove from saved' : 'Save job'} aria-pressed={saved.includes(job.id)} onClick={() => toggleSaved(student.id, job.id)} />
              </div>
            </div>
            <h3>{job.title}</h3>
            <p className="muted">{company(job.companyId).name} · {job.location} · ₹{job.ctc} LPA</p>
            <Progress label="Match score" value={match.score} />
            <div className="tags">
              {match.matched.map((s) => <span key={s} className="tag has">✓ {s}</span>)}
              {match.missing.map((s) => <span key={s} className="tag">+ {s}</span>)}
            </div>
            <div className="row between push">
              <Button variant="ghost" size="sm" onClick={() => setOpen(job.id)}>Why this score?</Button>
              {applied ? <Badge>{applied.stage}</Badge> : <Button size="sm" icon={Send} disabled={!elig.eligible} onClick={() => submit(job)}>Apply</Button>}
            </div>
          </Item>
        ))}
      </Stagger>
      {!list.length && <Empty title="No openings here">Try a different filter or search.</Empty>}

      <Modal open={!!current} onClose={() => setOpen(null)} title={current?.job.title || ''} wide>
        {current && (
          <div className="stack">
            <p>{current.job.description}</p>
            <p className="muted">Apply by {current.job.deadline}</p>
            <h4>Match breakdown: {current.match.score}%</h4>
            {current.match.breakdown.map((b) => <Progress key={b.label} label={b.label} value={Math.round((b.value / b.weight) * 100)} detail={`${b.value} / ${b.weight}`} />)}
            <h4>Eligibility</h4>
            <ul className="checks">
              {current.elig.checks.map((c) => (
                <li key={c.label} className={c.ok ? 'ok' : 'no'}>{c.ok ? <CheckCircle2 size={17} /> : <XCircle size={17} />}<span>{c.label}<small>{c.detail}</small></span></li>
              ))}
            </ul>
            {current.match.missing.length > 0 && <p><strong>To improve:</strong> build and show evidence of {current.match.missing.join(', ')}.</p>}
            <p className="muted">Scores are advisory and do not guarantee selection.</p>
          </div>
        )}
      </Modal>
    </Page>
  );
}

export function Applications() {
  const { data, applications, company } = useStudent();
  const path = STAGES.slice(0, 4);
  return (
    <Page>
      <PageHeader title="Applications" subtitle="Follow each application from submission to result" />
      <Stagger className="stack">
        {applications.map((a) => {
          const job = data.jobs.find((j) => j.id === a.jobId);
          const step = path.indexOf(a.stage);
          return (
            <Item key={a.id} className="card card-hover">
              <div className="row between">
                <div><h3>{job.title}</h3><p className="muted">{company(job.companyId).name} · applied {a.appliedOn}</p></div>
                <Badge>{a.stage}</Badge>
              </div>
              {a.stage !== 'Rejected' && (
                <ol className="steps">
                  {path.map((s, i) => <li key={s} className={i <= step ? 'done' : ''} aria-current={i === step ? 'step' : undefined}><span>{i + 1}</span>{s}</li>)}
                </ol>
              )}
              {a.interview && a.stage === 'Interview Scheduled' && <p className="callout">Interview on {a.interview.date} at {a.interview.time} · {a.interview.mode}</p>}
            </Item>
          );
        })}
      </Stagger>
      {!applications.length && <Empty icon={ClipboardList} title="No applications yet">Find an eligible opening under Jobs & matching.</Empty>}
    </Page>
  );
}

export function SkillsRoadmap() {
  const { student, data, gaps, overall, readiness, updateStudent, toggleTask } = useStudent();
  const plan = buildRoadmap(gaps);
  const done = data.roadmapDone[student.id] || [];
  const ids = plan.flatMap((w) => w.tasks.map((t) => t.id));
  const progress = ids.length ? Math.round((ids.filter((i) => done.includes(i)).length / ids.length) * 100) : 100;

  return (
    <Page>
      <PageHeader title="Skills & roadmap" subtitle="Your gaps, ordered into a weekly plan">
        <select aria-label="Target role" value={student.targetRole} onChange={(e) => updateStudent(student.id, { targetRole: e.target.value })}>
          {Object.keys(ROLES).map((r) => <option key={r}>{r}</option>)}
        </select>
      </PageHeader>
      <div className="grid g2">
        <Card title="Skill gap report" subtitle="The marker on each bar is the target">
          {gaps.map((g) => (
            <div key={g.skill} className="gap-row">
              <Progress label={g.skill} value={g.current} target={g.target} detail={`${g.current} / ${g.target}`} />
              <Badge>{g.priority}</Badge>
            </div>
          ))}
        </Card>
        <Card title="Readiness by role" subtitle="How your current skills fit other targets">
          <div className="center"><Ring value={overall} size={150} label="target role" /></div>
          {Object.entries(ROLES).map(([role, req]) => <Progress key={role} label={role} value={overallReadiness(readiness, req)} />)}
        </Card>
      </div>
      <Card title="Learning roadmap" subtitle={`${progress}% of tasks complete`}>
        <Progress label="Overall progress" value={progress} />
        {!plan.length && <Empty icon={CheckCircle2} title="All targets met">Pick a more ambitious role to get a new plan.</Empty>}
        <Accordion
          key={student.targetRole}
          items={plan.map((w) => ({
            key: w.skill,
            title: <>Week {w.week} · {w.skill} <Badge>{w.priority}</Badge></>,
            body: w.tasks.map((t) => (
              <label key={t.id} className={`task ${done.includes(t.id) ? 'done' : ''}`}>
                <input type="checkbox" checked={done.includes(t.id)} onChange={() => toggleTask(student.id, t.id)} />
                <span>{t.title}<small>{t.practice}</small></span>
              </label>
            )),
          }))}
        />
      </Card>
    </Page>
  );
}
