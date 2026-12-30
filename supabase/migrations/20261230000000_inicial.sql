-- Elite Exclusiva — estrutura inicial
-- Regra geral: o público só LÊ o que está publicado e vigente (garantido por RLS,
-- não pela interface). Só quem está em admin_users escreve.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated, anon;

-- ---------------------------------------------------------------- Equipe
create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  role text not null default 'editor' check (role in ('owner', 'editor')),
  created_at timestamptz not null default now()
);

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()));
$$;

create function private.is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()) and role = 'owner');
$$;

create function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;

-- ---------------------------------------------------------------- Configurações
create table public.store_settings (
  id boolean primary key default true check (id),
  whatsapp text check (whatsapp ~ '^[1-9][0-9]{9,14}$'),
  phone text check (char_length(phone) <= 30),
  email text check (char_length(email) <= 120),
  address text check (char_length(address) <= 240),
  hours text check (char_length(hours) <= 240),
  hero_title text not null check (char_length(hero_title) between 3 and 70),
  hero_text text not null check (char_length(hero_text) between 3 and 220),
  hero_image text not null,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- Categorias
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,60}$'),
  name text not null check (char_length(name) between 2 and 40),
  description text not null default '' check (char_length(description) <= 220),
  image text not null,
  position int not null default 0,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- Produtos
create sequence public.product_code_seq;

create table public.products (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default 'EE-' || lpad(nextval('public.product_code_seq')::text, 4, '0')
    check (char_length(code) between 1 and 30),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,120}$'),
  name text not null check (char_length(name) between 2 and 90),
  description text not null default '' check (char_length(description) <= 2000),
  category_id uuid not null references public.categories (id) on delete restrict,
  price_cents int not null check (price_cents between 1 and 10000000),
  images text[] not null check (cardinality(images) between 1 and 8),
  sizes text[] not null default '{}',
  colors text[] not null default '{}',
  occasions text[] not null default '{}',
  available boolean not null default true,
  is_new boolean not null default false,
  is_popular boolean not null default false,
  active boolean not null default true,
  -- busca sem acento e sem diferença de maiúsculas
  search text generated always as (
    translate(lower(name || ' ' || code || ' ' || description),
      'áàâãäéèêëíìîïóòôõöúùûüçñ', 'aaaaaeeeeiiiiooooouuuucn')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_idx on public.products (category_id);
create index products_listing_idx on public.products (created_at desc) where active;

-- ---------------------------------------------------------------- Promoções
create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 90),
  description text not null default '' check (char_length(description) <= 600),
  image text not null,
  original_price_cents int check (original_price_cents between 1 and 10000000),
  promo_price_cents int check (promo_price_cents between 1 and 10000000),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  category_id uuid references public.categories (id) on delete set null,
  product_id uuid references public.products (id) on delete set null,
  is_main boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at),
  check ((original_price_cents is null) = (promo_price_cents is null)),
  check (promo_price_cents < original_price_cents)
);
create index promotions_window_idx on public.promotions (starts_at, ends_at) where active;
create index promotions_product_idx on public.promotions (product_id);
create index promotions_category_idx on public.promotions (category_id);

-- Só existe um banner principal por vez.
create function private.single_main_promotion() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.is_main then
    update public.promotions set is_main = false where is_main and id <> new.id;
  end if;
  return new;
end $$;
create trigger promotions_single_main after insert or update of is_main on public.promotions
  for each row when (new.is_main) execute function private.single_main_promotion();

-- ---------------------------------------------------------------- Campanhas sazonais
create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  label text not null check (char_length(label) between 2 and 40),
  title text not null check (char_length(title) between 2 and 80),
  description text not null default '' check (char_length(description) <= 300),
  image text not null,
  occasions text[] not null default '{}',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create trigger t_settings before update on public.store_settings for each row execute function private.touch_updated_at();
create trigger t_categories before update on public.categories for each row execute function private.touch_updated_at();
create trigger t_products before update on public.products for each row execute function private.touch_updated_at();
create trigger t_promotions before update on public.promotions for each row execute function private.touch_updated_at();
create trigger t_campaigns before update on public.campaigns for each row execute function private.touch_updated_at();

-- ---------------------------------------------------------------- Vitrine pública
-- Junta o produto à melhor promoção vigente. Quando a promoção vence, o preço volta sozinho.
create view public.catalog with (security_invoker = true) as
select p.id, p.code, p.slug, p.name, p.description, p.price_cents, p.images, p.sizes, p.colors,
  p.occasions, p.available, p.is_new, p.is_popular, p.search, p.created_at, p.updated_at,
  c.slug as category_slug, c.name as category_name,
  o.promo_price_cents, o.ends_at as promo_ends_at,
  coalesce(o.promo_price_cents, p.price_cents) as final_price_cents
from public.products p
join public.categories c on c.id = p.category_id
left join lateral (
  select promo_price_cents, ends_at from public.promotions x
  where x.product_id = p.id and x.active and now() >= x.starts_at and now() < x.ends_at
    and x.promo_price_cents < p.price_cents
  order by x.promo_price_cents limit 1
) o on true
where p.active;

-- ---------------------------------------------------------------- Limite de tentativas
create table public.rate_limits (
  id bigint generated always as identity primary key,
  key text not null,
  created_at timestamptz not null default now()
);
create index rate_limits_key_idx on public.rate_limits (key, created_at);

