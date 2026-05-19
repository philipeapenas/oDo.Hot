'use server';
import { createServerSupabase } from '@/lib/supabase-server';
import { revalidatePath } from 'next/cache';

// ===== MODELOS =====

export async function getModelos(status) {
  const supabase = await createServerSupabase();
  let query = supabase.from('modelos').select('*').order('created_at', { ascending: false });
  if (status) query = query.eq('status', status);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function createModelo(formData) {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();

  const modelo = {
    nome: formData.get('nome'),
    categoria: formData.get('categoria'),
    nicho: formData.get('nicho'),
    status: formData.get('status') || 'standby',
    link_plataformas: formData.get('link_plataformas') || null,
    instagram: formData.get('instagram') || null,
    qtd_midias: parseInt(formData.get('qtd_midias')) || 0,
    potencial_tracao: parseInt(formData.get('potencial_tracao')) || null,
    investimento_bruto: parseFloat(formData.get('investimento_bruto')) || 0,
    receita_bruta: parseFloat(formData.get('receita_bruta')) || 0,
    cliques_bot: parseInt(formData.get('cliques_bot')) || 0,
    cliques_checkout: parseInt(formData.get('cliques_checkout')) || 0,
    vendas: parseInt(formData.get('vendas')) || 0,
    gargalo_atual: formData.get('gargalo_atual') || 'Nenhum',
    user_id: user?.id,
  };

  const { error } = await supabase.from('modelos').insert(modelo);
  if (error) throw error;
  revalidatePath('/');
  revalidatePath('/ativas');
  revalidatePath('/standby');
}

export async function updateModelo(id, updates) {
  const supabase = await createServerSupabase();
  const { error } = await supabase.from('modelos').update(updates).eq('id', id);
  if (error) throw error;
  revalidatePath('/');
  revalidatePath('/ativas');
  revalidatePath('/standby');
}

export async function deleteModelo(id) {
  const supabase = await createServerSupabase();
  const { error } = await supabase.from('modelos').delete().eq('id', id);
  if (error) throw error;
  revalidatePath('/');
  revalidatePath('/ativas');
  revalidatePath('/standby');
}

export async function promoverModelo(id) {
  return updateModelo(id, { status: 'ativa' });
}

// ===== CAMPANHAS =====

export async function getCampanhas(modeloId) {
  const supabase = await createServerSupabase();
  let query = supabase.from('campanhas').select('*, modelos(nome)').order('created_at', { ascending: false });
  if (modeloId) query = query.eq('modelo_id', modeloId);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function createCampanha(formData) {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();

  const campanha = {
    modelo_id: formData.get('modelo_id'),
    canal: formData.get('canal'),
    verba: parseFloat(formData.get('verba')),
    periodo_inicio: formData.get('periodo_inicio') || null,
    periodo_fim: formData.get('periodo_fim') || null,
    objetivo: formData.get('objetivo') || null,
    resultado: formData.get('resultado') || null,
    vendas_campanha: parseInt(formData.get('vendas_campanha')) || 0,
    user_id: user?.id,
  };

  const { error } = await supabase.from('campanhas').insert(campanha);
  if (error) throw error;
  revalidatePath('/campanhas');
  revalidatePath('/');
}

export async function deleteCampanha(id) {
  const supabase = await createServerSupabase();
  const { error } = await supabase.from('campanhas').delete().eq('id', id);
  if (error) throw error;
  revalidatePath('/campanhas');
}

// ===== CHECKLISTS =====

export async function getChecklists(modeloId, data) {
  const supabase = await createServerSupabase();
  let query = supabase.from('checklists').select('*, modelos(nome)').order('data', { ascending: false });
  if (modeloId) query = query.eq('modelo_id', modeloId);
  if (data) query = query.eq('data', data);
  const { data: result, error } = await query;
  if (error) throw error;
  return result || [];
}

export async function upsertChecklist(formData) {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();

  const checklist = {
    modelo_id: formData.get('modelo_id'),
    data: formData.get('data') || new Date().toISOString().split('T')[0],
    storytelling: formData.get('storytelling') === 'on',
    interacoes_ig: formData.get('interacoes_ig') === 'on',
    previas_canal_free: formData.get('previas_canal_free') === 'on',
    atualizacao_grupo_vip: formData.get('atualizacao_grupo_vip') === 'on',
    notas: formData.get('notas') || null,
    user_id: user?.id,
  };

  const { error } = await supabase.from('checklists').upsert(checklist, { onConflict: 'modelo_id,data' });
  if (error) throw error;
  revalidatePath('/checklists');
}
