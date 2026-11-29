import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, KeyRound, Plus, Save, Trash2, Undo2 } from 'lucide-react';
import Avatar from '../components/Avatar.jsx';
import { Badge, Button, Card, Field, IconButton, Page, Progress, Tabs } from '../components/ui.jsx';
import { BRANCHES, ROLES, SKILLS } from '../data/seed.js';
import { hashPassword, newSalt, normaliseEmail, passwordChecks, strongEnough } from '../lib/auth.js';
import { readPhoto } from '../lib/photo.js';
import { DEMO_USERS, useStore } from '../store.jsx';

const ROLE_LABEL = { student: 'Student', recruiter: 'Recruiter', admin: 'Placement officer' };
const TABS = {
  student: ['Personal', 'Academics', 'Skills', 'Projects', 'Security'],
  recruiter: ['Personal', 'Work', 'Security'],
  admin: ['Personal', 'Work', 'Security'],
};

// Gathers one editable copy of everything about the signed-in person.
function buildForm(user, data) {
  const extra = data.profiles?.[user.id] || {};
  const student = user.role === 'student' ? data.students.find((s) => s.id === user.id) : null;
  return {
    photo: '', headline: '', bio: '', phone: '', dob: '', gender: '', city: '', address: '',
    linkedin: '', github: '', website: '',
    designation: '', department: user.department || '', staffId: user.staffId || '', office: '',
    college: '', tenth: '', twelfth: '', languages: '',
    projects: [], certificates: [], experience: [],
    ...extra,
    name: extra.name || user.name,
    email: extra.email || user.email,
    // The student record wins: other screens (resume analyzer, roadmap) also update it.
    ...(student && {
      name: student.name, email: student.email, phone: student.phone,
      roll: student.roll, branch: student.branch, cgpa: student.cgpa, backlogs: student.backlogs, batch: student.batch,
      targetRole: student.targetRole, locations: student.locations, skills: student.skills,
    }),
  };
}

function ListEditor({ title, items, onChange, titleHint, detailHint }) {
  const set = (i, key) => (e) => onChange(items.map((item, n) => (n === i ? { ...item, [key]: e.target.value } : item)));
  return (
    <Card title={title} action={<Button variant="ghost" size="sm" icon={Plus} onClick={() => onChange([...items, { title: '', detail: '' }])}>Add</Button>}>
      {!items.length && <p className="muted">Nothing added yet.</p>}
      <AnimatePresence initial={false}>
        {items.map((item, i) => (
          <motion.div className="project" key={i} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <input aria-label={`${title} ${i + 1} title`} placeholder={titleHint} value={item.title} onChange={set(i, 'title')} />
            <IconButton icon={Trash2} label="Remove" onClick={() => onChange(items.filter((_, n) => n !== i))} />
            <textarea aria-label={`${title} ${i + 1} details`} rows={2} placeholder={detailHint} value={item.detail} onChange={set(i, 'detail')} />
          </motion.div>
        ))}
      </AnimatePresence>
    </Card>
  );
}

function Security({ account }) {
  const { changePassword, toast } = useStore();
  const blank = { current: '', next: '', confirm: '' };
  const [form, setForm] = useState(blank);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      if ((await hashPassword(form.current, account.salt)) !== account.hash) return toast('Current password is incorrect.', 'error');
      if (!strongEnough(form.next)) return toast('The new password does not meet the rules.', 'error');
      if (form.next !== form.confirm) return toast('New passwords do not match.', 'error');
      const salt = newSalt();
      changePassword(account.id, { salt, hash: await hashPassword(form.next, salt) });
      setForm(blank);
      return toast('Password changed.');
    } catch (problem) {
      return toast(problem.message, 'error');
    }
  };

  return (
    <Card title="Change password">
      {!account && <p className="muted">Demo accounts have no password. Register an account to use this.</p>}
      {account && (
        <form className="stack narrow-form" onSubmit={submit}>
          <Field label="Current password"><input type="password" autoComplete="current-password" required value={form.current} onChange={set('current')} /></Field>
          <Field label="New password"><input type="password" autoComplete="new-password" required value={form.next} onChange={set('next')} /></Field>
          <ul className="rules">{passwordChecks(form.next).map((c) => <li key={c.label} className={c.ok ? 'ok' : ''}>{c.label}</li>)}</ul>
          <Field label="Confirm new password"><input type="password" autoComplete="new-password" required value={form.confirm} onChange={set('confirm')} /></Field>
          <Button type="submit" icon={KeyRound}>Update password</Button>
        </form>
      )}
    </Card>
  );
}