-- Registra a tentativa e responde se ela ainda está dentro do limite.
create function public.hit_rate_limit(p_key text, p_limit int, p_window_seconds int) returns boolean
language plpgsql set search_path = '' as $$
declare total int;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_key, 0));
  delete from public.rate_limits where created_at < now() - interval '1 day';
  select count(*) into total from public.rate_limits
    where key = p_key and created_at > now() - make_interval(secs => p_window_seconds);
  if total >= p_limit then return false; end if;
  insert into public.rate_limits (key) values (p_key);
  return true;
end $$;

-- ---------------------------------------------------------------- Permissões
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
revoke execute on all functions in schema private from public;
grant execute on function private.is_admin(), private.is_owner() to authenticated, anon;

grant select on public.store_settings, public.categories, public.products, public.promotions,
  public.campaigns, public.catalog to anon, authenticated;
grant insert, update, delete on public.products, public.promotions, public.campaigns to authenticated;
grant update on public.store_settings, public.categories to authenticated;
grant select on public.admin_users to authenticated;
grant usage on sequence public.product_code_seq to authenticated;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on function public.hit_rate_limit(text, int, int) to service_role;

alter table public.admin_users enable row level security;
alter table public.store_settings enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.promotions enable row level security;
alter table public.campaigns enable row level security;
alter table public.rate_limits enable row level security;  -- sem políticas: só o servidor acessa

create policy "ve o proprio cadastro" on public.admin_users for select to authenticated
  using (user_id = (select auth.uid()));

create policy "leitura publica" on public.store_settings for select to anon, authenticated using (true);
create policy "dona edita" on public.store_settings for update to authenticated
  using ((select private.is_owner())) with check ((select private.is_owner()));

create policy "leitura publica" on public.categories for select to anon, authenticated using (true);
create policy "dona edita" on public.categories for update to authenticated
  using ((select private.is_owner())) with check ((select private.is_owner()));

create policy "publico ve ativos" on public.products for select to anon, authenticated
  using (active or (select private.is_admin()));
create policy "equipe cria" on public.products for insert to authenticated with check ((select private.is_admin()));
create policy "equipe edita" on public.products for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "equipe exclui" on public.products for delete to authenticated using ((select private.is_admin()));

create policy "publico ve vigentes" on public.promotions for select to anon, authenticated
  using ((active and now() >= starts_at and now() < ends_at) or (select private.is_admin()));
create policy "equipe cria" on public.promotions for insert to authenticated with check ((select private.is_admin()));
create policy "equipe edita" on public.promotions for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "equipe exclui" on public.promotions for delete to authenticated using ((select private.is_admin()));

create policy "publico ve vigentes" on public.campaigns for select to anon, authenticated
  using ((active and now() >= starts_at and now() < ends_at) or (select private.is_admin()));
create policy "dona cria" on public.campaigns for insert to authenticated with check ((select private.is_owner()));
create policy "dona edita" on public.campaigns for update to authenticated
  using ((select private.is_owner())) with check ((select private.is_owner()));
create policy "dona exclui" on public.campaigns for delete to authenticated using ((select private.is_owner()));

-- ---------------------------------------------------------------- Fotografias
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 3145728, array['image/webp']);

create policy "equipe consulta fotos" on storage.objects for select to authenticated
  using (bucket_id = 'media' and (select private.is_admin()));
create policy "equipe envia fotos" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select private.is_admin()));
create policy "equipe exclui fotos" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select private.is_admin()));

-- ---------------------------------------------------------------- Conteúdo inicial
-- Somente estrutura e textos institucionais. Nenhum produto, preço ou contato é inventado.
-- As fotos "editorial/" são provisórias e trocadas pelo painel.
insert into public.store_settings (hero_title, hero_text, hero_image) values
  ('Feita para ser notada.',
   'Vestidos, biquínis, conjuntos e peças elegantes escolhidos para acompanhar você do dia claro à noite mais esperada.',
   'editorial/hero');

insert into public.categories (slug, name, description, image, position) values
  ('vestidos', 'Vestidos', 'Do vestido leve de todo dia ao longo de festa.', 'editorial/vestidos', 1),
  ('biquinis', 'Biquínis', 'Moda praia para aproveitar o sol com estilo.', 'editorial/biquinis', 2),
  ('conjuntos', 'Conjuntos', 'Duas peças que já nasceram combinando.', 'editorial/conjuntos', 3),
  ('moda-casual', 'Moda casual', 'Conforto bonito para a rotina.', 'editorial/casual', 4),
  ('moda-elegante', 'Moda elegante', 'Peças sofisticadas para ocasiões que pedem mais.', 'editorial/elegante', 5);

insert into public.campaigns (label, title, description, image, occasions, starts_at, ends_at) values
  ('Fim de ano', 'Brilhe em cada ocasião.',
   'Do almoço de Natal à virada: escolha a ocasião e encontre o look para celebrar.',
   'editorial/fim-de-ano',
   array['natal', 'reveillon', 'festas', 'eventos', 'elegante'],
   make_timestamptz(extract(year from now())::int, 11, 1, 0, 0, 0, 'America/Sao_Paulo'),
   make_timestamptz(extract(year from now())::int + 1, 1, 1, 0, 0, 0, 'America/Sao_Paulo'));
