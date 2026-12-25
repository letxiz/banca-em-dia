import { diaDaSemana, somarDias } from './datas';

export type TipoPeriodo = 'semana' | 'mes';

export type Intervalo = { inicio: string; fim: string };

/**
 * Do começo da semana (segunda) ou do mês até hoje, e o mesmo trecho do período anterior.
 * Comparar com a semana ou o mês passado inteiro faria o período atual parecer sempre pior.
 */
export function periodoAte(tipo: TipoPeriodo, hoje: string): { atual: Intervalo; anterior: Intervalo } {
  if (tipo === 'semana') {
    const inicio = somarDias(hoje, -((diaDaSemana(hoje) + 6) % 7));
    return {
      atual: { inicio, fim: hoje },
      anterior: { inicio: somarDias(inicio, -7), fim: somarDias(hoje, -7) },
    };
  }
  const inicio = `${hoje.slice(0, 8)}01`;
  const ultimoDiaAnterior = somarDias(inicio, -1);
  const mesAnterior = ultimoDiaAnterior.slice(0, 8);
  // Dia 31 comparado com um mês de 30 dias vai só até o dia 30.
  const mesmoDia = mesAnterior + hoje.slice(8);
  return {
    atual: { inicio, fim: hoje },
    anterior: {
      inicio: `${mesAnterior}01`,
      fim: mesmoDia < ultimoDiaAnterior ? mesmoDia : ultimoDiaAnterior,
    },
  };
}

/** Quantos dias há de uma data à outra, contando as duas. */
export function contarDias(inicio: string, fim: string): number {
  const emDias = (data: string) => {
    const [ano, mes, dia] = data.split('-').map(Number);
    // Aqui o UTC serve só para contar: nele todo dia tem 24 horas, sem horário de verão.
    return Date.UTC(ano, mes - 1, dia) / 86_400_000;
  };
  return emDias(fim) - emDias(inicio) + 1;
}
