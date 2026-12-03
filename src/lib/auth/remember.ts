export const REMEMBER_COOKIE = "ai360-remember";

type Options = { maxAge?: number; expires?: Date; [key: string]: unknown };

/** Sem "manter conectado", os cookies de sessão expiram ao fechar o navegador. */
export function applyRemember<T extends Options>(options: T, remember: boolean): T {
  // maxAge 0 é um pedido de exclusão do cookie: precisa ser preservado.
  if (remember || options.maxAge === 0) return options;
  const copy = { ...options };
  delete copy.maxAge;
  delete copy.expires;
  return copy;
}
