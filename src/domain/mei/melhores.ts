import { diaDaSemana } from '@/utils/datas';

/** Só o necessário para as contas. Vendas apagadas não devem entrar na lista. */
export type VendaParaResumo = {
  data: string; // 'YYYY-MM-DD'
  hora: string | null; // 'HH:MM', ou `null` se não é conhecida
  valorCent: number;
};

export type MelhorHorario = { hora: number; totalCent: number };
export type MelhorDia = { diaSemana: number; totalCent: number };

/** Soma das vendas em cada hora do dia: a posição 19 é o total das 19:00 às 19:59. */
export function somaPorHora(vendas: readonly VendaParaResumo[]): number[] {
  const somas = new Array<number>(24).fill(0);
  for (const { hora, valorCent } of vendas) {
    if (hora !== null) {
      somas[Number(hora.slice(0, 2))] += valorCent;
    }
  }
  return somas;
}

/** Soma das vendas em cada dia da semana (posição 0 = domingo). */
export function somaPorDiaDaSemana(vendas: readonly VendaParaResumo[]): number[] {
  const somas = new Array<number>(7).fill(0);
  for (const { data, valorCent } of vendas) {
    somas[diaDaSemana(data)] += valorCent;
  }
  return somas;
}

/** Hora cheia (0 a 23) com a maior soma de vendas. No empate, a mais cedo. */
export function melhorHorario(vendas: readonly VendaParaResumo[]): MelhorHorario | null {
  const maior = maiorPosicao(somaPorHora(vendas));
  return maior && { hora: maior.posicao, totalCent: maior.totalCent };
}

/** Dia da semana (0 = domingo) com a maior soma de vendas. No empate, o primeiro da semana. */
export function melhorDia(vendas: readonly VendaParaResumo[]): MelhorDia | null {
  const maior = maiorPosicao(somaPorDiaDaSemana(vendas));
  return maior && { diaSemana: maior.posicao, totalCent: maior.totalCent };
}

function maiorPosicao(somas: readonly number[]) {
  const totalCent = Math.max(...somas);
  return totalCent > 0 ? { posicao: somas.indexOf(totalCent), totalCent } : null;
}
