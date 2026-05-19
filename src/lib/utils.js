/**
 * Calculos de metricas — nunca armazenados no DB
 */

/** Taxa de conversao do bot (%) */
export function taxaConversaoBot(vendas, cliquesBot) {
  if (!cliquesBot || cliquesBot === 0) return 0;
  return ((vendas / cliquesBot) * 100).toFixed(1);
}

/** Taxa de conversao do checkout (%) */
export function taxaConversaoCheckout(vendas, cliquesCheckout) {
  if (!cliquesCheckout || cliquesCheckout === 0) return 0;
  return ((vendas / cliquesCheckout) * 100).toFixed(1);
}

/** ROI (%) */
export function calcROI(receita, investimento) {
  if (!investimento || investimento === 0) return 0;
  return (((receita - investimento) / investimento) * 100).toFixed(1);
}

/** CAC por campanha */
export function calcCAC(verba, vendasCampanha) {
  if (!vendasCampanha || vendasCampanha === 0) return 0;
  return (verba / vendasCampanha).toFixed(2);
}

/** Itens de infra na ordem definida pelo CEO */
export const INFRA_FIELDS = [
  { key: 'infra_midias_drive', label: 'Midias no Drive', inputKey: 'link_drive', inputLabel: 'Link do Drive (URL)', placeholder: 'https://drive.google.com/...' },
  { key: 'infra_celular', label: 'Celular', inputKey: 'info_celular', inputLabel: 'Detalhes (Aparelho/IMEI)', placeholder: 'Ex: iPhone 11 - Branco' },
  { key: 'infra_chip', label: 'Chip', inputKey: 'numero_chip', inputLabel: 'Número do Chip', placeholder: '(11) 99999-9999' },
  { key: 'infra_4g', label: '4G', skipModal: true },
  { key: 'infra_email', label: 'Email', inputKey: 'email_oficial', inputLabel: 'Email Oficial', placeholder: 'modelo@email.com' },
  { key: 'infra_insta', label: 'Instagram', inputKey: 'instagram', inputLabel: 'Instagram Oficial', placeholder: '@perfil' },
  { key: 'infra_face', label: 'Facebook', inputKey: 'link_facebook', inputLabel: 'Perfil do Facebook (URL)', placeholder: 'https://facebook.com/...' },
  { key: 'infra_vitrine', label: 'Vitrine (URL)', inputKey: 'link_vitrine', inputLabel: 'Link da Vitrine (URL)', placeholder: 'https://...' },
];

/** Progresso do standby (%) — conta quantos dos 7 itens de infra estao true */
export function calcProgresso(modelo) {
  const total = INFRA_FIELDS.length;
  const completos = INFRA_FIELDS.filter(f => modelo[f.key] === true).length;
  return Math.round((completos / total) * 100);
}

/** Retorna lista do que falta na infraestrutura */
export function faltaOQue(modelo) {
  return INFRA_FIELDS
    .filter(f => !modelo[f.key])
    .map(f => f.label);
}

/** Calcula data de lancamento: hoje + 7 dias */
export function calcDataLancamento() {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().split('T')[0];
}

/** Formata valor monetario em BRL */
export function formatBRL(valor) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(valor || 0);
}

/** Formata porcentagem */
export function formatPercent(valor) {
  return `${Number(valor).toFixed(1)}%`;
}

/** Formata data para pt-BR */
export function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('pt-BR');
}
