import Address from "../../../@shared/domain/value-object/address";
import Id from "../../../@shared/domain/value-object/id.value-object";
import Invoice from "../../domain/invoice.entity";
import InvoiceItems from "../../domain/invoice-items.entity";
import InvoiceGateway from "../../gateway/invoice.gateway";
import FindInvoiceUseCase from "./find-invoice.usecase";

describe("FindInvoiceUseCase", () => {
  it("finds an invoice and returns its address, items, and total", async () => {
    const createdAt = new Date("2024-01-01T00:00:00.000Z");
    const invoice = new Invoice({
      id: new Id("invoice-1"),
      name: "Ana Silva",
      document: "12345678900",
      address: new Address(
        "Rua das Flores",
        "10",
        "Apto 2",
        "São Paulo",
        "SP",
        "01000-000"
      ),
      items: [
        new InvoiceItems({
          id: new Id("item-1"),
          name: "Produto 1",
          price: 12.5,
        }),
        new InvoiceItems({
          id: new Id("item-2"),
          name: "Produto 2",
          price: 7.5,
        }),
      ],
      createdAt,
    });
    const repository: InvoiceGateway = {
      add: jest.fn(),
      find: jest.fn().mockResolvedValue(invoice),
    };
    const useCase = new FindInvoiceUseCase(repository);

    const output = await useCase.execute({ id: "invoice-1" });

    expect(repository.find).toHaveBeenCalledWith("invoice-1");
    expect(output).toEqual({
      id: "invoice-1",
      name: "Ana Silva",
      document: "12345678900",
      address: {
        street: "Rua das Flores",
        number: "10",
        complement: "Apto 2",
        city: "São Paulo",
        state: "SP",
        zipCode: "01000-000",
      },
      items: [
        { id: "item-1", name: "Produto 1", price: 12.5 },
        { id: "item-2", name: "Produto 2", price: 7.5 },
      ],
      total: 20,
      createdAt,
    });
  });
});
