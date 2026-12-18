import { useEffect, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';

function Bar({ label, pct, color }) {
  return (
    <div className="mb-2">
      <div className="flex justify-between text-[10px] text-white/70 mb-1">
        <span>{label}</span><span>{pct}%</span>
      </div>
      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all"
             style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

export default function Dashboard({ prayersPct, tasksPct }) {
  const [now, setNow] = useState(new Date());
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const date = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  const time = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="p-3 text-xs">
      <div className="flex justify-between items-center mb-3">
        <div>
          <div className="text-white/60 text-[10px]">{date}</div>
          <div className="text-lg font-semibold">{time}</div>
        </div>
        <div className="bg-white/5 rounded-xl px-2 py-1.5 flex items-center gap-2 min-w-[150px]">
          <div className="flex-1 min-w-0">
            <div className="truncate text-[11px]">Nothing playing</div>
            <div className="truncate text-[9px] text-white/50">—</div>
          </div>
          <button className="hover:opacity-70"><SkipBack size={12} /></button>
          <button className="hover:opacity-70" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause size={14} /> : <Play size={14} />}
          </button>
          <button className="hover:opacity-70"><SkipForward size={12} /></button>
        </div>
      </div>
      <Bar label="Prayers" pct={prayersPct} color="#34d399" />
      <Bar label="Tasks" pct={tasksPct} color="#60a5fa" />
    </div>
  );
}
