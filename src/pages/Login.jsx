import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BarChart3, Building2, Check, Eye, EyeOff, GraduationCap, LogIn, RotateCcw, UserPlus } from 'lucide-react';
import { Logo, ThemeToggle } from '../components/Layout.jsx';
import { Button, Chips, Field, Page } from '../components/ui.jsx';
import { BRANCHES, ROLES, SKILLS } from '../data/seed.js';
import { accountErrors, hashPassword, newSalt, normaliseEmail, passwordChecks } from '../lib/auth.js';
import { DEMO_USERS, useStore } from '../store.jsx';

const ASIDE = {
  login: ['Welcome back.', 'Your applications, practice scores and roadmap are where you left them.'],
  register: ['Start your season.', 'Create a profile once. Eligibility and match scores follow from it.'],
};

function Shell({ mode, children }) {
  const [title, text] = ASIDE[mode];
  return (
    <Page>
      <div className="authx">
        <aside>
          <Link to="/" aria-label="Back to home"><Logo /></Link>
          <div>
            <h2>{title}</h2>
            <p>{text}</p>
            <ul>
              {['Eligibility checked instantly', 'Practice tests and mock interviews', 'Every application tracked'].map((item, i) => (
                <motion.li key={item} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.15 }}><Check size={16} /> {item}</motion.li>
              ))}
            </ul>
          </div>
          <svg viewBox="0 0 300 300" aria-hidden="true">
            {[55, 95, 135].map((r, i) => (
              <g key={r} className="orbit" style={{ animationDuration: `${12 + i * 8}s` }}>
                <circle cx="150" cy="150" r={r} />
                <circle className="dot" cx={150 + r} cy="150" r={9 - i * 2} />
              </g>
            ))}
          </svg>
        </aside>
        <section>
          <header><Link to="/" className="link"><ArrowLeft size={14} /> Home</Link><ThemeToggle /></header>
          {children}
        </section>
      </div>
    </Page>
  );
}

function PasswordInput({ value, onChange, autoComplete, invalid }) {
  const [show, setShow] = useState(false);
  return (
    <span className="password">
      <input type={show ? 'text' : 'password'} value={value} onChange={onChange} autoComplete={autoComplete} aria-invalid={invalid} required />
      <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
    </span>
  );
}

const Problem = ({ children }) => (children ? <small className="problem" role="alert">{children}</small> : null);

function useSignIn() {
  const { setUser, toast } = useStore();
  const navigate = useNavigate();
  return (user, message) => {
    setUser(user);
    navigate(`/${user.role}`);
    toast(message || `Welcome back, ${user.name.split(' ')[0]}!`);
  };
}

export default function Login() {
  const { data, toast, reset, setUser } = useStore();
  const signIn = useSignIn();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const account = (data.accounts || []).find((a) => a.email === normaliseEmail(email));
      // One message for both cases, so the form does not reveal which emails exist.
      if (!account || (await hashPassword(password, account.salt)) !== account.hash) {
        setError('Email or password is incorrect.');
        return;
      }
      if (account.role === 'student' && !data.students.find((s) => s.id === account.id)?.active) {
        setError('This account has been deactivated by the placement office.');
        return;
      }
      const { salt, hash, ...user } = account;
      signIn(user);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  };

  const wipe = () => {
    if (!confirmReset) return setConfirmReset(true);
    setUser(null);
    reset();
    setConfirmReset(false);
    return toast('Demo data restored.', 'info');
  };

  return (
    <Shell mode="login">
      <form className="auth-form" onSubmit={submit} noValidate>
        <h1>Sign in</h1>
        <p className="muted">New here? <Link to="/register" className="link">Create an account</Link></p>
        <Field label="Email"><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></Field>
        <Field label="Password"><PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></Field>
        <Problem>{error}</Problem>
        <Button type="submit" variant="gradient" size="lg" icon={LogIn} disabled={busy || !email || !password}>{busy ? 'Checking…' : 'Sign in'}</Button>

        <div className="divider"><span>or explore a demo account</span></div>
        <div className="demo-grid">
          {[['student', 'Student', GraduationCap], ['recruiter', 'Recruiter', Building2], ['admin', 'Placement officer', BarChart3]].map(([role, label, Icon]) => (
            <button type="button" key={role} data-demo={role} onClick={() => signIn(DEMO_USERS[role])}><Icon size={20} />{label}</button>
          ))}
        </div>
        <Button variant="ghost" size="sm" icon={RotateCcw} onClick={wipe} onBlur={() => setConfirmReset(false)}>
          {confirmReset ? 'Click again: this deletes registered accounts' : 'Reset demo data'}
        </Button>
        <p className="fine">Accounts are stored only in this browser. Do not use a password you use elsewhere.</p>
      </form>
    </Shell>
  );
}

