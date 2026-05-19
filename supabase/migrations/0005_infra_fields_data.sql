-- do.Hot — Migration: 0005_infra_fields_data.sql
-- Adiciona campos de dados textuais para o checklist de infraestrutura
-- e garante que o booleano 'infra_vitrine' exista.

ALTER TABLE modelos ADD COLUMN IF NOT EXISTS infra_vitrine BOOLEAN DEFAULT FALSE;

ALTER TABLE modelos ADD COLUMN IF NOT EXISTS link_drive TEXT;
ALTER TABLE modelos ADD COLUMN IF NOT EXISTS info_celular TEXT;
ALTER TABLE modelos ADD COLUMN IF NOT EXISTS numero_chip TEXT;
ALTER TABLE modelos ADD COLUMN IF NOT EXISTS email_oficial TEXT;
ALTER TABLE modelos ADD COLUMN IF NOT EXISTS link_facebook TEXT;
ALTER TABLE modelos ADD COLUMN IF NOT EXISTS link_vitrine TEXT;
