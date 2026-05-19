export default function ProgressBar({ percent }) {
  const bg = percent < 33 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' 
           : percent < 66 ? 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]' 
           : 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]';
  return (
    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-500 ease-out ${bg}`} style={{ width: `${percent}%` }} />
    </div>
  );
}
