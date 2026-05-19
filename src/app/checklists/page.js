'use client';
import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase';
import { formatDate } from '@/lib/utils';

export default function ChecklistsPage() {
  const [modelos, setModelos] = useState([]);
  const [checklists, setChecklists] = useState({});
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [newTaskInput, setNewTaskInput] = useState({});

  const supabase = createClient();

  const fetchAndSyncData = useCallback(async (dateStr) => {
    setLoading(true);
    
    // 1. Fetch modelos ativas
    const { data: modelosAtivas } = await supabase
      .from('modelos')
      .select('id, nome, nicho, categoria, status_ig')
      .eq('status', 'ativa')
      .order('nome');

    if (!modelosAtivas) {
      setModelos([]);
      setLoading(false);
      return;
    }
    setModelos(modelosAtivas);

    // 2. Fetch checklists para a data
    const { data: checklistsDoDia } = await supabase
      .from('checklists')
      .select('*')
      .eq('data', dateStr);

    const checklistsMap = {};
    (checklistsDoDia || []).forEach(c => {
      checklistsMap[c.modelo_id] = c;
    });

    // 3. Auto-create missing checklists
    const toInsert = [];
    modelosAtivas.forEach(m => {
      if (!checklistsMap[m.id]) {
        toInsert.push({
          modelo_id: m.id,
          data: dateStr,
          storytelling: false,
          interacoes_ig: false,
          previas_canal_free: false,
          atualizacao_grupo_vip: false,
          tarefas_extras: []
        });
      }
    });

    if (toInsert.length > 0) {
      const { data: inserted } = await supabase
        .from('checklists')
        .insert(toInsert)
        .select();
      
      if (inserted) {
        inserted.forEach(c => {
          checklistsMap[c.modelo_id] = c;
        });
      }
    }

    setChecklists(checklistsMap);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAndSyncData(selectedDate);
  }, [selectedDate, fetchAndSyncData]);

  // --- Actions ---
  async function toggleCoreTask(checklistId, campo, valorAtual) {
    // Optimistic update
    const updatedChecklists = { ...checklists };
    for (let mId in updatedChecklists) {
      if (updatedChecklists[mId].id === checklistId) {
        updatedChecklists[mId][campo] = !valorAtual;
        break;
      }
    }
    setChecklists(updatedChecklists);

    await supabase
      .from('checklists')
      .update({ [campo]: !valorAtual })
      .eq('id', checklistId);
  }

  async function addExtraTask(checklistId, modeloId) {
    const desc = newTaskInput[modeloId];
    if (!desc || desc.trim() === '') return;

    const checklist = checklists[modeloId];
    const extras = checklist.tarefas_extras || [];
    const newTask = {
      id: Date.now().toString(),
      descricao: desc.trim(),
      concluida: false
    };
    const newExtras = [...extras, newTask];

    // Optimistic update
    setChecklists({
      ...checklists,
      [modeloId]: { ...checklist, tarefas_extras: newExtras }
    });
    setNewTaskInput({ ...newTaskInput, [modeloId]: '' });

    await supabase
      .from('checklists')
      .update({ tarefas_extras: newExtras })
      .eq('id', checklistId);
  }

  async function toggleExtraTask(checklistId, modeloId, taskId) {
    const checklist = checklists[modeloId];
    const extras = checklist.tarefas_extras || [];
    const newExtras = extras.map(t => 
      t.id === taskId ? { ...t, concluida: !t.concluida } : t
    );

    // Optimistic
    setChecklists({
      ...checklists,
      [modeloId]: { ...checklist, tarefas_extras: newExtras }
    });

    await supabase
      .from('checklists')
      .update({ tarefas_extras: newExtras })
      .eq('id', checklistId);
  }

  async function deleteExtraTask(checklistId, modeloId, taskId) {
    const checklist = checklists[modeloId];
    const extras = checklist.tarefas_extras || [];
    const newExtras = extras.filter(t => t.id !== taskId);

    // Optimistic
    setChecklists({
      ...checklists,
      [modeloId]: { ...checklist, tarefas_extras: newExtras }
    });

    await supabase
      .from('checklists')
      .update({ tarefas_extras: newExtras })
      .eq('id', checklistId);
  }

  if (loading && modelos.length === 0) {
    return (
      <div className="flex flex-col">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold text-white tracking-tight">Checklists Diários</h2>
            <p className="text-white/50 mt-1">Carregando...</p>
          </div>
        </div>
        <div className="flex h-32 items-center justify-center">
          <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Checklists Diários</h2>
          <p className="text-white/50 mt-1">Acompanhe as tarefas vitais de cada modelo ativa.</p>
        </div>
        <div>
          <input 
            type="date" 
            className="glass-input font-medium cursor-pointer" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
      </div>

      {modelos.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 border border-dashed border-white/10 rounded-2xl text-center bg-white/5">
          <div className="w-16 h-16 rounded-full bg-white/5 text-white/30 flex items-center justify-center mb-6">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Nenhuma modelo ativa</h3>
          <p className="text-white/40">As modelos ativas aparecerão aqui para o checklist diário.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {modelos.map(m => {
            const ck = checklists[m.id];
            if (!ck) return null; // Safety check

            const extras = ck.tarefas_extras || [];

            return (
              <div key={m.id} className="glass-card p-6 flex flex-col">
                <div className="flex justify-between items-center mb-5 pb-4 border-b border-white/5">
                  <div>
                    <h3 className="text-lg font-bold text-white">{m.nome}</h3>
                    <div className="flex gap-2 items-center mt-1">
                      <span className="text-xs text-white/40">{m.nicho || 'Sem nicho'}</span>
                    </div>
                  </div>
                  <span className={`badge ${m.status_ig !== false ? 'badge-ativa' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                    IG {m.status_ig !== false ? 'On' : 'Off'}
                  </span>
                </div>

                <div className="flex flex-col gap-3 mb-6">
                  <h4 className="text-[10px] uppercase tracking-widest font-semibold text-white/30 mb-1">Vitais (Base)</h4>
                  
                  {[
                    { key: 'storytelling', label: 'Storytelling (Rotina)' },
                    { key: 'interacoes_ig', label: 'Interações IG (Engajamento)' },
                    { key: 'previas_canal_free', label: 'Prévias Canal Free' },
                    { key: 'atualizacao_grupo_vip', label: 'Atualização Grupo VIP' }
                  ].map(task => (
                    <label key={task.key} className="flex items-center gap-3 cursor-pointer group">
                      <div className="relative flex items-center justify-center">
                        <input 
                          type="checkbox" 
                          checked={ck[task.key]} 
                          onChange={() => toggleCoreTask(ck.id, task.key, ck[task.key])}
                          className="peer sr-only"
                        />
                        <div className="w-5 h-5 border-2 border-white/20 rounded transition-colors peer-checked:bg-primary peer-checked:border-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/50 group-hover:border-white/40"></div>
                        <svg className="absolute w-3.5 h-3.5 text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      </div>
                      <span className={`text-sm transition-colors ${ck[task.key] ? 'text-white/30 line-through decoration-white/30' : 'text-white/80 group-hover:text-white'}`}>
                        {task.label}
                      </span>
                    </label>
                  ))}
                </div>

                <div className="mt-auto">
                  <h4 className="text-[10px] uppercase tracking-widest font-semibold text-white/30 mb-3">Tarefas Extras</h4>
                  
                  {extras.length > 0 ? (
                    <div className="flex flex-col gap-3 mb-4">
                      {extras.map(t => (
                        <div key={t.id} className="flex items-start gap-3 group">
                          <label className="relative flex items-center justify-center mt-0.5 cursor-pointer">
                            <input 
                              type="checkbox" 
                              checked={t.concluida} 
                              onChange={() => toggleExtraTask(ck.id, m.id, t.id)}
                              className="peer sr-only"
                            />
                            <div className="w-5 h-5 border-2 border-white/20 rounded transition-colors peer-checked:bg-primary peer-checked:border-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/50 group-hover:border-white/40"></div>
                            <svg className="absolute w-3.5 h-3.5 text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                          </label>
                          <span className={`text-sm flex-1 break-words transition-colors ${t.concluida ? 'text-white/30 line-through decoration-white/30' : 'text-white/80'}`}>
                            {t.descricao}
                          </span>
                          <button 
                            onClick={() => deleteExtraTask(ck.id, m.id, t.id)}
                            className="p-1 text-white/20 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                            title="Remover"
                          >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-white/30 mb-4 italic">Nenhuma tarefa extra para este dia.</p>
                  )}

                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      className="glass-input flex-1 text-sm py-1.5 px-3" 
                      placeholder="Nova tarefa extra..." 
                      value={newTaskInput[m.id] || ''}
                      onChange={(e) => setNewTaskInput({...newTaskInput, [m.id]: e.target.value})}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addExtraTask(ck.id, m.id);
                        }
                      }}
                    />
                    <button 
                      className="btn-primary py-1.5 px-3" 
                      onClick={() => addExtraTask(ck.id, m.id)}
                      disabled={!(newTaskInput[m.id]?.trim())}
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
