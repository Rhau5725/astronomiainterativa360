export type AccessState = "granted" | "denied" | "unavailable";

type RpcClient = {
  rpc: (fn: "has_active_access") => PromiseLike<{ data: unknown; error: unknown }>;
};

/** Falha fechada: somente um `true` explícito vindo do banco libera o acesso. */
export async function checkAccess(client: RpcClient): Promise<AccessState> {
  try {
    const { data, error } = await client.rpc("has_active_access");
    if (error) return "unavailable";
    return data === true ? "granted" : "denied";
  } catch {
    return "unavailable";
  }
}
