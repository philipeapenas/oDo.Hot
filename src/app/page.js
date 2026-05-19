'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase';
import { formatBRL, calcROI, calcProgresso, taxaConversaoBot } from '@/lib/utils';
import KpiCard from '@/components/KpiCard';
import { GargaloBadge } from '@/components/StatusBadge';
import ProgressBar from '@/components/ProgressBar';

export default function DashboardPage() {
  const [modelos, setModelos] = useState([]);
  const [campanhas, setCampanhas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        const supabase = createClient();
        const [{ data: mods }, { data: camps }] = await Promise.all([
          supabase.from('modelos').select('*').order('created_at', { ascending: false }),
          supabase.from('campanhas').select('*'),
        ]);
        setModelos(mods || []);
        setCampanhas(camps || []);
      } catch (e) {
        setError('Configure o Supabase em .env.local');
      }
      setLoading(false);
    }
    fetchData();
  }, []);

  const ativas = modelos.filter(m => m.status === 'ativa');
  const standby = modelos.filter(m => m.status === 'standby');
  const totalInvestimento = ativas.reduce((s, m) => s + Number(m.investimento_bruto || 0), 0);
  const totalReceita = ativas.reduce((s, m) => s + Number(m.receita_bruta || 0), 0);
  const roiGeral = calcROI(totalReceita, totalInvestimento);
  const standbyOrdered = [...standby].sort((a, b) => calcProgresso(b) - calcProgresso(a));
  const gargalos = ativas.filter(m => m.gargalo_atual && m.gargalo_atual !== 'Nenhum');

  if (loading) return (
    <div className="flex h-64 items-center justify-center">
      <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center justify-center p-12 border border-dashed border-white/20 rounded-2xl text-center">
      <div className="w-16 h-16 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center mb-6">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
      </div>
      <h3 className="text-xl font-bold text-white mb-2">Configuração Necessária</h3>
      <p className="text-white/60 mb-2">Configure o Supabase em <code>.env.local</code>.</p>
      <p className="text-sm text-white/40">Consulte <code>.env.example</code> para o formato correto.</p>
    </div>
  );

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Dashboard</h2>
          <p className="text-white/50 mt-1">Visão geral do pipeline de modelos</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
        <KpiCard label="Modelos Ativas" value={ativas.length} color="green" sub="Em operacao" />
        <KpiCard label="Standby" value={standby.length} color="yellow" sub="Na esteira" />
        <KpiCard label="Investimento" value={formatBRL(totalInvestimento)} color="purple" />
        <KpiCard label="Receita" value={formatBRL(totalReceita)} color="green" />
        <KpiCard label="ROI" value={`${roiGeral}%`} color={Number(roiGeral) > 0 ? 'green' : 'red'} />
        <KpiCard label="Campanhas" value={campanhas.length} color="purple" sub="Registradas" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <div className="glass-panel p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white">Top Performers</h3>
          </div>
          {ativas.length === 0 ? (
            <div className="text-center py-10 text-white/40 bg-white/5 rounded-xl border border-dashed border-white/10">Nenhuma modelo ativa ainda</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-white/50">Nome</th>
                    <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-white/50">Receita</th>
                    <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-white/50">Conv. Bot</th>
                    <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-white/50">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {[...ativas].sort((a, b) => Number(b.receita_bruta) - Number(a.receita_bruta)).slice(0, 5).map(m => (
                    <tr key={m.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-4 px-4 font-semibold text-white">{m.nome}</td>
                      <td className="py-4 px-4 text-white/80">{formatBRL(m.receita_bruta)}</td>
                      <td className="py-4 px-4 text-white/80">{taxaConversaoBot(m.vendas, m.cliques_bot)}%</td>
                      <td className="py-4 px-4"><GargaloBadge gargalo={m.gargalo_atual} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-8">
          <div className="glass-panel p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-white">Próximas a Sair do Standby</h3>
            </div>
            {standby.length === 0 ? (
              <div className="text-center py-10 text-white/40 bg-white/5 rounded-xl border border-dashed border-white/10">Nenhuma modelo em standby</div>
            ) : (
              <div className="flex flex-col gap-4">
                {standbyOrdered.slice(0, 5).map(m => {
                  const prog = calcProgresso(m);
                  return (
                    <div key={m.id} className="p-4 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 transition-colors">
                      <div className="flex justify-between items-center mb-3">
                        <span className="font-semibold text-white">{m.nome}</span>
                        <span className="text-xs font-bold text-primary-light bg-primary/10 px-2 py-1 rounded-md">{prog}% concluído</span>
                      </div>
                      <ProgressBar percent={prog} />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {gargalos.length > 0 && (
            <div className="glass-panel p-6 border-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.05)]">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-red-400">Gargalos Ativos</h3>
              </div>
              <div className="flex flex-col gap-3">
                {gargalos.map(m => (
                  <div key={m.id} className="flex justify-between items-center p-4 bg-white/5 border border-red-500/10 rounded-xl hover:bg-white/10 transition-colors">
                    <span className="font-semibold text-white">{m.nome}</span>
                    <GargaloBadge gargalo={m.gargalo_atual} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
