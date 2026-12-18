import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, Moon, ListChecks, Timer, Files } from 'lucide-react';
import CloudMascot from './CloudMascot.jsx';
import { useLocalStorage } from './useLocalStorage.js';
import Dashboard from './tabs/Dashboard.jsx';
import Prayers from './tabs/Prayers.jsx';
import Tasks from './tabs/Tasks.jsx';
import Focus from './tabs/Focus.jsx';
import FileShelf from './tabs/FileShelf.jsx';

const TABS = [
  { id: 'dash', icon: LayoutDashboard, label: 'Home' },
  { id: 'prayers', icon: Moon, label: 'Prayers' },
  { id: 'tasks', icon: ListChecks, label: 'Tasks' },
  { id: 'focus', icon: Timer, label: 'Focus' },
  { id: 'files', icon: Files, label: 'Shelf' },
];

export default function App() {
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState('dash');
  const [nearMascot, setNearMascot] = useState(false);

  const [prayers, setPrayers] = useLocalStorage('prayers.today', {
    Fajr: false, Dhuhr: false, Asr: false, Maghrib: false, Isha: false,
  });
  const [tasks, setTasks] = useLocalStorage('tasks.today', []);

  const prayersPct = useMemo(() => {
    const vals = Object.values(prayers);
    return Math.round((vals.filter(Boolean).length / vals.length) * 100);
  }, [prayers]);
  const tasksPct = useMemo(() => {
    if (!tasks.length) return 0;
    return Math.round((tasks.filter((t) => t.done).length / tasks.length) * 100);
  }, [tasks]);

  const onEnter = () => {
    setExpanded(true);
    window.island?.setIgnore?.(false);
  };
  const onLeave = () => {
    setExpanded(false);
    window.island?.setIgnore?.(true);
  };

  const now = new Date();
  const time = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="w-screen h-screen flex justify-center items-start pointer-events-none">
      <motion.div
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        onMouseMove={(e) => {
          // crude proximity: left ~24px is mascot
          setNearMascot(e.clientX < 60);
        }}
        animate={expanded ? { width: 420, height: 260, borderRadius: 24 } : { width: 220, height: 36, borderRadius: 18 }}
        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
        className="pointer-events-auto bg-black overflow-hidden shadow-2xl"
        style={{ boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}
      >
        <AnimatePresence mode="wait">
          {!expanded ? (
            <motion.div key="pill" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="w-full h-full flex items-center justify-between px-3 text-[11px] text-white/90">
              <CloudMascot excited={nearMascot} />
              <span className="font-medium">{time}</span>
              <span className="text-white/50 text-[10px]">
                {now.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </span>
            </motion.div>
          ) : (
            <motion.div key="exp" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="w-full h-full flex flex-col">
              <div className="flex items-center justify-around px-2 py-1.5 border-b border-white/5">
                {TABS.map((t) => (
                  <button key={t.id} onClick={() => setTab(t.id)}
                          title={t.label}
                          className={`p-1.5 rounded-md transition ${tab === t.id ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white'}`}>
                    <t.icon size={14} />
                  </button>
                ))}
              </div>
              <div className="flex-1 overflow-hidden">
                {tab === 'dash' && <Dashboard prayersPct={prayersPct} tasksPct={tasksPct} />}
                {tab === 'prayers' && <Prayers prayers={prayers} setPrayers={setPrayers} />}
                {tab === 'tasks' && <Tasks tasks={tasks} setTasks={setTasks} />}
                {tab === 'focus' && <Focus />}
                {tab === 'files' && <FileShelf />}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
