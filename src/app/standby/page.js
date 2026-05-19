'use client';
import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase';
import { INFRA_FIELDS, calcProgresso, faltaOQue, calcDataLancamento, formatDate } from '@/lib/utils';
import ProgressBar from '@/components/ProgressBar';
import Modal from '@/components/Modal';

export default function StandbyPage() {
  const [modelos, setModelos] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filtroCategoria, setFiltroCategoria] = useState('todas');
  const [filtroProgresso, setFiltroProgresso] = useState('todos');
  
  const [showChecklistModal, setShowChecklistModal] = useState(false);
  const [checklistModelo, setChecklistModelo] = useState(null);
  const [checklistField, setChecklistField] = useState('');

  const supabase = createClient();

  const fetchModelos = useCallback(async () => {
    const { data } = await supabase
      .from('modelos')
      .select('*')
      .eq('status', 'standby')
      .order('ordem', { ascending: true })
      .order('created_at', { ascending: false });
    setModelos(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchModelos(); }, [fetchModelos]);

  // --- CRUD ---
  async function handleSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);

    const modelo = {
      nome: fd.get('nome'),
      categoria: fd.get('categoria'),
      nicho: fd.get('nicho') || '',
      status: 'standby',
      qtd_midias: parseInt(fd.get('qtd_midias')) || 0,
      potencial_tracao: parseInt(fd.get('potencial_tracao')) || null,
      instagram: fd.get('instagram') || null,
      link_plataformas: fd.get('link_plataformas') || null,
    };

    if (editing) {
      await supabase.from('modelos').update(modelo).eq('id', editing.id);
    } else {
      const maxOrdem = modelos.length > 0
        ? Math.max(...modelos.map(m => m.ordem || 0))
        : 0;
      modelo.ordem = maxOrdem + 1;
      await supabase.from('modelos').insert(modelo);
    }
    setShowModal(false);
    setEditing(null);
    fetchModelos();
  }

  async function handleDelete(id) {
    if (!confirm('Remover esta modelo do standby?')) return;
    await supabase.from('modelos').delete().eq('id', id);
    fetchModelos();
  }

  async function handleToggleInfra(modelo, field) {
    if (modelo[field]) {
      // Se já está marcado, desmarca e salva no banco de dados imediatamente
      const update = { [field]: false };
      const futureModel = { ...modelo, ...update };
      const prog = calcProgresso(futureModel);

      if (prog < 100 && modelo.data_lancamento) {
        update.data_lancamento = null;
      }

      await supabase.from('modelos').update(update).eq('id', modelo.id);
      fetchModelos();
      return;
    }

    if (field === 'infra_4g') {
      const update = { [field]: true };
      const futureModel = { ...modelo, ...update };
      const prog = calcProgresso(futureModel);

      if (prog === 100 && !modelo.data_lancamento) {
        update.data_lancamento = calcDataLancamento();
      }
      if (prog < 100 && modelo.data_lancamento) {
        update.data_lancamento = null;
      }

      await supabase.from('modelos').update(update).eq('id', modelo.id);
      fetchModelos();
      return;
    }

    // Abre o modal de preenchimento
    setChecklistModelo(modelo);
    setChecklistField(field);
    setShowChecklistModal(true);
  }

  async function handleSaveChecklist(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const currentFieldData = INFRA_FIELDS.find(f => f.key === checklistField);
    
    const update = {
      [checklistField]: true,
    };
    
    // Salva o valor no campo correspondente, caso exista
    if (currentFieldData?.inputKey) {
      update[currentFieldData.inputKey] = fd.get('field_value') || null;
    }

    const futureModel = { ...checklistModelo, ...update };
    const prog = calcProgresso(futureModel);

    if (prog === 100 && !checklistModelo.data_lancamento) {
      update.data_lancamento = calcDataLancamento();
    }
    if (prog < 100 && checklistModelo.data_lancamento) {
      update.data_lancamento = null;
    }

    try {
      const { error } = await supabase.from('modelos').update(update).eq('id', checklistModelo.id);
      
      if (error) {
        console.error('Erro ao salvar no Supabase:', error);
        alert(`Erro ao salvar no banco de dados: ${error.message}`);
        return;
      }

      setShowChecklistModal(false);
      setChecklistModelo(null);
      setChecklistField('');
      fetchModelos();
    } catch (err) {
      console.error('Erro inesperado:', err);
      alert('Erro inesperado ao salvar no banco de dados.');
    }
  }

  async function handlePromover(id) {
    if (!confirm('Promover esta modelo para Ativa?')) return;
    await supabase.from('modelos').update({ status: 'ativa', instagram: '' }).eq('id', id);
    fetchModelos();
  }

  async function handleMover(id, direcao) {
    const idx = modelos.findIndex(m => m.id === id);
    if (idx < 0) return;
    const newIdx = direcao === 'up' ? idx - 1 : idx + 1;
    if (newIdx < 0 || newIdx >= modelos.length) return;

    const updates = [
      { id: modelos[idx].id, ordem: modelos[newIdx].ordem },
      { id: modelos[newIdx].id, ordem: modelos[idx].ordem },
    ];

    for (const u of updates) {
      await supabase.from('modelos').update({ ordem: u.ordem }).eq('id', u.id);
    }
    fetchModelos();
  }

  const filtradas = modelos.filter(m => {
    if (filtroCategoria !== 'todas' && m.categoria !== filtroCategoria) return false;
    if (filtroProgresso === 'completo' && calcProgresso(m) !== 100) return false;
    if (filtroProgresso === 'pendente' && calcProgresso(m) === 100) return false;
    return true;
  });

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Esteira Standby</h2>
          <p className="text-white/50 mt-1">Modelos mineradas em preparacao para lancamento</p>
        </div>
        <button className="btn-primary" onClick={() => { setEditing(null); setShowModal(true); }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          Nova Modelo
        </button>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-4 mb-8">
        <select
          className="glass-input w-auto min-w-[160px]"
          value={filtroCategoria}
          onChange={e => setFiltroCategoria(e.target.value)}
        >
          <option value="todas" className="bg-dark-surface">Todas categorias</option>
          <option value="Black" className="bg-dark-surface">Black</option>
          <option value="Branca" className="bg-dark-surface">White</option>
        </select>

        <select
          className="glass-input w-auto min-w-[180px]"
          value={filtroProgresso}
          onChange={e => setFiltroProgresso(e.target.value)}
        >
          <option value="todos" className="bg-dark-surface">Todos progressos</option>
          <option value="completo" className="bg-dark-surface">Infra completa</option>
          <option value="pendente" className="bg-dark-surface">Infra pendente</option>
        </select>

        <span className="text-sm text-white/40 ml-2">
          {filtradas.length} modelo{filtradas.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Cards */}
      {loading ? (
        <div className="flex h-32 items-center justify-center">
          <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
        </div>
      ) : filtradas.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 border border-dashed border-white/10 rounded-2xl text-center bg-white/5">
          <div className="w-16 h-16 rounded-full bg-white/5 text-white/30 flex items-center justify-center mb-6">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Nenhuma modelo em standby</h3>
          <p className="text-white/40">Adicione modelos mineradas para iniciar a esteira.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtradas.map((m, idx) => {
            const prog = calcProgresso(m);
            const falta = faltaOQue(m);
            return (
              <div key={m.id} className="glass-card p-6 flex flex-col relative group">
                {/* Drag handle hint on hover */}
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-8 h-1 rounded-full bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                
                {/* Header */}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1 group-hover:text-primary-light transition-colors">{m.nome}</h3>
                    <div className="flex items-center gap-2">
                      <span className={`badge ${m.categoria === 'Black' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' : 'bg-gray-500/10 text-gray-300 border-gray-500/20'}`}>
                        {m.categoria === 'Branca' ? 'White' : m.categoria}
                      </span>
                      {m.potencial_tracao && (
                        <span className="text-xs font-bold text-amber-400/90 flex items-center">
                          <svg className="w-3 h-3 mr-0.5" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                          {m.potencial_tracao}/5
                        </span>
                      )}
                    </div>
                  </div>
                  <span className={`text-2xl font-black leading-none ${prog === 100 ? 'text-green-400 drop-shadow-[0_0_10px_rgba(74,222,128,0.3)]' : 'text-white/20'}`}>
                    {prog}%
                  </span>
                </div>

                {/* ProgressBar */}
                <div className="mb-4">
                  <ProgressBar percent={prog} />
                </div>

                {/* Meta info */}
                <div className="flex flex-wrap gap-x-4 gap-y-2 mb-4 text-xs text-white/50">
                  {m.qtd_midias > 0 && <span className="flex items-center"><svg className="w-3 h-3 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg> Midias: {m.qtd_midias}</span>}
                  {m.instagram && (
                    <a href={m.instagram.startsWith('http') ? m.instagram : `https://instagram.com/${m.instagram.replace('@', '')}`}
                       target="_blank" rel="noopener noreferrer"
                       className="text-primary hover:text-primary-light transition-colors flex items-center">
                      <svg className="w-3 h-3 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                      {m.instagram.startsWith('@') ? m.instagram : `@${m.instagram}`}
                    </a>
                  )}
                  {m.link_plataformas && (
                    <a href={m.link_plataformas} target="_blank" rel="noopener noreferrer"
                       className="text-primary hover:text-primary-light transition-colors flex items-center">
                      <svg className="w-3 h-3 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
                      Plataformas
                    </a>
                  )}
                </div>

                {/* Checklist de infra */}
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {INFRA_FIELDS.map(f => (
                    <button
                      key={f.key}
                      onClick={() => handleToggleInfra(m, f.key)}
                      className={`group/btn relative flex items-center gap-2 px-2 py-1.5 rounded-md text-xs font-medium transition-colors border ${
                        m[f.key] 
                          ? 'bg-primary/10 text-primary-light border-primary/20' 
                          : 'bg-white/5 text-white/40 border-white/5 hover:bg-white/10'
                      }`}
                    >
                      {m[f.key]
                        ? <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        : <div className="w-3.5 h-3.5 shrink-0 rounded-[3px] border border-white/20"></div>
                      }
                      <span className="truncate">{f.label}</span>

                      {/* Tooltip Hover com os Dados Preenchidos */}
                      {m[f.key] && f.inputKey && m[f.inputKey] && (
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1.5 bg-[#1A1A1A] text-white/90 text-[10px] rounded border border-white/10 whitespace-nowrap opacity-0 group-hover/btn:opacity-100 transition-opacity pointer-events-none z-10 shadow-lg shadow-black/50">
                          {m[f.inputKey].length > 40 ? m[f.inputKey].substring(0, 40) + '...' : m[f.inputKey]}
                          <div className="absolute top-full left-1/2 -translate-x-1/2 border-[5px] border-transparent border-t-[#1A1A1A]"></div>
                        </div>
                      )}
                    </button>
                  ))}
                </div>

                {/* Data de lancamento (auto) */}
                {m.data_lancamento && (
                  <div className="mt-auto mb-2 px-3 py-2 bg-green-500/10 border border-green-500/20 rounded-lg">
                    <p className="text-xs font-semibold text-green-400 flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                      Lançamento: {formatDate(m.data_lancamento)}
                    </p>
                  </div>
                )}

                {/* O que falta */}
                {falta.length > 0 && falta.length <= 3 && (
                  <p className="mt-auto mb-3 text-[10px] text-red-400/80 font-medium leading-tight">
                    Falta: {falta.join(', ')}
                  </p>
                )}

                {/* Spacer se não tiver os de cima */}
                {!m.data_lancamento && (falta.length === 0 || falta.length > 3) && <div className="mt-auto mb-3"></div>}

                {/* Acoes */}
                <div className="flex items-center gap-2 pt-4 border-t border-white/5">
                  {prog === 100 && (
                    <button className="btn-success text-xs py-1.5 px-3 w-full justify-center" onClick={() => handlePromover(m.id)}>
                      <svg className="w-3.5 h-3.5 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>
                      Promover
                    </button>
                  )}

                  <div className={`flex gap-1.5 ${prog === 100 ? '' : 'w-full justify-between'}`}>
                    <div className="flex gap-1.5">
                      <button className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-30 disabled:hover:bg-transparent" onClick={() => handleMover(m.id, 'up')} disabled={idx === 0} title="Mover para cima">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>
                      </button>
                      <button className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-30 disabled:hover:bg-transparent" onClick={() => handleMover(m.id, 'down')} disabled={idx === filtradas.length - 1} title="Mover para baixo">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                      </button>
                    </div>
                    <div className="flex gap-1.5">
                      <button className="p-1.5 rounded-lg text-white/40 hover:text-primary-light hover:bg-primary/10 transition-colors" onClick={() => { setEditing(m); setShowModal(true); }}>
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="16 3 21 8 8 21 3 21 3 16 16 3"></polygon></svg>
                      </button>
                      <button className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors" onClick={() => handleDelete(m.id)}>
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de criacao/edicao */}
      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditing(null); }} title={editing ? 'Editar Modelo' : 'Nova Modelo Standby'}>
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
            <input name="nicho" className="glass-input w-full" defaultValue={editing?.nicho} placeholder="Ex: Fitness, Lifestyle..." />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Qtd Midias</label>
              <input name="qtd_midias" type="number" className="glass-input w-full" defaultValue={editing?.qtd_midias || 0} />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Potencial (1-5)</label>
              <input name="potencial_tracao" type="number" min="1" max="5" className="glass-input w-full" defaultValue={editing?.potencial_tracao} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Instagram</label>
            <input name="instagram" className="glass-input w-full" defaultValue={editing?.instagram} placeholder="@perfil" />
          </div>

          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Link Plataformas</label>
            <input name="link_plataformas" className="glass-input w-full" defaultValue={editing?.link_plataformas} placeholder="https://..." />
          </div>

          <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-white/10">
            <button type="button" className="btn-secondary" onClick={() => { setShowModal(false); setEditing(null); }}>Cancelar</button>
            <button type="submit" className="btn-primary">{editing ? 'Salvar' : 'Adicionar'}</button>
          </div>
        </form>
      </Modal>

      {/* Modal de Checklist (Avanço Individual) */}
      <Modal isOpen={showChecklistModal} onClose={() => setShowChecklistModal(false)} title="Atualizar Dados">
        {checklistModelo && (
          <form onSubmit={handleSaveChecklist} className="flex flex-col gap-4">
            {(() => {
              const currentFieldData = INFRA_FIELDS.find(f => f.key === checklistField);
              return (
                <>
                  <p className="text-sm text-white/50 mb-2">
                    Você está confirmando a etapa: <strong className="text-white">{currentFieldData?.label}</strong>
                  </p>
                  
                  {currentFieldData?.inputKey && (
                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-1.5">{currentFieldData.inputLabel}</label>
                      <input 
                        name="field_value" 
                        className="glass-input w-full" 
                        defaultValue={checklistModelo[currentFieldData.inputKey]} 
                        placeholder={currentFieldData.placeholder} 
                        required 
                      />
                    </div>
                  )}
                </>
              );
            })()}

            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-white/10">
              <button type="button" className="btn-secondary" onClick={() => setShowChecklistModal(false)}>Cancelar</button>
              <button type="submit" className="btn-primary">Confirmar Etapa</button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
