export default function KpiCard({ label, value, sub, color = 'purple' }) {
  const colorMap = {
    purple: 'text-primary-light',
    green: 'text-emerald-400',
    yellow: 'text-amber-400',
    red: 'text-red-400',
  };

  const glowMap = {
    purple: 'shadow-[0_0_20px_rgba(139,92,246,0.1)]',
    green: 'shadow-[0_0_20px_rgba(16,185,129,0.1)]',
    yellow: 'shadow-[0_0_20px_rgba(245,158,11,0.1)]',
    red: 'shadow-[0_0_20px_rgba(239,68,68,0.1)]',
  };

  const selectedColor = colorMap[color] || colorMap.purple;
  const selectedGlow = glowMap[color] || glowMap.purple;

  return (
    <div className={`glass-card p-6 ${selectedGlow} flex flex-col justify-between`}>
      <div className="text-[0.7rem] uppercase tracking-widest font-semibold text-white/50 mb-4">{label}</div>
      <div className={`text-3xl font-bold tracking-tight ${selectedColor} drop-shadow-md`}>{value}</div>
      {sub && <div className="text-xs text-white/40 mt-2 font-medium">{sub}</div>}
    </div>
  );
}
