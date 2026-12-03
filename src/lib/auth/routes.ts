export const PRIVATE_PREFIXES = [
  "/inicio", "/simuladores", "/exploracao", "/laboratorio", "/desafios",
  "/progresso", "/favoritos", "/conta", "/sem-acesso", "/auth/redefinir",
] as const;

export const isPrivatePath = (path: string) =>
  PRIVATE_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));
