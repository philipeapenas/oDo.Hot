export default function StatusBadge({ status }) {
  const map = {
    ativa: { 
      class: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]', 
      label: 'Ativa' 
    },
    standby: { 
      class: 'bg-amber-500/10 text-amber-400 border-amber-500/20', 
      label: 'Standby' 
    },
    pausada: { 
      class: 'bg-blue-500/10 text-blue-400 border-blue-500/20', 
      label: 'Pausada' 
    },
  };
  const s = map[status] || map.standby;
  return <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[0.65rem] font-bold uppercase tracking-wider border ${s.class}`}>{s.label}</span>;
}

export function CategoriaBadge({ categoria }) {
  const cls = categoria === 'Black' 
    ? 'bg-zinc-800 text-zinc-300 border-zinc-700 shadow-sm' 
    : 'bg-zinc-100 text-zinc-800 border-zinc-200 shadow-sm';
  return <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[0.65rem] font-bold uppercase tracking-wider border ${cls}`}>{categoria}</span>;
}

export function GargaloBadge({ gargalo }) {
  if (!gargalo || gargalo === 'Nenhum') return <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[0.65rem] font-bold uppercase tracking-wider border bg-emerald-500/10 text-emerald-400 border-emerald-500/20">Nenhum</span>;
  return <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[0.65rem] font-bold uppercase tracking-wider border bg-red-500/10 text-red-400 border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.2)]">{gargalo}</span>;
}
