import { useState } from 'react';
import { Briefcase, CalendarPlus, CheckCircle2, Clock, Plus, Save, UserCheck, Users, X } from 'lucide-react';
import Avatar from '../components/Avatar.jsx';
import { Bars } from '../components/charts.jsx';
import { Badge, Button, Card, Chips, DataTable, Field, IconButton, Item, Modal, Page, PageHeader, SearchBox, Skeleton, Stagger, Stat, useFakeLoad } from '../components/ui.jsx';
import { BRANCHES, daysFromNow, SKILLS } from '../data/seed.js';
import { checkEligibility, matchScore, STAGES } from '../lib/engine.js';
import { useStore } from '../store.jsx';

// A recruiter only ever sees their own company's jobs and applicants.
function useRecruiter() {
  const store = useStore();
  const { data, user } = store;
  const company = data.companies.find((c) => c.id === user.companyId);
  const jobs = data.jobs.filter((j) => j.companyId === company.id);
  const applications = data.applications
    .filter((a) => jobs.some((j) => j.id === a.jobId))
    .map((a) => {
      const student = data.students.find((s) => s.id === a.studentId);
      const job = jobs.find((j) => j.id === a.jobId);
      return { ...a, student, job, name: student.name, score: matchScore(student, job).score };
    });
  return { ...store, company, jobs, applications };
}

export function RecruiterDashboard() {
  const { company, jobs, applications } = useRecruiter();
  const loading = useFakeLoad();
  if (loading) return <Skeleton />;
  const count = (stage) => applications.filter((a) => a.stage === stage).length;
  return (
    <Page>
      <PageHeader title={company.name} subtitle="Hiring at a glance" />
      {company.status !== 'Approved' && (
        <p className="banner"><Clock size={18} />{company.status === 'Pending' ? 'Your company is waiting for the placement office to approve it. You can post jobs after that.' : 'The placement office did not approve this company, so job posting is disabled.'}</p>
      )}
      <Stagger className="grid g4">
        <Stat icon={Briefcase} label="Open roles" value={jobs.filter((j) => j.status === 'Open').length} />
        <Stat icon={Users} tone="blue" label="Applicants" value={applications.length} />
        <Stat icon={CalendarPlus} tone="pink" label="Interviews scheduled" value={count('Interview Scheduled')} />
        <Stat icon={UserCheck} tone="green" label="Selected" value={count('Selected')} />
      </Stagger>
      <div className="grid g2">
        <Bars title="Pipeline" subtitle="Applications by current stage" xKey="stage" data={STAGES.map((s) => ({ stage: s.replace('Interview Scheduled', 'Interview'), count: count(s) }))} series={[{ key: 'count', name: 'Applications' }]} />
        <Card title="Top applicants" subtitle="By match score">
          <DataTable pageSize={5} rows={[...applications].sort((a, b) => b.score - a.score)} columns={[
            { key: 'name', label: 'Student' },
            { key: 'job', label: 'Role', render: (r) => r.job.title },
            { key: 'score', label: 'Match', render: (r) => `${r.score}%` },
          ]} />
        </Card>
      </div>
    </Page>
  );
}

const BLANK = { title: '', ctc: 8, minCgpa: 7, maxBacklogs: 0, branches: ['CSE', 'IT'], required: [], preferred: [], deadline: '', location: '', type: 'Full-time', description: '' };

export function RecruiterJobs() {
  const { company, jobs, data, applications, addJob, updateJob, toast } = useRecruiter();
  const [form, setForm] = useState(null);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value?.target ? value.target.value : value }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.branches.length || !form.required.length) return toast('Choose at least one branch and one required skill.', 'error');
    addJob({ ...form, companyId: company.id, ctc: Number(form.ctc), minCgpa: Number(form.minCgpa), maxBacklogs: Number(form.maxBacklogs), preferred: form.preferred.filter((s) => !form.required.includes(s)) });
    setForm(null);
    return toast('Job published.');
  };

  return (
    <Page>
      <PageHeader title="Job openings" subtitle="Publish roles and set eligibility rules">
        <Button variant="gradient" icon={Plus} disabled={company.status !== 'Approved'} onClick={() => setForm({ ...BLANK, location: company.location, deadline: daysFromNow(14) })}>New job</Button>
      </PageHeader>
      <Stagger className="grid g3">
        {jobs.map((j) => (
          <Item key={j.id} className="card card-hover job">
            <div className="row between"><h3>{j.title}</h3><Badge>{j.status}</Badge></div>
            <p className="muted">₹{j.ctc} LPA · {j.location} · closes {j.deadline}</p>
            <p>CGPA ≥ {j.minCgpa} · backlogs ≤ {j.maxBacklogs} · {j.branches.join(', ')}</p>
            <div className="tags">{j.required.map((s) => <span key={s} className="tag has">{s}</span>)}{j.preferred.map((s) => <span key={s} className="tag">{s}</span>)}</div>
            <p className="muted">{data.students.filter((s) => s.active && checkEligibility(s, j).eligible).length} eligible students · {applications.filter((a) => a.jobId === j.id).length} applied</p>
            <Button variant="ghost" size="sm" className="push" onClick={() => updateJob(j.id, { status: j.status === 'Open' ? 'Closed' : 'Open' })}>{j.status === 'Open' ? 'Close applications' : 'Reopen'}</Button>
          </Item>
        ))}
      </Stagger>
      <Modal open={!!form} onClose={() => setForm(null)} title="Publish a job" wide>
        {form && (
          <form onSubmit={submit} className="stack">
            <div className="form-grid">
              <Field label="Job title"><input required value={form.title} onChange={set('title')} /></Field>
              <Field label="CTC (LPA)"><input type="number" min="0" step="0.5" required value={form.ctc} onChange={set('ctc')} /></Field>
              <Field label="Minimum CGPA"><input type="number" min="0" max="10" step="0.1" required value={form.minCgpa} onChange={set('minCgpa')} /></Field>
              <Field label="Maximum backlogs"><input type="number" min="0" max="10" required value={form.maxBacklogs} onChange={set('maxBacklogs')} /></Field>
              <Field label="Location"><input required value={form.location} onChange={set('location')} /></Field>
              <Field label="Deadline"><input type="date" required min={daysFromNow(0)} value={form.deadline} onChange={set('deadline')} /></Field>
            </div>
            <Chips label="Eligible branches" options={BRANCHES} value={form.branches} onChange={set('branches')} />
            <Chips label="Required skills" options={SKILLS} value={form.required} onChange={set('required')} />
            <Chips label="Preferred skills" options={SKILLS.filter((s) => !form.required.includes(s))} value={form.preferred} onChange={set('preferred')} />
            <Field label="Role description"><textarea rows={3} required value={form.description} onChange={set('description')} /></Field>
            <Button type="submit" variant="gradient" icon={CheckCircle2}>Publish</Button>
          </form>
        )}
      </Modal>
    </Page>
  );
}