const EMPTY = {
  role: 'student', name: '', email: '', password: '', confirm: '',
  roll: '', branch: 'CSE', cgpa: '', backlogs: 0, targetRole: Object.keys(ROLES)[0], skills: [],
  company: '', industry: '', location: '', about: '',
  staffId: '', department: '',
};
const STEPS = ['Who you are', 'Account', 'Details'];

export function Register() {
  const { data, register } = useStore();
  const signIn = useSignIn();
  const [form, setForm] = useState(EMPTY);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value?.target ? value.target.value : value }));
    setErrors((x) => ({ ...x, [key]: undefined }));
  };
  const taken = [...(data.accounts || []).map((a) => a.email), ...Object.values(DEMO_USERS).map((u) => u.email)];

  const detailErrors = () => {
    const found = {};
    if (form.role === 'student') {
      if (!form.roll.trim()) found.roll = 'Enter your roll number.';
      else if (data.students.some((s) => s.roll.toLowerCase() === form.roll.trim().toLowerCase())) found.roll = 'This roll number is already registered.';
      if (form.cgpa === '' || Number(form.cgpa) < 0 || Number(form.cgpa) > 10) found.cgpa = 'Enter a CGPA from 0 to 10.';
      if (!(Number(form.backlogs) >= 0)) found.backlogs = 'Backlogs cannot be negative.';
    } else if (form.role === 'admin') {
      if (!form.staffId.trim()) found.staffId = 'Enter your staff ID.';
      if (!form.department.trim()) found.department = 'Enter your department.';
    } else {
      if (!form.company.trim()) found.company = 'Enter the company name.';
      else if (data.companies.some((c) => c.name.toLowerCase() === form.company.trim().toLowerCase())) found.company = 'This company is already registered.';
      if (!form.industry.trim()) found.industry = 'Enter the industry.';
      if (!form.location.trim()) found.location = 'Enter a location.';
    }
    return found;
  };

  const next = async (e) => {
    e.preventDefault();
    const found = step === 1 ? accountErrors(form, taken) : step === 2 ? detailErrors() : {};
    setErrors(found);
    if (Object.keys(found).length) {
      // Bring the first message into view on short screens.
      setTimeout(() => document.querySelector('.auth-form .problem')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60);
      return;
    }
    if (step < 2) {
      setStep(step + 1);
      return;
    }

    setBusy(true);
    try {
      const salt = newSalt();
      const hash = await hashPassword(form.password, salt);
      const user = register({ ...form, email: normaliseEmail(form.email) }, { salt, hash });
      signIn(user, form.role === 'recruiter' ? 'Account created. Your company is awaiting approval.' : 'Account created. Welcome aboard!');
    } catch (problem) {
      setErrors({ form: problem.message });
      setBusy(false);
    }
  };

  const input = (key, label, props = {}) => (
    <Field label={label}>
      <input value={form[key]} onChange={set(key)} aria-invalid={!!errors[key]} {...props} />
      <Problem>{errors[key]}</Problem>
    </Field>
  );

  return (
    <Shell mode="register">
      <form className="auth-form" onSubmit={next} noValidate>
        <h1>Create account</h1>
        <p className="muted">Already registered? <Link to="/login" className="link">Sign in</Link></p>
        <ol className="wizard">
          {STEPS.map((s, i) => <li key={s} className={i <= step ? 'done' : ''} aria-current={i === step ? 'step' : undefined}><i>{i < step ? <Check size={13} /> : i + 1}</i>{s}</li>)}
        </ol>

        <AnimatePresence mode="wait">
          <motion.div key={step} className="stack" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.22 }}>
            {step === 0 && (
              <div className="role-pick" role="radiogroup" aria-label="Account type">
                {[['student', 'Student', 'Find openings, practise and apply', GraduationCap], ['recruiter', 'Recruiter', 'Post jobs and shortlist candidates', Building2], ['admin', 'Placement officer', 'Run drives and view reports', BarChart3]].map(([value, label, hint, Icon]) => (
                  <button type="button" role="radio" aria-checked={form.role === value} key={value} data-role={value} className={form.role === value ? 'on' : ''} onClick={() => set('role')(value)}>
                    <Icon size={26} /><strong>{label}</strong><small>{hint}</small>
                  </button>
                ))}
              </div>
            )}

            {step === 1 && (
              <>
                {input('name', 'Full name', { autoComplete: 'name' })}
                {input('email', 'Email', { type: 'email', autoComplete: 'email' })}
                <Field label="Password">
                  <PasswordInput value={form.password} onChange={set('password')} autoComplete="new-password" invalid={!!errors.password} />
                  <Problem>{errors.password}</Problem>
                </Field>
                <div className="strength" aria-hidden="true">{passwordChecks(form.password).map((c, i, all) => <i key={c.label} className={i < all.filter((x) => x.ok).length ? 'on' : ''} />)}</div>
                <ul className="rules">{passwordChecks(form.password).map((c) => <li key={c.label} className={c.ok ? 'ok' : ''}><Check size={13} /> {c.label}</li>)}</ul>
                <Field label="Confirm password">
                  <PasswordInput value={form.confirm} onChange={set('confirm')} autoComplete="new-password" invalid={!!errors.confirm} />
                  <Problem>{errors.confirm}</Problem>
                </Field>
              </>
            )}

            {step === 2 && form.role === 'student' && (
              <>
                <div className="form-grid">
                  {input('roll', 'Roll number')}
                  <Field label="Branch"><select value={form.branch} onChange={set('branch')}>{BRANCHES.map((b) => <option key={b}>{b}</option>)}</select></Field>
                  {input('cgpa', 'CGPA', { type: 'number', min: 0, max: 10, step: 0.01 })}
                  {input('backlogs', 'Active backlogs', { type: 'number', min: 0 })}
                </div>
                <Field label="Target role"><select value={form.targetRole} onChange={set('targetRole')}>{Object.keys(ROLES).map((r) => <option key={r}>{r}</option>)}</select></Field>
                <Chips label="Your skills (you can change these later)" options={SKILLS} value={form.skills} onChange={set('skills')} />
              </>
            )}

            {step === 2 && form.role === 'admin' && (
              <>
                {input('staffId', 'Staff ID')}
                {input('department', 'Department')}
              </>
            )}

            {step === 2 && form.role === 'recruiter' && (
              <>
                {input('company', 'Company name')}
                {input('industry', 'Industry')}
                {input('location', 'Location')}
                <Field label="About the company"><textarea rows={3} value={form.about} onChange={set('about')} /></Field>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        <Problem>{errors.form}</Problem>
        <div className="row between">
          <Button variant="ghost" icon={ArrowLeft} disabled={step === 0 || busy} onClick={() => { setErrors({}); setStep(step - 1); }}>Back</Button>
          <Button type="submit" variant={step === 2 ? 'gradient' : 'primary'} icon={step === 2 ? UserPlus : ArrowRight} disabled={busy}>
            {step < 2 ? 'Continue' : busy ? 'Creating…' : 'Create account'}
          </Button>
        </div>
        <p className="fine">Accounts are stored only in this browser. Do not use a password you use elsewhere.</p>
      </form>
    </Shell>
  );
}
