/** 123456 → "R$ 1.234,56" */
export function formatarReais(centavos: number): string {
  const sinal = centavos < 0 ? '-' : '';
  const absoluto = Math.abs(centavos);
  const reais = String(Math.floor(absoluto / 100)).replace(/\B(?=(\d{3})+$)/g, '.');
  const resto = String(absoluto % 100).padStart(2, '0');
  return `${sinal}R$ ${reais},${resto}`;
}

/**
 * Lê o que foi digitado no teclado do app: "32" → 3200, "32,5" → 3250.
 * Devolve `null` se não for um valor válido. Não passa por número decimal,
 * para não perder centavos no arredondamento.
 */
export function lerReais(texto: string): number | null {
  const partes = /^(\d+)(?:,(\d{0,2}))?$/.exec(texto);
  if (!partes) {
    return null;
  }
  const centavos = Number(partes[1]) * 100 + Number((partes[2] ?? '').padEnd(2, '0'));
  return Number.isSafeInteger(centavos) ? centavos : null;
}
