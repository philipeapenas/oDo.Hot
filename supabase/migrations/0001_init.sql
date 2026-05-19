-- do.Hot — Central de Modelos
-- Migration: 0001_init.sql
-- Criado em: 2026-05-17

-- ============================================
-- TABELA: modelos
-- Fonte unica de verdade para ativas e standby
-- ============================================
CREATE TABLE IF NOT EXISTS modelos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  categoria TEXT NOT NULL CHECK (categoria IN ('Black', 'Branca')),
  nicho TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'standby' CHECK (status IN ('standby', 'ativa', 'pausada')),

  -- Campos Standby (infraestrutura)
  link_plataformas TEXT,
  instagram TEXT,
  qtd_midias INT DEFAULT 0,
  potencial_tracao INT CHECK (potencial_tracao BETWEEN 1 AND 5),
  infra_celular BOOLEAN DEFAULT FALSE,
  infra_chip BOOLEAN DEFAULT FALSE,
  infra_4g BOOLEAN DEFAULT FALSE,
  infra_email BOOLEAN DEFAULT FALSE,
  infra_insta BOOLEAN DEFAULT FALSE,
  infra_face BOOLEAN DEFAULT FALSE,
  data_lancamento DATE,

  -- Campos Ativa (metricas financeiras)
  investimento_bruto NUMERIC(10,2) DEFAULT 0,
  receita_bruta NUMERIC(10,2) DEFAULT 0,
  cliques_bot INT DEFAULT 0,
  cliques_checkout INT DEFAULT 0,
  vendas INT DEFAULT 0,
  gargalo_atual TEXT DEFAULT 'Nenhum',

  -- Metadata
  user_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER modelos_updated_at
  BEFORE UPDATE ON modelos
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ============================================
-- TABELA: campanhas
-- Vinculadas a modelos, com CAC calculado
-- ============================================
CREATE TABLE IF NOT EXISTS campanhas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  modelo_id UUID NOT NULL REFERENCES modelos(id) ON DELETE CASCADE,
  canal TEXT NOT NULL,
  verba NUMERIC(10,2) NOT NULL,
  periodo_inicio DATE,
  periodo_fim DATE,
  objetivo TEXT,
  resultado TEXT,
  vendas_campanha INT DEFAULT 0,
  user_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TABELA: checklists
-- 1 checklist por modelo por dia
-- ============================================
CREATE TABLE IF NOT EXISTS checklists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  modelo_id UUID NOT NULL REFERENCES modelos(id) ON DELETE CASCADE,
  data DATE NOT NULL DEFAULT CURRENT_DATE,
  storytelling BOOLEAN DEFAULT FALSE,
  interacoes_ig BOOLEAN DEFAULT FALSE,
  previas_canal_free BOOLEAN DEFAULT FALSE,
  atualizacao_grupo_vip BOOLEAN DEFAULT FALSE,
  notas TEXT,
  user_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(modelo_id, data)
);

-- ============================================
-- INDEXES para performance
-- ============================================
CREATE INDEX idx_modelos_status ON modelos(status);
CREATE INDEX idx_modelos_user ON modelos(user_id);
CREATE INDEX idx_campanhas_modelo ON campanhas(modelo_id);
CREATE INDEX idx_checklists_modelo_data ON checklists(modelo_id, data);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================
ALTER TABLE modelos ENABLE ROW LEVEL SECURITY;
ALTER TABLE campanhas ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklists ENABLE ROW LEVEL SECURITY;

-- Policies: usuarios so veem seus proprios dados
CREATE POLICY "Users can view own modelos"
  ON modelos FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own modelos"
  ON modelos FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own modelos"
  ON modelos FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own modelos"
  ON modelos FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own campanhas"
  ON campanhas FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own campanhas"
  ON campanhas FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own campanhas"
  ON campanhas FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own campanhas"
  ON campanhas FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own checklists"
  ON checklists FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own checklists"
  ON checklists FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own checklists"
  ON checklists FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own checklists"
  ON checklists FOR DELETE
  USING (auth.uid() = user_id);
