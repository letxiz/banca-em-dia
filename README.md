<div align="center">
 
# Feira
 
**Controle de vendas offline para feirantes e microempreendedores individuais (MEI).**
 
<img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native">
<img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo">
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
<img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite">
<img src="https://img.shields.io/badge/Android-3DDC84?style=for-the-badge&logo=android&logoColor=white" alt="Android">
<img src="https://img.shields.io/badge/pnpm-F69220?style=for-the-badge&logo=pnpm&logoColor=white" alt="pnpm">
<img src="https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white" alt="Jest">
 
<sub>Status: em desenvolvimento · Arquitetura offline-first</sub>
 
</div>
 
---
 
## Contexto
 
O Feira nasceu de uma necessidade real. Minha mãe é feirante, vende produtos por peso, com preços que mudam ao longo do dia, e recebe em dinheiro, Pix e cartão. Até hoje, o controle das vendas era feito em papel, de memória ou conferindo o extrato e a maquininha separadamente. Ninguém sabia ao certo quanto tinha sido vendido no mês.
 
Isso ganhou peso quando ela decidiu se formalizar como **Microempreendedora Individual (MEI)**. O MEI tem um limite anual de faturamento, calculado sobre a **receita bruta**: tudo o que entra, sem descontar custos. Vendas em dinheiro, que não deixam registro em nenhum banco, também contam. Sem um controle confiável, é fácil ultrapassar o limite sem perceber, ou chegar à declaração anual sem saber o que informar.
 
Os aplicativos existentes não atendiam a esse cenário. Ou exigiam internet, que nem sempre funciona bem na feira; ou pediam cadastro e configurações complexas; ou traziam informação demais para quem não tem familiaridade com tecnologia.
 
O Feira foi desenhado a partir dessa rotina:
 
- **Registrar uma venda precisa ser mais rápido do que anotar no papel**, mesmo no horário de pico.
- **O app precisa funcionar sem internet**, porque a venda não espera o sinal voltar.
- **Erros acontecem**, então corrigir uma venda deve ser fácil, mas sem apagar o que existia antes. O histórico garante que a usuária e a família tenham segurança sobre os números.
- **Os dados precisam sair do celular** em planilha ou PDF, para servir de apoio na declaração anual e não depender de um único aparelho.
 
O objetivo é que qualquer feirante consiga usar o app sem explicação, e que a formalização como MEI seja um passo de crescimento, não uma fonte de preocupação.
 
---
 
## Sumário
 
