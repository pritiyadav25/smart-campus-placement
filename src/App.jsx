import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { Skeleton, Toasts } from './components/ui.jsx';
import { useStore } from './store.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';

const pick = (loader, name) => lazy(() => loader().then((m) => ({ default: m[name] })));
const core = () => import('./pages/student/Core.jsx');
const career = () => import('./pages/student/Career.jsx');
const practice = () => import('./pages/student/Practice.jsx');
const recruiter = () => import('./pages/Recruiter.jsx');
const admin = () => import('./pages/Admin.jsx');

const PAGES = {
  student: {
    '': pick(core, 'Dashboard'),
    profile: pick(core, 'Profile'),
    resume: pick(career, 'Resume'),
    jobs: pick(career, 'Jobs'),
    applications: pick(career, 'Applications'),
    skills: pick(career, 'SkillsRoadmap'),
    tests: pick(practice, 'MockTests'),
    interview: pick(practice, 'MockInterview'),
  },
  recruiter: {
    '': pick(recruiter, 'RecruiterDashboard'),
    jobs: pick(recruiter, 'RecruiterJobs'),
    applicants: pick(recruiter, 'Applicants'),
    company: pick(recruiter, 'CompanyProfile'),
  },
  admin: {
    '': pick(admin, 'Overview'),
    students: pick(admin, 'Students'),
    companies: pick(admin, 'Companies'),
    drives: pick(admin, 'Drives'),
    reports: pick(admin, 'Reports'),
  },
};

function Guard({ role }) {
  const { user } = useStore();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={`/${user.role}`} replace />;
  return <Layout />;
}

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        {Object.entries(PAGES).map(([role, pages]) => (
          <Route key={role} path={`/${role}`} element={<Guard role={role} />}>
            {Object.entries(pages).map(([path, Component]) => (
              <Route key={path} path={path} element={<Suspense fallback={<Skeleton />}><Component /></Suspense>} />
            ))}
          </Route>
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toasts />
    </>
  );
}
