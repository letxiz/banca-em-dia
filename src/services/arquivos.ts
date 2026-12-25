import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/** Fica na área temporária do app, que o Android limpa sozinho. */
export async function criarArquivo(
  nome: string,
  conteudo: string | Uint8Array,
  encoding: 'utf8' | 'base64' = 'utf8',
): Promise<File> {
  const arquivo = new File(Paths.cache, nome);
  arquivo.create({ overwrite: true });
  // Sem esperar, o compartilhamento abriria com o arquivo ainda pela metade.
  await arquivo.write(conteudo, { encoding });
  return arquivo;
}

export async function compartilhar(arquivo: File, mimeType: string, titulo: string): Promise<void> {
  await Sharing.shareAsync(arquivo.uri, { mimeType, dialogTitle: titulo });
}
