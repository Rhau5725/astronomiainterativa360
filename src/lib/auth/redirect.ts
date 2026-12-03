export const DEFAULT_AFTER_LOGIN = "/inicio";

/** Aceita apenas caminhos internos, para impedir redirecionamento a outros sites. */
export function safeNext(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/")) return DEFAULT_AFTER_LOGIN;
  if (value.startsWith("//") || value.includes("\\") || /[\u0000-\u001f]/.test(value)) return DEFAULT_AFTER_LOGIN;
  return value;
}
