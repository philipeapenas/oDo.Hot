'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase';
import { formatBRL, calcCAC } from '@/lib/utils';
import Modal from '@/components/Modal';

export default function CampanhasPage() {
  const [campanhas, setCampanhas] = useState([]);
  const [modelos, setModelos] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  async function fetchData() {
    const [{ data: camp }, { data: mods }] = await Promise.all([
      supabase.from('campanhas').select('*, modelos(nome)').order('created_at', { ascending: false }),
      supabase.from('modelos').select('id, nome').eq('status', 'ativa'),
    ]);
    setCampanhas(camp || []);
    setModelos(mods || []);
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from('campanhas').insert({
      modelo_id: fd.get('modelo_id'), canal: fd.get('canal'),
      verba: parseFloat(fd.get('verba')),
      periodo_inicio: fd.get('periodo_inicio') || null,
      periodo_fim: fd.get('periodo_fim') || null,
      objetivo: fd.get('objetivo') || null,
      resultado: fd.get('resultado') || null,
      vendas_campanha: parseInt(fd.get('vendas_campanha')) || 0,
      user_id: user?.id,
    });
    setShowModal(false); fetchData();
  }

  async function handleDelete(id) {
    if (!confirm('Remover campanha?')) return;
    await supabase.from('campanhas').delete().eq('id', id);
    fetchData();
  }

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Campanhas</h2>
          <p className="text-white/50 mt-1">Registro de campanhas de trafego por modelo</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          Nova Campanha
        </button>
      </div>

      {loading ? (
        <div className="flex h-32 items-center justify-center">
          <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
        </div>
      ) : campanhas.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 border border-dashed border-white/10 rounded-2xl text-center bg-white/5">
          <div className="w-16 h-16 rounded-full bg-white/5 text-white/30 flex items-center justify-center mb-6">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 19 2 12 11 5 11 19"></polygon><polygon points="22 19 13 12 22 5 22 19"></polygon></svg>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Nenhuma campanha registrada</h3>
          <p className="text-white/40">Registre suas campanhas ativas para mensuração.</p>
        </div>
      ) : (
        <div className="glass-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.02]">
                  <th className="py-4 px-6 text-xs font-semibold uppercase tracking-wider text-white/50">Modelo</th>
                  <th className="py-4 px-6 text-xs font-semibold uppercase tracking-wider text-white/50">Canal</th>
                  <th className="py-4 px-6 text-xs font-semibold uppercase tracking-wider text-white/50">Verba</th>
                  <th className="py-4 px-6 text-xs font-semibold uppercase tracking-wider text-white/50">Vendas</th>
                  <th className="py-4 px-6 text-xs font-semibold uppercase tracking-wider text-white/50">CAC</th>
                  <th className="py-4 px-6 text-xs font-semibold uppercase tracking-wider text-white/50">Periodo</th>
                  <th className="py-4 px-6 text-xs font-semibold uppercase tracking-wider text-white/50">Objetivo</th>
                  <th className="py-4 px-6 text-xs font-semibold uppercase tracking-wider text-white/50">Resultado</th>
                  <th className="py-4 px-6 text-xs font-semibold uppercase tracking-wider text-white/50 text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {campanhas.map(c => (
                  <tr key={c.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-4 px-6 font-semibold text-white whitespace-nowrap">{c.modelos?.nome || '—'}</td>
                    <td className="py-4 px-6"><span className="badge badge-standby">{c.canal}</span></td>
                    <td className="py-4 px-6 font-medium text-amber-400">{formatBRL(c.verba)}</td>
                    <td className="py-4 px-6 font-medium text-white">{c.vendas_campanha}</td>
                    <td className="py-4 px-6 font-medium text-emerald-400">{c.vendas_campanha > 0 ? formatBRL(calcCAC(c.verba, c.vendas_campanha)) : '—'}</td>
                    <td className="py-4 px-6 text-xs text-white/50 whitespace-nowrap">{c.periodo_inicio ? formatDate(c.periodo_inicio) : '—'} &rarr; {c.periodo_fim ? formatDate(c.periodo_fim) : '—'}</td>
                    <td className="py-4 px-6 text-xs text-white/80">{c.objetivo || '—'}</td>
                    <td className="py-4 px-6 text-xs text-white/80">{c.resultado || '—'}</td>
                    <td className="py-4 px-6 text-right">
                      <button className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors" onClick={() => handleDelete(c.id)} title="Excluir">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Nova Campanha">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Modelo</label>
            <select name="modelo_id" className="glass-input w-full" required>
              <option value="" className="bg-dark-surface">Selecione...</option>
              {modelos.map(m => <option key={m.id} value={m.id} className="bg-dark-surface">{m.nome}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Canal</label>
              <input name="canal" className="glass-input w-full" placeholder="Meta Ads, TikTok..." required />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Verba (R$)</label>
              <input name="verba" type="number" step="0.01" className="glass-input w-full" required />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Inicio</label>
              <input name="periodo_inicio" type="date" className="glass-input w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Fim</label>
              <input name="periodo_fim" type="date" className="glass-input w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Vendas</label>
              <input name="vendas_campanha" type="number" className="glass-input w-full" defaultValue="0" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Objetivo</label>
            <input name="objetivo" className="glass-input w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Resultado</label>
            <textarea name="resultado" className="glass-input w-full min-h-[80px]" />
          </div>
          <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-white/10">
            <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
            <button type="submit" className="btn-primary">Adicionar</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
