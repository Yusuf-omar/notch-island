import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, Moon, ListChecks, Timer, Files, Play, Pause, SkipBack, SkipForward, Music } from 'lucide-react';
import CloudMascot from './CloudMascot.jsx';
import Ring from './Ring.jsx';
import { useLocalStorage } from './useLocalStorage.js';
import { usePlayer } from './usePlayer.js';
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

const PRAYER_NAMES = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

// Three visual states. Keep dimensions in sync with electron/main.cjs SIZES.
const SHAPES = {
  collapsed: { w: 240, h: 36, r: 18 },
  overview:  { w: 560, h: 110, r: 26 },
  expanded:  { w: 560, h: 320, r: 30 },
};

function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export default function App() {
  const [mode, setMode] = useState('collapsed'); // collapsed | overview | expanded
  const [tab, setTab] = useState('dash');
  const [nearMascot, setNearMascot] = useState(false);
  const leaveTimer = useRef();
  const now = useClock();

  const [prayers, setPrayers] = useLocalStorage('prayers.today', Object.fromEntries(PRAYER_NAMES.map((n) => [n, false])));
  const [tasks, setTasks] = useLocalStorage('tasks.today', []);
  const player = usePlayer();

  const prayersPct = useMemo(() => {
    const v = Object.values(prayers);
    return Math.round((v.filter(Boolean).length / v.length) * 100);
  }, [prayers]);
  const tasksPct = useMemo(() => {
    if (!tasks.length) return 0;
    return Math.round((tasks.filter((t) => t.done).length / tasks.length) * 100);
  }, [tasks]);

  const enter = () => {
    clearTimeout(leaveTimer.current);
    if (mode === 'collapsed') setMode('overview');
    window.island?.setIgnore?.(false);
  };
  const leave = () => {
    clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(() => {
      setMode('collapsed');
      window.island?.setIgnore?.(true);
    }, 180);
  };

  const shape = SHAPES[mode];

  // Resize the OS window to match the current shape — without this the
  // transparent area around the collapsed pill stays huge and swallows clicks.
  useEffect(() => {
    window.island?.resize?.(shape.w, shape.h);
  }, [shape.w, shape.h]);

  // Esc collapses, so you're never stuck.
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { setMode('collapsed'); window.island?.setIgnore?.(true); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const time = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  const dateLong = now.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });

  return (
    <div className="w-screen h-screen flex justify-center items-start pointer-events-none">
      <motion.div
        onMouseEnter={enter}
        onMouseLeave={leave}
        onMouseMove={(e) => setNearMascot(e.clientX < 70)}
        animate={{ width: shape.w, height: shape.h, borderRadius: shape.r }}
        transition={{ type: 'spring', stiffness: 380, damping: 32, mass: 0.9 }}
        className="pointer-events-auto relative overflow-hidden"
        style={{ background: '#000', boxShadow: '0 16px 40px rgba(0,0,0,0.55)' }}
      >
        {/* Ambient shimmer / aurora in dark glass */}
        <motion.div
          className="absolute inset-0 opacity-70"
          animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
          style={{
            background: 'radial-gradient(60% 120% at 20% 50%, rgba(99,102,241,0.18), transparent 60%), radial-gradient(50% 120% at 80% 50%, rgba(16,185,129,0.14), transparent 60%)',
            backgroundSize: '200% 200%',
            pointerEvents: 'none',
          }}
        />

        <AnimatePresence mode="wait">
          {mode === 'collapsed' && (
            <motion.div key="pill"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="relative w-full h-full flex items-center justify-between px-3 text-[11px]">
              <CloudMascot excited={nearMascot} size={22} />
              {player.hasMedia && (
                <motion.div layoutId="np-dot"
                  animate={{ scale: player.playing ? [1, 1.3, 1] : 1 }}
                  transition={{ repeat: Infinity, duration: 1.2 }}
                  className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              )}
              <span className="font-semibold tracking-wide">{time}</span>
              <span className="text-white/50 text-[10px]">
                {now.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </span>
            </motion.div>
          )}

          {mode === 'overview' && (
            <motion.div key="ov"
              initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="relative w-full h-full flex items-center gap-3 px-3">
              {/* Media */}
              <button onClick={() => { setTab('dash'); setMode('expanded'); }}
                      className="flex items-center gap-2 bg-white/5 hover:bg-white/10 rounded-xl px-2 py-1.5 min-w-[150px] max-w-[180px]">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                     style={{ background: 'linear-gradient(135deg,#6366f1,#22d3ee)' }}>
                  <Music size={14} />
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <div className="truncate text-[10px] font-medium">{player.title}</div>
                  <div className="truncate text-[9px] text-white/50">{player.subtitle}</div>
                </div>
              </button>

              {/* Time */}
              <div className="flex flex-col items-start min-w-[70px]">
                <div className="text-lg leading-none font-semibold">{time}</div>
                <div className="text-[9px] text-white/50 leading-tight mt-0.5">{dateLong}</div>
              </div>

              {/* Prayer dots */}
              <div className="flex items-end gap-1.5">
                {PRAYER_NAMES.map((n) => (
                  <button key={n}
                    onClick={() => setPrayers({ ...prayers, [n]: !prayers[n] })}
                    className="flex flex-col items-center gap-0.5"
                    title={n}>
                    <div className={`w-2.5 h-2.5 rounded-full transition ${prayers[n] ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]' : 'bg-white/15'}`} />
                    <div className="text-[7px] text-white/50">{n.slice(0, 3)}</div>
                  </button>
                ))}
              </div>

              {/* Rings */}
              <div className="flex items-center gap-2 ml-auto">
                <Ring pct={prayersPct} color="#34d399" label="Pray" size={30} />
                <Ring pct={tasksPct} color="#60a5fa" label="Tasks" size={30} />
              </div>

              {/* Tabs rail */}
              <div className="flex flex-col gap-0.5">
                {TABS.map((t) => (
                  <button key={t.id}
                    onClick={() => { setTab(t.id); setMode('expanded'); }}
                    title={t.label}
                    className="p-1 rounded text-white/60 hover:text-white hover:bg-white/10">
                    <t.icon size={11} />
                  </button>
                ))}
              </div>

              {/* Mascot peeking */}
              <motion.div className="absolute -bottom-1 left-2"
                animate={{ y: nearMascot ? -3 : 0 }}>
                <CloudMascot excited={nearMascot} size={18} />
              </motion.div>

              {/* Animated bottom notch chin when media playing */}
              {player.hasMedia && (
                <motion.div layoutId="np-dot"
                  className="absolute left-1/2 -translate-x-1/2 bottom-0 bg-black rounded-b-xl px-3 py-0.5 flex items-center gap-2"
                  initial={{ y: -4, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                  <div className="flex items-end gap-0.5 h-3">
                    {[0, 1, 2, 3].map((i) => (
                      <motion.div key={i} className="w-0.5 bg-emerald-400 rounded"
                        animate={player.playing ? { height: ['30%', '100%', '40%', '80%', '50%'] } : { height: '20%' }}
                        transition={{ duration: 0.9 + i * 0.15, repeat: Infinity, ease: 'easeInOut' }} />
                    ))}
                  </div>
                  <span className="text-[9px] text-white/60">{Math.round(player.progress * 100)}%</span>
                </motion.div>
              )}
            </motion.div>
          )}

          {mode === 'expanded' && (
            <motion.div key="exp"
              initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="relative w-full h-full flex flex-col">
              {/* Sticky top: tabs + media strip */}
              <div className="flex items-center gap-2 px-2 pt-1.5 pb-1 border-b border-white/5">
                {TABS.map((t) => (
                  <button key={t.id} onClick={() => setTab(t.id)}
                    className={`flex items-center gap-1 px-2 py-1 rounded-md text-[10px] transition ${tab === t.id ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white'}`}>
                    <t.icon size={11} /> {t.label}
                  </button>
                ))}
                <div className="ml-auto flex items-center gap-1.5 bg-white/5 rounded-lg px-1.5 py-0.5">
                  <button onClick={player.prev} className="opacity-70 hover:opacity-100"><SkipBack size={11} /></button>
                  <button onClick={player.toggle} className="opacity-90 hover:opacity-100 disabled:opacity-30"
                          disabled={!player.canControl}>
                    {player.playing ? <Pause size={13} /> : <Play size={13} />}
                  </button>
                  <button onClick={player.next} className="opacity-70 hover:opacity-100"><SkipForward size={11} /></button>
                  <div className="w-14 h-0.5 bg-white/10 rounded overflow-hidden">
                    <div className="h-full bg-emerald-400 transition-all" style={{ width: `${player.progress * 100}%` }} />
                  </div>
                </div>
              </div>
              <div className="flex-1 overflow-hidden">
                {tab === 'dash' && <Dashboard prayersPct={prayersPct} tasksPct={tasksPct} player={player} />}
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