export function Applicants() {
  const { data, jobs, applications, setStage, toast } = useRecruiter();
  const [jobId, setJobId] = useState('');
  const [query, setQuery] = useState('');
  const [schedule, setSchedule] = useState(null);
  const rows = applications.filter((a) => (!jobId || a.jobId === jobId) && a.name.toLowerCase().includes(query.toLowerCase()));

  const move = (row, stage) => {
    if (stage === 'Interview Scheduled') return setSchedule({ id: row.id, name: row.name, date: daysFromNow(3), time: '10:00', mode: 'Video call' });
    setStage(row.id, stage);
    return toast(`${row.name} moved to ${stage}.`);
  };

  const confirm = (e) => {
    e.preventDefault();
    const { id, name, ...interview } = schedule;
    setStage(id, 'Interview Scheduled', interview);
    setSchedule(null);
    toast(`Interview scheduled with ${name}.`);
  };

  return (
    <Page>
      <PageHeader title="Applicants" subtitle="Shortlist, schedule and record outcomes" />
      <div className="toolbar">
        <SearchBox value={query} onChange={setQuery} placeholder="Search by student name" />
        <select aria-label="Filter by job" value={jobId} onChange={(e) => setJobId(e.target.value)}>
          <option value="">All jobs</option>
          {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
        </select>
      </div>
      <Card>
        <DataTable rows={rows} empty="No applicants match." columns={[
          { key: 'name', label: 'Student', render: (r) => <div className="person"><Avatar name={r.name} photo={data.profiles?.[r.studentId]?.photo} /><div><strong>{r.name}</strong><small className="block">{r.student.branch} · CGPA {r.student.cgpa}</small></div></div> },
          { key: 'job', label: 'Role', sort: (r) => r.job.title, render: (r) => r.job.title },
          { key: 'score', label: 'Match', render: (r) => <Badge tone="violet">{`${r.score}%`}</Badge> },
          { key: 'stage', label: 'Stage', render: (r) => <Badge>{r.stage}</Badge> },
          {
            key: 'move', label: '', render: (r) => (
              <div className="row nowrap">
                <select aria-label={`Change stage for ${r.name}`} value={r.stage} onChange={(e) => move(r, e.target.value)}>{STAGES.map((s) => <option key={s}>{s}</option>)}</select>
                <IconButton icon={CalendarPlus} label="Schedule interview" onClick={() => move(r, 'Interview Scheduled')} />
                <IconButton icon={X} label="Reject" onClick={() => move(r, 'Rejected')} />
              </div>
            ),
          },
        ]} />
      </Card>
      <Modal open={!!schedule} onClose={() => setSchedule(null)} title={`Interview · ${schedule?.name || ''}`}>
        {schedule && (
          <form onSubmit={confirm} className="stack">
            <Field label="Date"><input type="date" required min={daysFromNow(0)} value={schedule.date} onChange={(e) => setSchedule({ ...schedule, date: e.target.value })} /></Field>
            <Field label="Time"><input type="time" required value={schedule.time} onChange={(e) => setSchedule({ ...schedule, time: e.target.value })} /></Field>
            <Field label="Mode"><select value={schedule.mode} onChange={(e) => setSchedule({ ...schedule, mode: e.target.value })}><option>Video call</option><option>On campus</option><option>Phone</option></select></Field>
            <Button type="submit" variant="gradient" icon={CalendarPlus}>Confirm interview</Button>
          </form>
        )}
      </Modal>
    </Page>
  );
}

export function CompanyProfile() {
  const { company, updateCompany, toast } = useRecruiter();
  const [form, setForm] = useState(company);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  return (
    <Page>
      <PageHeader title="Company profile" subtitle="Students see this beside your openings"><Badge>{company.status}</Badge></PageHeader>
      <Card>
        <form className="stack" onSubmit={(e) => { e.preventDefault(); updateCompany(company.id, form); toast('Company profile saved.'); }}>
          <div className="form-grid">
            <Field label="Company name"><input required value={form.name} onChange={set('name')} /></Field>
            <Field label="Industry"><input required value={form.industry} onChange={set('industry')} /></Field>
            <Field label="Location"><input required value={form.location} onChange={set('location')} /></Field>
            <Field label="Team size"><input value={form.size} onChange={set('size')} /></Field>
          </div>
          <Field label="About"><textarea rows={4} value={form.about} onChange={set('about')} /></Field>
          <Button type="submit" variant="gradient" icon={Save}>Save changes</Button>
        </form>
      </Card>
    </Page>
  );
}
