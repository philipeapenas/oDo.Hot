'use client';
import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase';
import { formatBRL, formatDate } from '@/lib/utils';
import Modal from '@/components/Modal';

export default function AtivasPage() {
  const [modelos, setModelos] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchModelos = useCallback(async () => {
    const { data } = await supabase
      .from('modelos')
      .select('*')
      .in('status', ['ativa', 'pausada'])
      .order('updated_at', { ascending: false });
    setModelos(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchModelos(); }, [fetchModelos]);

  // --- CRUD ---
  async function handleSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);

    const update = {
      nome: fd.get('nome'),
      nicho: fd.get('nicho') || '',
      categoria: fd.get('categoria'),
      celular_texto: fd.get('celular_texto') || null,
      numero: fd.get('numero') || null,
      email_texto: fd.get('email_texto') || null,
      instagram: fd.get('instagram') || null,
      status_ig: fd.get('status_ig') === 'true',
      link_plataformas: fd.get('link_plataformas') || null,
      link_drive: fd.get('link_drive') || null,
      investimento_bruto: parseFloat(fd.get('investimento_bruto')) || 0,
      receita_bruta: parseFloat(fd.get('receita_bruta')) || 0,
    };

    if (editing) {
      await supabase.from('modelos').update(update).eq('id', editing.id);
    }
    setShowModal(false);
    setEditing(null);
    fetchModelos();
  }

  async function handleToggleStatus(modelo) {
    const novoStatus = modelo.status === 'ativa' ? 'pausada' : 'ativa';
    if (!confirm(novoStatus === 'pausada' ? 'Pausar esta modelo?' : 'Retomar (Ativar) esta modelo?')) return;
    await supabase.from('modelos').update({ status: novoStatus }).eq('id', modelo.id);
    fetchModelos();
  }

  async function handleDelete(id) {
    if (!confirm('Remover esta modelo permanentemente?')) return;
    await supabase.from('modelos').delete().eq('id', id);
    fetchModelos();
  }

  // Calculo simples de lucro
  function calcLucro(m) {
    return (Number(m.receita_bruta) || 0) - (Number(m.investimento_bruto) || 0);
  }

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Modelos Ativas</h2>
          <p className="text-white/50 mt-1">Modelos em operacao — investimento vs. retorno</p>
        </div>
      </div>

      {loading ? (
        <div className="flex h-32 items-center justify-center">
          <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
        </div>
      ) : modelos.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 border border-dashed border-white/10 rounded-2xl text-center bg-white/5">
          <div className="w-16 h-16 rounded-full bg-white/5 text-white/30 flex items-center justify-center mb-6">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Nenhuma modelo ativa</h3>
          <p className="text-white/40">Promova modelos da esteira Standby quando a infra estiver completa.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modelos.map(m => {
            const lucro = calcLucro(m);
            return (
              <div key={m.id} className={`glass-card p-6 flex flex-col transition-all duration-300 ${m.status === 'pausada' ? 'opacity-60 grayscale-[30%]' : ''}`}>
                {/* Header */}
                <div className="flex justify-between items-start mb-5">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">{m.nome}</h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`badge ${m.categoria === 'Black' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' : 'bg-gray-500/10 text-gray-300 border-gray-500/20'}`}>
                        {m.categoria === 'Branca' ? 'White' : m.categoria}
                      </span>
                      {m.nicho && <span className="badge badge-standby">{m.nicho}</span>}
                      <span className={`badge ${m.status_ig !== false ? 'badge-ativa' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                        IG {m.status_ig !== false ? 'On' : 'Off'}
                      </span>
                      {m.status === 'pausada' && (
                        <span className="badge bg-white/5 text-white/50 border-white/10">Pausada</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Financeiro */}
                <div className="grid grid-cols-3 gap-3 mb-5 p-3 bg-white/5 rounded-xl border border-white/5">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-white/40 mb-1">Investido</div>
                    <div className="text-sm font-semibold text-amber-400">{formatBRL(m.investimento_bruto)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-white/40 mb-1">Receita</div>
                    <div className="text-sm font-semibold text-emerald-400">{formatBRL(m.receita_bruta)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-white/40 mb-1">Lucro</div>
                    <div className={`text-sm font-semibold ${lucro >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{formatBRL(lucro)}</div>
                  </div>
                </div>

                {/* Info de contato */}
                <div className="grid grid-cols-2 gap-2 mb-4 text-xs text-white/60">
                  {m.celular_texto && (
                    <div className="truncate">
                      <span className="text-white/40">Cel: </span>
                      {m.celular_texto}
                    </div>
                  )}
                  {m.numero && (
                    <div className="truncate">
                      <span className="text-white/40">Nº: </span>
                      {m.numero}
                    </div>
                  )}
                  {m.email_texto && (
                    <div className={`truncate ${m.celular_texto && m.numero ? 'col-span-2' : ''}`}>
                      <span className="text-white/40">@: </span>
                      {m.email_texto}
                    </div>
                  )}
                </div>

                {/* Links */}
                <div className="flex flex-wrap gap-3 mt-auto mb-4 text-xs font-medium">
                  {m.instagram && (
                    <a href={m.instagram.startsWith('http') ? m.instagram : `https://instagram.com/${m.instagram.replace('@', '')}`}
                       target="_blank" rel="noopener noreferrer"
                       className="text-primary hover:text-primary-light transition-colors flex items-center bg-primary/10 px-2 py-1 rounded-md">
                      <svg className="w-3 h-3 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                      Instagram
                    </a>
                  )}
                  {m.link_plataformas && (
                    <a href={m.link_plataformas} target="_blank" rel="noopener noreferrer"
                       className="text-primary hover:text-primary-light transition-colors flex items-center bg-primary/10 px-2 py-1 rounded-md">
                      <svg className="w-3 h-3 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
                      Plataformas
                    </a>
                  )}
                  {m.link_drive && (
                    <a href={m.link_drive} target="_blank" rel="noopener noreferrer"
                       className="text-primary hover:text-primary-light transition-colors flex items-center bg-primary/10 px-2 py-1 rounded-md">
                      <svg className="w-3 h-3 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12l5.25-5.25a7.5 7.5 0 0 1 10.5 0L22 12"></path><path d="M22 12l-5.25 5.25a7.5 7.5 0 0 1-10.5 0L2 12"></path></svg>
                      Drive
                    </a>
                  )}
                </div>

                {/* Ultima atualizacao */}
                <p className="text-[10px] text-white/30 mb-4 border-t border-white/5 pt-2">
                  Atualizado em {formatDate(m.updated_at)}
                </p>

                {/* Acoes */}
                <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-white/5">
                  <a href={`/campanhas?modelo=${m.id}`} className="btn-secondary text-xs py-1.5 px-3">
                    <svg className="w-3.5 h-3.5 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 19 2 12 11 5 11 19"></polygon><polygon points="22 19 13 12 22 5 22 19"></polygon></svg>
                    Campanhas
                  </a>
                  <a href={`/checklists`} className="btn-secondary text-xs py-1.5 px-3">
                    <svg className="w-3.5 h-3.5 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
                    Checklists
                  </a>

                  <div className="ml-auto flex gap-1">
                    <button className="p-1.5 rounded-lg text-white/40 hover:text-primary-light hover:bg-primary/10 transition-colors" onClick={() => { setEditing(m); setShowModal(true); }} title="Editar">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="16 3 21 8 8 21 3 21 3 16 16 3"></polygon></svg>
                    </button>
                    <button className="p-1.5 rounded-lg text-white/40 hover:text-amber-400 hover:bg-amber-500/10 transition-colors" onClick={() => handleToggleStatus(m)} title={m.status === 'ativa' ? "Pausar" : "Retomar"}>
                      {m.status === 'ativa' ? (
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
                      ) : (
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                      )}
                    </button>
                    <button className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors" onClick={() => handleDelete(m.id)} title="Excluir">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de edicao */}
      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditing(null); }} title="Editar Modelo Ativa">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Nome</label>
              <input name="nome" className="glass-input w-full" defaultValue={editing?.nome} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Categoria</label>
              <select name="categoria" className="glass-input w-full" defaultValue={editing?.categoria || 'Branca'}>
                <option value="Branca" className="bg-dark-surface">White</option>
                <option value="Black" className="bg-dark-surface">Black</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Nicho</label>
            <input name="nicho" className="glass-input w-full" defaultValue={editing?.nicho} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Celular</label>
              <input name="celular_texto" className="glass-input w-full" defaultValue={editing?.celular_texto} placeholder="iPhone 13, Samsung..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Numero</label>
              <input name="numero" className="glass-input w-full" defaultValue={editing?.numero} placeholder="11999998888" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Email</label>
              <input name="email_texto" type="email" className="glass-input w-full" defaultValue={editing?.email_texto} placeholder="email@exemplo.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Status Instagram</label>
              <select name="status_ig" className="glass-input w-full" defaultValue={String(editing?.status_ig !== false)}>
                <option value="true" className="bg-dark-surface">On</option>
                <option value="false" className="bg-dark-surface">Off</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Instagram</label>
            <input name="instagram" className="glass-input w-full" defaultValue={editing?.instagram} placeholder="@perfil ou https://..." />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Plataforma</label>
              <input name="link_plataformas" className="glass-input w-full" defaultValue={editing?.link_plataformas} placeholder="https://..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Drive</label>
              <input name="link_drive" className="glass-input w-full" defaultValue={editing?.link_drive} placeholder="https://drive.google.com/..." />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Investimento Bruto (R$)</label>
              <input name="investimento_bruto" type="number" step="0.01" className="glass-input w-full" defaultValue={editing?.investimento_bruto || 0} />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Receita Bruta (R$)</label>
              <input name="receita_bruta" type="number" step="0.01" className="glass-input w-full" defaultValue={editing?.receita_bruta || 0} />
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-white/10">
            <button type="button" className="btn-secondary" onClick={() => { setShowModal(false); setEditing(null); }}>Cancelar</button>
            <button type="submit" className="btn-primary">Salvar</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
