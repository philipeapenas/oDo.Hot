# do.Hot — Constituicao do Projeto

**Nome:** do.Hot
**Missao:** SaaS web (Next.js) para gestao centralizada do funil completo de modelos da Dodo Company. Acompanha cada modelo desde a esteira de preparacao (standby) ate metricas de engajamento, campanhas de trafego e vendas em tempo real.
**Autor:** philipeapenas
**Data de criacao:** 2026-05-17
**Protocolo:** V.L.A.E.G. (Visao, Link, Arquitetura, Estilo, Gatilho)

---

## 1. Stack Tecnica

- **Framework:** Next.js 15 (App Router, React 19)
- **Estilo:** Vanilla CSS (globals.css + CSS Modules onde necessario)
- **Banco de dados:** Supabase (Postgres)
- **Auth:** Supabase Auth (email/senha — single-user escalavel)
- **Deploy:** Vercel (futuro — promover de Localhost/ para Dominio/)
- **Sem dependencias de:** Tailwind, ORM, Redux — estado via React hooks + Supabase realtime

---

## 2. Schema de Dados

### Tabela `modelos`

| Coluna | Tipo | Notas |
|---|---|---|
| `id` | uuid PK | `gen_random_uuid()` |
| `nome` | text NOT NULL | Nome da modelo |
| `categoria` | text NOT NULL | CHECK ('Black', 'Branca') |
| `nicho` | text NOT NULL | Arquetipo/vertical |
| `status` | text NOT NULL DEFAULT 'standby' | CHECK ('standby', 'ativa', 'pausada') |
| `link_plataformas` | text NULL | URLs do acervo de midias |
| `instagram` | text NULL | @ do perfil |
| `qtd_midias` | int DEFAULT 0 | Determina canal (organico vs pago) |
| `potencial_tracao` | int NULL | CHECK 1-5 |
| `infra_celular` | bool DEFAULT false | |
| `infra_chip` | bool DEFAULT false | |
| `infra_4g` | bool DEFAULT false | |
| `infra_email` | bool DEFAULT false | |
| `infra_insta` | bool DEFAULT false | |
| `infra_face` | bool DEFAULT false | |
| `data_lancamento` | date NULL | Previsao de saida do standby |
| `investimento_bruto` | numeric(10,2) DEFAULT 0 | |
| `receita_bruta` | numeric(10,2) DEFAULT 0 | |
| `cliques_bot` | int DEFAULT 0 | |
| `cliques_checkout` | int DEFAULT 0 | |
| `vendas` | int DEFAULT 0 | |
| `gargalo_atual` | text DEFAULT 'Nenhum' | |
| `created_at` | timestamptz DEFAULT now() | |
| `updated_at` | timestamptz DEFAULT now() | Trigger atualiza em UPDATE |

### Tabela `campanhas`

| Coluna | Tipo | Notas |
|---|---|---|
| `id` | uuid PK | |
| `modelo_id` | uuid FK -> modelos(id) ON DELETE CASCADE | |
| `canal` | text NOT NULL | 'Meta Ads', 'TikTok', 'Google', etc. |
| `verba` | numeric(10,2) NOT NULL | |
| `periodo_inicio` | date NULL | |
| `periodo_fim` | date NULL | |
| `objetivo` | text NULL | |
| `resultado` | text NULL | |
| `vendas_campanha` | int DEFAULT 0 | CAC = verba / vendas_campanha |
| `created_at` | timestamptz DEFAULT now() | |

### Tabela `checklists`

| Coluna | Tipo | Notas |
|---|---|---|
| `id` | uuid PK | |
| `modelo_id` | uuid FK -> modelos(id) ON DELETE CASCADE | |
| `data` | date NOT NULL DEFAULT CURRENT_DATE | |
| `storytelling` | bool DEFAULT false | |
| `interacoes_ig` | bool DEFAULT false | |
| `previas_canal_free` | bool DEFAULT false | |
| `atualizacao_grupo_vip` | bool DEFAULT false | |
| `notas` | text NULL | |
| `created_at` | timestamptz DEFAULT now() | |

**Constraint:** `UNIQUE(modelo_id, data)` — 1 checklist por modelo por dia.

---

## 3. Campos Calculados (frontend, nunca armazenados)

| Campo | Formula |
|---|---|
| Taxa Conversao Bot | `vendas / cliques_bot * 100` |
| Taxa Conversao Checkout | `vendas / cliques_checkout * 100` |
| Progresso Standby (%) | `count(infra_* == true) / 6 * 100` |
| Falta o que? | Lista de `infra_*` que sao false |
| CAC (por campanha) | `verba / vendas_campanha` |

---

## 4. Invariantes Arquiteturais

1. **Supabase = fonte unica de verdade.** Nenhum estado critico fica em localStorage.
2. **Campos calculados sao derivados no frontend**, nunca armazenados no DB.
3. **Single-table para modelos.** Ativas e Standby vivem na mesma tabela filtradas por `status`.
4. **Promover Standby -> Ativa = `UPDATE status = 'ativa'`.** Sem migracao de dados.
5. **Mobile-first.** Responsive em qualquer viewport.
6. **Timezone explicito.** Timestamps em UTC no DB, conversao para America/Sao_Paulo no frontend.

---

## 5. Regras de Codigo (R-CODE)

### R-CODE-1: Server Components por padrao
Paginas usam Server Components (fetch direto do Supabase). Client Components apenas para interatividade (modals, forms, toggles).

### R-CODE-2: Sem estado global
Estado gerenciado por pagina via `useState`/`useReducer`. Sem Redux, Zustand ou Context API desnecessarios.

### R-CODE-3: Mutations via Server Actions
INSERT/UPDATE/DELETE via Next.js Server Actions com `revalidatePath()` para refresh automatico.

### R-CODE-4: Auth obrigatoria em todas as rotas
Middleware do Next.js valida sessao Supabase. Sem auth = redirect para `/login`.

---

## 6. Navegacao (Rotas)

| Rota | Tela | Descricao |
|---|---|---|
| `/` | Dashboard | KPIs, top performers, gargalos, proximas standby |
| `/ativas` | Modelos Ativas | CRUD de modelos ativas + metricas |
| `/standby` | Esteira Standby | CRUD de standby + checklist infra + promover |
| `/campanhas` | Campanhas | CRUD de campanhas por modelo + CAC |
| `/checklists` | Checklists | Checklists diarios por modelo ativa |
| `/login` | Login | Email/senha via Supabase Auth |

---

## 7. Design System

- **Tema:** Dark mode premium (glassmorphism sutil)
- **Paleta:** Roxo #7C3AED (primaria) + Amarelo #FBBF24 (destaque) + Cinzas neutros
- **Font:** Inter (Google Fonts)
- **Bordas:** 12px radius
- **Status:** 🟢 Ativa (#10B981) | 🟡 Standby (#FBBF24) | 🔴 Gargalo (#EF4444) | 🔵 Pausada (#3B82F6)

---

## 8. Log de Manutencao

> Cada entrada: data + descoberta + acao tomada + arquivo(s) afetado(s).

- **2026-05-17:** Projeto inicializado via protocolo VLAEG. Constituicao criada.
