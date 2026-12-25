import type { Alteracao } from '@/data/historico';
import { formatarReais } from '@/utils/dinheiro';

import { formas } from './formas';

export type Mudanca = { antes: string; depois: string };

/** O que mudou numa correção, pronto para mostrar. Só entra o que ficou diferente. */
export function mudancas({ antes, depois }: Pick<Alteracao, 'antes' | 'depois'>): Mudanca[] {
  const campos: Mudanca[] = [
    { antes: formatarReais(antes.valorCent), depois: formatarReais(depois.valorCent) },
    { antes: formas[antes.forma].nome, depois: formas[depois.forma].nome },
    { antes: antes.hora ?? '', depois: depois.hora ?? '' },
  ];
  return campos.filter((campo) => campo.antes !== campo.depois);
}

export type AlteracoesDaVenda = { vendaId: string; alteracoes: Alteracao[] };

/** Junta por dia e, em cada dia, por venda. Mantém a ordem em que vieram. */
export function agruparPorDiaEVenda(alteracoes: readonly Alteracao[]) {
  const dias: { dia: string; data: AlteracoesDaVenda[] }[] = [];
  for (const alteracao of alteracoes) {
    const dia = alteracao.feitoEm.slice(0, 10);
    let grupo = dias.at(-1);
    if (grupo?.dia !== dia) {
      grupo = { dia, data: [] };
      dias.push(grupo);
    }
    const daVenda = grupo.data.find(({ vendaId }) => vendaId === alteracao.vendaId);
    if (daVenda) {
      daVenda.alteracoes.push(alteracao);
    } else {
      grupo.data.push({ vendaId: alteracao.vendaId, alteracoes: [alteracao] });
    }
  }
  return dias;
}
