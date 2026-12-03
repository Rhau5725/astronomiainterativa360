import { describe, expect, it } from "vitest";
import { checkAccess } from "@/lib/auth/access";
import { safeNext } from "@/lib/auth/redirect";
import { applyRemember } from "@/lib/auth/remember";
import { isPrivatePath } from "@/lib/auth/routes";
import { isEmail, passwordProblem } from "@/lib/auth/validation";
import { TOOLS } from "@/lib/catalog";
import { NAV } from "@/lib/nav";
import { existsSync } from "node:fs";

describe("controle de acesso", () => {
  const client = (data: unknown, error: unknown = null) => ({ rpc: async () => ({ data, error }) });

  it("libera apenas com true explícito", async () => {
    expect(await checkAccess(client(true))).toBe("granted");
    for (const value of [false, null, "true", 1, {}]) expect(await checkAccess(client(value))).toBe("denied");
  });
  it("não libera quando o banco falha", async () => {
    expect(await checkAccess(client(true, { message: "x" }))).toBe("unavailable");
    expect(await checkAccess({ rpc: () => Promise.reject(new Error("rede")) })).toBe("unavailable");
  });
  it("protege todas as rotas do menu", () => {
    for (const item of NAV) expect(isPrivatePath(item.href)).toBe(true);
    expect(isPrivatePath("/simuladores/sistema-solar")).toBe(true);
    expect(isPrivatePath("/entrar")).toBe(false);
  });
});

describe("entradas do usuário", () => {
  it("bloqueia redirecionamento externo", () => {
    for (const bad of ["https://mal.com", "//mal.com", "/\\mal.com", "/a\nb", undefined, 5]) expect(safeNext(bad)).toBe("/inicio");
    expect(safeNext("/progresso")).toBe("/progresso");
  });
  it("valida e-mail e senha", () => {
    expect(isEmail("a@b.com")).toBe(true);
    expect(isEmail("a@b")).toBe(false);
    expect(passwordProblem("curta", "curta")).not.toBeNull();
    expect(passwordProblem("segura123", "outra1234")).not.toBeNull();
    expect(passwordProblem("segura123", "segura123")).toBeNull();
  });
  it("transforma em cookie de sessão sem 'manter conectado'", () => {
    expect(applyRemember({ maxAge: 100, path: "/" }, false)).toEqual({ path: "/" });
    expect(applyRemember({ maxAge: 100 }, true)).toEqual({ maxAge: 100 });
    expect(applyRemember({ maxAge: 0 }, false)).toEqual({ maxAge: 0 });
  });
});

describe("catálogo", () => {
  it("só anuncia como disponível o que tem página", () => {
    for (const tool of TOOLS.filter((t) => t.available)) {
      expect(existsSync(`src/app/(app)/${tool.section}/${tool.slug}/page.tsx`), tool.slug).toBe(true);
    }
    expect(new Set(TOOLS.map((t) => t.slug)).size).toBe(TOOLS.length);
  });
});
