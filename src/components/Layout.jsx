import { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3, Bell, Briefcase, Building2, CalendarDays, ClipboardList, FileText, GraduationCap, LayoutDashboard,
  LogOut, Menu, MessagesSquare, Moon, PanelLeftClose, PanelLeftOpen, Route, Sun, Target, UserRound, Users,
} from 'lucide-react';
import { useStore } from '../store.jsx';
import { Button, IconButton } from './ui.jsx';

export const NAV = {
  student: [
    ['/student', 'Dashboard', LayoutDashboard],
    ['/student/profile', 'My profile', UserRound],
    ['/student/resume', 'Resume analyzer', FileText],
    ['/student/jobs', 'Jobs & matching', Briefcase],
    ['/student/applications', 'Applications', ClipboardList],
    ['/student/skills', 'Skills & roadmap', Route],
    ['/student/tests', 'Mock tests', Target],
    ['/student/interview', 'Mock interview', MessagesSquare],
  ],
  recruiter: [
    ['/recruiter', 'Dashboard', LayoutDashboard],
    ['/recruiter/jobs', 'Job openings', Briefcase],
    ['/recruiter/applicants', 'Applicants', Users],
    ['/recruiter/company', 'Company profile', Building2],
  ],
  admin: [
    ['/admin', 'Overview', LayoutDashboard],
    ['/admin/students', 'Students', GraduationCap],
    ['/admin/companies', 'Companies', Building2],
    ['/admin/drives', 'Drives', CalendarDays],
    ['/admin/reports', 'Reports', BarChart3],
  ],
};

export const Logo = () => (
  <span className="logo">
    <span className="logo-mark"><GraduationCap size={20} aria-hidden="true" /></span>
    <span className="logo-text">CampusOrbit</span>
  </span>
);

export const ThemeToggle = () => {
  const { theme, setTheme } = useStore();
  return <IconButton icon={theme === 'dark' ? Sun : Moon} label="Toggle theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />;
};

export default function Layout() {
  const { user, setUser, data, markRead } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const outlet = useOutlet();
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [bell, setBell] = useState(false);
  const notes = data.notifications.filter((n) => n.to === user.id);
  const unread = notes.filter((n) => !n.read).length;

  useEffect(() => {
    setDrawer(false);
    setBell(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const logout = () => {
    navigate('/login');
    setUser(null);
  };

  return (
    <div className={`shell ${collapsed ? 'collapsed' : ''} ${drawer ? 'drawer' : ''}`}>
      <aside className="sidebar">
        <Logo />
        <nav aria-label="Main">
          {NAV[user.role].map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end={to.split('/').length === 2} title={label}>
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                  <Icon size={19} aria-hidden="true" />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <button type="button" className="collapse" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          <span>{collapsed ? 'Expand' : 'Collapse'}</span>
        </button>
      </aside>
      <button type="button" className="scrim" aria-label="Close menu" tabIndex={drawer ? 0 : -1} onClick={() => setDrawer(false)} />

      <div className="main">
        <header className="topbar">
          <IconButton icon={Menu} label="Open menu" className="menu-btn" onClick={() => setDrawer(true)} />
          <span className="demo-tag">Demo mode · sample data, AI simulated on your device</span>
          <div className="row">
            <ThemeToggle />
            <div className="dropdown">
              <IconButton icon={Bell} label="Notifications" aria-expanded={bell} onClick={() => setBell(!bell)}>
                {unread > 0 && <b className="dot">{unread}</b>}
              </IconButton>
              <AnimatePresence>
                {bell && (
                  <motion.div className="menu" initial={{ opacity: 0, y: -8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }}>
                    <header><strong>Notifications</strong><button type="button" className="link" onClick={() => markRead(user.id)}>Mark all read</button></header>
                    {notes.length ? notes.slice(0, 6).map((n) => (
                      <p key={n.id} className={n.read ? '' : 'unread'}>{n.text}<small>{n.date}</small></p>
                    )) : <p>You're all caught up.</p>}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <span className="avatar" title={user.email}>{user.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
            <div className="who"><strong>{user.name}</strong><small>{user.role === 'admin' ? 'Placement officer' : user.role}</small></div>
            <Button variant="ghost" size="sm" icon={LogOut} onClick={logout} aria-label="Log out"><span className="hide-sm">Log out</span></Button>
          </div>
        </header>
        <main>
          <AnimatePresence mode="wait">
            <div key={location.pathname}>{outlet}</div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
