import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { lerCopia, montarCopia, type Copia } from '@/data/backup';
import type { Banco } from '@/data/db';
import { dataLocal } from '@/utils/datas';

/** Bem acima de muitos anos de vendas. Evita travar o celular abrindo um vídeo por engano. */
const TAMANHO_MAXIMO = 50 * 1024 * 1024;

/**
 * Cria o arquivo e abre o compartilhamento do Android. O Android não conta se a pessoa
 * guardou ou desistiu, então quem chama precisa perguntar.
 */
export async function compartilharBackup(db: Banco, agora = new Date()): Promise<void> {
  const copia = await montarCopia(db, agora);
  const arquivo = new File(Paths.cache, `banca-em-dia-backup-${dataLocal(agora)}.json`);
  arquivo.create({ overwrite: true });
  arquivo.write(JSON.stringify(copia));
  await Sharing.shareAsync(arquivo.uri, {
    mimeType: 'application/json',
    dialogTitle: 'Guardar backup',
  });
}

/** `null` se a pessoa desistiu de escolher. */
export async function escolherBackup(): Promise<Copia | 'invalida' | 'mais-nova' | null> {
  // Aceita qualquer tipo: o WhatsApp e o Drive nem sempre dizem que o arquivo é JSON.
  const { assets } = await DocumentPicker.getDocumentAsync({ type: '*/*' });
  if (!assets) {
    return null;
  }
  // É uma cópia na área temporária do app; o arquivo da pessoa não é mexido.
  const arquivo = new File(assets[0].uri);
  try {
    return arquivo.size > TAMANHO_MAXIMO ? 'invalida' : lerCopia(await arquivo.text());
  } finally {
    arquivo.delete();
  }
}
