import { act, fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Alert, type AlertButton } from 'react-native';
import * as XLSX from 'xlsx';

import { montarCopia } from '@/data/backup';
import { gravarConfig, lerConfig } from '@/data/config';
import { prepararBanco } from '@/data/db';
import { listarHistorico } from '@/data/historico';
import { salvarVenda, vendasEntre, type Forma } from '@/data/vendas';
import { formatarReais } from '@/utils/dinheiro';

import * as arquivos from './arquivos-do-celular';
import {
  arquivoDaPessoa,
  compartilhados,
  htmlsDoPdf,
  limparArquivos,
  vaiEscolher,
} from './arquivos-do-celular';
import { bancoDoCelular, celularNovo } from './banco-do-celular';

// Aqui o app roda inteiro, com as telas e o banco de verdade. Só é simulado o que é do aparelho:
// arquivos, compartilhamento, vibração e letras.

jest.mock('expo-sqlite', () => jest.requireActual('./banco-do-celular'));
jest.mock('expo-file-system', () => jest.requireActual('./arquivos-do-celular'));
jest.mock('expo-sharing', () => jest.requireActual('./arquivos-do-celular'));
jest.mock('expo-document-picker', () => jest.requireActual('./arquivos-do-celular'));
jest.mock('expo-print', () => jest.requireActual('./arquivos-do-celular'));
jest.mock('expo-font', () => ({ useFonts: () => [true, null], isLoaded: () => true }));
jest.mock('expo-splash-screen', () => ({ preventAutoHideAsync: jest.fn(), hide: jest.fn() }));
jest.mock('expo-haptics', () => ({
  notificationAsync: async () => {},
  NotificationFeedbackType: { Success: 'success' },
}));
let mockProximoId = 0;
jest.mock('expo-crypto', () => ({ randomUUID: () => `venda-${++mockProximoId}` }));
jest.mock(
  'lucide-react-native',
  () => new Proxy({}, { get: (_, nome) => (nome === '__esModule' ? true : () => null) }),
);
jest.mock('react-native-safe-area-context', () =>
  jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

// A primeira abertura carrega todas as telas e demora mais.
jest.setTimeout(60_000);

type Pergunta = { titulo?: string | null; texto?: string | null; botoes: AlertButton[] };
let perguntas: Pergunta[] = [];

/** Só acontecem nos testes: a tela mudou durante uma espera, e a chave não é a do sistema. */
const avisosDoAmbiente = [
  'not configured to support act',
  "dispatchCommand was called with a ref that isn't a native component",
];
let app: Awaited<ReturnType<typeof renderRouter>> | null = null;

beforeEach(() => {
  celularNovo();
  limparArquivos();
  perguntas = [];
  jest.spyOn(Alert, 'alert').mockImplementation((titulo, texto, botoes = []) => {
    perguntas.push({ titulo, texto, botoes });
  });
  // Um erro escondido no terminal também reprova o teste.
  jest.spyOn(console, 'error');
});

afterEach(async () => {
  await fecharApp();
  const erros = jest
    .mocked(console.error)
    .mock.calls.filter(([aviso]) => !avisosDoAmbiente.some((a) => String(aviso).includes(a)));
  jest.restoreAllMocks();
  jest.useRealTimers();
  expect(erros).toEqual([]);
});

// ---- O que a pessoa faz

const as = (texto: string) => {
  const [data, hora] = texto.split(' ');
  const [ano, mes, dia] = data.split('-').map(Number);
  const [horas, minutos] = hora.split(':').map(Number);
  return new Date(ano, mes - 1, dia, horas, minutos);
};

async function fecharApp() {
  await app?.unmount();
  app = null;
}

async function abrirApp(quando: string) {
  await fecharApp();
  jest.useFakeTimers({ now: as(quando) });
  app = await renderRouter('./src/app');
  await screen.findAllByRole('button');
}

/** Pula as boas-vindas, para os testes que não são sobre elas. */
async function abrirJaConhecido(quando: string) {
  await prepararBanco(bancoDoCelular());
  await gravarConfig(bancoDoCelular(), 'boas_vindas_vista', '1');
  await abrirApp(quando);
}

const usuaria = () => userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

/** A tela de cima é a última: as de baixo continuam abertas. */
async function achar(nome: string | RegExp, papel = 'button') {
  return (await screen.findAllByRole(papel as 'button', { name: nome })).at(-1)!;
}

async function tocar(nome: string | RegExp, papel?: string) {
  await usuaria().press(await achar(nome, papel));
}

async function digitarValor(valor: string) {
  for (const tecla of valor) {
    await tocar(tecla === ',' ? 'vírgula' : tecla);
  }
}

async function vender(forma: string, valor: string) {
  await tocar(new RegExp(`^Nova venda .*${forma}$`, 'i'));
  await digitarValor(valor);
  await tocar('Salvar venda');
}

async function irPara(aba: string) {
  await tocar(aba, 'tab');
}

async function responder(titulo: string, botao?: string) {
  await waitFor(() => expect(perguntas.at(-1)?.titulo).toBe(titulo));
  const pergunta = perguntas.pop()!;
  if (botao) {
    const escolhido = pergunta.botoes.find(({ text }) => text === botao);
    expect(escolhido).toBeDefined();
    await act(async () => escolhido?.onPress?.());
  }
  return pergunta;
}

/** A chave do Android é do próprio sistema, então aqui vai o aviso que ele manda ao app. */
async function ligar(chave: string) {
  const nativeEvent = { value: true };
  await fireEvent((await screen.findAllByLabelText(chave)).at(-1)!, 'change', { nativeEvent });
}

async function escrever(campo: string, texto: string) {
  const caixa = (await screen.findAllByLabelText(campo)).at(-1)!;
  await usuaria().clear(caixa);
  await usuaria().type(caixa, texto);
}

const ver = async (texto: string | RegExp) =>
  expect((await screen.findAllByText(texto)).length).toBeGreaterThan(0);
const naoVer = (texto: string | RegExp) =>
  waitFor(() => expect(screen.queryAllByText(texto)).toHaveLength(0));
const tela = () => app?.getPathname();
const todas = () => vendasEntre(bancoDoCelular(), '2000-01-01', '2100-01-01');

// ---- O dia a dia dela

describe('primeira abertura', () => {
  it('mostra as boas-vindas uma vez só', async () => {
    await abrirApp('2027-01-04 07:00');
    await ver('Banca em Dia');
    expect(tela()).toBe('/boas-vindas');
    await tocar('Começar');
    await ver('Vendido hoje');
    await ver(/Nenhuma venda hoje/);

    await abrirApp('2027-01-04 08:00');
    await ver('Vendido hoje');
    expect(tela()).toBe('/');
  });
});

describe('vender', () => {
  it('anota nas quatro formas e soma o dia', async () => {
    await abrirJaConhecido('2027-01-04 08:15');
    await vender('dinheiro', '32');
    await ver('Venda de R$ 32,00 em dinheiro salva');
    await vender('Pix', '18,5');
    await vender('débito', '7,05');
    await vender('crédito', '1200');
    await ver('R$ 1.257,55');
    expect(tela()).toBe('/');
    expect((await todas()).map(({ valorCent, forma, hora }) => [valorCent, forma, hora])).toEqual([
      [120000, 'credito', '08:15'],
      [705, 'debito', '08:15'],
      [1850, 'pix', '08:15'],
      [3200, 'dinheiro', '08:15'],
    ]);
  });

  it('não salva sem valor e aceita apagar o que digitou', async () => {
    await abrirJaConhecido('2027-01-04 08:15');
    await tocar('Nova venda no Pix');
    expect(await achar('Salvar venda')).toBeDisabled();
    await digitarValor('95');
    await tocar('Apagar último número');
    await ver('R$ 9');
    await tocar('Salvar venda');
    await ver('Venda de R$ 9,00 no Pix salva');
  });

  it('dois toques rápidos em salvar anotam uma venda só', async () => {
    await abrirJaConhecido('2027-01-04 08:15');
    await tocar('Nova venda no Pix');
    await digitarValor('10');
    const salvar = await achar('Salvar venda');
    // Os dois toques chegam antes de a tela mudar.
    await act(async () => {
      salvar.props.onClick({ stopPropagation() {} });
      salvar.props.onClick({ stopPropagation() {} });
    });
    await ver(/salva$/);
    expect(await todas()).toHaveLength(1);
  });

  it('desfaz a venda, e o aviso some sozinho', async () => {
    await abrirJaConhecido('2027-01-04 08:15');
    await vender('Pix', '50');
    await tocar('Desfazer');
    await naoVer(/salva$/);
    expect(await todas()).toEqual([]);

    await vender('Pix', '20');
    await ver(/salva$/);
    await act(async () => jest.advanceTimersByTime(8000));
    await naoVer(/salva$/);
    expect(await todas()).toHaveLength(1);
  });

  it('venda à noite fica no dia certo, e o dia seguinte começa do zero', async () => {
    await abrirJaConhecido('2027-01-04 21:30');
    await vender('dinheiro', '15');
    expect((await todas())[0]).toMatchObject({ data: '2027-01-04', hora: '21:30' });
    await abrirApp('2027-01-05 06:00');
    await ver('Terça, 5 de janeiro');
    await ver('R$ 0,00');
  });
});

describe('corrigir', () => {
  beforeEach(async () => {
    await abrirJaConhecido('2027-01-04 20:58');
    await vender('Pix', '18');
    await tocar('Corrigir venda de R$ 18,00, às 20:58');
  });

  it('troca o valor e a forma, e guarda o que era antes', async () => {
    expect(await achar('Salvar correção')).toBeDisabled();
    await digitarValor('28');
    await tocar('Débito', 'radio');
    await tocar('Salvar correção');
    await ver('Débito às 20:58');
    await ver('R$ 28,00');

    await irPara('Mais');
    await tocar('Histórico de alterações');
    await ver(/^Venda das 20:58/);
    await ver('O histórico não pode ser apagado.');
    expect(await screen.findByLabelText('De R$ 18,00 para R$ 28,00')).toBeOnTheScreen();
    expect(await screen.findByLabelText('De Pix para Débito')).toBeOnTheScreen();
  });

  it('só apaga depois de confirmar, e dá para trazer de volta', async () => {
    await tocar('Apagar venda');
    await responder('Apagar esta venda?', 'Não apagar');
    expect(await todas()).toHaveLength(1);

    await tocar('Apagar venda');
    await responder('Apagar esta venda?', 'Apagar');
    await ver(/Nenhuma venda hoje/);
    expect(await todas()).toEqual([]);

    await irPara('Mais');
    await tocar('Histórico de alterações');
    await tocar('Apagadas');
    await tocar(/^Venda das 20:58/);
    await tocar('Trazer a venda de volta');
    await waitFor(async () => expect(await todas()).toHaveLength(1));
    const acoes = (await listarHistorico(bancoDoCelular())).map(({ acao }) => acao);
    expect(acoes).toEqual(['restaurada', 'apagada']);
  });
});

describe('venda esquecida', () => {
  it('anota no dia anterior, mesmo sem venda hoje', async () => {
    await abrirJaConhecido('2027-01-05 09:00');
    await tocar('Outros dias');
    expect(screen.queryByRole('button', { name: 'Anotar venda neste dia' })).toBeNull();
    expect(await achar('Dia seguinte')).toBeDisabled();
    await tocar('Dia anterior');
    await ver('Segunda, 4 de janeiro');
    await tocar('Anotar venda neste dia');
    await vender('dinheiro', '45');
    await ver('Dinheiro, anotada depois');
    await ver('1 venda');
    expect(tela()).toBe('/vendas');
    expect((await todas())[0]).toMatchObject({ data: '2027-01-04', hora: null, valorCent: 4500 });

    await tocar('Voltar');
    await ver('Vendido hoje');
    await ver('R$ 0,00');
  });
});

describe('domingo de muito movimento', () => {
  it('na segunda, os totais do domingo entram sem mexer no horário nem na média', async () => {
    await abrirJaConhecido('2027-01-11 05:00');
    await salvarVenda(bancoDoCelular(), { valorCent: 2000, forma: 'pix' }, as('2027-01-09 10:20'));
    await tocar('Outros dias');
    await tocar('Dia anterior');
    await ver('Domingo, 10 de janeiro');
    for (const [forma, valor] of [
      ['dinheiro', '800'],
      ['Pix', '650'],
      ['débito', '300'],
      ['crédito', '150'],
    ]) {
      await tocar('Anotar venda neste dia');
      await vender(forma, valor);
    }
    await ver('R$ 1.900,00');
    expect((await todas()).filter(({ data }) => data === '2027-01-10')).toHaveLength(4);

    await tocar('Voltar');
    await irPara('Painel');
    await ver('Domingo');
    await ver('10h às 11h');
    await tocar('Ver detalhes');
    await ver('Média por venda');
    expect(screen.getAllByText('Sem contar as vendas anotadas depois.')).toHaveLength(2);
    await ver('10h');
    await naoVer('5h');
    // Uma vez na barra do sábado, uma na das 10h e uma na média.
    expect(screen.getAllByText('R$ 20,00')).toHaveLength(3);
  });
});

describe('MEI', () => {
  it('liga, coloca a data e acompanha o limite no Painel', async () => {
    await abrirJaConhecido('2027-01-04 10:00');
    await vender('Pix', '1100');
    await irPara('Mais');
    await ligar('Acompanhar o limite do MEI');
    await escrever('Dia em que o MEI foi aberto', '31022027');
    await ver('Confira a data. Exemplo: 04/01/2027');
    await escrever('Dia em que o MEI foi aberto', '04012027');
    await ver('R$ 110.000,00');
    await ver('R$ 89,15 por mês');

    await irPara('Painel');
    await ver('Limite do MEI no ano');
    await ver('Faltam R$ 108.900,00');
    await ver('Já usou 1% de R$ 110.000,00');
  });

  it('com a data no futuro, avisa quando começa e ainda não mostra no Painel', async () => {
    await abrirJaConhecido('2026-12-26 10:00');
    await irPara('Mais');
    await ligar('Acompanhar o limite do MEI');
    await escrever('Dia em que o MEI foi aberto', '04012027');
    await ver('As vendas começam a contar no limite em 04/01/2027.');
    await irPara('Painel');
    await ver('Vendido esta semana');
    await naoVer('Limite do MEI no ano');
  });
});

describe('baixar vendas', () => {
  beforeEach(async () => {
    await abrirJaConhecido('2027-01-08 10:00');
    await salvarVenda(bancoDoCelular(), { valorCent: 1000, forma: 'pix' }, as('2027-01-02 09:00'));
    await vender('dinheiro', '25,5');
    await irPara('Mais');
    await tocar('Baixar vendas (Excel ou PDF)');
  });
  const baixou = () => waitFor(() => expect(compartilhados).toHaveLength(1));

  it('em PDF, o mês inteiro', async () => {
    await tocar('Baixar arquivo');
    await baixou();
    expect(compartilhados[0]).toEqual({
      nome: 'vendas-2027-01-01-a-2027-01-08.pdf',
      tipo: 'application/pdf',
      conteudo: '%PDF-1.4 teste',
    });
    expect(htmlsDoPdf[0]).toContain('R$ 35,50');
  });

  it('em Excel, só a semana e com histórico', async () => {
    await tocar('Esta semana', 'radio');
    await tocar('Excel', 'radio');
    await ligar('Incluir histórico de alterações');
    await tocar('Baixar arquivo');
    await baixou();
    expect(compartilhados[0].nome).toBe('vendas-2027-01-04-a-2027-01-08.xlsx');
    const livro = XLSX.read(compartilhados[0].conteudo);
    expect(livro.SheetNames).toEqual(['Vendas', 'Resumo', 'Histórico']);
    expect(livro.Sheets.Vendas.D2.v).toBe(25.5);
    expect(livro.Sheets.Vendas.D3).toBeUndefined();
  });

  it('nas datas escolhidas, sem aceitar datas erradas', async () => {
    await tocar('Escolher datas', 'radio');
    await escrever('Do dia', '09012027');
    await ver('Esta data precisa ser depois da primeira.');
    expect(await achar('Baixar arquivo')).toBeDisabled();
    await escrever('Do dia', '01122026');
    await escrever('Até o dia', '31122026');
    await tocar('Baixar arquivo');
    await responder('Nenhuma venda neste período');
    await escrever('Até o dia', '02012027');
    await tocar('Baixar arquivo');
    await baixou();
    expect(htmlsDoPdf[0]).toContain('R$ 10,00');
    expect(htmlsDoPdf[0]).not.toContain('R$ 25,50');
  });
});

describe('backup', () => {
  it('guarda, perde o celular e recupera tudo em outro', async () => {
    await abrirJaConhecido('2027-01-04 10:00');
    await vender('Pix', '18');
    await vender('dinheiro', '40');
    await tocar('Corrigir venda de R$ 18,00, às 10:00');
    await digitarValor('28');
    await tocar('Salvar correção');
    await irPara('Mais');
    await tocar('Fazer backup agora');
    await responder('Conseguiu guardar o backup?', 'Sim, guardei');
    await ver('Último backup: hoje, 04/01');
    const [{ nome, conteudo }] = compartilhados;
    expect(nome).toBe('banca-em-dia-backup-2027-01-04.json');
    const vendasAntes = await todas();

    await fecharApp();
    celularNovo();
    await abrirApp('2027-01-06 10:00');
    await tocar('Começar');
    await irPara('Mais');
    vaiEscolher(conteudo);
    await tocar('Restaurar backup');
    const pergunta = await responder('Restaurar este backup?', 'Restaurar');
    expect(pergunta.texto).toContain('Vai trazer 2 vendas');
    await responder('Pronto!');
    expect(await todas()).toEqual(vendasAntes);
    expect(await listarHistorico(bancoDoCelular())).toHaveLength(1);
    expect(arquivoDaPessoa()).toBe(conteudo); // o arquivo dela continua lá, igual

    await tocar('Restaurar backup');
    await responder('Nada para trazer');
    await tocar('Histórico de alterações');
    expect(await screen.findByLabelText('De R$ 18,00 para R$ 28,00')).toBeOnTheScreen();
  });

  it('se ela desistir de guardar, não marca como feito', async () => {
    await abrirJaConhecido('2027-01-04 10:00');
    await vender('Pix', '18');
    await irPara('Mais');
    await tocar('Fazer backup agora');
    await responder('Conseguiu guardar o backup?', 'Não');
    expect(await lerConfig(bancoDoCelular())).not.toHaveProperty('ultimo_backup');
  });

  it('não estraga nada com arquivo errado ou desistindo', async () => {
    await abrirJaConhecido('2027-01-04 10:00');
    await vender('Pix', '18');
    await irPara('Mais');
    vaiEscolher('uma receita de bolo');
    await tocar('Restaurar backup');
    await responder('Este arquivo não é um backup');
    const novo = { ...(await montarCopia(bancoDoCelular())), versao: 99 };
    vaiEscolher(JSON.stringify(novo));
    await tocar('Restaurar backup');
    await responder('Atualize o aplicativo');
    vaiEscolher(null);
    await tocar('Restaurar backup');
    expect(perguntas).toEqual([]);
    expect(await todas()).toHaveLength(1);
  });

  it('lembra de fazer depois de uma semana, e para de lembrar quando é feito', async () => {
    await abrirJaConhecido('2027-01-04 10:00');
    await vender('Pix', '18');
    await naoVer(/Faz tempo que você não faz o backup/);
    await abrirApp('2027-01-11 10:00');
    await ver(/Faz tempo que você não faz o backup/);
    await tocar('Fazer backup');
    await tocar('Fazer backup agora');
    await responder('Conseguiu guardar o backup?', 'Sim, guardei');
    await irPara('Vender');
    await naoVer(/Faz tempo que você não faz o backup/);
  });
});

describe('quando algo dá errado', () => {
  /** O app também anota o erro no terminal; aqui isso é esperado. */
  const erroAnotado = (texto: string) => {
    expect(console.error).toHaveBeenCalledWith(texto, expect.any(Error));
    jest.mocked(console.error).mockClear();
  };
  beforeEach(() => jest.mocked(console.error).mockImplementation(() => {}));

  it('avisa que a venda não foi salva e deixa tentar de novo, sem perder o valor', async () => {
    await abrirJaConhecido('2027-01-04 10:00');
    await tocar('Nova venda no Pix');
    await digitarValor('18');
    jest.spyOn(bancoDoCelular(), 'runAsync').mockRejectedValueOnce(new Error('disco cheio'));
    await tocar('Salvar venda');
    await responder('A venda não foi salva');
    erroAnotado('Falha ao salvar a venda:');
    expect(await todas()).toEqual([]);
    await tocar('Salvar venda');
    await ver('Venda de R$ 18,00 no Pix salva');
    expect(await todas()).toHaveLength(1);
  });

  it('avisa que o arquivo não foi feito e deixa tentar de novo', async () => {
    await abrirJaConhecido('2027-01-04 10:00');
    await vender('Pix', '18');
    await irPara('Mais');
    await tocar('Baixar vendas (Excel ou PDF)');
    jest.spyOn(arquivos, 'printToFileAsync').mockRejectedValueOnce(new Error('sem espaço'));
    await tocar('Baixar arquivo');
    await responder('O arquivo não foi feito');
    expect(console.error).toHaveBeenCalled();
    jest.mocked(console.error).mockClear();
    await tocar('Baixar arquivo');
    await waitFor(() => expect(compartilhados).toHaveLength(1));
  });
});

describe('dois meses de feira', () => {
  it('os totais das telas batem com uma conta feita à parte', async () => {
    await prepararBanco(bancoDoCelular());
    const formas: Forma[] = ['dinheiro', 'pix', 'debito', 'credito'];
    const soma = { semana: 0, mes: 0, ano: 0, quantasNoMes: 0 };
    // De 4 de janeiro a 28 de fevereiro, 25 vendas por dia.
    for (let dia = 0; dia < 56; dia++) {
      for (let i = 0; i < 25; i++) {
        const quando = new Date(2027, 0, 4 + dia, 7 + (i % 12), (i * 7) % 60);
        const valorCent = 500 + ((dia * 131 + i * 977) % 4500);
        await salvarVenda(bancoDoCelular(), { valorCent, forma: formas[i % 4] }, quando);
        soma.ano += valorCent;
        if (quando.getMonth() === 1) {
          soma.mes += valorCent;
          soma.quantasNoMes++;
        }
        if (dia >= 49) soma.semana += valorCent; // 22 a 28 de fevereiro
      }
    }
    await gravarConfig(bancoDoCelular(), 'modo_mei', '1');
    await gravarConfig(bancoDoCelular(), 'data_abertura', '2027-01-04');
    await abrirJaConhecido('2027-02-28 22:00');

    await irPara('Painel');
    await ver(formatarReais(soma.semana));
    await ver(`Faltam ${formatarReais(11000000 - soma.ano)}`);
    await tocar('Mês');
    await ver(formatarReais(soma.mes));
    await ver(`${soma.quantasNoMes} vendas`);
    await tocar('Ver detalhes');
    await ver('Como pagaram');
    await ver('É quanto você deve vender no ano, se continuar neste ritmo.');
  });
});
