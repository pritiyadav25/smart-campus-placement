import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BarChart3, Building2, GraduationCap, RotateCcw } from 'lucide-react';
import { Logo, ThemeToggle } from '../components/Layout.jsx';
import { Button, Field, Page, Tabs } from '../components/ui.jsx';
import { DEMO_USERS, useStore } from '../store.jsx';

const ROLES = { Student: ['student', GraduationCap], Recruiter: ['recruiter', Building2], 'Placement officer': ['admin', BarChart3] };

export default function Login() {
  const { setUser, toast, reset } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState('Student');
  const [role, Icon] = ROLES[tab];

  const submit = (e) => {
    e.preventDefault();
    setUser(DEMO_USERS[role]);
    navigate(`/${role}`);
    toast(`Welcome back, ${DEMO_USERS[role].name.split(' ')[0]}!`);
  };

  return (
    <Page>
      <div className="blobs" aria-hidden="true"><i /><i /><i /></div>
      <div className="auth">
        <header className="row between"><Link to="/"><Logo /></Link><ThemeToggle /></header>
        <form className="glass auth-card" onSubmit={submit}>
          <span className="stat-icon float"><Icon size={22} /></span>
          <h1>Sign in</h1>
          <p className="muted">Pick a workspace. This demo has no server, so no password is checked.</p>
          <Tabs tabs={Object.keys(ROLES)} value={tab} onChange={setTab} />
          <Field label="Demo account">
            <input value={DEMO_USERS[role].email} readOnly />
          </Field>
          <Button type="submit" variant="gradient" size="lg" icon={ArrowRight}>Continue as {tab.toLowerCase()}</Button>
          <Button variant="ghost" size="sm" icon={RotateCcw} onClick={() => { reset(); toast('Demo data restored.', 'info'); }}>Reset demo data</Button>
        </form>
      </div>
    </Page>
  );
}
