import { useState } from 'react';
import { Award, Briefcase, Building2, Check, Download, GraduationCap, Plus, Printer, Send, X } from 'lucide-react';
import Avatar from '../components/Avatar.jsx';
import { Bars, Trend } from '../components/charts.jsx';
import { Badge, Button, Card, DataTable, Field, Item, Modal, Page, PageHeader, SearchBox, Skeleton, Stagger, Stat, Tabs, useFakeLoad } from '../components/ui.jsx';
import { BRANCHES, daysFromNow, PLACEMENT_TREND, ROLES } from '../data/seed.js';
import { overallReadiness, skillReadiness, toCsv } from '../lib/engine.js';
import { useStore } from '../store.jsx';

function useAdmin() {
  const store = useStore();
  const { data } = store;
  const placedIds = new Set(data.applications.filter((a) => a.stage === 'Selected').map((a) => a.studentId));
  const students = data.students.map((s) => ({
    ...s,
    placed: placedIds.has(s.id),
    readiness: overallReadiness(skillReadiness(s, data.attempts), ROLES[s.targetRole]),
    applied: data.applications.filter((a) => a.studentId === s.id).length,
  }));

  const branchReport = BRANCHES.map((branch) => {
    const list = students.filter((s) => s.branch === branch);
    return {
      id: branch, branch,
      students: list.length,
      placed: list.filter((s) => s.placed).length,
      readiness: list.length ? Math.round(list.reduce((t, s) => t + s.readiness, 0) / list.length) : 0,
    };
  });
  const companyReport = data.companies.filter((c) => c.status === 'Approved').map((c) => {
    const ids = data.jobs.filter((j) => j.companyId === c.id).map((j) => j.id);
    const apps = data.applications.filter((a) => ids.includes(a.jobId));
    return { id: c.id, company: c.name, openings: ids.length, applications: apps.length, selected: apps.filter((a) => a.stage === 'Selected').length };
  });
  const driveReport = data.drives.map((d) => {
    const ids = data.jobs.filter((j) => j.companyId === d.companyId).map((j) => j.id);
    const apps = data.applications.filter((a) => ids.includes(a.jobId));
    return { id: d.id, drive: d.name, date: d.date, status: d.status, applications: apps.length, selected: apps.filter((a) => a.stage === 'Selected').length };
  });

  return { ...store, students, placedIds, branchReport, companyReport, driveReport };
}

export function Overview() {
  const { data, students, placedIds, branchReport, companyReport } = useAdmin();
  const loading = useFakeLoad();
  if (loading) return <Skeleton />;
  return (
    <Page>
      <PageHeader title="Placement overview" subtitle="Activity across the current batch" />
      <Stagger className="grid g4">
        <Stat icon={GraduationCap} label="Students" value={students.length} note={`${students.filter((s) => s.active).length} active`} />
        <Stat icon={Award} tone="green" label="Placement rate" value={Math.round((placedIds.size / students.length) * 100)} suffix="%" note={`${placedIds.size} placed`} />
        <Stat icon={Building2} tone="blue" label="Companies" value={data.companies.filter((c) => c.status === 'Approved').length} note={`${data.companies.filter((c) => c.status === 'Pending').length} awaiting approval`} />
        <Stat icon={Briefcase} tone="pink" label="Applications" value={data.applications.length} note={`${data.jobs.filter((j) => j.status === 'Open').length} open roles`} />
      </Stagger>
      <div className="grid g2">
        <Bars title="Branch-wise placement" xKey="branch" data={branchReport} series={[{ key: 'students', name: 'Students' }, { key: 'placed', name: 'Placed' }]} />
        <Trend title="Offers over the season" subtitle="Illustrative cumulative figures" xKey="month" data={PLACEMENT_TREND} series={[{ key: 'offers', name: 'Offers' }]} />
        <Bars title="Company-wise outcomes" xKey="company" data={companyReport} series={[{ key: 'applications', name: 'Applications' }, { key: 'selected', name: 'Selected' }]} />
        <Bars title="Cohort readiness" subtitle="Average % against each student's target role" xKey="branch" data={branchReport} series={[{ key: 'readiness', name: 'Readiness %' }]} />
      </div>
    </Page>
  );
}

