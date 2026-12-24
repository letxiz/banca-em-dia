import { diaDaSemana } from '@/utils/datas';

/** Só o necessário para as contas. Vendas apagadas não devem entrar na lista. */
export type VendaParaResumo = {
  data: string; // 'YYYY-MM-DD'
  hora: string; // 'HH:MM'
  valorCent: number;
};

export type MelhorHorario = { hora: number; totalCent: number };
export type MelhorDia = { diaSemana: number; totalCent: number };

/** Hora cheia (0 a 23) com a maior soma de vendas. No empate, a mais cedo. */
export function melhorHorario(vendas: readonly VendaParaResumo[]): MelhorHorario | null {
  const maior = maiorSoma(vendas, (venda) => Number(venda.hora.slice(0, 2)));
  return maior && { hora: maior.chave, totalCent: maior.totalCent };
}

/** Dia da semana (0 = domingo) com a maior soma de vendas. No empate, o primeiro da semana. */
export function melhorDia(vendas: readonly VendaParaResumo[]): MelhorDia | null {
  const maior = maiorSoma(vendas, (venda) => diaDaSemana(venda.data));
  return maior && { diaSemana: maior.chave, totalCent: maior.totalCent };
}

function maiorSoma(
  vendas: readonly VendaParaResumo[],
  chaveDe: (venda: VendaParaResumo) => number,
): { chave: number; totalCent: number } | null {
  const somas = new Map<number, number>();
  for (const venda of vendas) {
    const chave = chaveDe(venda);
    somas.set(chave, (somas.get(chave) ?? 0) + venda.valorCent);
  }

  let maior: { chave: number; totalCent: number } | null = null;
  for (const [chave, totalCent] of somas) {
    if (
      maior === null ||
      totalCent > maior.totalCent ||
      (totalCent === maior.totalCent && chave < maior.chave)
    ) {
      maior = { chave, totalCent };
    }
  }
  return maior;
}
