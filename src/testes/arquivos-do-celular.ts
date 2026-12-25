// Fica no lugar dos módulos de arquivo do Expo e anota o que o app fez com eles.

type Conteudo = string | Uint8Array;

const arquivos = new Map<string, Conteudo>();
export const compartilhados: { nome: string; tipo: string; conteudo: Conteudo }[] = [];
export const htmlsDoPdf: string[] = [];
let escolha: string | null = null;

const nomeDe = (uri: string) => uri.split('/').at(-1) ?? '';

export function limparArquivos(): void {
  arquivos.clear();
  compartilhados.length = 0;
  htmlsDoPdf.length = 0;
  escolha = null;
}

/** O que a pessoa vai escolher no seletor. `null` é desistir. */
export function vaiEscolher(conteudo: Conteudo | null): void {
  escolha = conteudo === null ? null : 'content://drive/arquivo-da-pessoa';
  if (conteudo !== null) {
    arquivos.set('content://drive/arquivo-da-pessoa', conteudo);
  }
}

export const arquivoDaPessoa = () => arquivos.get('content://drive/arquivo-da-pessoa');

export const Paths = { cache: 'file://cache' };

export class File {
  readonly uri: string;
  constructor(...partes: string[]) {
    this.uri = partes.join('/');
  }
  create(): void {
    arquivos.set(this.uri, '');
  }
  async write(conteudo: Conteudo, { encoding = 'utf8' } = {}): Promise<void> {
    // Demora um pouco, como no celular: quem não esperar compartilha um arquivo vazio.
    await Promise.resolve();
    await Promise.resolve();
    arquivos.set(
      this.uri,
      encoding === 'base64' && typeof conteudo === 'string' ? atob(conteudo) : conteudo,
    );
  }
  async text(): Promise<string> {
    const conteudo = arquivos.get(this.uri);
    if (typeof conteudo !== 'string') {
      throw new Error(`Não deu para ler ${this.uri}`);
    }
    return conteudo;
  }
  delete(): void {
    arquivos.delete(this.uri);
  }
}

export async function shareAsync(uri: string, { mimeType }: { mimeType: string }): Promise<void> {
  compartilhados.push({ nome: nomeDe(uri), tipo: mimeType, conteudo: arquivos.get(uri) ?? '' });
}

export async function getDocumentAsync() {
  return escolha === null
    ? { canceled: true, assets: null }
    : { canceled: false, assets: [{ uri: escolha, name: nomeDe(escolha), size: 100 }] };
}

export async function printToFileAsync({ html }: { html: string }) {
  htmlsDoPdf.push(html);
  return { uri: 'file://pasta-bloqueada/x.pdf', numberOfPages: 1, base64: btoa('%PDF-1.4 teste') };
}
