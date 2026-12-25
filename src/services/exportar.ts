import { printToFileAsync } from 'expo-print';

import type { Relatorio } from '@/data/relatorio';

import { compartilhar, criarArquivo } from './arquivos';
import { montarExcel } from './exportar-excel';
import { montarHtml } from './exportar-pdf';

export type Formato = 'excel' | 'pdf';

const MIME_DO_EXCEL = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

/** Cria o arquivo e abre o compartilhamento do Android. */
export async function exportarRelatorio(relatorio: Relatorio, formato: Formato): Promise<void> {
  const nome = `vendas-${relatorio.inicio}-a-${relatorio.fim}`;
  if (formato === 'excel') {
    const arquivo = await criarArquivo(`${nome}.xlsx`, montarExcel(relatorio));
    await compartilhar(arquivo, MIME_DO_EXCEL, 'Guardar vendas');
    return;
  }
  // O PDF nasce com um nome aleatório, numa pasta que o Expo Go não deixa o app ler. Por isso
  // vem o conteúdo, que vai para um arquivo com um nome que diga o que ele é.
  const { base64 } = await printToFileAsync({
    html: montarHtml(relatorio),
    width: 595, // A4
    height: 842,
    base64: true,
  });
  if (!base64) {
    throw new Error('o PDF veio vazio');
  }
  const arquivo = await criarArquivo(`${nome}.pdf`, base64, 'base64');
  await compartilhar(arquivo, 'application/pdf', 'Guardar vendas');
}
