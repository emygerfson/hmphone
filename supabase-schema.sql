-- =====================================================================
-- HM PHONE — Schema do Banco de Dados e Storage no Supabase
-- Cole e execute este script inteiro no SQL Editor do seu projeto Supabase.
-- =====================================================================

-- 1. Tabela de configurações da loja (registro único id = 1)
create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  whatsapp text not null default '5511999999999',
  offer_title text not null default 'Desconto especial de hoje na HM Phone',
  offer_text text not null default 'A promoção que aparece nos stories do Instagram, direto aqui: chame no WhatsApp e garanta a condição do dia antes que acabe.',
  updated_at timestamptz not null default now()
);

-- 2. Tabela de produtos do catálogo
create table if not exists public.products (
  id text primary key,
  categoria text not null,
  nome text not null,
  detalhe text not null default '',
  selo text not null default 'Novo lacrado',
  preco text not null default '',
  armazenamento text not null default '',
  cor text not null default '',
  bateria text not null default '',
  imagem text not null default '',
  esgotado boolean not null default false,
  oculto boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_sort_idx on public.products (sort_order asc, created_at desc);

-- 3. Leads capturados pelo catálogo público
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  interest text not null default '',
  source text not null default 'site',
  status text not null default 'novo',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists leads_created_idx on public.leads (created_at desc);
create index if not exists leads_phone_idx on public.leads (phone);

-- 4. Vendas registradas pelo administrador
create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  sold_at date not null default current_date,
  category text not null,
  item text not null,
  quantity integer not null default 1 check (quantity > 0),
  unit_price numeric(12,2) not null default 0 check (unit_price >= 0),
  unit_cost numeric(12,2) not null default 0 check (unit_cost >= 0),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists sales_sold_at_idx on public.sales (sold_at desc);

-- 5. Trigger para atualizar updated_at automaticamente
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_store_settings_updated_at on public.store_settings;
create trigger trg_store_settings_updated_at
before update on public.store_settings
for each row execute function public.set_updated_at();

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists trg_leads_updated_at on public.leads;
create trigger trg_leads_updated_at
before update on public.leads
for each row execute function public.set_updated_at();

drop trigger if exists trg_sales_updated_at on public.sales;
create trigger trg_sales_updated_at
before update on public.sales
for each row execute function public.set_updated_at();

-- 6. Habilitar Row Level Security (RLS)
alter table public.store_settings enable row level security;
alter table public.products enable row level security;
alter table public.leads enable row level security;
alter table public.sales enable row level security;

-- Políticas de leitura pública (vitrine)
drop policy if exists "Public read store_settings" on public.store_settings;
create policy "Public read store_settings"
  on public.store_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read visible products" on public.products;
create policy "Public read visible products"
  on public.products for select
  to anon
  using (oculto = false);

drop policy if exists "Authenticated read all products" on public.products;
create policy "Authenticated read all products"
  on public.products for select
  to authenticated
  using (true);

-- Políticas de escrita restritas a administradores autenticados
drop policy if exists "Authenticated write store_settings" on public.store_settings;
create policy "Authenticated write store_settings"
  on public.store_settings for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated write products" on public.products;
create policy "Authenticated write products"
  on public.products for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Public create leads" on public.leads;
create policy "Public create leads"
  on public.leads for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated read leads" on public.leads;
create policy "Authenticated read leads"
  on public.leads for select
  to authenticated
  using (true);

drop policy if exists "Authenticated update leads" on public.leads;
create policy "Authenticated update leads"
  on public.leads for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated delete leads" on public.leads;
create policy "Authenticated delete leads"
  on public.leads for delete
  to authenticated
  using (true);

drop policy if exists "Authenticated manage sales" on public.sales;
create policy "Authenticated manage sales"
  on public.sales for all
  to authenticated
  using (true)
  with check (true);

-- 7. Bucket público de Storage para fotos dos produtos
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read product images" on storage.objects;
create policy "Public read product images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "Authenticated upload product images" on storage.objects;
create policy "Authenticated upload product images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images');

drop policy if exists "Authenticated update product images" on storage.objects;
create policy "Authenticated update product images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images')
  with check (bucket_id = 'product-images');

drop policy if exists "Authenticated delete product images" on storage.objects;
create policy "Authenticated delete product images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images');

-- 6. Dados iniciais (Seed)
insert into public.store_settings (id, whatsapp, offer_title, offer_text)
values (
  1,
  '5511999999999',
  'Desconto especial de hoje na HM Phone',
  'A promoção que aparece nos stories do Instagram, direto aqui: chame no WhatsApp e garanta a condição do dia antes que acabe.'
)
on conflict (id) do nothing;

insert into public.products (id, categoria, nome, detalhe, selo, sort_order)
values
  ('iphone-pro',     'iPhones',     'iPhone linha Pro',               'O topo de linha, novo lacrado com nota fiscal. Consulte cores e armazenamento.', 'Novo lacrado', 1),
  ('iphone-atual',   'iPhones',     'iPhone linha atual',             'O modelo do momento para quem quer sair do antigo sem ir ao Pro.',               'Novo lacrado', 2),
  ('iphone-entrada', 'iPhones',     'iPhone custo-benefício',         'Para o primeiro iPhone ou para presentear, com garantia e procedência.',         'Novo lacrado', 3),
  ('semi-premium',   'Seminovos',   'iPhone seminovo premium',        'Revisado, bateria conferida e procedência conhecida. Estoque gira rápido.',        'Seminovo',     4),
  ('semi-entrada',   'Seminovos',   'iPhone seminovo de entrada',     'O caminho mais em conta para entrar no mundo Apple com segurança.',                'Seminovo',     5),
  ('macbook-air',    'MacBook',     'MacBook Air',                    'Leve para estudar e trabalhar, com a bateria que dura o dia todo.',              'Novo lacrado', 6),
  ('macbook-pro',    'MacBook',     'MacBook Pro',                    'Potência para edição, design e trabalho pesado.',                                'Novo lacrado', 7),
  ('watch-series',   'Apple Watch', 'Apple Watch (linha principal)',  'Saúde, treino e notificações no pulso. Consulte tamanhos e pulseiras.',          'Novo lacrado', 8),
  ('watch-ultra',    'Apple Watch', 'Apple Watch Ultra / SE',         'Do esportivo ao custo-benefício: a loja indica o ideal para você.',              'Novo lacrado', 9),
  ('ipad',           'iPad',        'iPad',                           'Para estudo, trabalho e entretenimento da família inteira.',                     'Novo lacrado', 10),
  ('ipad-air-pro',   'iPad',        'iPad Air / Pro',                 'Tela e desempenho de outro nível para quem cria e produz.',                      'Novo lacrado', 11),
  ('airpods',        'AirPods',     'AirPods',                        'Som sem fio para o dia a dia, direto da caixa lacrada.',                         'Novo lacrado', 12),
  ('airpods-pro',    'AirPods',     'AirPods Pro',                    'Cancelamento de ruído para focar no que importa.',                               'Novo lacrado', 13),
  ('airtag',         'Acessórios',  'AirTag',                         'Encontre chaves, mochila e mala pelo celular.',                                  'Novo lacrado', 14),
  ('acessorios',     'Acessórios',  'Capas, películas e carregadores','Proteção e carga rápida para sair da loja com o kit completo.',                  'Na loja',      15)
on conflict (id) do nothing;
