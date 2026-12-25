import { limiteDoAno, projecaoAnual, status, type StatusLimite } from '@/domain/mei';
import { somarDias } from '@/utils/datas';
import { contarDias, periodoAte, type TipoPeriodo } from '@/utils/periodos';

import { lerConfig } from './config';
import type { Banco } from './db';
import { regraDoAno } from './regras';
import { totaisEntre, vendasEntre, type Totais, type Venda } from './vendas';

export type ResumoDoPeriodo = {
  totais: Totais;
  /** `null` se não houve vendas no mesmo trecho do período anterior. */
  comparacao: { diferencaCent: number; ate: string } | null;
};

export async function resumoDoPeriodo(
  db: Banco,
  tipo: TipoPeriodo,
  hoje: string,
): Promise<ResumoDoPeriodo> {
  const { atual, anterior } = periodoAte(tipo, hoje);
  const totais = await totaisEntre(db, atual.inicio, atual.fim);
  const antes = await totaisEntre(db, anterior.inicio, anterior.fim);
  return {
    totais,
    comparacao:
      antes.quantidade > 0
        ? { diferencaCent: totais.totalCent - antes.totalCent, ate: anterior.fim }
        : null,
  };
}

export type UltimasSemanas = {
  vendas: Venda[];
  totais: Totais;
  /** `null` se nenhuma venda foi anotada no próprio dia. */
  mediaCent: number | null;
};

/**
 * Vendas das últimas 4 semanas, para saber quando ela mais vende. São semanas inteiras para
 * que cada dia da semana apareça 4 vezes: em 30 dias, dois deles apareceriam 5.
 */
export async function ultimasSemanas(db: Banco, hoje: string): Promise<UltimasSemanas> {
  const inicio = somarDias(hoje, -27);
  const vendas = await vendasEntre(db, inicio, hoje);
  const totais = await totaisEntre(db, inicio, hoje);
  // A venda anotada depois pode ser o total de um dia inteiro, e não a compra de uma pessoa.
  const naHora = vendas.filter(({ hora }) => hora !== null);
  const somaCent = naHora.reduce((soma, { valorCent }) => soma + valorCent, 0);
  return {
    vendas,
    totais,
    mediaCent: naHora.length > 0 ? Math.round(somaCent / naHora.length) : null,
  };
}

export type LimiteDoMei = {
  limiteCent: number;
  faturadoCent: number;
  situacao: StatusLimite;
  /** Dia em que o limite será passado, no ritmo atual. `null` se não for neste ano. */
  passaEm: string | null;
  /** Diferente do ano atual quando os valores novos ainda não estão no app. */
  anoDaRegra: number;
};

/** `null` quando não há o que mostrar: modo MEI desligado, sem data de abertura ou antes dela. */
export async function limiteDoMei(db: Banco, hoje: string): Promise<LimiteDoMei | null> {
  const { modo_mei, data_abertura } = await lerConfig(db);
  if (modo_mei !== '1' || !data_abertura || data_abertura > hoje) {
    return null;
  }
  const ano = Number(hoje.slice(0, 4));
  const regra = await regraDoAno(db, ano);
  const limiteCent = regra ? limiteDoAno(ano, data_abertura, regra.limiteAnualCent) : 0;
  if (!regra || limiteCent === 0) {
    return null;
  }
  // O que foi vendido antes de abrir o MEI não entra na conta dele.
  const janeiro = `${ano}-01-01`;
  const inicio = data_abertura > janeiro ? data_abertura : janeiro;
  const { totalCent: faturadoCent } = await totaisEntre(db, inicio, hoje);
  return {
    limiteCent,
    faturadoCent,
    situacao: status(faturadoCent, limiteCent),
    passaEm: diaDePassar(limiteCent - faturadoCent, await ritmoDoAno(db, hoje), hoje),
    anoDaRegra: regra.ano,
  };
}

/** Com menos dias que isso, um único dia bom ou ruim mudaria demais a conta. */
const DIAS_PARA_PROJETAR = 14;

type Ritmo = { primeira: string; totalCent: number; dias: number };

/**
 * Quanto foi vendido e em quantos dias, desde a primeira venda do ano. Contar desde janeiro
 * erraria para quem começou a usar o app depois.
 */
async function ritmoDoAno(db: Banco, hoje: string): Promise<Ritmo | null> {
  const linha = await db.getFirstAsync<{ primeira: string | null }>(
    'SELECT MIN(data) AS primeira FROM venda WHERE apagada = 0 AND data BETWEEN ? AND ?',
    [`${hoje.slice(0, 4)}-01-01`, hoje],
  );
  const primeira = linha?.primeira;
  if (!primeira) {
    return null;
  }
  const dias = contarDias(primeira, hoje);
  if (dias < DIAS_PARA_PROJETAR) {
    return null;
  }
  const { totalCent } = await totaisEntre(db, primeira, hoje);
  return { primeira, totalCent, dias };
}

function diaDePassar(faltaCent: number, ritmo: Ritmo | null, hoje: string): string | null {
  if (ritmo === null || faltaCent < 0) {
    return null;
  }
  const diasAtePassar = Math.floor((faltaCent * ritmo.dias) / ritmo.totalCent) + 1;
  const diasQueRestam = contarDias(hoje, `${hoje.slice(0, 4)}-12-31`) - 1;
  return diasAtePassar <= diasQueRestam ? somarDias(hoje, diasAtePassar) : null;
}

/** Quanto deve ser vendido até o fim do ano, no ritmo atual. */
export async function projecaoDoAno(db: Banco, hoje: string): Promise<number | null> {
  const ritmo = await ritmoDoAno(db, hoje);
  if (ritmo === null) {
    return null;
  }
  // A conta é uma proporção, então dias servem no lugar de meses e são mais exatos.
  const diasNoAno = contarDias(ritmo.primeira, `${hoje.slice(0, 4)}-12-31`);
  return projecaoAnual(ritmo.totalCent, ritmo.dias, diasNoAno);
}
