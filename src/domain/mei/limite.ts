export type StatusLimite = 'ok' | 'atencao' | 'tolerancia' | 'acima20';

/**
 * Limite de faturamento do MEI no ano, em centavos.
 * No ano de abertura é proporcional, e o mês incompleto conta inteiro.
 * @param dataAbertura 'YYYY-MM-DD'
 */
export function limiteDoAno(ano: number, dataAbertura: string, limiteAnualCent: number): number {
  const [anoAbertura, mesAbertura] = dataAbertura.split('-').map(Number);
  if (ano < anoAbertura) {
    return 0;
  }
  if (ano > anoAbertura) {
    return limiteAnualCent;
  }
  const mesesAtivos = 12 - (mesAbertura - 1);
  return Math.round((limiteAnualCent * mesesAtivos) / 12);
}

export function status(faturadoCent: number, limiteCent: number): StatusLimite {
  // Compara em inteiros: calcular a porcentagem erraria bem em cima de 80%, 100% e 120%.
  const faturado = faturadoCent * 100;
  if (faturado > limiteCent * 120) return 'acima20';
  if (faturado > limiteCent * 100) return 'tolerancia';
  if (faturado > limiteCent * 80) return 'atencao';
  return 'ok';
}

/** Quanto será vendido no ano se o ritmo atual continuar, em centavos. */
export function projecaoAnual(
  faturadoCent: number,
  mesesDecorridos: number,
  mesesAtivos: number,
): number {
  if (mesesDecorridos <= 0) {
    return 0;
  }
  return Math.round((faturadoCent * mesesAtivos) / mesesDecorridos);
}
