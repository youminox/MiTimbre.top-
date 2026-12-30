-- MiTimbre.top Supabase schema (project: ehwjvuhbimqakvzqbvvg)
-- Matches sibling Mi*.top tables 1-to-1 for charlielingan.com/es/admin & cl_admin_click_counts()

create table if not exists public.mitimbre_chat_config (
  id text primary key default 'default',
  is_enabled boolean not null default true,
  ai_model text not null default 'gpt-4o-mini',
  temperature numeric not null default 0.4,
  welcome_message text not null default '¡Hola! Soy el asesor técnico de MiTimbre.top. Cuéntame si instalas en casa, departamento o oficina, si ya tienes cables (8–24V o 2 hilos) y si prefieres almacenamiento local sin cuota mensual, y te recomiendo el timbre o videoportero exacto en Amazon.',
  custom_instructions text not null default 'Eres el especialista técnico en timbres inteligentes, videoporteros de 2 hilos, mirillas digitales, timbres inalámbricos RF/cinéticos, intercomunicadores y transformadores 8–24V de MiTimbre.top. Responde siempre en español claro y conciso. Prioriza modelos reales vendidos en Amazon (Ring, Eufy, TP-Link Tapo, Ezviz, Google Nest, Reolink, Aqara, Fermax, Tegui/BTicino, Nuki Opener, AVANTEK, Honeywell Home, TeckNet, Hosmart, Grandstream). Incluye siempre advertencias eléctricas de seguridad al hablar de 110V/230V.',
  updated_at timestamptz not null default now()
);

insert into public.mitimbre_chat_config (id)
values ('default')
on conflict (id) do nothing;

create table if not exists public.mitimbre_chat_sessions (
  id uuid primary key default gen_random_uuid(),
  visitor_id text,
  page_url text,
  user_agent text,
  first_user_message text,
  last_user_message text,
  messages_count integer not null default 0,
  clicks_count integer not null default 0,
  prompt_tokens integer not null default 0,
  completion_tokens integer not null default 0,
  total_tokens integer not null default 0,
  estimated_cost_usd numeric not null default 0,
  model_used text not null default 'gpt-4o-mini',
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now()
);

create table if not exists public.mitimbre_chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references public.mitimbre_chat_sessions(id) on delete cascade,
  role text,
  content text,
  suggested_options jsonb,
  model text,
  prompt_tokens integer not null default 0,
  completion_tokens integer not null default 0,
  total_tokens integer not null default 0,
  cost_usd numeric not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.mitimbre_chat_clicks (
  id uuid primary key default gen_random_uuid(),
  session_id uuid,
  visitor_id text,
  article_slug text,
  article_title text,
  category text default 'amazon',
  target_url text,
  page_url text,
  created_at timestamptz not null default now()
);

create index if not exists idx_mitimbre_clicks_created_at on public.mitimbre_chat_clicks (created_at desc);
create index if not exists idx_mitimbre_clicks_category on public.mitimbre_chat_clicks (category);
create index if not exists idx_mitimbre_sessions_last_msg on public.mitimbre_chat_sessions (last_message_at desc);

alter table public.mitimbre_chat_config enable row level security;
alter table public.mitimbre_chat_sessions enable row level security;
alter table public.mitimbre_chat_messages enable row level security;
alter table public.mitimbre_chat_clicks enable row level security;

insert into public.amazon_domain_click_tables (domain, section_id, click_table)
values ('mitimbre.top', 'mitimbre', 'mitimbre_chat_clicks')
on conflict do nothing;

-- Registers sitemap in the existing single master daily indexer (charlielingan-auto-indexer-150)
-- DO NOT create a separate pg_cron job for this domain.
insert into public.indexing_domains (domain, sitemap_url, canonical_origin, is_active, is_amazon)
values ('mitimbre.top', 'https://mitimbre.top/sitemap-index.xml', 'https://mitimbre.top', true, true)
on conflict do nothing;
