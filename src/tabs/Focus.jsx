import { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Plus, Minus } from 'lucide-react';
import { useLocalStorage } from '../useLocalStorage.js';

export default function Focus() {
  const [mode, setMode] = useState('work'); // work | break
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(25 * 60);
  const [count, setCount] = useLocalStorage('tasbih.count', 0);
  const [target, setTarget] = useLocalStorage('tasbih.target', 33);
  const ref = useRef();

  useEffect(() => {
    if (!running) return;
    ref.current = setInterval(() => {
      setSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(ref.current);
  }, [running]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  const setPreset = (m) => {
    setMode(m === 25 ? 'work' : 'break');
    setSeconds(m * 60);
    setRunning(false);
  };

  const pct = Math.min(100, (count / Math.max(1, target)) * 100);
  const R = 18, C = 2 * Math.PI * R;

  return (
    <div className="p-3 text-xs grid grid-cols-2 gap-3 h-full">
      <div className="flex flex-col items-center justify-center bg-white/5 rounded-lg p-2">
        <div className="text-[10px] text-white/50 mb-1">Focus · {mode}</div>
        <div className="text-2xl font-mono mb-2">{mm}:{ss}</div>
        <div className="flex gap-1 mb-2">
          <button onClick={() => setRunning((r) => !r)} className="bg-white/10 hover:bg-white/20 rounded px-2 py-1">
            {running ? <Pause size={12} /> : <Play size={12} />}
          </button>
          <button onClick={() => { setRunning(false); setSeconds(mode === 'work' ? 25 * 60 : 5 * 60); }}
                  className="bg-white/10 hover:bg-white/20 rounded px-2 py-1">
            <RotateCcw size={12} />
          </button>
        </div>
        <div className="flex gap-1 text-[10px]">
          <button onClick={() => setPreset(25)} className="bg-white/5 hover:bg-white/10 rounded px-1.5">25m</button>
          <button onClick={() => setPreset(5)} className="bg-white/5 hover:bg-white/10 rounded px-1.5">5m</button>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center bg-white/5 rounded-lg p-2">
        <div className="text-[10px] text-white/50 mb-1">Tasbih</div>
        <svg width="70" height="70" viewBox="0 0 44 44" className="-rotate-90">
          <circle cx="22" cy="22" r={R} stroke="rgba(255,255,255,0.1)" strokeWidth="3" fill="none" />
          <circle cx="22" cy="22" r={R} stroke="#f59e0b" strokeWidth="3" fill="none"
                  strokeDasharray={C} strokeDashoffset={C - (pct / 100) * C} strokeLinecap="round" />
        </svg>
        <button onClick={() => setCount(count + 1)}
                className="-mt-12 mb-10 text-base font-semibold">{count}</button>
        <div className="flex gap-1 items-center text-[10px]">
          <button onClick={() => setCount(0)} className="bg-white/5 hover:bg-white/10 rounded px-1.5 py-0.5">Reset</button>
          <button onClick={() => setTarget(Math.max(1, target - 11))} className="bg-white/5 rounded px-1 py-0.5"><Minus size={10} /></button>
          <span>{target}</span>
          <button onClick={() => setTarget(target + 11)} className="bg-white/5 rounded px-1 py-0.5"><Plus size={10} /></button>
        </div>
      </div>
    </div>
  );
}
