<div align="center">

# Banca em Dia

**Controle de vendas offline para feirantes e microempreendedores individuais (MEI)**

<p>
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg" width="40" height="40" alt="React Native" title="React Native">
  &nbsp;&nbsp;
  <picture><source media="(prefers-color-scheme: dark)" srcset="https://cdn.simpleicons.org/expo/white"><img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/expo/expo-original.svg" width="40" height="40" alt="Expo" title="Expo"></picture>
  &nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg" width="40" height="40" alt="TypeScript" title="TypeScript">
  &nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/sqlite/sqlite-original.svg" width="40" height="40" alt="SQLite" title="SQLite">
  &nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/android/android-original.svg" width="40" height="40" alt="Android" title="Android">
  &nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/jest/jest-plain.svg" width="40" height="40" alt="Jest" title="Jest">
  &nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/pnpm/pnpm-original.svg" width="40" height="40" alt="pnpm" title="pnpm">
  &nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/githubactions/githubactions-original.svg" width="40" height="40" alt="GitHub Actions" title="GitHub Actions">
</p>

<sub>Em desenvolvimento</sub>

</div>

---

O **Banca em Dia** é um aplicativo Android que substitui o caderno de papel usado em bancas de feira. Cada venda é registrada em até três toques, com data e hora automáticas, e todas as funções operam sem conexão com a internet. A partir desses registros, o aplicativo consolida o faturamento e acompanha o limite anual do MEI.

## Sumário

