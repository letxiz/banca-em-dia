// Tudo aqui usa o fuso do aparelho. Não use `toISOString()`: ele converte para
// UTC, e uma venda feita à noite cairia no dia seguinte.

const doisDigitos = (numero: number) => String(numero).padStart(2, '0');

/** 'YYYY-MM-DD' */
export function dataLocal(momento: Date): string {
  const ano = String(momento.getFullYear()).padStart(4, '0');
  return `${ano}-${doisDigitos(momento.getMonth() + 1)}-${doisDigitos(momento.getDate())}`;
}

/** 'HH:MM' */
export function horaLocal(momento: Date): string {
  return `${doisDigitos(momento.getHours())}:${doisDigitos(momento.getMinutes())}`;
}

/** 'YYYY-MM-DD HH:MM:SS' */
export function dataHoraLocal(momento: Date): string {
  return `${dataLocal(momento)} ${horaLocal(momento)}:${doisDigitos(momento.getSeconds())}`;
}

/** Dia da semana de uma data 'YYYY-MM-DD': 0 = domingo … 6 = sábado. */
export function diaDaSemana(data: string): number {
  const [ano, mes, dia] = data.split('-').map(Number);
  // Meio-dia evita erro em dias em que o horário de verão pula a meia-noite.
  return new Date(ano, mes - 1, dia, 12).getDay();
}

export const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
export const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

/** '2027-01-04' → "Segunda, 4 de janeiro" */
export function dataPorExtenso(data: string): string {
  const [, mes, dia] = data.split('-').map(Number);
  return `${DIAS[diaDaSemana(data)]}, ${dia} de ${MESES[mes - 1]}`;
}

/** Soma (ou tira, se negativo) dias de uma data 'YYYY-MM-DD'. */
export function somarDias(data: string, dias: number): string {
  const [ano, mes, dia] = data.split('-').map(Number);
  return dataLocal(new Date(ano, mes - 1, dia + dias, 12));
}

/** '2026-12-16' → "16/12", ou "16/12/2026" se não for do ano de hoje. */
export function dataCurta(data: string, hoje: string): string {
  const [ano, mes, dia] = data.split('-');
  return ano === hoje.slice(0, 4) ? `${dia}/${mes}` : `${dia}/${mes}/${ano}`;
}

/** "hoje, 16/12", "ontem, 15/12" ou só "14/12" */
export function dataFalada(data: string, hoje: string): string {
  const curta = dataCurta(data, hoje);
  if (data === hoje) return `hoje, ${curta}`;
  if (data === somarDias(hoje, -1)) return `ontem, ${curta}`;
  return curta;
}
