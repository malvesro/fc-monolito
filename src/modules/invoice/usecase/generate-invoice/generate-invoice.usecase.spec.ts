import Invoice from "../../domain/invoice.entity";
import InvoiceGateway from "../../gateway/invoice.gateway";
import GenerateInvoiceUseCase from "./generate-invoice.usecase";

describe("GenerateInvoiceUseCase", () => {
  it("creates an invoice and returns its total", async () => {
    const repository: InvoiceGateway = {
      add: jest.fn().mockResolvedValue(undefined),
      find: jest.fn(),
    };
    const useCase = new GenerateInvoiceUseCase(repository);
    const input = {
      name: "Ana Silva",
      document: "12345678900",
      street: "Rua das Flores",
      number: "10",
      complement: "Apto 2",
      city: "São Paulo",
      state: "SP",
      zipCode: "01000-000",
      items: [
        { id: "item-1", name: "Produto 1", price: 12.5 },
        { id: "item-2", name: "Produto 2", price: 7.5 },
      ],
    };

    const output = await useCase.execute(input);

    expect(repository.add).toHaveBeenCalledTimes(1);
    expect(repository.add).toHaveBeenCalledWith(expect.any(Invoice));
    expect(output).toEqual({
      id: expect.any(String),
      name: input.name,
      document: input.document,
      street: input.street,
      number: input.number,
      complement: input.complement,
      city: input.city,
      state: input.state,
      zipCode: input.zipCode,
      items: input.items,
      total: 20,
    });
  });
});
