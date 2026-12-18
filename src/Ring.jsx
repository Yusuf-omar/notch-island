export default function Ring({ pct = 0, size = 28, stroke = 3, color = '#34d399', label, sub }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex flex-col items-center gap-0.5">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={stroke} />
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
                  strokeDasharray={c} strokeDashoffset={c - (pct / 100) * c}
                  strokeLinecap="round" style={{ transition: 'stroke-dashoffset 500ms ease' }} />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-[8px] font-semibold text-white/90">
          {Math.round(pct)}
        </div>
      </div>
      {label && <div className="text-[8px] text-white/60 leading-none">{label}</div>}
      {sub && <div className="text-[7px] text-white/40 leading-none">{sub}</div>}
    </div>
  );
}
