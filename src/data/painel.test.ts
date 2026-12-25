import { gravarConfig } from './config';
import { prepararBanco, type Banco } from './db';
import { limiteDoMei, projecaoDoAno, resumoDoPeriodo, ultimasSemanas } from './painel';
import { criarBancoDeTeste } from './testes/banco-de-teste';
import { apagarVenda, salvarVenda } from './vendas';

let mockProximoId = 0;
jest.mock('expo-crypto', () => ({ randomUUID: () => `venda-${++mockProximoId}` }));

let db: Banco;
beforeEach(async () => {
  db = criarBancoDeTeste();
  await prepararBanco(db);
});

const vender = (data: string, valorCent: number) => {
  const [ano, mes, dia] = data.split('-').map(Number);
  return salvarVenda(db, { valorCent, forma: 'pix' }, new Date(ano, mes - 1, dia, 21, 30));
};

describe('resumoDoPeriodo', () => {
  it('compara com o mesmo trecho da semana passada', async () => {
    await vender('2026-12-15', 1000); // terça passada
    await vender('2026-12-19', 9000); // sábado passado: ainda não chegou nesta semana
    await vender('2026-12-21', 1000);
    await vender('2026-12-24', 1501);
    const resumo = await resumoDoPeriodo(db, 'semana', '2026-12-24');
    expect(resumo.totais).toMatchObject({ totalCent: 2501, quantidade: 2 });
    expect(resumo.comparacao).toEqual({ diferencaCent: 1501, ate: '2026-12-17' });
  });

  it('sem vendas antes, não compara', async () => {
    expect((await resumoDoPeriodo(db, 'mes', '2026-12-24')).comparacao).toBeNull();
  });
});

describe('ultimasSemanas', () => {
  it('pega 28 dias e calcula a média', async () => {
    await vender('2026-11-26', 9999); // 29º dia para trás: fica de fora
    await vender('2026-11-27', 1000);
    await vender('2026-12-24', 1501);
    const { vendas, totais, mediaCent } = await ultimasSemanas(db, '2026-12-24');
    expect(vendas.map((v) => v.valorCent)).toEqual([1501, 1000]);
    expect([totais.totalCent, mediaCent]).toEqual([2501, 1251]);
  });

  it('o total de um dia anotado depois entra na soma, mas não na média', async () => {
    const segunda = new Date(2026, 11, 21, 5, 0);
    await salvarVenda(db, { valorCent: 80000, forma: 'dinheiro', data: '2026-12-20' }, segunda);
    expect((await ultimasSemanas(db, '2026-12-24')).mediaCent).toBeNull();
    await vender('2026-12-22', 1000);
    await vender('2026-12-23', 3000);
    const { totais, mediaCent } = await ultimasSemanas(db, '2026-12-24');
    expect([totais.totalCent, mediaCent]).toEqual([84000, 2000]);
  });

  it('sem vendas, não há média', async () => {
    expect((await ultimasSemanas(db, '2026-12-24')).mediaCent).toBeNull();
  });
});

describe('limiteDoMei', () => {
  it('só aparece com o modo MEI ligado e a data de abertura', async () => {
    expect(await limiteDoMei(db, '2027-08-01')).toBeNull();
    await gravarConfig(db, 'modo_mei', '1');
    expect(await limiteDoMei(db, '2027-08-01')).toBeNull();
    await gravarConfig(db, 'data_abertura', '2027-07-10');
    expect(await limiteDoMei(db, '2027-08-01')).toMatchObject({ limiteCent: 5500000 });
    expect(await limiteDoMei(db, '2026-08-01')).toBeNull(); // antes da abertura
    await gravarConfig(db, 'modo_mei', '0');
    expect(await limiteDoMei(db, '2027-08-01')).toBeNull();
  });

  it('não conta o que foi vendido antes de abrir o MEI', async () => {
    await gravarConfig(db, 'modo_mei', '1');
    await gravarConfig(db, 'data_abertura', '2027-07-10');
    await vender('2027-07-09', 300000);
    expect(await limiteDoMei(db, '2027-07-09')).toBeNull();
    await vender('2027-07-10', 20000);
    expect(await limiteDoMei(db, '2027-07-10')).toMatchObject({ faturadoCent: 20000 });
  });

  it('soma só o ano atual e avisa perto do limite', async () => {
    await gravarConfig(db, 'modo_mei', '1');
    await gravarConfig(db, 'data_abertura', '2026-03-01');
    await vender('2026-12-31', 5000000);
    await vender('2027-01-01', 9000000);
    const errada = await vender('2027-01-02', 9000000);
    await apagarVenda(db, errada.id);
    expect(await limiteDoMei(db, '2027-01-02')).toEqual({
      limiteCent: 11000000,
      faturadoCent: 9000000,
      situacao: 'atencao',
      passaEm: null, // só 2 dias de vendas: cedo para prever
      anoDaRegra: 2027,
    });
  });
});

describe('previsão de passar do limite', () => {
  beforeEach(async () => {
    await gravarConfig(db, 'modo_mei', '1');
    await gravarConfig(db, 'data_abertura', '2026-03-01');
  });
  const previsao = async (hoje: string) => (await limiteDoMei(db, hoje))?.passaEm;

  it('diz o dia quando o ritmo é alto', async () => {
    // R$ 10.000,00 em 20 dias = R$ 500,00 por dia. Faltam R$ 100.000,00: chega em 200 dias, passa no 201º.
    await vender('2027-01-01', 1000000);
    expect(await previsao('2027-01-20')).toBe('2027-08-09');
  });

  it('não assusta quando o ritmo cabe no ano ou o limite já passou', async () => {
    await vender('2027-01-01', 500000);
    expect(await previsao('2027-01-20')).toBeNull(); // R$ 250,00 por dia dá uns R$ 91 mil no ano
    await vender('2027-01-02', 11000000);
    expect(await previsao('2027-01-20')).toBeNull();
  });
});

describe('projecaoDoAno', () => {
  it('espera duas semanas e conta desde a primeira venda', async () => {
    expect(await projecaoDoAno(db, '2027-12-31')).toBeNull();
    await vender('2027-12-01', 14000);
    expect(await projecaoDoAno(db, '2027-12-13')).toBeNull();
    // 14 dias a R$ 10,00 por dia; de 1º a 31 de dezembro são 31 dias
    expect(await projecaoDoAno(db, '2027-12-14')).toBe(31000);
  });
});
