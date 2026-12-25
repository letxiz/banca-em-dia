import { lerDataDigitada } from '@/utils/datas';

/** O MEI passou a existir em 2009. */
const PRIMEIRO_ANO = 2009;

/**
 * '04/01/2027' → '2027-01-04'. Devolve `null` se a data estiver incompleta, não existir ou
 * não servir como abertura. Aceita até o fim do ano que vem, para quem já marcou a data.
 */
export function lerDataDeAbertura(texto: string, hoje: string): string | null {
  const data = lerDataDigitada(texto);
  const ano = Number(data?.slice(0, 4));
  return ano >= PRIMEIRO_ANO && ano <= Number(hoje.slice(0, 4)) + 1 ? data : null;
}
