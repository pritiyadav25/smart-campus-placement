import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Briefcase, CalendarClock, ClipboardList, Gauge, Plus, Save, Trash2 } from 'lucide-react';
import { Bars, SkillRadar, Trend } from '../../components/charts.jsx';
import { Badge, Button, Card, Field, IconButton, Item, Page, PageHeader, Progress, Reveal, Ring, Skeleton, Stagger, Stat, useFakeLoad } from '../../components/ui.jsx';
import { BRANCHES, ROLES, SKILLS } from '../../data/seed.js';
import { checkEligibility, matchScore } from '../../lib/engine.js';
import { useStudent } from './shared.js';

export function Dashboard() {
  const { data, student, gaps, overall, readiness, applications, company } = useStudent();
  const navigate = useNavigate();
  const loading = useFakeLoad();
  if (loading) return <Skeleton />;

  const eligible = data.jobs.filter((j) => j.status === 'Open' && checkEligibility(student, j).eligible);
  const best = [...eligible].map((j) => ({ job: j, ...matchScore(student, j) })).sort((a, b) => b.score - a.score).slice(0, 3);
  const interviews = applications.filter((a) => a.interview);
  const history = [...data.attempts.filter((a) => a.studentId === student.id), ...data.interviews.filter((m) => m.studentId === student.id)]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((a, i) => ({ attempt: `#${i + 1}`, score: a.score }));

  return (
    <Page>
      <PageHeader title={`Hi, ${student.name.split(' ')[0]} 👋`} subtitle={`Preparing for ${student.targetRole}`}>
        <Button variant="gradient" icon={ArrowRight} onClick={() => navigate('/student/tests')}>Take a mock test</Button>
      </PageHeader>
      <Stagger className="grid g4">
        <Stat icon={Gauge} label="Role readiness" value={overall} suffix="%" note="Against your target role" />
        <Stat icon={Briefcase} tone="blue" label="Eligible openings" value={eligible.length} note={`of ${data.jobs.length} listed`} />
        <Stat icon={ClipboardList} tone="pink" label="Applications" value={applications.length} note="Tracked live" />
        <Stat icon={CalendarClock} tone="green" label="Interviews" value={interviews.length} note={interviews[0] ? `Next: ${interviews[0].interview.date}` : 'None scheduled'} />
      </Stagger>

      <div className="grid g2">
        <SkillRadar title="Skill map" subtitle="You compared with the target role" xKey="skill" data={gaps.map((g) => ({ skill: g.skill, you: g.current, target: g.target }))} series={[{ key: 'you', name: 'You' }, { key: 'target', name: 'Target' }]} />
        <Card title="Readiness" subtitle={student.targetRole}>
          <div className="center"><Ring value={overall} size={160} label="ready" /></div>
          {gaps.slice(0, 3).map((g) => <Progress key={g.skill} label={g.skill} value={g.current} target={g.target} detail={g.gap ? `${g.gap} pts to go` : 'Target met'} />)}
          <Button variant="ghost" size="sm" onClick={() => navigate('/student/skills')}>Open my roadmap</Button>
        </Card>
      </div>

      <Reveal className="grid g2">
        <Trend title="Practice trend" subtitle="Scores from tests and interviews, oldest first" xKey="attempt" data={history} domain={[0, 100]} series={[{ key: 'score', name: 'Score %' }]} />
        <Bars title="Skill readiness" subtitle="Profile blended with test results" xKey="skill" data={Object.entries(readiness).map(([skill, value]) => ({ skill, value })).slice(0, 8)} series={[{ key: 'value', name: 'Readiness %' }]} />
      </Reveal>

      <Reveal>
        <Card title="Best matches for you" subtitle="Eligible openings ranked by match score">
          <Stagger className="grid g3">
            {best.map(({ job, score }) => (
              <Item key={job.id}>
                <button type="button" className="mini card-hover" onClick={() => navigate('/student/jobs')}>
                  <div className="row between"><strong>{job.title}</strong><Badge tone="violet">{`${score}%`}</Badge></div>
                  <span>{company(job.companyId).name} · ₹{job.ctc} LPA</span>
                  <span>Apply by {job.deadline}</span>
                </button>
              </Item>
            ))}
          </Stagger>
          {!best.length && <p className="muted">No eligible openings yet. Add skills to your profile.</p>}
        </Card>
      </Reveal>
    </Page>
  );
}

export function Profile() {
  const { student, updateStudent, toast } = useStudent();
  const [form, setForm] = useState(student);
  const [skill, setSkill] = useState('');
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const available = SKILLS.filter((s) => !(s in form.skills));
  const setLevel = (name, level) => setForm({ ...form, skills: { ...form.skills, [name]: level } });
  const remove = (name) => {
    const skills = { ...form.skills };
    delete skills[name];
    setForm({ ...form, skills });
  };
  const filled = [form.name, form.email, form.phone, form.roll, form.locations, form.cgpa, Object.keys(form.skills).length >= 5].filter(Boolean).length;

  const submit = (e) => {
    e.preventDefault();
    updateStudent(student.id, { ...form, cgpa: Number(form.cgpa), backlogs: Number(form.backlogs) });
    toast('Profile saved.');
  };

  return (
    <Page>
      <PageHeader title="My profile" subtitle="Eligibility and match scores use these details" />
      <form onSubmit={submit} className="grid g2">
        <Card title="Personal & academic">
          <Progress label="Profile completeness" value={Math.round((filled / 7) * 100)} />
          <div className="form-grid">
            <Field label="Full name"><input required value={form.name} onChange={set('name')} /></Field>
            <Field label="Email"><input type="email" required value={form.email} onChange={set('email')} /></Field>
            <Field label="Phone"><input value={form.phone} onChange={set('phone')} /></Field>
            <Field label="Roll number"><input value={form.roll} onChange={set('roll')} /></Field>
            <Field label="Branch"><select value={form.branch} onChange={set('branch')}>{BRANCHES.map((b) => <option key={b}>{b}</option>)}</select></Field>
            <Field label="CGPA"><input type="number" min="0" max="10" step="0.01" required value={form.cgpa} onChange={set('cgpa')} /></Field>
            <Field label="Active backlogs"><input type="number" min="0" max="20" required value={form.backlogs} onChange={set('backlogs')} /></Field>
            <Field label="Target role"><select value={form.targetRole} onChange={set('targetRole')}>{Object.keys(ROLES).map((r) => <option key={r}>{r}</option>)}</select></Field>
            <Field label="Preferred locations"><input value={form.locations} onChange={set('locations')} /></Field>
          </div>
        </Card>
        <Card title="Technical skills" subtitle="Rate yourself honestly. Test results refine these.">
          <div className="row">
            <select aria-label="Add a skill" value={skill} onChange={(e) => setSkill(e.target.value)}>
              <option value="">Choose a skill…</option>
              {available.map((s) => <option key={s}>{s}</option>)}
            </select>
            <Button variant="ghost" icon={Plus} disabled={!skill} onClick={() => { setLevel(skill, 50); setSkill(''); }}>Add</Button>
          </div>
          {Object.entries(form.skills).map(([name, level]) => (
            <div className="skill-row" key={name}>
              <span>{name}</span>
              <input type="range" min="0" max="100" value={level} aria-label={`${name} level`} onChange={(e) => setLevel(name, Number(e.target.value))} />
              <em>{level}</em>
              <IconButton icon={Trash2} label={`Remove ${name}`} onClick={() => remove(name)} />
            </div>
          ))}
          <Button type="submit" variant="gradient" icon={Save}>Save profile</Button>
        </Card>
      </form>
    </Page>
  );
}
