/**
 * Migrações do banco, em ordem: a posição 0 leva à versão 1, e assim por diante.
 * Nunca altere uma migração já publicada nem apague dados: acrescente uma nova no fim.
 */
export const migracoes: readonly string[] = [
  `
CREATE TABLE venda (
  id          TEXT PRIMARY KEY,
  data        TEXT NOT NULL,                 -- 'YYYY-MM-DD' local
  hora        TEXT NOT NULL,                 -- 'HH:MM' local
  valor_cent  INTEGER NOT NULL CHECK (valor_cent > 0),
  forma       TEXT NOT NULL CHECK (forma IN ('dinheiro','pix','debito','credito')),
  apagada     INTEGER NOT NULL DEFAULT 0,
  criado_em   TEXT NOT NULL,                 -- 'YYYY-MM-DD HH:MM:SS' local
  editada_em  TEXT
);
CREATE INDEX idx_venda_data ON venda(data);

CREATE TABLE venda_historico (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  venda_id  TEXT NOT NULL REFERENCES venda(id),
  acao      TEXT NOT NULL CHECK (acao IN ('editada','apagada','restaurada')),
  antes     TEXT NOT NULL,                   -- JSON
  depois    TEXT NOT NULL,                   -- JSON
  feito_em  TEXT NOT NULL
);

CREATE TRIGGER log_venda_update AFTER UPDATE ON venda
BEGIN
  INSERT INTO venda_historico (venda_id, acao, antes, depois, feito_em)
  VALUES (
    NEW.id,
    CASE WHEN NEW.apagada = 1 AND OLD.apagada = 0 THEN 'apagada'
         WHEN NEW.apagada = 0 AND OLD.apagada = 1 THEN 'restaurada'
         ELSE 'editada' END,
    json_object('valor_cent', OLD.valor_cent, 'forma', OLD.forma, 'data', OLD.data, 'hora', OLD.hora),
    json_object('valor_cent', NEW.valor_cent, 'forma', NEW.forma, 'data', NEW.data, 'hora', NEW.hora),
    strftime('%Y-%m-%d %H:%M:%S', 'now', 'localtime')
  );
END;

CREATE TRIGGER bloqueia_delete_venda BEFORE DELETE ON venda
BEGIN SELECT RAISE(ABORT, 'Use apagada = 1'); END;

CREATE TRIGGER bloqueia_update_historico BEFORE UPDATE ON venda_historico
BEGIN SELECT RAISE(ABORT, 'Histórico não pode ser alterado'); END;

CREATE TRIGGER bloqueia_delete_historico BEFORE DELETE ON venda_historico
BEGIN SELECT RAISE(ABORT, 'Histórico não pode ser apagado'); END;

CREATE TABLE config (chave TEXT PRIMARY KEY, valor TEXT NOT NULL);
-- chaves: modo_mei ('1'/'0'), data_abertura ('YYYY-MM-DD'), atividade ('comercio'|'servicos'|'ambos'),
--         ultimo_backup, boas_vindas_vista

CREATE TABLE regra_ano (
  ano               INTEGER PRIMARY KEY,
  limite_anual_cent INTEGER NOT NULL,
  das_comercio_cent INTEGER NOT NULL,
  das_servicos_cent INTEGER NOT NULL,
  das_ambos_cent    INTEGER NOT NULL
);
INSERT INTO regra_ano VALUES (2026,  8100000, 8205, 8605, 8705);
INSERT INTO regra_ano VALUES (2027, 11000000, 8915, 9315, 9415);
`,
];
