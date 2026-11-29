import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { CheckCircle2, ChevronDown, Info, Search, X, XCircle } from 'lucide-react';
import { useStore } from '../store.jsx';

const EASE = [0.22, 1, 0.36, 1];

/* ---------- motion helpers ---------- */
export const Page = ({ children }) => (
  <motion.div className="page" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.32, ease: EASE }}>
    {children}
  </motion.div>
);

export const Reveal = ({ children, delay = 0, className = '' }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.5, delay, ease: EASE }}>
    {children}
  </motion.div>
);

export const Stagger = ({ children, className = '' }) => (
  <motion.div className={className} initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.07 } } }}>
    {children}
  </motion.div>
);

export const Item = ({ children, className = '', ...rest }) => (
  <motion.div className={className} variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } } }} {...rest}>
    {children}
  </motion.div>
);

export function Counter({ value, decimals = 0, suffix = '', prefix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!inView) return undefined;
    if (reduced) {
      setShown(value);
      return undefined;
    }
    const controls = animate(0, value, { duration: 1.1, ease: 'easeOut', onUpdate: setShown });
    return () => controls.stop();
  }, [inView, value, reduced]);
  return <span ref={ref}>{prefix}{shown.toFixed(decimals)}{suffix}</span>;
}

/* ---------- controls ---------- */
export function Button({ variant = 'primary', size = 'md', icon: Icon, children, className = '', onClick, ...rest }) {
  const [ripples, setRipples] = useState([]);
  const press = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const d = Math.max(box.width, box.height) * 2;
    // Keyboard clicks have no pointer position, so ripple from the middle.
    const x = e.clientX ? e.clientX - box.left : box.width / 2;
    const y = e.clientY ? e.clientY - box.top : box.height / 2;
    setRipples((r) => [...r, { id: Date.now() + Math.random(), x: x - d / 2, y: y - d / 2, d }]);
    onClick?.(e);
  };
  return (
    <button type="button" className={`btn btn-${variant} btn-${size} ${className}`} onClick={press} {...rest}>
      {Icon && <Icon className="btn-icon" size={size === 'sm' ? 15 : 17} aria-hidden="true" />}
      {children}
      {ripples.map((r) => (
        <span key={r.id} className="ripple" style={{ left: r.x, top: r.y, width: r.d, height: r.d }} onAnimationEnd={() => setRipples((all) => all.filter((a) => a.id !== r.id))} />
      ))}
    </button>
  );
}

export const IconButton = ({ icon: Icon, label, className = '', children, ...rest }) => (
  <button type="button" className={`icon-btn ${className}`} aria-label={label} data-tip={label} {...rest}>
    <Icon size={18} aria-hidden="true" />
    {children}
  </button>
);

export const Field = ({ label, children, hint }) => (
  <label className="field">
    <span>{label}</span>
    {children}
    {hint && <small>{hint}</small>}
  </label>
);

export function Chips({ options, value, onChange, label }) {
  return (
    <fieldset className="chips">
      <legend>{label}</legend>
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button type="button" key={o} aria-pressed={on} className={`chip ${on ? 'on' : ''}`} onClick={() => onChange(on ? value.filter((v) => v !== o) : [...value, o])}>
            {o}
          </button>
        );
      })}
    </fieldset>
  );
}

/* ---------- display ---------- */
export const Card = ({ title, subtitle, action, children, className = '', hover = false }) => (
  <section className={`card ${hover ? 'card-hover' : ''} ${className}`}>
    {(title || action) && (
      <header className="card-head">
        <div>
          <h3>{title}</h3>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action}
      </header>
    )}
    {children}
  </section>
);

export const PageHeader = ({ title, subtitle, children }) => (
  <header className="page-head">
    <div>
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </div>
    <div className="row">{children}</div>
  </header>
);

export const Stat = ({ icon: Icon, label, value, suffix, decimals, note, tone = 'violet' }) => (
  <Item className={`card stat card-hover tone-${tone}`}>
    <span className="stat-icon"><Icon size={20} aria-hidden="true" /></span>
    <span className="stat-label">{label}</span>
    <strong><Counter value={value} suffix={suffix} decimals={decimals} /></strong>
    {note && <small>{note}</small>}
  </Item>
);

const TONES = { Applied: 'info', Shortlisted: 'violet', 'Interview Scheduled': 'warn', Selected: 'good', Rejected: 'bad', Open: 'good', Closed: 'muted', Approved: 'good', Pending: 'warn', Scheduled: 'info', Completed: 'muted', High: 'bad', Medium: 'warn', Low: 'info', Met: 'good', Active: 'good', Inactive: 'muted' };
export const Badge = ({ children, tone }) => <span className={`badge badge-${tone || TONES[children] || 'muted'}`}>{children}</span>;

