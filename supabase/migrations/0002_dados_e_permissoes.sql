-- Etapa 2: perfis, compras, webhooks, progresso, quizzes, conquistas, favoritos, auditoria e permissões.
-- Regra geral: o cliente só lê o que é dele; o que vale nota, acesso ou conquista só é gravado pelo banco/backend.

-- ───────────── Tabelas ─────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text check (char_length(display_name) <= 80),
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.products add column active boolean not null default true;

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  external_id text not null,
  email text not null check (email = lower(trim(email)) and position('@' in email) > 1),
  product_id uuid not null references public.products (id) on delete restrict,
  status text not null check (status in ('pending', 'paid', 'refunded', 'chargeback', 'canceled')),
  amount_cents integer check (amount_cents >= 0),
  currency text not null default 'BRL',
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, external_id)
);
create index purchases_email_idx on public.purchases (email);
create index purchases_status_idx on public.purchases (status, created_at desc);
create index purchases_product_idx on public.purchases (product_id);

alter table public.entitlements add column purchase_id uuid references public.purchases (id) on delete set null;
create index entitlements_purchase_idx on public.entitlements (purchase_id);

create table public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  event_id text not null,
  event_type text,
  status text not null default 'received' check (status in ('received', 'processed', 'ignored', 'failed')),
  payload jsonb not null,
  error text,
  purchase_id uuid references public.purchases (id) on delete set null,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  unique (provider, event_id) -- impede processar o mesmo evento duas vezes
);
create index webhook_events_received_idx on public.webhook_events (received_at desc);
create index webhook_events_purchase_idx on public.webhook_events (purchase_id);

create table public.user_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  tool_slug text not null check (tool_slug in (
    'sistema-solar', 'fases-da-lua', 'eclipses', 'comparador', 'evolucao-estelar', 'gravidade', 'distancias',
    'estacoes', 'rotacao-translacao', 'constelacoes', 'buracos-negros', 'galaxias', 'orbitas')),
  open_count integer not null default 1 check (open_count > 0),
  first_opened_at timestamptz not null default now(),
  last_opened_at timestamptz not null default now(),
  primary key (user_id, tool_slug)
);
create index user_progress_tool_idx on public.user_progress (tool_slug);

create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in (
    'sistema-solar', 'lua', 'eclipses', 'estrelas', 'galaxias', 'buracos-negros', 'constelacoes', 'gravidade', 'fenomenos')),
  difficulty smallint not null check (difficulty between 1 and 3),
  prompt text not null check (char_length(btrim(prompt)) > 0),
  options text[] not null check (cardinality(options) between 2 and 5 and array_position(options, null) is null),
  correct_option smallint not null, -- posição a partir de 0
  explanation text not null check (char_length(btrim(explanation)) > 0),
  source_url text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check (correct_option >= 0 and correct_option < cardinality(options))
);
create unique index quiz_questions_prompt_unique on public.quiz_questions (lower(btrim(prompt)));
create index quiz_questions_category_idx on public.quiz_questions (category, difficulty) where active;

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  category text not null,
  difficulty smallint check (difficulty between 1 and 3),
  question_ids uuid[] not null check (cardinality(question_ids) > 0),
  correct_count integer not null default 0,
  score integer not null default 0,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (id, user_id)
);
create index quiz_attempts_user_idx on public.quiz_attempts (user_id, started_at desc);

create table public.quiz_answers (
  attempt_id uuid not null,
  user_id uuid not null,
  question_id uuid not null references public.quiz_questions (id) on delete restrict,
  selected_option smallint not null,
  is_correct boolean not null,
  answered_at timestamptz not null default now(),
  primary key (attempt_id, question_id), -- uma resposta por questão
  foreign key (attempt_id, user_id) references public.quiz_attempts (id, user_id) on delete cascade
);
create index quiz_answers_user_idx on public.quiz_answers (user_id);
create index quiz_answers_question_idx on public.quiz_answers (question_id);

create table public.achievements (
  slug text primary key,
  name text not null unique,
  position smallint not null unique
);
insert into public.achievements (slug, name, position) values
  ('primeiro-passo', 'Primeiro Passo no Universo', 1),
  ('explorador-sistema-solar', 'Explorador do Sistema Solar', 2),
  ('especialista-lunar', 'Especialista Lunar', 3),
  ('cacador-constelacoes', 'Caçador de Constelações', 4),
  ('explorador-estelar', 'Explorador Estelar', 5),
  ('mestre-eclipses', 'Mestre dos Eclipses', 6),
  ('explorador-cosmos', 'Explorador do Cosmos', 7);

