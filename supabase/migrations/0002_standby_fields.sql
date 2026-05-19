-- do.Hot — Migration: 0002_standby_fields.sql
-- Adiciona campos para a nova aba Standby

-- Campo: checkbox "Midias no Drive"
ALTER TABLE modelos ADD COLUMN IF NOT EXISTS infra_midias_drive BOOLEAN DEFAULT FALSE;

-- Campo: posicao para ordenacao manual
ALTER TABLE modelos ADD COLUMN IF NOT EXISTS ordem INT DEFAULT 0;
