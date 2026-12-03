import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";

// Executa a migração em um Postgres real (WASM), com um esquema auth mínimo no lugar do Supabase.
const db = new PGlite();
const ANA = "00000000-0000-0000-0000-00000000000a";
const BIA = "00000000-0000-0000-0000-00000000000b";
const SEM_CONFIRMAR = "00000000-0000-0000-0000-00000000000c";

async function as<T>(role: "authenticated" | "anon", uid: string, sql: string) {
  await db.exec(`set role ${role}; set test.uid = '${uid}';`);
  try { return (await db.query<T>(sql)).rows; }
  finally { await db.exec("reset role;"); }
}
const access = async (uid: string) =>
  (await as<{ ok: boolean }>("authenticated", uid, "select public.has_active_access() as ok"))[0].ok;

beforeAll(async () => {
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema public, auth to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;
  `);
  await db.exec(readFileSync("supabase/migrations/0001_acesso.sql", "utf8"));
  await db.exec(`
    insert into auth.users values ('${ANA}','Ana@x.com',now()), ('${BIA}','bia@x.com',now()), ('${SEM_CONFIRMAR}','caio@x.com',null);
    insert into public.entitlements (email, product_id) select e, id from public.products, unnest(array['ana@x.com','caio@x.com']) e;
  `);
});

describe("migração de acesso (RLS)", () => {
  it("libera quem comprou e confirmou o e-mail", async () => expect(await access(ANA)).toBe(true));
  it("nega quem não comprou", async () => expect(await access(BIA)).toBe(false));
  it("nega e-mail não confirmado", async () => expect(await access(SEM_CONFIRMAR)).toBe(false));
  it("cada usuário lê só a própria autorização", async () => {
    expect(await as("authenticated", ANA, "select email from public.entitlements")).toEqual([{ email: "ana@x.com" }]);
    expect(await as("authenticated", BIA, "select email from public.entitlements")).toEqual([]);
  });
  it("usuário não consegue se autoliberar", async () => {
    await expect(as("authenticated", BIA, "insert into public.entitlements (email, product_id) select 'bia@x.com', id from public.products")).rejects.toThrow(/permission denied/);
    await expect(as("authenticated", ANA, "update public.entitlements set status = 'active'")).rejects.toThrow(/permission denied/);
  });
  it("visitante anônimo não acessa nada", async () => {
    await expect(as("anon", "", "select * from public.entitlements")).rejects.toThrow(/permission denied/);
    await expect(as("anon", "", "select public.has_active_access()")).rejects.toThrow(/permission denied/);
  });
  it("revogação corta o acesso", async () => {
    await db.exec("update public.entitlements set status='revoked', revoked_at=now() where email='ana@x.com'");
    expect(await access(ANA)).toBe(false);
  });
});
