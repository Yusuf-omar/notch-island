import { useState } from 'react';
import { Plus, Trash2, Check } from 'lucide-react';

export default function Tasks({ tasks, setTasks }) {
  const [text, setText] = useState('');
  const add = () => {
    const t = text.trim();
    if (!t) return;
    setTasks([...tasks, { id: Date.now(), text: t, done: false }]);
    setText('');
  };
  const toggle = (id) => setTasks(tasks.map((t) => t.id === id ? { ...t, done: !t.done } : t));
  const remove = (id) => setTasks(tasks.filter((t) => t.id !== id));

  return (
    <div className="p-3 text-xs flex flex-col h-full">
      <div className="flex gap-1 mb-2">
        <input value={text} onChange={(e) => setText(e.target.value)}
               onKeyDown={(e) => e.key === 'Enter' && add()}
               placeholder="New task…"
               className="flex-1 bg-white/5 rounded px-2 py-1 outline-none placeholder-white/30" />
        <button onClick={add} className="bg-white/10 hover:bg-white/20 rounded px-2">
          <Plus size={14} />
        </button>
      </div>
      <div className="flex-1 overflow-auto space-y-1 pr-1">
        {tasks.length === 0 && <div className="text-white/40 text-center mt-4">No tasks yet</div>}
        {tasks.map((t) => (
          <div key={t.id} className="flex items-center gap-2 bg-white/5 rounded px-2 py-1">
            <button onClick={() => toggle(t.id)}
                    className={`w-4 h-4 rounded flex items-center justify-center border ${t.done ? 'bg-blue-400 border-blue-400' : 'border-white/30'}`}>
              {t.done && <Check size={10} className="text-black" />}
            </button>
            <span className={`flex-1 truncate ${t.done ? 'line-through text-white/40' : ''}`}>{t.text}</span>
            <button onClick={() => remove(t.id)} className="text-white/40 hover:text-red-400">
              <Trash2 size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
