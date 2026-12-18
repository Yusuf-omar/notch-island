import { Play, Pause, SkipBack, SkipForward, Music, FolderPlus, X } from 'lucide-react';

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

export default function Dashboard({ prayersPct, tasksPct, player }) {
  return (
    <div className="p-3 text-xs grid grid-cols-5 gap-3 h-full">
      <div className="col-span-3 flex flex-col">
        <div className="text-[10px] text-white/50 mb-1">Today</div>
        <Bar label="Prayers" pct={prayersPct} color="#34d399" />
        <Bar label="Tasks" pct={tasksPct} color="#60a5fa" />
        <div className="flex gap-6 mt-2 items-end">
          <div>
            <div className="text-[9px] text-white/40">Done</div>
            <div className="text-lg font-semibold leading-none">{Math.round((prayersPct + tasksPct) / 2)}%</div>
          </div>
          <div>
            <div className="text-[9px] text-white/40">Streak</div>
            <div className="text-lg font-semibold leading-none">🔥 1</div>
          </div>
        </div>
      </div>

      <div className="col-span-2 flex flex-col bg-white/5 rounded-lg p-2">
        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-8 h-8 rounded-md flex items-center justify-center shrink-0"
               style={{ background: 'linear-gradient(135deg,#6366f1,#22d3ee)' }}>
            <Music size={14} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="truncate text-[11px] font-medium">{player.title}</div>
            <div className="truncate text-[9px] text-white/50">{player.subtitle}</div>
          </div>
        </div>
        <div className="h-0.5 bg-white/10 rounded mb-1 overflow-hidden">
          <div className="h-full bg-emerald-400 transition-all" style={{ width: `${player.progress * 100}%` }} />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex gap-1">
            <button onClick={player.prev} className="p-1 hover:bg-white/10 rounded"><SkipBack size={11} /></button>
            <button onClick={player.toggle} disabled={!player.canControl}
                    className="p-1 hover:bg-white/10 rounded disabled:opacity-30">
              {player.playing ? <Pause size={13} /> : <Play size={13} />}
            </button>
            <button onClick={player.next} className="p-1 hover:bg-white/10 rounded"><SkipForward size={11} /></button>
          </div>
          <div className="flex gap-1">
            <button onClick={player.addFiles} title="Add audio files"
                    className="p-1 hover:bg-white/10 rounded text-white/60"><FolderPlus size={11} /></button>
            {player.queueLen > 0 && (
              <button onClick={player.clear} title="Clear queue"
                      className="p-1 hover:bg-white/10 rounded text-white/60"><X size={11} /></button>
            )}
          </div>
        </div>
        <div className="text-[8px] text-white/30 mt-1 truncate">
          {player.queueLen ? `${player.queueLen} track${player.queueLen > 1 ? 's' : ''} queued` : 'Drop or add audio to play'}
        </div>
      </div>
    </div>
  );
}
