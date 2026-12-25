import { limiteDoAno } from '@/domain/mei';

import { lerConfig, type Atividade } from './config';
import type { Banco } from './db';
import { regraDoAno } from './regras';

export type DadosDoMei = {
  ligado: boolean;
  dataAbertura: string | null;
  atividade: Atividade;
  /** Do ano atual ou, se a abertura ainda vai acontecer, do ano dela. */
  valores: {
    ano: number;
    /** Diferente de `ano` quando os valores novos ainda não estão no app. */
    anoDaRegra: number;
    dasCent: number;
    limiteCent: number;
  } | null;
};

export async function dadosDoMei(db: Banco, hoje: string): Promise<DadosDoMei> {
  const { modo_mei, data_abertura, atividade = 'comercio' } = await lerConfig(db);
  const dados = { ligado: modo_mei === '1', dataAbertura: data_abertura ?? null, atividade };
  if (!data_abertura) {
    return { ...dados, valores: null };
  }
  const ano = Math.max(Number(hoje.slice(0, 4)), Number(data_abertura.slice(0, 4)));
  const regra = await regraDoAno(db, ano);
  return {
    ...dados,
    valores: regra && {
      ano,
      anoDaRegra: regra.ano,
      dasCent: regra.dasCent[atividade],
      limiteCent: limiteDoAno(ano, data_abertura, regra.limiteAnualCent),
    },
  };
}