export default function Profile() {
  const { user, setUser, data, saveProfile, toast } = useStore();
  const account = (data.accounts || []).find((a) => a.id === user.id);
  const location = useLocation();
  const [saved, setSaved] = useState(() => buildForm(user, data));
  const [form, setForm] = useState(saved);
  const [tab, setTab] = useState(location.pathname.endsWith('/account') ? 'Security' : 'Personal');
  const [skill, setSkill] = useState('');
  const dirty = JSON.stringify(form) !== JSON.stringify(saved);
  const student = user.role === 'student';

  const put = (key) => (value) => setForm((f) => ({ ...f, [key]: value?.target ? value.target.value : value }));
  const field = (key, label, props = {}) => (
    <Field label={label}><input value={form[key]} onChange={put(key)} {...props} /></Field>
  );

  const wanted = ['photo', 'name', 'email', 'phone', 'headline', 'bio', 'city', 'linkedin',
    ...(student ? ['roll', 'cgpa', 'college', 'github'] : ['designation'])];
  let filled = wanted.filter((key) => String(form[key] ?? '').trim()).length;
  const total = wanted.length + (student ? 2 : 0);
  if (student) filled += (Object.keys(form.skills).length >= 5) + (form.projects.length > 0);

  const pickPhoto = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      put('photo')(await readPhoto(file));
    } catch (problem) {
      toast(problem.message, 'error');
    }
  };

  const fail = (message, where) => {
    setTab(where);
    toast(message, 'error');
  };

  const save = () => {
    const email = normaliseEmail(form.email);
    if (form.name.trim().length < 2) return fail('Enter your full name.', 'Personal');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Enter a valid email address.', 'Personal');
    if (form.phone && !/^\+?[\d\s-]{7,16}$/.test(form.phone.trim())) return fail('Enter a valid phone number.', 'Personal');
    const taken = [...(data.accounts || []).filter((a) => a.id !== user.id).map((a) => a.email), ...Object.values(DEMO_USERS).map((u) => u.email)];
    if (account && taken.includes(email)) return fail('Another account already uses this email.', 'Personal');
    if (student) {
      if (!form.roll.trim()) return fail('Enter your roll number.', 'Academics');
      if (data.students.some((s) => s.id !== user.id && s.roll.toLowerCase() === form.roll.trim().toLowerCase())) return fail('That roll number belongs to another student.', 'Academics');
      if (form.cgpa === '' || form.cgpa < 0 || form.cgpa > 10) return fail('CGPA must be from 0 to 10.', 'Academics');
      if (!(Number(form.backlogs) >= 0)) return fail('Backlogs cannot be negative.', 'Academics');
    }
    const next = { ...form, name: form.name.trim(), email };
    saveProfile(user, next);
    setUser({ ...user, name: next.name, email: account ? email : user.email });
    setForm(next);
    setSaved(next);
    return toast('Profile saved.');
  };

  return (
    <Page>
      <section className="card profile-head">
        <div className="cover" aria-hidden="true" />
        <div className="profile-id">
          <div className="photo">
            <Avatar name={form.name} photo={form.photo} className="xl" />
            <label className="photo-btn" title="Change photo">
              <Camera size={16} aria-hidden="true" />
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pickPhoto} aria-label="Upload profile picture" />
            </label>
          </div>
          <div className="who-am-i">
            <h1>{form.name || 'Your name'}</h1>
            <p className="muted">{form.headline || form.email}</p>
            <div className="row">
              <Badge tone="violet">{ROLE_LABEL[user.role]}</Badge>
              {form.photo && <button type="button" className="link" onClick={() => put('photo')('')}>Remove photo</button>}
            </div>
          </div>
          <div className="profile-meter"><Progress label="Profile completeness" value={Math.round((filled / total) * 100)} /></div>
        </div>
      </section>

      <Tabs tabs={TABS[user.role]} value={tab} onChange={setTab} />

      <motion.div key={tab} className="stack" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
        {tab === 'Personal' && (
          <>
            <Card title="Basic details">
              <div className="form-grid">
                {field('name', 'Full name', { autoComplete: 'name' })}
                {field('email', 'Email', { type: 'email', readOnly: !account, title: account ? undefined : 'Demo account emails cannot be changed' })}
                {field('phone', 'Phone', { type: 'tel', autoComplete: 'tel' })}
                {field('dob', 'Date of birth', { type: 'date' })}
                <Field label="Gender">
                  <select value={form.gender} onChange={put('gender')}>
                    <option value="">Prefer not to say</option><option>Female</option><option>Male</option><option>Other</option>
                  </select>
                </Field>
                {field('city', 'City')}
              </div>
              {field('headline', 'Headline', { placeholder: 'One line that describes you', maxLength: 80 })}
              <Field label="About me" hint={`${form.bio.length} / 400`}><textarea rows={4} maxLength={400} value={form.bio} onChange={put('bio')} /></Field>
              <Field label="Address"><textarea rows={2} value={form.address} onChange={put('address')} /></Field>
            </Card>
            <Card title="Links">
              <div className="form-grid">
                {field('linkedin', 'LinkedIn', { placeholder: 'linkedin.com/in/you' })}
                {field('github', 'GitHub', { placeholder: 'github.com/you' })}
                {field('website', 'Website or portfolio', { placeholder: 'yoursite.com' })}
              </div>
            </Card>
          </>
        )}

        {tab === 'Academics' && (
          <Card title="Academic record" subtitle="Eligibility and match scores use these">
            <div className="form-grid">
              {field('roll', 'Roll number')}
              <Field label="Branch"><select value={form.branch} onChange={put('branch')}>{BRANCHES.map((b) => <option key={b}>{b}</option>)}</select></Field>
              {field('cgpa', 'CGPA', { type: 'number', min: 0, max: 10, step: 0.01 })}
              {field('backlogs', 'Active backlogs', { type: 'number', min: 0 })}
              {field('batch', 'Passing year', { type: 'number', min: 2000, max: 2100 })}
              {field('college', 'College')}
              {field('tenth', 'Class 10 score (%)', { type: 'number', min: 0, max: 100 })}
              {field('twelfth', 'Class 12 score (%)', { type: 'number', min: 0, max: 100 })}
              <Field label="Target role"><select value={form.targetRole} onChange={put('targetRole')}>{Object.keys(ROLES).map((r) => <option key={r}>{r}</option>)}</select></Field>
              {field('locations', 'Preferred locations')}
              {field('languages', 'Languages you speak')}
            </div>
          </Card>
        )}

        {tab === 'Skills' && (
          <Card title="Technical skills" subtitle="Rate yourself honestly. Test results refine these.">
            <div className="row">
              <select aria-label="Add a skill" value={skill} onChange={(e) => setSkill(e.target.value)}>
                <option value="">Choose a skill…</option>
                {SKILLS.filter((s) => !(s in form.skills)).map((s) => <option key={s}>{s}</option>)}
              </select>
              <Button variant="ghost" icon={Plus} disabled={!skill} onClick={() => { put('skills')({ ...form.skills, [skill]: 50 }); setSkill(''); }}>Add</Button>
            </div>
            {Object.entries(form.skills).map(([name, level]) => (
              <div className="skill-row" key={name}>
                <span>{name}</span>
                <input type="range" min="0" max="100" value={level} aria-label={`${name} level`} onChange={(e) => put('skills')({ ...form.skills, [name]: Number(e.target.value) })} />
                <em>{level}</em>
                <IconButton icon={Trash2} label={`Remove ${name}`} onClick={() => put('skills')(Object.fromEntries(Object.entries(form.skills).filter(([s]) => s !== name)))} />
              </div>
            ))}
          </Card>
        )}

        {tab === 'Projects' && (
          <>
            <ListEditor title="Projects" items={form.projects} onChange={put('projects')} titleHint="Project name" detailHint="What you built, with what, and the result" />
            <ListEditor title="Internships & experience" items={form.experience} onChange={put('experience')} titleHint="Role and organisation" detailHint="Duration and what you did" />
            <ListEditor title="Certifications & achievements" items={form.certificates} onChange={put('certificates')} titleHint="Certificate or award" detailHint="Issued by, and when" />
          </>
        )}

        {tab === 'Work' && (
          <Card title="Work details" subtitle={user.role === 'recruiter' ? 'Company details are edited under Company profile' : undefined}>
            <div className="form-grid">
              {field('designation', 'Designation')}
              {field('department', 'Department')}
              {user.role === 'admin' && field('staffId', 'Staff ID')}
              {field('office', 'Office location')}
            </div>
          </Card>
        )}

        {tab === 'Security' && <Security account={account} />}
      </motion.div>

      {/* Always on screen. Hidden only on Security, which has its own button, when nothing is pending. */}
      {(tab !== 'Security' || dirty) && (
        <div className={`save-bar glass ${dirty ? 'dirty' : ''}`}>
          <span aria-live="polite">{dirty ? 'You have unsaved changes' : 'No changes yet'}</span>
          <div className="row nowrap">
            <Button variant="ghost" size="sm" icon={Undo2} disabled={!dirty} onClick={() => setForm(saved)}>Discard</Button>
            <Button variant="gradient" icon={Save} onClick={() => (dirty ? save() : toast('Nothing to save yet. Change a detail first.', 'info'))}>Save changes</Button>
          </div>
        </div>
      )}
    </Page>
  );
}