create table public.user_achievements (
  user_id uuid not null references public.profiles (id) on delete cascade,
  achievement_slug text not null references public.achievements (slug) on delete restrict,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, achievement_slug)
);
create index user_achievements_slug_idx on public.user_achievements (achievement_slug);

create table public.favorites (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('simulator', 'constellation', 'object', 'content')),
  item_slug text not null check (item_slug ~ '^[a-z0-9-]{2,60}$'),
  created_at timestamptz not null default now(),
  primary key (user_id, kind, item_slug)
);

create table public.activity_logs (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles (id) on delete set null,
  action text not null check (action in ('tool_opened', 'quiz_completed', 'access_granted', 'access_revoked')),
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index activity_logs_user_idx on public.activity_logs (user_id, created_at desc);
create index activity_logs_action_idx on public.activity_logs (action, created_at desc);

-- ───────────── Perfil automático ─────────────
create function public.sync_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email) values (new.id, lower(new.email))
  on conflict (id) do update set email = excluded.email;
  return new;
end $$;
create trigger sync_profile after insert or update of email on auth.users
  for each row execute function public.sync_profile();
insert into public.profiles (id, email) select id, lower(email) from auth.users on conflict (id) do nothing;

-- ───────────── Funções ─────────────
create function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
     and public.current_confirmed_email() is not null
$$;

