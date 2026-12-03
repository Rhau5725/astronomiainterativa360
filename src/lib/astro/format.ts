export const num = (value: number, digits = 0) => value.toLocaleString("pt-BR", { maximumFractionDigits: digits });
export const sig = (value: number, digits = 3) => value.toLocaleString("pt-BR", { maximumSignificantDigits: digits });
export function scientific(value: number) {
  const exp = Math.floor(Math.log10(value));
  const sup = String(exp).split("").map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(c)]).join("");
  return `${sig(value / 10 ** exp)} × 10${sup}`;
}
