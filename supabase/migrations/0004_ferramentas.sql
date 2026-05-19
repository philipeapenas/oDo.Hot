-- do.Hot — Central de Modelos
-- Migration: 0004_ferramentas.sql
-- Criado em: 2026-05-17
-- Tabela para armazenar links/ferramentas da operacao

CREATE TABLE IF NOT EXISTS ferramentas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  descricao TEXT,
  link TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS desabilitado (service_role key)
ALTER TABLE ferramentas DISABLE ROW LEVEL SECURITY;
