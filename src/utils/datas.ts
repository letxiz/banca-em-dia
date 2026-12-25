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

/** '2027-01-04' → "04/01/2027" */
export function dataCompleta(data: string): string {
  return data.split('-').reverse().join('/');
}

/** Põe as barras enquanto a pessoa digita: '0401' → '04/01'. */
export function formatarDataDigitada(texto: string): string {
  const numeros = texto.replace(/\D/g, '').slice(0, 8);
  return [numeros.slice(0, 2), numeros.slice(2, 4), numeros.slice(4)].filter(Boolean).join('/');
}

/** '04/01/2027' → '2027-01-04'. Devolve `null` se estiver incompleta ou não existir. */
export function lerDataDigitada(texto: string): string | null {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
  if (!partes) {
    return null;
  }
  const [, dia, mes, ano] = partes;
  const data = `${ano}-${mes}-${dia}`;
  // O JavaScript aceita 31/02 e vira março: se mudou, a data não existe.
  return dataLocal(new Date(Number(ano), Number(mes) - 1, Number(dia), 12)) === data ? data : null;
}

/** "às 20:58", ou "anotada depois" quando a hora da venda não é conhecida */
export function horaFalada(hora: string | null): string {
  return hora === null ? 'anotada depois' : `às ${hora}`;
}
