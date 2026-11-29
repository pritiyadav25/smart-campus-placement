import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createSeed, daysFromNow } from './data/seed.js';
import { checkEligibility } from './lib/engine.js';

const KEY = 'campusorbit-v1';
const StoreContext = createContext(null);

const load = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const save = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage can be unavailable in private windows */
  }
};

const uid = (p) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
const note = (to, text) => ({ id: uid('n'), to, text, date: daysFromNow(0), read: false });

// There is no backend, so these accounts are demo shortcuts and not real authentication.
export const DEMO_USERS = {
  student: { role: 'student', id: 's1', name: 'Aarav Sharma', email: 'student@demo.edu' },
  recruiter: { role: 'recruiter', id: 'recruiter', companyId: 'c1', name: 'Neha Kapoor', email: 'recruiter@demo.edu' },
  admin: { role: 'admin', id: 'admin', name: 'Dr. R. Menon', email: 'admin@demo.edu' },
};

export function StoreProvider({ children }) {
  const [data, setData] = useState(() => load(KEY, null) || createSeed());
  const [user, setUser] = useState(() => load(`${KEY}-user`, null));
  const [theme, setTheme] = useState(() => load(`${KEY}-theme`, 'light'));
  const [toasts, setToasts] = useState([]);

  useEffect(() => save(KEY, data), [data]);
  useEffect(() => save(`${KEY}-user`, user), [user]);
  useEffect(() => {
    save(`${KEY}-theme`, theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback((message, kind = 'success') => {
    const id = uid('toast');
    setToasts((t) => [...t.slice(-3), { id, message, kind }]);
    setTimeout(() => dismiss(id), 3800);
  }, [dismiss]);

  const actions = useMemo(() => {
    const patch = (key, id, changes) => (d) => ({ ...d, [key]: d[key].map((x) => (x.id === id ? { ...x, ...changes } : x)) });
    return {
      updateStudent: (id, changes) => setData(patch('students', id, changes)),
      apply: (studentId, jobId) => setData((d) => {
        const student = d.students.find((s) => s.id === studentId);
        const job = d.jobs.find((j) => j.id === jobId);
        if (d.applications.some((a) => a.studentId === studentId && a.jobId === jobId)) return d;
        if (!checkEligibility(student, job).eligible) return d;
        return {
          ...d,
          applications: [...d.applications, { id: uid('a'), studentId, jobId, stage: 'Applied', appliedOn: daysFromNow(0), interview: null }],
          notifications: [note('recruiter', `${student.name} applied for ${job.title}.`), ...d.notifications],
        };
      }),
      setStage: (applicationId, stage, interview = null) => setData((d) => {
        const app = d.applications.find((a) => a.id === applicationId);
        const job = d.jobs.find((j) => j.id === app.jobId);
        const text = interview
          ? `Interview for ${job.title} on ${interview.date} at ${interview.time} (${interview.mode}).`
          : `Your application for ${job.title} is now: ${stage}.`;
        return { ...patch('applications', applicationId, { stage, interview })(d), notifications: [note(app.studentId, text), ...d.notifications] };
      }),
      addJob: (job) => setData((d) => ({ ...d, jobs: [{ ...job, id: uid('j'), status: 'Open' }, ...d.jobs] })),
      updateJob: (id, changes) => setData(patch('jobs', id, changes)),
      updateCompany: (id, changes) => setData(patch('companies', id, changes)),
      addDrive: (drive) => setData((d) => ({ ...d, drives: [{ ...drive, id: uid('d'), status: 'Scheduled' }, ...d.drives] })),
      updateDrive: (id, changes) => setData(patch('drives', id, changes)),
      addAttempt: (attempt) => setData((d) => ({ ...d, attempts: [...d.attempts, { ...attempt, id: uid('t'), date: daysFromNow(0) }] })),
      addInterview: (record) => setData((d) => ({ ...d, interviews: [...d.interviews, { ...record, id: uid('m'), date: daysFromNow(0) }] })),
      toggleTask: (studentId, taskId) => setData((d) => {
        const done = d.roadmapDone[studentId] || [];
        return { ...d, roadmapDone: { ...d.roadmapDone, [studentId]: done.includes(taskId) ? done.filter((t) => t !== taskId) : [...done, taskId] } };
      }),
      saveResume: (studentId, resume) => setData((d) => ({ ...d, resumes: { ...d.resumes, [studentId]: resume } })),
      markRead: (to) => setData((d) => ({ ...d, notifications: d.notifications.map((n) => (n.to === to ? { ...n, read: true } : n)) })),
      reset: () => setData(createSeed()),
    };
  }, []);

  const value = { data, user, setUser, theme, setTheme, toasts, toast, dismiss, ...actions };
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);
