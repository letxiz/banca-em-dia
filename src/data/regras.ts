import type { Atividade } from './config';
import type { Banco } from './db';

export type RegraDoAno = {
  ano: number;
  limiteAnualCent: number;
  dasCent: Record<Atividade, number>;
};

type LinhaRegra = {
  ano: number;
  limite_anual_cent: number;
  das_comercio_cent: number;
  das_servicos_cent: number;
  das_ambos_cent: number;
};

/**
 * Regra do MEI para o ano. Se o ano ainda não tem valores, devolve os do último
 * ano conhecido: compare `ano` com o pedido para avisar que podem ter mudado.
 */
export async function regraDoAno(db: Banco, ano: number): Promise<RegraDoAno | null> {
  const linha = await db.getFirstAsync<LinhaRegra>(
    'SELECT * FROM regra_ano WHERE ano <= ? ORDER BY ano DESC LIMIT 1',
    [ano],
  );
  return (
    linha && {
      ano: linha.ano,
      limiteAnualCent: linha.limite_anual_cent,
      dasCent: {
        comercio: linha.das_comercio_cent,
        servicos: linha.das_servicos_cent,
        ambos: linha.das_ambos_cent,
      },
    }
  );
}
