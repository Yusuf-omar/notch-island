import { Check } from 'lucide-react';

export default function Prayers({ prayers, setPrayers }) {
  const toggle = (name) => setPrayers({ ...prayers, [name]: !prayers[name] });
  const names = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  return (
    <div className="p-3 text-xs">
      <div className="text-white/60 text-[10px] mb-2">Today's prayers</div>
      <div className="space-y-1.5">
        {names.map((n) => (
          <button key={n} onClick={() => toggle(n)}
                  className="w-full flex items-center gap-2 bg-white/5 hover:bg-white/10 rounded-lg px-2.5 py-1.5">
            <span className={`w-4 h-4 rounded flex items-center justify-center border ${prayers[n] ? 'bg-emerald-400 border-emerald-400' : 'border-white/30'}`}>
              {prayers[n] && <Check size={10} className="text-black" />}
            </span>
            <span className={prayers[n] ? 'line-through text-white/50' : ''}>{n}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