export const Progress = ({ value, label, detail, target }) => (
  <div className="progress">
    {label && <div className="progress-label"><span>{label}</span><span>{detail ?? `${value}%`}</span></div>}
    <div className="progress-track" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <motion.i initial={{ width: 0 }} whileInView={{ width: `${value}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE }} />
      {target != null && <b style={{ left: `${target}%` }} title={`Target ${target}%`} />}
    </div>
  </div>
);

export function Ring({ value, size = 132, label }) {
  const id = useId();
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }} role="img" aria-label={`${label || 'Score'}: ${value}%`}>
      <svg viewBox="0 0 120 120">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6a4ce2" />
            <stop offset="100%" stopColor="#ee6fa8" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r={r} className="ring-bg" />
        <motion.circle cx="60" cy="60" r={r} className="ring-fg" stroke={`url(#${id})`} strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - value / 100) }} transition={{ duration: 1.2, ease: EASE }} transform="rotate(-90 60 60)" />
      </svg>
      <div><strong><Counter value={value} suffix="%" /></strong>{label && <span>{label}</span>}</div>
    </div>
  );
}

export function Tabs({ tabs, value, onChange }) {
  const id = useId();
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button type="button" role="tab" key={t} aria-selected={value === t} className={value === t ? 'on' : ''} onClick={() => onChange(t)}>
          {value === t && <motion.span layoutId={id} className="tab-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
          <em>{t}</em>
        </button>
      ))}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide }) {
  const ref = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    const onKey = (e) => e.key === 'Escape' && close.current();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previous?.focus?.();
    };
  }, [open]);
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div ref={ref} tabIndex={-1} className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} initial={{ opacity: 0, scale: 0.94, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 10 }} transition={{ duration: 0.25, ease: EASE }}>
            <header>
              <h2>{title}</h2>
              <IconButton icon={X} label="Close" onClick={onClose} />
            </header>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function Accordion({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="accordion">
      {items.map((it, i) => (
        <div key={it.key || i} className={`acc ${open === i ? 'open' : ''}`}>
          <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
            <span>{it.title}</span>
            <ChevronDown size={18} aria-hidden="true" />
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: EASE }} style={{ overflow: 'hidden' }}>
                <div className="acc-body">{it.body}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

export const SearchBox = ({ value, onChange, placeholder }) => (
  <div className="search">
    <Search size={16} aria-hidden="true" />
    <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
  </div>
);

export const Empty = ({ icon: Icon = Info, title, children }) => (
  <div className="empty">
    <span className="float"><Icon size={28} aria-hidden="true" /></span>
    <h4>{title}</h4>
    <p>{children}</p>
  </div>
);

// columns: [{ key, label, render?, sort? }]
export function DataTable({ columns, rows, pageSize = 8, empty = 'Nothing to show yet.' }) {
  const [sort, setSort] = useState(null);
  const [page, setPage] = useState(0);
  const sorted = [...rows];
  if (sort) {
    const col = columns.find((c) => c.key === sort.key);
    const get = col.sort || ((r) => r[col.key]);
    sorted.sort((a, b) => (get(a) > get(b) ? 1 : get(a) < get(b) ? -1 : 0) * sort.dir);
  }
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const current = Math.min(page, pages - 1);
  return (
    <>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} aria-sort={sort?.key === c.key ? (sort.dir > 0 ? 'ascending' : 'descending') : undefined}>
                  {c.label && (
                    <button type="button" onClick={() => setSort({ key: c.key, dir: sort?.key === c.key ? -sort.dir : 1 })}>
                      {c.label}{sort?.key === c.key ? (sort.dir > 0 ? ' ↑' : ' ↓') : ''}
                    </button>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.slice(current * pageSize, (current + 1) * pageSize).map((row, i) => (
              <motion.tr key={row.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.035 }}>
                {columns.map((c) => <td key={c.key}>{c.render ? c.render(row) : row[c.key]}</td>)}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && <p className="muted center">{empty}</p>}
      {pages > 1 && (
        <div className="pager">
          <Button variant="ghost" size="sm" disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</Button>
          <span>Page {current + 1} of {pages}</span>
          <Button variant="ghost" size="sm" disabled={current === pages - 1} onClick={() => setPage(current + 1)}>Next</Button>
        </div>
      )}
    </>
  );
}

export const Skeleton = () => (
  <div className="page" aria-busy="true" aria-label="Loading">
    <div className="sk sk-title" />
    <div className="grid g4">{[0, 1, 2, 3].map((i) => <div key={i} className="sk sk-stat" />)}</div>
    <div className="grid g2"><div className="sk sk-chart" /><div className="sk sk-chart" /></div>
  </div>
);

// A short simulated load so dashboards show their skeleton state.
export function useFakeLoad(ms = 450) {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), ms);
    return () => clearTimeout(t);
  }, [ms]);
  return loading;
}

export function Toasts() {
  const { toasts, dismiss } = useStore();
  return (
    <div className="toasts" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = t.kind === 'error' ? XCircle : t.kind === 'info' ? Info : CheckCircle2;
          return (
            <motion.div key={t.id} layout className={`toast ${t.kind}`} initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60 }}>
              <Icon size={18} aria-hidden="true" />
              <span>{t.message}</span>
              <button type="button" aria-label="Dismiss" onClick={() => dismiss(t.id)}><X size={14} /></button>
              <i />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