export function Students() {
  const { data, students, updateStudent, toast } = useAdmin();
  const [query, setQuery] = useState('');
  const [branch, setBranch] = useState('All');
  const rows = students.filter((s) => (branch === 'All' || s.branch === branch) && `${s.name} ${s.roll}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <Page>
      <PageHeader title="Students" subtitle="Accounts, eligibility data and readiness" />
      <div className="toolbar">
        <SearchBox value={query} onChange={setQuery} placeholder="Search name or roll number" />
        <Tabs tabs={['All', ...BRANCHES]} value={branch} onChange={setBranch} />
      </div>
      <Card>
        <DataTable rows={rows} columns={[
          { key: 'name', label: 'Name', render: (r) => <div className="person"><Avatar name={r.name} photo={data.profiles?.[r.id]?.photo} /><div><strong>{r.name}</strong><small className="block">{r.roll}</small></div></div> },
          { key: 'branch', label: 'Branch' },
          { key: 'cgpa', label: 'CGPA' },
          { key: 'backlogs', label: 'Backlogs' },
          { key: 'readiness', label: 'Readiness', render: (r) => `${r.readiness}%` },
          { key: 'applied', label: 'Applied' },
          { key: 'placed', label: 'Placed', render: (r) => (r.placed ? <Badge tone="good">Placed</Badge> : '—') },
          { key: 'active', label: 'Account', render: (r) => <Button variant="ghost" size="sm" onClick={() => { updateStudent(r.id, { active: !r.active }); toast(`${r.name} ${r.active ? 'deactivated' : 'activated'}.`, 'info'); }}><Badge>{r.active ? 'Active' : 'Inactive'}</Badge></Button> },
        ]} />
      </Card>
    </Page>
  );
}

export function Companies() {
  const { data, updateCompany, toast } = useAdmin();
  const decide = (c, status) => {
    updateCompany(c.id, { status });
    toast(`${c.name} ${status.toLowerCase()}.`, status === 'Approved' ? 'success' : 'info');
  };
  return (
    <Page>
      <PageHeader title="Companies" subtitle="Approve recruiters and review profiles" />
      <Stagger className="grid g3">
        {data.companies.map((c) => (
          <Item key={c.id} className="card card-hover job">
            <div className="row between"><span className="avatar">{c.name.slice(0, 2)}</span><Badge tone={c.status === 'Rejected' ? 'bad' : undefined}>{c.status}</Badge></div>
            <h3>{c.name}</h3>
            <p className="muted">{c.industry} · {c.location} · {c.size}</p>
            <p>{c.about}</p>
            <p className="muted">{data.jobs.filter((j) => j.companyId === c.id).length} job posting(s)</p>
            {c.status === 'Pending' && (
              <div className="row push">
                <Button size="sm" icon={Check} onClick={() => decide(c, 'Approved')}>Approve</Button>
                <Button variant="ghost" size="sm" icon={X} onClick={() => decide(c, 'Rejected')}>Reject</Button>
              </div>
            )}
          </Item>
        ))}
      </Stagger>
    </Page>
  );
}

export function Drives() {
  const { data, addDrive, updateDrive, toast } = useAdmin();
  const [form, setForm] = useState(null);
  const approved = data.companies.filter((c) => c.status === 'Approved');
  const name = (id) => data.companies.find((c) => c.id === id)?.name;
  const interviews = data.applications.filter((a) => a.interview && a.stage === 'Interview Scheduled').map((a) => {
    const job = data.jobs.find((j) => j.id === a.jobId);
    return { id: a.id, student: data.students.find((s) => s.id === a.studentId).name, company: name(job.companyId), date: a.interview.date, time: a.interview.time, mode: a.interview.mode };
  });
  return (
    <Page>
      <PageHeader title="Placement drives" subtitle="Plan drives and watch interview schedules">
        <Button variant="gradient" icon={Plus} onClick={() => setForm({ name: '', companyId: approved[0]?.id, date: daysFromNow(7), venue: '' })}>New drive</Button>
      </PageHeader>
      <Card title="Drives">
        <DataTable rows={data.drives} columns={[
          { key: 'name', label: 'Drive' },
          { key: 'companyId', label: 'Company', render: (r) => name(r.companyId) },
          { key: 'date', label: 'Date' },
          { key: 'venue', label: 'Venue' },
          { key: 'status', label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
          { key: 'act', label: '', render: (r) => r.status === 'Scheduled' && <Button variant="ghost" size="sm" onClick={() => updateDrive(r.id, { status: 'Completed' })}>Mark completed</Button> },
        ]} />
      </Card>
      <Card title="Interview schedule">
        <DataTable rows={interviews} empty="No interviews scheduled." columns={[
          { key: 'student', label: 'Student' }, { key: 'company', label: 'Company' }, { key: 'date', label: 'Date' }, { key: 'time', label: 'Time' }, { key: 'mode', label: 'Mode' },
        ]} />
      </Card>
      <Modal open={!!form} onClose={() => setForm(null)} title="Schedule a drive">
        {form && (
          <form className="stack" onSubmit={(e) => { e.preventDefault(); addDrive(form); setForm(null); toast('Drive scheduled.'); }}>
            <Field label="Drive name"><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Company"><select value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })}>{approved.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
            <Field label="Date"><input type="date" required min={daysFromNow(0)} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
            <Field label="Venue"><input required value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} /></Field>
            <Button type="submit" variant="gradient" icon={Send}>Schedule</Button>
          </form>
        )}
      </Modal>
    </Page>
  );
}

const download = (name, rows) => {
  const url = URL.createObjectURL(new Blob([toCsv(rows.map(({ id, ...row }) => row))], { type: 'text/csv;charset=utf-8' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: `${name}.csv` });
  link.click();
  URL.revokeObjectURL(url);
};

export function Reports() {
  const { students, data, branchReport, companyReport, driveReport, toast } = useAdmin();
  const [tab, setTab] = useState('Branch');
  const assessments = data.attempts.map((a) => ({ id: a.id, student: students.find((s) => s.id === a.studentId).name, skill: a.skill, score: a.score, date: a.date }));
  const reports = { Branch: branchReport, Company: companyReport, Drive: driveReport, Assessments: assessments };
  const rows = reports[tab];
  const columns = rows.length ? Object.keys(rows[0]).filter((k) => k !== 'id').map((k) => ({ key: k, label: k[0].toUpperCase() + k.slice(1) })) : [];

  return (
    <Page>
      <PageHeader title="Reports" subtitle="Export placement and assessment data">
        <Button variant="ghost" icon={Printer} onClick={() => window.print()}>Print</Button>
        <Button variant="gradient" icon={Download} disabled={!rows.length} onClick={() => { download(`${tab.toLowerCase()}-report`, rows); toast('CSV downloaded.'); }}>Export CSV</Button>
      </PageHeader>
      <Tabs tabs={Object.keys(reports)} value={tab} onChange={setTab} />
      <Card title={`${tab} report`}>
        <DataTable key={tab} rows={rows} columns={columns} />
      </Card>
    </Page>
  );
}
