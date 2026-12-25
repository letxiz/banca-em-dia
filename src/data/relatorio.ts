import type { Intervalo } from '@/utils/periodos';

import type { Banco } from './db';
import { listarHistorico, type Alteracao } from './historico';
import { totaisEntre, vendasEntre, type Totais, type Venda } from './vendas';

/** O que vai para o Excel e o PDF. As listas vão da mais antiga para a mais nova, como no caderno. */
export type Relatorio = Intervalo & {
  vendas: Venda[];
  totais: Totais;
  /** Alterações das vendas do período, mesmo as feitas depois dele. `null` se não foi pedido. */
  historico: Alteracao[] | null;
};

export async function montarRelatorio(
  db: Banco,
  { inicio, fim }: Intervalo,
  comHistorico: boolean,
): Promise<Relatorio> {
  return {
    inicio,
    fim,
    vendas: (await vendasEntre(db, inicio, fim)).reverse(),
    totais: await totaisEntre(db, inicio, fim),
    historico: comHistorico
      ? (await listarHistorico(db, { vendasEntre: { inicio, fim } })).reverse()
      : null,
  };
}
