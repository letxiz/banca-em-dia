import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';

import { lerCopia, montarCopia, type Copia } from '@/data/backup';
import type { Banco } from '@/data/db';
import { dataLocal } from '@/utils/datas';

import { criarArquivo, compartilhar } from './arquivos';

/** Bem acima de muitos anos de vendas. Evita travar o celular abrindo um vídeo por engano. */
const TAMANHO_MAXIMO = 50 * 1024 * 1024;

/**
 * Cria o arquivo e abre o compartilhamento do Android. O Android não conta se a pessoa
 * guardou ou desistiu, então quem chama precisa perguntar.
 */
export async function compartilharBackup(db: Banco, agora = new Date()): Promise<void> {
  const copia = await montarCopia(db, agora);
  const nome = `banca-em-dia-backup-${dataLocal(agora)}.json`;
  const arquivo = await criarArquivo(nome, JSON.stringify(copia));
  await compartilhar(arquivo, 'application/json', 'Guardar cópia das vendas');
}

/** `null` se a pessoa desistiu de escolher. */
export async function escolherBackup(): Promise<Copia | 'invalida' | 'mais-nova' | null> {
  // Aceita qualquer tipo: o WhatsApp e o Drive nem sempre dizem que o arquivo é JSON.
  // Sem copiar: a cópia iria para uma pasta que o Expo Go não deixa o app ler.
  const { assets } = await DocumentPicker.getDocumentAsync({
    type: '*/*',
    copyToCacheDirectory: false,
  });
  if (!assets) {
    return null;
  }
  // Este é o arquivo da própria pessoa: só leia, nunca apague nem altere.
  const [{ uri, size = 0 }] = assets;
  return size > TAMANHO_MAXIMO ? 'invalida' : lerCopia(await new File(uri).text());
}
