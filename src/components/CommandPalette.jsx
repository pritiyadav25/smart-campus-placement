import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CornerDownLeft, Search } from 'lucide-react';

// commands: [{ label, icon, run }]
export default function CommandPalette({ open, setOpen, commands }) {
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const found = commands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()));

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [setOpen]);

  useEffect(() => {
    setQuery('');
    setIndex(0);
  }, [open]);

  const choose = (command) => {
    if (!command) return;
    setOpen(false);
    command.run();
  };

  const keys = (e) => {
    if (e.key === 'Escape') setOpen(false);
    if (e.key === 'Enter') choose(found[index]);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (found.length) setIndex((index + (e.key === 'ArrowDown' ? 1 : -1) + found.length) % found.length);
    }
    if (e.key === 'Tab') e.preventDefault(); // keep focus inside the palette
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="overlay palette-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
          <motion.div className="palette" role="dialog" aria-modal="true" aria-label="Quick search" initial={{ y: -24, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: -16, scale: 0.97 }}>
            <label>
              <Search size={18} aria-hidden="true" />
              <input autoFocus value={query} onChange={(e) => { setQuery(e.target.value); setIndex(0); }} onKeyDown={keys} placeholder="Where do you want to go?" aria-label="Search pages and actions" />
            </label>
            <ul>
              {found.map((c, i) => (
                <li key={c.label}>
                  <button type="button" tabIndex={-1} className={i === index ? 'on' : ''} onMouseEnter={() => setIndex(i)} onClick={() => choose(c)}>
                    <c.icon size={17} aria-hidden="true" />{c.label}{i === index && <CornerDownLeft size={14} aria-hidden="true" />}
                  </button>
                </li>
              ))}
              {!found.length && <li className="muted">Nothing matches.</li>}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
