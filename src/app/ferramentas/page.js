'use client';
import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase';
import Modal from '@/components/Modal';

export default function FerramentasPage() {
  const [ferramentas, setFerramentas] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const supabase = createClient();

  const fetchFerramentas = useCallback(async () => {
    const { data } = await supabase
      .from('ferramentas')
      .select('*')
      .order('created_at', { ascending: false });
    setFerramentas(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchFerramentas(); }, [fetchFerramentas]);

  // --- CRUD ---
  const handleSave = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {
      nome: fd.get('nome'),
      descricao: fd.get('descricao'),
      link: fd.get('link'),
    };

    if (editing) {
      await supabase.from('ferramentas').update(payload).eq('id', editing.id);
    } else {
      await supabase.from('ferramentas').insert(payload);
    }
    setShowModal(false);
    setEditing(null);
    fetchFerramentas();
  };

  const handleDelete = async (id) => {
    if (!confirm('Excluir esta ferramenta?')) return;
    await supabase.from('ferramentas').delete().eq('id', id);
    fetchFerramentas();
  };

  const openEdit = (f) => { setEditing(f); setShowModal(true); };
  const openNew = () => { setEditing(null); setShowModal(true); };

  // --- Filtro ---
  const filtered = ferramentas.filter(f =>
    f.nome?.toLowerCase().includes(busca.toLowerCase()) ||
    f.descricao?.toLowerCase().includes(busca.toLowerCase())
  );

  // --- Favicon / Ícone do Link ---
  const getDomain = (url) => {
    try { return new URL(url).hostname; } catch { return null; }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">🔧 Ferramentas</h1>
          <p className="text-white/50 text-sm mt-1">
            Estruturas e links da operação Hot — {ferramentas.length} ferramenta{ferramentas.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button onClick={openNew} className="btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Nova Ferramenta
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input
          type="text"
          placeholder="Buscar ferramenta..."
          value={busca}
          onChange={e => setBusca(e.target.value)}
          className="glass-input w-full pl-10"
        />
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      )}

      {/* Empty State */}
      {!loading && filtered.length === 0 && (
        <div className="glass-panel p-16 text-center">
          <div className="text-5xl mb-4">🛠️</div>
          <h3 className="text-xl font-semibold text-white mb-2">
            {busca ? 'Nenhum resultado' : 'Nenhuma ferramenta cadastrada'}
          </h3>
          <p className="text-white/40 mb-6">
            {busca ? 'Tente outro termo de busca.' : 'Adicione suas ferramentas para organizar toda a operação.'}
          </p>
          {!busca && (
            <button onClick={openNew} className="btn-primary">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Adicionar Primeira
            </button>
          )}
        </div>
      )}

      {/* Cards Grid */}
      {!loading && filtered.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(f => {
            const domain = getDomain(f.link);
            return (
              <div key={f.id} className="glass-card group relative flex flex-col p-0 overflow-hidden">
                {/* Card Top Accent */}
                <div className="h-1 w-full bg-gradient-to-r from-primary via-primary-light to-accent opacity-60 group-hover:opacity-100 transition-opacity duration-300" />

                <div className="p-5 flex flex-col flex-1">
                  {/* Icon + Name */}
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                      {domain ? (
                        <img
                          src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
                          alt=""
                          className="w-5 h-5 rounded-sm"
                          onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                        />
                      ) : null}
                      <span className={`text-primary text-lg ${domain ? 'hidden' : 'flex'}`}>🔗</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-semibold text-white truncate">{f.nome}</h3>
                      {domain && (
                        <span className="text-xs text-white/30 truncate block">{domain}</span>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  {f.descricao && (
                    <p className="text-sm text-white/50 leading-relaxed mb-4 line-clamp-3 flex-1">
                      {f.descricao}
                    </p>
                  )}
                  {!f.descricao && <div className="flex-1" />}

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-auto pt-3 border-t border-white/5">
                    {f.link && (
                      <a
                        href={f.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-light hover:text-white transition-colors"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                        Abrir
                      </a>
                    )}
                    <div className="ml-auto flex items-center gap-1">
                      <button
                        onClick={() => openEdit(f)}
                        className="p-1.5 rounded-lg text-white/30 hover:text-white hover:bg-white/5 transition-all"
                        title="Editar"
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </button>
                      <button
                        onClick={() => handleDelete(f.id)}
                        className="p-1.5 rounded-lg text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all"
                        title="Excluir"
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditing(null); }}>
        <h2 className="text-xl font-bold text-white mb-6">
          {editing ? '✏️ Editar Ferramenta' : '🔧 Nova Ferramenta'}
        </h2>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Nome *</label>
            <input
              name="nome"
              defaultValue={editing?.nome || ''}
              required
              placeholder="Ex: Supabase, Vercel, Notion..."
              className="glass-input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Pra que serve</label>
            <textarea
              name="descricao"
              defaultValue={editing?.descricao || ''}
              rows={3}
              placeholder="Ex: Banco de dados da operação, hospedagem dos projetos..."
              className="glass-input w-full resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Link</label>
            <input
              name="link"
              type="url"
              defaultValue={editing?.link || ''}
              placeholder="https://..."
              className="glass-input w-full"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-primary flex-1">
              {editing ? 'Salvar' : 'Adicionar'}
            </button>
            <button type="button" onClick={() => { setShowModal(false); setEditing(null); }} className="btn-secondary">
              Cancelar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
