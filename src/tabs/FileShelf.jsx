import { useState } from 'react';
import { Trash2, ExternalLink, Send, Paperclip } from 'lucide-react';
import { useLocalStorage } from '../useLocalStorage.js';

export default function FileShelf() {
  const [files, setFiles] = useLocalStorage('shelf.files', []);
  const [hover, setHover] = useState(false);
  const isMac = window.island?.platform === 'darwin';

  const addPaths = (paths) => {
    const items = paths.filter(Boolean).map((p) => ({
      path: p, name: p.split(/[\\/]/).pop(), id: Date.now() + Math.random(),
    }));
    setFiles([...files, ...items]);
  };

  const onDrop = (e) => {
    e.preventDefault(); setHover(false);
    const paths = [];
    for (const f of e.dataTransfer.files) {
      const p = window.island?.pathForFile?.(f) || f.path;
      if (p) paths.push(p);
    }
    addPaths(paths);
  };

  const pick = async () => {
    const paths = await window.island?.pickFiles?.();
    if (paths?.length) addPaths(paths);
  };

  const airdrop = async () => {
    if (!isMac) return;
    await window.island?.airdrop?.(files.map((f) => f.path));
  };

  return (
    <div className="p-3 text-xs flex flex-col h-full">
      <div onDragOver={(e) => { e.preventDefault(); setHover(true); }}
           onDragLeave={() => setHover(false)}
           onDrop={onDrop}
           onClick={pick}
           className={`border-2 border-dashed rounded-lg p-2 text-center cursor-pointer transition ${hover ? 'border-white/60 bg-white/10' : 'border-white/20'}`}>
        <Paperclip size={14} className="inline mb-1" />
        <div className="text-[10px] text-white/50">Drop files here or click to pick</div>
      </div>
      <div className="flex-1 overflow-auto my-2 space-y-1 pr-1">
        {files.length === 0 && <div className="text-white/40 text-center mt-2 text-[10px]">Shelf empty</div>}
        {files.map((f) => (
          <div key={f.id} className="flex items-center gap-2 bg-white/5 rounded px-2 py-1">
            <span className="flex-1 truncate">{f.name}</span>
            <button onClick={() => window.island?.openPath?.(f.path)} className="text-white/50 hover:text-white">
              <ExternalLink size={11} />
            </button>
            <button onClick={() => setFiles(files.filter((x) => x.id !== f.id))}
                    className="text-white/40 hover:text-red-400">
              <Trash2 size={11} />
            </button>
          </div>
        ))}
      </div>
      <button onClick={airdrop} disabled={!isMac || files.length === 0}
              title={isMac ? 'Share via AirDrop' : 'macOS only'}
              className={`flex items-center justify-center gap-1 rounded py-1.5 text-[11px] ${isMac && files.length ? 'bg-blue-500/80 hover:bg-blue-500' : 'bg-white/5 text-white/40 cursor-not-allowed'}`}>
        <Send size={11} /> Share via AirDrop {isMac ? '' : '(macOS only)'}
      </button>
    </div>
  );
}