- [Contexto](#contexto)
- [Visão geral](#visão-geral)
- [Funcionalidades](#funcionalidades)
- [Stack técnica](#stack-técnica)
- [Primeiros passos](#primeiros-passos)
- [Scripts](#scripts)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Arquitetura e dados](#arquitetura-e-dados)
- [Regras de negócio do MEI](#regras-de-negócio-do-mei)
- [Design](#design)
- [Roadmap](#roadmap)
- [Contribuição](#contribuição)
- [Privacidade](#privacidade)
- [Aviso legal](#aviso-legal)
- [Licença](#licença)
 
---
 
## Visão geral
 
O **Feira** substitui o caderno de papel usado em bancas de feira por um aplicativo simples, pensado para pessoas com pouca familiaridade com tecnologia. Cada venda é registrada em até três toques, com data e hora gravadas automaticamente, e o app funciona integralmente sem conexão com a internet.
 
A partir desses registros, o aplicativo consolida o faturamento por dia, semana e mês, identifica os horários e dias de maior movimento, acompanha o limite anual de faturamento do MEI e exporta os dados em Excel ou PDF.
 
**Princípios do projeto**
 
- **Offline-first:** todas as funções essenciais operam sem internet.
- **Simplicidade:** linguagem direta, botões grandes e no máximo três toques por venda.
- **Integridade:** nenhuma venda é apagada de forma definitiva; toda alteração é registrada em histórico imutável.
- **Privacidade:** os dados permanecem no dispositivo e só saem dele por ação explícita da usuária.
- **Poucas dependências:** preferência por módulos oficiais do Expo e APIs nativas da plataforma.
 
---
 
## Funcionalidades
 
### Versão 1 (em desenvolvimento)
 
| Área | Funcionalidade |
|---|---|
| Vendas | Registro por forma de pagamento (dinheiro, Pix, débito, crédito), com hora automática |
| Vendas | Desfazer imediato após salvar |
| Vendas | Lista de vendas por dia, com navegação entre datas |
| Correções | Edição de valor e forma de pagamento |
| Correções | Exclusão lógica e histórico de alterações imutável |
| Painel | Total do período, número de vendas, ticket médio e comparação com o período anterior |
| Painel | Melhor horário e melhor dia da semana |
| Painel | Acompanhamento do limite anual do MEI, com limite proporcional no ano de abertura |
| Exportação | Arquivos em Excel e PDF por semana, mês ou período, com histórico opcional |
| Dados | Backup e restauração em arquivo |
| Configurações | Data de abertura, atividade, valor do DAS e limite anual |
 
### Próximas versões
 
- Lembrete local do vencimento do DAS
- Relatório anual para a DASN-SIMEI
- Atualização remota das regras do MEI, com confirmação da usuária
- Feed de novidades com cache offline e notificações push
 
---
 
## Stack técnica
 
| Camada | Tecnologia |
|---|---|
| Framework | [React Native](https://reactnative.dev/) com [Expo](https://expo.dev/) |
| Linguagem | TypeScript (modo `strict`) |
| Navegação | Expo Router |
| Persistência | `expo-sqlite`, com SQL puro e migrações versionadas |
| Notificações | `expo-notifications` |
| Arquivos | `expo-file-system`, `expo-sharing`, `expo-document-picker` |
| Exportação PDF | `expo-print` |
| Feedback tátil | `expo-haptics` |
| Testes | `jest-expo` |
| Build e distribuição | EAS Build |
| Gerenciador de pacotes | pnpm |
 
---
 
## Primeiros passos
 
### Pré-requisitos
 
- [Node.js](https://nodejs.org/) na versão LTS
- [pnpm](https://pnpm.io/)
- [Git](https://git-scm.com/)
- Aplicativo **Expo Go** em um dispositivo Android, para testes
- Opcional: [Android Studio](https://developer.android.com/studio), para uso de emulador
 
### Instalação
 
```bash
git clone https://github.com/SEU-USUARIO/feira-app.git
cd feira-app
pnpm install
```
 
### Execução em desenvolvimento
 
```bash
pnpm expo start
```
 
Leia o QR Code exibido no terminal com o Expo Go. O computador e o dispositivo precisam estar na mesma rede.
 
### Build para Android
 
```bash
pnpm dlx eas-cli build --platform android --profile preview
```
 
O perfil `preview`, definido em `eas.json`, gera um APK (`"buildType": "apk"`) para instalação direta no dispositivo.
 
---
 
## Scripts
 
| Comando | Descrição |
|---|---|
| `pnpm expo start` | Inicia o servidor de desenvolvimento |
| `pnpm test` | Executa a suíte de testes |
| `pnpm lint` | Executa a análise estática |
| `pnpm typecheck` | Verifica os tipos com o compilador do TypeScript |
 
---
 
## Estrutura do projeto
 
```
feira-app/
├── app/                      # Rotas e telas (Expo Router)
│   ├── _layout.tsx
│   ├── index.tsx             # Registro de vendas
│   ├── valor.tsx             # Entrada de valor
│   ├── vendas.tsx            # Vendas do dia
│   ├── corrigir/[id].tsx     # Correção de venda
│   ├── painel.tsx
│   ├── detalhes.tsx
│   ├── mais.tsx
│   ├── baixar.tsx            # Exportação
│   └── historico.tsx         # Histórico de alterações
├── src/
│   ├── domain/mei/           # Regras de negócio puras, com testes
│   ├── data/                 # Conexão SQLite, migrações e repositórios
│   ├── services/             # Backup, exportação e notificações
│   ├── ui/                   # Componentes e tokens de design
│   └── utils/                # Moeda em centavos e datas locais
├── assets/
├── app.json
└── eas.json
```
 
As regras de negócio ficam isoladas em `src/domain`, sem dependência de interface ou persistência, o que permite testá-las de forma independente.
 
---
 
## Arquitetura e dados
 
### Persistência
 
- Banco **SQLite local**, com migrações controladas por `PRAGMA user_version`.
- Valores monetários armazenados em **centavos**, como inteiros.
- Datas registradas no **fuso horário do dispositivo** (`YYYY-MM-DD`), sem conversão para UTC.
 
### Integridade e auditoria
 
- Vendas **não são excluídas fisicamente**: recebem a marcação `apagada` e deixam de compor os totais.
- Toda edição gera um registro em `venda_historico` com o estado anterior e o posterior.
- O registro do histórico é feito por **gatilhos do SQLite**, de modo que nenhuma tela consiga contorná-lo.
- Gatilhos adicionais impedem a alteração e a exclusão de registros do histórico.
- Backups e arquivos exportados podem incluir o histórico completo do período.
 
### Conectividade (versões futuras)
 
O aplicativo permanece funcional sem internet. Quando houver conexão, conteúdos remotos (regras do MEI e novidades) serão baixados, validados e armazenados em cache local. Novos valores de regras só entram em vigor após confirmação da usuária.
 
---
 
## Regras de negócio do MEI
 
Valores de referência para o ano-calendário de **2027**:
 
| Regra | 2027 | 2026 |
|---|---|---|
| Limite anual de receita bruta | R$ 110.000,00 | R$ 81.000,00 |
| Limite mensal proporcional no ano de abertura | R$ 9.166,67 | R$ 6.750,00 |
| Salário mínimo (base do INSS) | R$ 1.743,00 | R$ 1.621,00 |
| INSS (5% do salário mínimo) | R$ 87,15 | R$ 81,05 |
| DAS — comércio ou indústria | R$ 89,15 | R$ 82,05 |
| DAS — serviços | R$ 93,15 | R$ 86,05 |
| DAS — comércio e serviços | R$ 94,15 | R$ 87,05 |
| Funcionários permitidos | 2 | 1 |
 
**Observações**
 
- O limite de 2027 foi estabelecido pela Lei Complementar nº 238/2026.
- Os valores do DAS de 2027 consideram o salário mínimo anunciado pelo governo federal e a parcela de CBS/IBS. O valor definitivo é o da guia emitida no PGMEI.
- O primeiro DAS com valores de 2027 é o da competência de janeiro, com vencimento em 22/02/2027.
- No limite proporcional, a fração de mês conta como mês inteiro.
- Os valores são armazenados por ano na tabela `regra_ano` e nunca ficam fixos no código.
 
---
 
## Design
 
| Token | Valor | Uso |
|---|---|---|
| `primary` | `#2F6B45` | Ações principais e navegação |
| `mint` | `#E3F1E6` | Superfícies de destaque |
| `background` | `#F5FAF6` | Fundo das telas |
| `accent` | `#F2C14E` | Ação de salvar e números em destaque |
| `text` | `#1F2A22` | Texto principal |
| `cash` | `#8A6D1F` | Dinheiro |
| `pix` | `#2B6CB0` | Pix |
| `debit` | `#7A5AA6` | Débito |
| `credit` | `#A3466B` | Crédito |
 
- Tipografia: **Nunito**, com texto base a partir de 18 px.
- Áreas de toque de no mínimo 48 px.
- Contraste mínimo de 4,5:1 em todo texto.
 
---
 
## Roadmap
 
- [ ] Banco de dados, migrações e registro de vendas
- [ ] Vendas do dia, correções e histórico de alterações
- [ ] Painel e detalhamento
- [ ] Backup e restauração
- [ ] Exportação em Excel e PDF
- [ ] Validação em campo durante uma semana de feira
- [ ] Lembrete do DAS e relatório anual
- [ ] Atualização remota de regras e feed de novidades
 
---
 
## Contribuição
 
1. Crie uma branch a partir de `main`: `git checkout -b feat/nome-da-funcionalidade`
2. Siga o padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/) nas mensagens.
3. Garanta que `pnpm lint`, `pnpm typecheck` e `pnpm test` passem.
4. Abra um pull request descrevendo a mudança e o motivo.
 
Nunca inclua no repositório chaves de assinatura (`.jks`, `.keystore`), credenciais do EAS, arquivos `.env` ou dados reais de usuárias.
 
---
 
## Privacidade
 
O Feira não exige cadastro, não coleta dados pessoais e não envia informações a servidores. As vendas ficam armazenadas apenas no dispositivo e só saem dele quando a usuária gera um backup ou exporta um arquivo.
 
---
 
## Aviso legal
 
Este aplicativo é uma ferramenta de organização e não substitui a orientação de um contador ou do Sebrae. As regras do MEI podem mudar; consulte sempre o [Portal do Empreendedor](https://www.gov.br/mei).
 
---
 
## Licença
 
A definir.
