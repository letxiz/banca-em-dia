/** O MEI passou a existir em 2009. */
const PRIMEIRO_ANO = 2009;

/** Põe as barras enquanto a pessoa digita: '0401' → '04/01'. */
export function formatarDataDigitada(texto: string): string {
  const numeros = texto.replace(/\D/g, '').slice(0, 8);
  return [numeros.slice(0, 2), numeros.slice(2, 4), numeros.slice(4)].filter(Boolean).join('/');
}

/**
 * '04/01/2027' → '2027-01-04'. Devolve `null` se a data estiver incompleta, não existir ou
 * não servir como abertura. Aceita até o fim do ano que vem, para quem já marcou a data.
 */
export function lerDataDeAbertura(texto: string, hoje: string): string | null {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
  if (!partes) {
    return null;
  }
  const [dia, mes, ano] = partes.slice(1).map(Number);
  // O JavaScript aceita 31/02 e vira março: se mudou, a data não existe.
  const data = new Date(ano, mes - 1, dia, 12);
  const existe = data.getMonth() === mes - 1 && data.getDate() === dia;
  const anoServe = ano >= PRIMEIRO_ANO && ano <= Number(hoje.slice(0, 4)) + 1;
  return existe && anoServe ? `${partes[3]}-${partes[2]}-${partes[1]}` : null;
}
