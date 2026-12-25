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

export type Tecla = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | ',' | 'apagar';

const MAXIMO_DE_REAIS = 6; // algarismos antes da vírgula: até 999.999,99

/** Novo texto do valor depois de tocar numa tecla. Toques que não cabem são ignorados. */
export function digitar(texto: string, tecla: Tecla): string {
  if (tecla === 'apagar') {
    // "0," veio de um toque só na vírgula, então sai de uma vez.
    return texto === '0,' ? '' : texto.slice(0, -1);
  }
  const [reais, centavos] = texto.split(',');
  if (tecla === ',') {
    return centavos === undefined ? `${reais || '0'},` : texto;
  }
  if (centavos !== undefined) {
    return centavos.length < 2 ? texto + tecla : texto;
  }
  if (reais === '0') {
    return tecla;
  }
  return reais.length < MAXIMO_DE_REAIS ? texto + tecla : texto;
}

/** Valor enquanto é digitado: "" → "R$ 0", "1234,5" → "R$ 1.234,5" */
export function formatarDigitado(texto: string): string {
  const [reais, centavos] = texto.split(',');
  const comPontos = (reais || '0').replace(/\B(?=(\d{3})+$)/g, '.');
  return `R$ ${comPontos}${centavos === undefined ? '' : `,${centavos}`}`;
}