- [Contexto](#contexto)
- [Telas](#telas)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Instalação e execução](#instalação-e-execução)
- [Arquitetura](#arquitetura)
- [Regras de negócio do MEI](#regras-de-negócio-do-mei)
- [Roadmap](#roadmap)
- [Privacidade](#privacidade)
- [Aviso legal](#aviso-legal)
- [Licença](#licença)

## Contexto

O projeto nasceu de uma necessidade real. Minha mãe é feirante, vende produtos por peso, com preços que mudam ao longo do dia, e recebe em dinheiro, Pix e cartão. O controle das vendas era feito em papel, de memória ou conferindo o extrato e a maquininha separadamente, sem uma visão confiável do total vendido no mês.

Esse controle se tornou essencial quando ela decidiu se formalizar como **Microempreendedora Individual (MEI)**. O regime tem um limite anual calculado sobre a **receita bruta**, que inclui as vendas em dinheiro, sem registro em nenhum banco. Por isso, resolvi criar um aplicativo simples, feito para a rotina dela.

O desenvolvimento segue quatro princípios:

- **Offline-first:** nenhuma função essencial depende de internet.
- **Simplicidade:** linguagem direta, botões grandes e no máximo três toques por venda.
- **Integridade:** toda alteração é registrada em um histórico imutável.
- **Privacidade:** os dados permanecem no dispositivo da usuária.

## Telas

<div align="center">

| Boas-vindas | Vender | Valor da venda | Vendas do dia | Painel |
|:---:|:---:|:---:|:---:|:---:|
| <img src="docs/telas/boas-vindas.png" width="135" alt="Tela Boas-vindas"> | <img src="docs/telas/vender.png" width="135" alt="Tela Vender"> | <img src="docs/telas/valor.png" width="135" alt="Tela Valor da venda"> | <img src="docs/telas/vendas.png" width="135" alt="Tela Vendas do dia"> | <img src="docs/telas/painel.png" width="135" alt="Tela Painel"> |

<sub>Vendas fictícias, usadas apenas para demonstração.</sub>

</div>

## Funcionalidades

| Módulo | Descrição |
|---|---|
| Vendas | Registro em dinheiro, Pix, débito e crédito, com opção de desfazer |
| Vendas | Consulta das vendas por dia, com registro de vendas esquecidas |
| Correções | Edição de valor e forma de pagamento, e exclusão lógica |
| Histórico | Registro imutável de correções e exclusões |
| Painel | Faturamento semanal e mensal, com comparação entre períodos |
| Painel | Análise de vendas por horário, dia da semana e forma de pagamento |
| Configurações | Dados do MEI, valor do DAS e ativação do acompanhamento do limite anual |
| Dados | Backup e restauração em arquivo, com aviso semanal |
| Exportação | Relatórios em Excel e PDF por período |

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Aplicação | [React Native](https://reactnative.dev/) e [Expo](https://expo.dev/) |
| Linguagem | [TypeScript](https://www.typescriptlang.org/) em modo `strict` |
| Navegação | Expo Router |
| Persistência | SQLite (`expo-sqlite`), com SQL puro e migrações versionadas |
| Exportação | SheetJS (Excel) e `expo-print` (PDF) |
| Testes | Jest (`jest-expo`) e React Native Testing Library |
| Integração contínua | GitHub Actions |
| Gerenciador de pacotes | pnpm |

## Instalação e execução

### Pré-requisitos

- [Node.js](https://nodejs.org/) 24
- [pnpm](https://pnpm.io/) 12
- [Expo Go](https://expo.dev/go) em um dispositivo Android

### Execução

```bash
git clone https://github.com/letxiz/banca-em-dia.git
cd banca-em-dia
pnpm install
pnpm start
```

Leia o QR Code exibido no terminal com o Expo Go. O computador e o dispositivo devem estar na mesma rede.

### Scripts

| Comando | Descrição |
|---|---|
| `pnpm start` | Inicia o servidor de desenvolvimento |
| `pnpm test` | Executa os testes automatizados |
| `pnpm lint` | Executa a análise estática do código |
| `pnpm typecheck` | Verifica os tipos do TypeScript |

### Geração do APK

```bash
pnpm dlx eas-cli build --platform android --profile preview
```

O perfil `preview`, definido em `eas.json`, gera um APK para instalação direta no dispositivo. É necessária uma conta no [Expo](https://expo.dev/).

### Integração contínua

Os testes, a análise estática e a verificação de tipos também são executados pelo GitHub Actions a cada pull request.

## Arquitetura

```
src/
├── app/            # Rotas e telas (Expo Router)
├── domain/mei/     # Regras de negócio do MEI
├── data/           # Conexão, migrações e repositórios
├── services/       # Backup e exportação de arquivos
├── testes/         # Simulação de uso do aplicativo completo
├── ui/             # Componentes e tokens de design
└── utils/          # Valores monetários, datas e períodos
```

As regras de negócio ficam isoladas em `src/domain`, sem dependência de interface ou persistência, o que permite testá-las de forma independente.

### Decisões técnicas

| Decisão | Motivo |
|---|---|
| Valores monetários em centavos, como inteiros | Evita erros de arredondamento de ponto flutuante |
| Datas no fuso horário do dispositivo | Impede que vendas noturnas sejam atribuídas ao dia seguinte |
| Exclusão lógica de vendas | Retira a venda dos totais sem perder o registro original |
| Histórico gravado por gatilhos do SQLite | Garante a auditoria independentemente da tela que fez a alteração |
| Regras do MEI armazenadas por ano | Permite incluir novos valores sem alterar a lógica do aplicativo |

## Regras de negócio do MEI

| Regra | 2026 | 2027 |
|---|---:|---:|
| Limite anual de receita bruta | R$ 81.000,00 | R$ 110.000,00 |
| Limite mensal proporcional no ano de abertura | R$ 6.750,00 | R$ 9.166,67 |
| DAS mensal (comércio) | R$ 82,05 | R$ 89,15 |

- No ano de abertura, o limite é proporcional aos meses de atividade, e a fração de mês conta como mês inteiro.
- O limite de 2027 foi estabelecido pela Lei Complementar nº 238/2026.
- O DAS de 2027 é uma estimativa, baseada no salário mínimo de R$ 1.743,00, ainda pendente de decreto. O valor definitivo é o da guia emitida no PGMEI.

## Roadmap

- [x] Registro de vendas e banco de dados
- [x] Correções e histórico de alterações
- [x] Painel de faturamento
- [x] Configurações do MEI, backup e restauração
- [x] Exportação em Excel e PDF
- [x] Tela de boas-vindas
- [x] Testes de simulação de uso
- [ ] Geração e instalação do APK
- [ ] Teste de uso real durante uma semana de feira
- [ ] Limite do MEI previsto para 2028
- [ ] Lembrete de vencimento do DAS
- [ ] Relatório anual de faturamento

## Privacidade

O aplicativo não exige cadastro, não coleta dados pessoais e não envia informações a servidores. As vendas ficam armazenadas apenas no dispositivo e só saem dele quando a usuária gera um backup ou exporta um arquivo.

## Aviso legal

Este aplicativo é uma ferramenta de organização e não substitui a orientação de um contador ou do Sebrae. As regras do MEI podem mudar; consulte sempre o [Portal do Empreendedor](https://www.gov.br/mei).

## Licença

© 2026 Letícia Alves dos Santos. Todos os direitos reservados.

O código deste repositório não pode ser copiado, modificado ou distribuído sem autorização. As partes provenientes do modelo inicial do Expo seguem a licença MIT, disponível em [LICENSE-expo-template](LICENSE-expo-template).
