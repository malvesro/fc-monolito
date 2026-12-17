# Monólito Full Cycle

Projeto de referência para uma arquitetura de monólito modular em TypeScript. Os módulos ficam isolados em `src/modules` e integram-se por meio de Facades.

## Requisitos

- Node.js e npm

## Instalação

Instale as dependências usando o lockfile do projeto:

```bash
npm ci
```

## Testes

Execute a suíte completa (inclui verificação de tipos TypeScript antes dos testes):

```bash
npm test -- --runInBand
```

Para executar somente os testes do módulo de Invoice:

```bash
npx jest --runInBand src/modules/invoice
```

### Cobertura do módulo de Invoice

- `src/modules/invoice/usecase/generate-invoice/generate-invoice.usecase.spec.ts` valida que o Use Case cria a entidade Invoice com os dados recebidos, chama o gateway para persistir a nota e retorna os itens e o total calculado.
- `src/modules/invoice/usecase/find-invoice/find-invoice.usecase.spec.ts` valida a busca pelo identificador e a montagem da resposta com endereço, itens, total e data de criação.
- `src/modules/invoice/repository/invoice.repository.spec.ts` testa isoladamente a persistência de uma nota e seus itens (`add`) e a recuperação da nota, incluindo endereço e ordenação dos itens (`find`).
- `src/modules/invoice/facade/invoice.facade.spec.ts` valida a integração pela Facade criada pela Factory: gera uma nota, persiste e recupera os dados pelo contrato público. Também verifica que itens com os mesmos IDs podem aparecer em notas diferentes.

Os testes do repositório e da Facade usam SQLite em memória, sem necessidade de configurar um banco externo.

## API Web

### Executar

Instale as dependências e inicie a API:

```bash
npm ci
npm start
```

A API inicia por padrão em `http://localhost:3000`, aplica as migrations e usa SQLite no arquivo `database.sqlite`. É possível configurar `PORT` e `DATABASE_STORAGE` por variáveis de ambiente, por exemplo:

```bash
PORT=4000 DATABASE_STORAGE=./monolith.sqlite npm start
```

Para executar os testes unitários e E2E da API com Supertest:

```bash
npm run test
```

Os testes E2E usam SQLite em memória e aplicam as migrations antes de cada cenário.

### Migração da tabela `products`

Foi identificado um erro de inserção causado pelos models de `product-adm` e `store-catalog` apontarem para a mesma tabela `products`, mas declararem colunas diferentes. Ao criar o esquema automaticamente pelo Sequelize, apenas a definição de um dos models era aplicada; assim, operações do outro módulo falhavam por falta de colunas como `purchasePrice`/`stock` ou `salesPrice`. A correção é criar a tabela compartilhada por migration, incluindo os campos de ambos os módulos, em vez de depender de `sequelize.sync()` para esse esquema. A migration está em `src/infrastructure/database/migrations.ts` e é aplicada na inicialização da API e nos testes E2E.

### Rotas

| Método | Rota | Descrição |
| --- | --- | --- |
| `POST` | `/products` | Cadastra produto com `name`, `description`, `purchasePrice` e `stock`; `salesPrice` é opcional e, se omitido, assume o valor de `purchasePrice`. `id` é opcional. |
| `POST` | `/clients` | Cadastra cliente com `name`, `email`, `document` e `address` (`street`, `number`, `complement`, `city`, `state`, `zipCode`). `id` é opcional. |
| `POST` | `/checkout` | Recebe `clientId` e `products` (lista de `{ "productId": "..." }`), valida estoque, processa o pagamento e gera uma nota fiscal. A resposta inclui `invoiceId`. |
| `GET` | `/invoice/:id` | Consulta a nota fiscal gerada durante o checkout. |

Exemplo de checkout:

```json
{
  "clientId": "client-id",
  "products": [{ "productId": "product-id" }]
}
```

As rotas de cadastro e checkout respondem com `201 Created`; a consulta da nota responde com `200 OK`. O teste E2E em `src/api/app.e2e.spec.ts` cobre as quatro rotas, incluindo os corpos de resposta.

## Módulo de Invoice

O módulo `src/modules/invoice` encapsula a geração e a consulta de notas fiscais. Seus componentes públicos são `InvoiceFacadeInterface` e `InvoiceFacadeFactory`; os Use Cases, entidades, gateway e repositórios são detalhes internos do módulo. A persistência SQL armazena notas e itens em tabelas separadas.

### Contratos dos Use Cases

O código declara e utiliza os seguintes nomes de interfaces: `FindInvoiceUseCaseInputDTO`, `FindInvoiceUseCaseOutputDTO`, `GenerateInvoiceUseCaseInputDto` e `GenerateInvoiceUseCaseOutputDto`.

Os DTOs dos Use Cases seguem os contratos especificados:

- `FindInvoiceUseCase`: recebe somente `{ id: string }`. Retorna `id`, `name`, `document`, `address` (com `street`, `number`, `complement`, `city`, `state` e `zipCode`), `items` (cada um com `id`, `name` e `price`), `total` e `createdAt: Date`.
- `GenerateInvoiceUseCase`: recebe `name`, `document`, os campos achatados do endereço (`street`, `number`, `complement`, `city`, `state`, `zipCode`) e `items` (cada um com `id`, `name` e `price`). Retorna esses dados, mais o `id` gerado para a nota e `total`; não retorna `address` aninhado nem `createdAt`.
