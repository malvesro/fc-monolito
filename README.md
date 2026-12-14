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
- `src/modules/invoice/facade/invoice.facade.spec.ts` valida a integração pela Facade criada pela Factory: gera uma nota, persiste e recupera os dados pelo contrato público. Também verifica que itens com os mesmos IDs podem aparecer em notas diferentes.

O teste da Facade usa SQLite em memória, sem necessidade de configurar um banco externo.

## Módulo de Invoice

O módulo `src/modules/invoice` encapsula a geração e a consulta de notas fiscais. Seus componentes públicos são `InvoiceFacadeInterface` e `InvoiceFacadeFactory`; os Use Cases, entidades, gateway e repositórios são detalhes internos do módulo. A persistência SQL armazena notas e itens em tabelas separadas.

### Contratos dos Use Cases

O código declara e utiliza os seguintes nomes de interfaces: `FindInvoiceUseCaseInputDTO`, `FindInvoiceUseCaseOutputDTO`, `GenerateInvoiceUseCaseInputDto` e `GenerateInvoiceUseCaseOutputDto`.

Os DTOs dos Use Cases seguem os contratos especificados:

- `FindInvoiceUseCase`: recebe somente `{ id: string }`. Retorna `id`, `name`, `document`, `address` (com `street`, `number`, `complement`, `city`, `state` e `zipCode`), `items` (cada um com `id`, `name` e `price`), `total` e `createdAt: Date`.
- `GenerateInvoiceUseCase`: recebe `name`, `document`, os campos achatados do endereço (`street`, `number`, `complement`, `city`, `state`, `zipCode`) e `items` (cada um com `id`, `name` e `price`). Retorna esses dados, mais o `id` gerado para a nota e `total`; não retorna `address` aninhado nem `createdAt`.
