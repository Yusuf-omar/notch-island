import { useEffect, useRef, useState } from 'react';
import { useLocalStorage } from './useLocalStorage.js';

export function usePlayer() {
  const [queue, setQueue] = useLocalStorage('player.queue', []); // [{path,name}]
  const [idx, setIdx] = useLocalStorage('player.idx', 0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1
  const [system, setSystem] = useState(null); // mac system now-playing fallback
  const audioRef = useRef(null);

  // Lazy singleton <audio>
  useEffect(() => {
    const a = new Audio();
    a.volume = 0.9;
    a.addEventListener('timeupdate', () => {
      if (a.duration) setProgress(a.currentTime / a.duration);
    });
    a.addEventListener('ended', () => {
      setIdx((i) => (queue.length ? (i + 1) % queue.length : 0));
    });
    audioRef.current = a;
    return () => { a.pause(); a.src = ''; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load current track when idx/queue change
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const track = queue[idx];
    if (!track) { a.pause(); a.src = ''; setPlaying(false); return; }
    a.src = 'file://' + track.path.replaceAll('\\', '/');
    if (playing) a.play().catch(() => setPlaying(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, queue]);

  useEffect(() => {
    const a = audioRef.current;
    if (!a || !queue[idx]) return;
    if (playing) a.play().catch(() => setPlaying(false));
    else a.pause();
  }, [playing, idx, queue]);

  // macOS system now-playing fallback when local queue empty
  useEffect(() => {
    let timer;
    const tick = async () => {
      if (!queue.length && window.island?.nowPlaying) {
        const np = await window.island.nowPlaying();
        setSystem(np);
      } else {
        setSystem(null);
      }
    };
    tick();
    timer = setInterval(tick, 4000);
    return () => clearInterval(timer);
  }, [queue.length]);

  const addFiles = async () => {
    const paths = await window.island?.pickFiles?.({ audio: true });
    if (!paths?.length) return;
    const items = paths.map((p) => ({ path: p, name: p.split(/[\\/]/).pop() }));
    setQueue([...queue, ...items]);
  };

  const current = queue[idx];
  const title = current?.name?.replace(/\.[^.]+$/, '') || system?.title || 'System media';
  const subtitle = current ? 'Local file' : system?.artist || 'Spotify / Music / browser';
  const hasMedia = true; // buttons always do something via system media keys
  const canControl = true;
  const sys = (a) => window.island?.media?.(a);

  return {
    title, subtitle, hasMedia, canControl,
    playing: current ? playing : !!system?.playing,
    progress: current ? progress : 0,
    play: () => current ? setPlaying(true) : sys('toggle'),
    pause: () => current ? setPlaying(false) : sys('toggle'),
    toggle: () => current ? setPlaying((p) => !p) : sys('toggle'),
    next: () => current ? setIdx((i) => (i + 1) % queue.length) : sys('next'),
    prev: () => current ? setIdx((i) => (i - 1 + queue.length) % queue.length) : sys('prev'),
    addFiles,
    clear: () => { setQueue([]); setIdx(0); setPlaying(false); },
    queueLen: queue.length,
    usingSystem: !current,
  };
}
