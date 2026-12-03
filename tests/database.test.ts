import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { ACHIEVEMENTS, TOOLS } from "@/lib/catalog";

// Todas as migrações, em ordem, num Postgres real (WASM) que imita os padrões permissivos do Supabase.
const db = new PGlite();
const ANA = "00000000-0000-0000-0000-00000000000a"; // comprou
const BIA = "00000000-0000-0000-0000-00000000000b"; // não comprou
const ADM = "00000000-0000-0000-0000-0000000000ad";
const ANTIGO = "00000000-0000-0000-0000-0000000000ff"; // conta criada antes da migração 0002

async function as<T = Record<string, unknown>>(uid: string, sql: string, params: unknown[] = [], role = "authenticated") {
  await db.exec(`set role ${role}; set test.uid = '${uid}';`);
  try { return (await db.query<T>(sql, params)).rows; }
  finally { await db.exec("reset role;"); }
}
const root = async <T = Record<string, unknown>>(sql: string) => (await db.query<T>(sql)).rows;

beforeAll(async () => {
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema public, auth to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant execute on functions to anon, authenticated;
  `);
  const [first, ...rest] = readdirSync("supabase/migrations").sort();
  await db.exec(readFileSync(`supabase/migrations/${first}`, "utf8"));
  await db.exec(`insert into auth.users values ('${ANTIGO}','antigo@x.com',now())`);
  for (const file of rest) await db.exec(readFileSync(`supabase/migrations/${file}`, "utf8"));
  await db.exec(`
    insert into auth.users values ('${ANA}','Ana@x.com',now()), ('${BIA}','bia@x.com',now()), ('${ADM}','adm@x.com',now());
    update public.profiles set role = 'admin' where id = '${ADM}';
    insert into public.entitlements (email, product_id) select 'ana@x.com', id from public.products;
    insert into public.quiz_questions (category, difficulty, prompt, options, correct_option, explanation) values
      ('lua', 1, 'Pergunta de teste 1', array['a','b'], 0, 'porque sim'),
      ('lua', 3, 'Pergunta de teste 2', array['a','b'], 1, 'porque sim');
    insert into public.webhook_events (provider, event_id, payload) values ('teste', 'e1', '{"cpf":"x"}');
  `);
});

describe("estrutura", () => {
  it("tem as 13 tabelas, todas com RLS", async () => {
    const rows = await root<{ relname: string; relrowsecurity: boolean }>(
      "select relname, relrowsecurity from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r'");
    expect(rows.map((r) => r.relname).sort()).toEqual(["achievements", "activity_logs", "entitlements", "favorites", "products",
      "profiles", "purchases", "quiz_answers", "quiz_attempts", "quiz_questions", "user_achievements", "user_progress", "webhook_events"]);
    expect(rows.every((r) => r.relrowsecurity)).toBe(true);
  });
  it("cria perfil para contas novas e antigas", async () => {
    expect((await root("select id from public.profiles")).length).toBe(4);
  });
  it("conquistas e ferramentas batem com o aplicativo", async () => {
    const names = await root<{ name: string }>("select name from public.achievements order by position");
    expect(names.map((r) => r.name)).toEqual([...ACHIEVEMENTS]);
    for (const tool of TOOLS) await as(ANA, "select public.record_tool_visit($1)", [tool.slug]);
    await expect(as(ANA, "select public.record_tool_visit('inventada')")).rejects.toThrow(/check constraint/);
  });
  it("recusa evento de webhook repetido e pergunta duplicada", async () => {
    await expect(root("insert into public.webhook_events (provider, event_id, payload) values ('teste','e1','{}')")).rejects.toThrow(/duplicate/);
    await expect(root("insert into public.quiz_questions (category, difficulty, prompt, options, correct_option, explanation) values ('lua',1,' PERGUNTA de teste 1 ',array['a','b'],0,'x')")).rejects.toThrow(/duplicate/);
  });
});

describe("isolamento entre usuários", () => {
  it("ninguém vê dados dos outros", async () => {
    expect(await as(BIA, "select id from public.profiles")).toEqual([{ id: BIA }]);
    for (const t of ["user_progress", "activity_logs", "quiz_questions", "entitlements"])
      expect(await as(BIA, `select * from public.${t}`)).toEqual([]);
  });
  it("não se promove a administrador nem forja resultados", async () => {
    for (const sql of [
      "update public.profiles set role = 'admin'",
      `insert into public.user_achievements values ('${BIA}', 'primeiro-passo')`,
      `insert into public.quiz_attempts (user_id, category, question_ids, score) values ('${BIA}', 'lua', array[gen_random_uuid()], 999)`,
      "insert into public.purchases (provider, external_id, email, product_id, status) select 'a','b','bia@x.com', id, 'paid' from public.products",
      "select payload from public.webhook_events",
      "select public.sync_profile()",
    ]) await expect(as(BIA, sql), sql).rejects.toThrow(/permission denied/);
  });
  it("quem não comprou não usa funções premium", async () => {
    await expect(as(BIA, "select public.record_tool_visit('eclipses')")).rejects.toThrow(/sem acesso/);
    await expect(as(BIA, "select public.start_quiz('lua')")).rejects.toThrow(/sem acesso/);
    await expect(as(BIA, "insert into public.favorites (kind, item_slug) values ('simulator','eclipses')")).rejects.toThrow(/row-level security/);
    await expect(as(BIA, "select public.admin_grant_access('bia@x.com')")).rejects.toThrow(/somente administradores/);
  });
  it("anônimo não executa nada", async () => {
    await expect(as("", "select * from public.profiles", [], "anon")).rejects.toThrow(/permission denied/);
    await expect(as("", "select public.start_quiz('lua')", [], "anon")).rejects.toThrow(/permission denied/);
  });
  it("favoritos pertencem ao dono", async () => {
    await as(ANA, "insert into public.favorites (kind, item_slug) values ('simulator','eclipses')");
    expect(await as(ANA, "select item_slug from public.favorites")).toEqual([{ item_slug: "eclipses" }]);
    expect(await as(BIA, "delete from public.favorites returning *")).toEqual([]);
    expect(await as(ADM, "select * from public.favorites")).toEqual([]);
  });
});

describe("quiz corrigido no servidor", () => {
  type Start = { r: { attempt_id: string; questions: { id: string; prompt: string }[] } };
  it("não entrega gabarito, pontua uma vez e conclui", async () => {
    const [{ r }] = await as<Start>(ANA, "select public.start_quiz('lua') as r");
    expect(JSON.stringify(r)).not.toMatch(/correct|explanation/);
    expect(r.questions).toHaveLength(2);
    const answer = (uid: string, q: string, option: number) =>
      as<{ r: { completed: boolean; score: number } }>(uid, "select public.answer_quiz_question($1,$2,$3::smallint) as r", [r.attempt_id, q, option]);
    const idOf = (n: number) => r.questions.find((q) => q.prompt.endsWith(String(n)))!.id;

    await expect(answer(BIA, idOf(1), 0)).rejects.toThrow(/sem acesso/);
    await expect(answer(ANA, idOf(1), 7)).rejects.toThrow(/inválida/);
    expect((await answer(ANA, idOf(1), 0))[0].r).toMatchObject({ completed: false, score: 10 });
    await expect(answer(ANA, idOf(1), 0)).rejects.toThrow(/duplicate/);
    expect((await answer(ANA, idOf(2), 0))[0].r).toMatchObject({ completed: true, score: 10, correct: false, correct_option: 1 });
  });
});

describe("administração", () => {
  const access = async () => (await as<{ ok: boolean }>(BIA, "select public.has_active_access() as ok"))[0].ok;
  it("libera e revoga com registro de auditoria", async () => {
    await as(ADM, "select public.admin_grant_access(' BIA@x.com ')");
    expect(await access()).toBe(true);
    await as(ADM, "select public.admin_revoke_access('bia@x.com')");
    expect(await access()).toBe(false);
    await as(ADM, "select public.admin_grant_access('bia@x.com')");
    expect(await access()).toBe(true);
    const logs = await as(ADM, "select action from public.activity_logs where action like 'access_%'");
    expect(logs).toHaveLength(3);
  });
  it("lê webhooks sem o conteúdo bruto", async () => {
    expect(await as(ADM, "select event_id from public.webhook_events")).toEqual([{ event_id: "e1" }]);
    await expect(as(ADM, "select payload from public.webhook_events")).rejects.toThrow(/permission denied/);
  });
});
