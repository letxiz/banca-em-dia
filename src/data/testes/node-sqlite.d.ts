// Só o que os testes usam, para não precisar instalar @types/node.
declare module 'node:sqlite' {
  export type Valor = string | number | null;
  export class DatabaseSync {
    constructor(caminho: string);
    exec(sql: string): void;
    prepare(sql: string): {
      run(...valores: Valor[]): { changes: number; lastInsertRowid: number };
      all(...valores: Valor[]): unknown[];
    };
  }
}
