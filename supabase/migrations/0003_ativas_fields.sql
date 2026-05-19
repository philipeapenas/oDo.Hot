-- do.Hot — Migration: 0003_ativas_fields.sql
-- Adiciona campos exclusivos de modelos ativas

-- Celular usado pela modelo (texto, ex: "iPhone 13")
ALTER TABLE modelos ADD COLUMN IF NOT EXISTS celular_texto TEXT;

-- Numero do chip (texto, ex: "11999998888")
ALTER TABLE modelos ADD COLUMN IF NOT EXISTS numero TEXT;

-- Email da conta (texto)
ALTER TABLE modelos ADD COLUMN IF NOT EXISTS email_texto TEXT;

-- Status do Instagram (ativo/inativo)
ALTER TABLE modelos ADD COLUMN IF NOT EXISTS status_ig BOOLEAN DEFAULT TRUE;

-- Link do Google Drive
ALTER TABLE modelos ADD COLUMN IF NOT EXISTS link_drive TEXT;
