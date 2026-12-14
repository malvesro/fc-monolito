import { Sequelize } from "sequelize-typescript";
import InvoiceFacadeFactory from "../factory/invoice.facade.factory";
import InvoiceItemModel from "../repository/invoice-item.model";
import InvoiceModel from "../repository/invoice.model";

describe("InvoiceFacade integration", () => {
  let sequelize: Sequelize;

  beforeEach(async () => {
    sequelize = new Sequelize({
      dialect: "sqlite",
      storage: ":memory:",
      logging: false,
      sync: { force: true },
    });
    await sequelize.addModels([InvoiceModel, InvoiceItemModel]);
    await sequelize.sync();
  });

  afterEach(async () => {
    await sequelize.close();
  });

  it("generates and finds an invoice through the public facade", async () => {
    const facade = InvoiceFacadeFactory.create();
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

    const generated = await facade.generate(input);
    const found = await facade.find({ id: generated.id });

    expect(generated).toEqual({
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
    expect(found).toEqual({
      id: generated.id,
      name: input.name,
      document: input.document,
      address: {
        street: input.street,
        number: input.number,
        complement: input.complement,
        city: input.city,
        state: input.state,
        zipCode: input.zipCode,
      },
      items: input.items,
      total: 20,
      createdAt: expect.any(Date),
    });

    const secondInvoice = await facade.generate({
      ...input,
      name: "Bruno Silva",
    });
    const secondInvoiceFound = await facade.find({ id: secondInvoice.id });

    expect(secondInvoiceFound.name).toBe("Bruno Silva");
    expect(secondInvoiceFound.items).toEqual(input.items);
  });
});