create function public.record_tool_visit(p_slug text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.has_active_access() then raise exception 'sem acesso' using errcode = '42501'; end if;
  insert into public.user_progress (user_id, tool_slug) values (auth.uid(), p_slug)
  on conflict (user_id, tool_slug) do update
    set open_count = public.user_progress.open_count + 1, last_opened_at = now();
  insert into public.activity_logs (user_id, action, details)
  values (auth.uid(), 'tool_opened', jsonb_build_object('tool', p_slug));
end $$;

-- Sorteia as questões no servidor e não envia o gabarito.
create function public.start_quiz(p_category text, p_difficulty smallint default null, p_limit integer default 10)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_ids uuid[]; v_attempt uuid;
begin
  if not public.has_active_access() then raise exception 'sem acesso' using errcode = '42501'; end if;
  select array_agg(q.id) into v_ids from (
    select id from public.quiz_questions
    where active and category = p_category and (p_difficulty is null or difficulty = p_difficulty)
    order by random() limit least(greatest(coalesce(p_limit, 10), 1), 20)
  ) q;
  if v_ids is null then raise exception 'nenhuma questão disponível'; end if;
  insert into public.quiz_attempts (user_id, category, difficulty, question_ids)
  values (auth.uid(), p_category, p_difficulty, v_ids) returning id into v_attempt;
  return jsonb_build_object('attempt_id', v_attempt, 'questions', (
    select jsonb_agg(jsonb_build_object('id', q.id, 'prompt', q.prompt, 'options', q.options, 'difficulty', q.difficulty)
                     order by array_position(v_ids, q.id))
    from public.quiz_questions q where q.id = any (v_ids)));
end $$;

-- Corrige no servidor: o cliente não consegue informar a própria nota.
create function public.answer_quiz_question(p_attempt uuid, p_question uuid, p_selected smallint)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare a public.quiz_attempts; q public.quiz_questions; v_correct boolean; v_done boolean;
begin
  if not public.has_active_access() then raise exception 'sem acesso' using errcode = '42501'; end if;
  select * into a from public.quiz_attempts where id = p_attempt and user_id = auth.uid() for update;
  if not found then raise exception 'tentativa não encontrada'; end if;
  if not (p_question = any (a.question_ids)) then raise exception 'questão fora da tentativa'; end if;
  select * into q from public.quiz_questions where id = p_question;
  if p_selected is null or p_selected < 0 or p_selected >= cardinality(q.options) then
    raise exception 'alternativa inválida';
  end if;
  v_correct := p_selected = q.correct_option;
  insert into public.quiz_answers (attempt_id, user_id, question_id, selected_option, is_correct)
  values (a.id, a.user_id, q.id, p_selected, v_correct);

  v_done := (select count(*) from public.quiz_answers where attempt_id = a.id) = cardinality(a.question_ids);
  update public.quiz_attempts set
    correct_count = correct_count + v_correct::int,
    score = score + case when v_correct then q.difficulty * 10 else 0 end,
    completed_at = case when v_done then now() end
  where id = a.id returning * into a;
  if v_done then
    insert into public.activity_logs (user_id, action, details)
    values (a.user_id, 'quiz_completed', jsonb_build_object('attempt', a.id, 'category', a.category, 'score', a.score));
  end if;
  return jsonb_build_object('correct', v_correct, 'correct_option', q.correct_option, 'explanation', q.explanation,
    'completed', v_done, 'correct_count', a.correct_count, 'score', a.score);
end $$;

create function public.admin_grant_access(p_email text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_email text := lower(trim(p_email));
begin
  if not public.is_admin() then raise exception 'somente administradores' using errcode = '42501'; end if;
  insert into public.entitlements (email, product_id, source)
  select v_email, id, 'manual' from public.products where slug = 'astronomia-360'
  on conflict (email, product_id) do update
    set status = 'active', source = 'manual', purchase_id = null, granted_at = now(), revoked_at = null
    where public.entitlements.status = 'revoked'; -- não altera um acesso que já está ativo
  if found then
    insert into public.activity_logs (user_id, action, details)
    values (auth.uid(), 'access_granted', jsonb_build_object('email', v_email));
  end if;
end $$;

create function public.admin_revoke_access(p_email text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_email text := lower(trim(p_email));
begin
  if not public.is_admin() then raise exception 'somente administradores' using errcode = '42501'; end if;
  update public.entitlements e set status = 'revoked', revoked_at = now()
  from public.products p
  where p.id = e.product_id and p.slug = 'astronomia-360' and e.email = v_email and e.status = 'active';
  if found then
    insert into public.activity_logs (user_id, action, details)
    values (auth.uid(), 'access_revoked', jsonb_build_object('email', v_email));
  end if;
end $$;

-- ───────────── Permissões e RLS ─────────────
alter table public.profiles enable row level security;
alter table public.purchases enable row level security;
alter table public.webhook_events enable row level security;
alter table public.user_progress enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.quiz_answers enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.favorites enable row level security;
alter table public.activity_logs enable row level security;

-- O Supabase concede tudo por padrão: retiramos e liberamos só o necessário.
revoke all on public.profiles, public.purchases, public.webhook_events, public.user_progress, public.quiz_questions,
  public.quiz_attempts, public.quiz_answers, public.achievements, public.user_achievements, public.favorites,
  public.activity_logs from anon, authenticated;

grant select on public.profiles, public.purchases, public.user_progress, public.quiz_questions, public.quiz_attempts,
  public.quiz_answers, public.achievements, public.user_achievements, public.favorites, public.activity_logs to authenticated;
-- o conteúdo bruto do webhook (dados pessoais) não sai do backend
grant select (id, provider, event_id, event_type, status, error, purchase_id, received_at, processed_at)
  on public.webhook_events to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant insert, update on public.quiz_questions to authenticated; -- RLS restringe a administradores
grant insert (kind, item_slug), delete on public.favorites to authenticated;

create policy "le o proprio perfil" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy "edita o proprio nome" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy "le as proprias compras" on public.purchases for select to authenticated
  using (email = public.current_confirmed_email() or public.is_admin());
create policy "admin le autorizacoes" on public.entitlements for select to authenticated using (public.is_admin());
create policy "admin le webhooks" on public.webhook_events for select to authenticated using (public.is_admin());
create policy "le o proprio progresso" on public.user_progress for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
-- alunos recebem questões apenas por start_quiz / answer_quiz_question (sem gabarito antecipado)
create policy "admin le questoes" on public.quiz_questions for select to authenticated using (public.is_admin());
create policy "admin cria questoes" on public.quiz_questions for insert to authenticated with check (public.is_admin());
create policy "admin edita questoes" on public.quiz_questions for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "le as proprias tentativas" on public.quiz_attempts for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy "le as proprias respostas" on public.quiz_answers for select to authenticated using (user_id = auth.uid());
create policy "catalogo de conquistas" on public.achievements for select to authenticated using (true);
create policy "le as proprias conquistas" on public.user_achievements for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy "le os proprios favoritos" on public.favorites for select to authenticated using (user_id = auth.uid());
create policy "salva os proprios favoritos" on public.favorites for insert to authenticated
  with check (user_id = auth.uid() and public.has_active_access());
create policy "remove os proprios favoritos" on public.favorites for delete to authenticated using (user_id = auth.uid());
create policy "le a propria atividade" on public.activity_logs for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

revoke execute on function public.sync_profile(), public.is_admin(), public.record_tool_visit(text),
  public.start_quiz(text, smallint, integer), public.answer_quiz_question(uuid, uuid, smallint),
  public.admin_grant_access(text), public.admin_revoke_access(text) from public, anon, authenticated;
grant execute on function public.is_admin(), public.record_tool_visit(text),
  public.start_quiz(text, smallint, integer), public.answer_quiz_question(uuid, uuid, smallint),
  public.admin_grant_access(text), public.admin_revoke_access(text) to authenticated;
