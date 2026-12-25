import { gravarConfig } from './config';
import { prepararBanco, type Banco } from './db';
import { dadosDoMei } from './mei';
import { criarBancoDeTeste } from './testes/banco-de-teste';

let db: Banco;
beforeEach(async () => {
  db = criarBancoDeTeste();
  await prepararBanco(db);
});

it('começa desligado, como comércio e sem valores', async () => {
  expect(await dadosDoMei(db, '2026-12-25')).toEqual({
    ligado: false,
    dataAbertura: null,
    atividade: 'comercio',
    valores: null,
  });
});

it('abertura no ano que vem já mostra os valores daquele ano', async () => {
  await gravarConfig(db, 'modo_mei', '1');
  await gravarConfig(db, 'data_abertura', '2027-01-04');
  expect(await dadosDoMei(db, '2026-12-25')).toMatchObject({
    ligado: true,
    valores: { ano: 2027, anoDaRegra: 2027, dasCent: 8915, limiteCent: 11000000 },
  });
});

it('o DAS segue a atividade e o limite segue o mês de abertura', async () => {
  await gravarConfig(db, 'data_abertura', '2027-07-15');
  await gravarConfig(db, 'atividade', 'ambos');
  expect((await dadosDoMei(db, '2027-08-01')).valores).toMatchObject({
    dasCent: 9415,
    limiteCent: 5500000,
  });
});

it('avisa quando usa os valores de um ano anterior', async () => {
  await gravarConfig(db, 'data_abertura', '2027-07-15');
  expect((await dadosDoMei(db, '2028-02-01')).valores).toMatchObject({
    ano: 2028,
    anoDaRegra: 2027,
    limiteCent: 11000000,
  });
});
