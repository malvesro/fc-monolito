import { Sequelize } from "sequelize-typescript";
import Address from "../../@shared/domain/value-object/address";
import Id from "../../@shared/domain/value-object/id.value-object";
import Invoice from "../domain/invoice.entity";
import InvoiceItems from "../domain/invoice-items.entity";
import InvoiceItemModel from "./invoice-item.model";
import InvoiceModel from "./invoice.model";
import InvoiceRepository from "./invoice.repository";

describe("InvoiceRepository test", () => {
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

  it("should add an invoice and its items", async () => {
    const createdAt = new Date("2024-01-02T03:04:05.000Z");
    const updatedAt = new Date("2024-01-03T03:04:05.000Z");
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
      updatedAt,
    });

    const repository = new InvoiceRepository();
    await repository.add(invoice);

    const savedInvoice = await InvoiceModel.findOne({
      where: { id: "invoice-1" },
    });
    expect(savedInvoice.id).toBe("invoice-1");
    expect(savedInvoice.name).toBe("Ana Silva");
    expect(savedInvoice.document).toBe("12345678900");
    expect(savedInvoice.street).toBe("Rua das Flores");
    expect(savedInvoice.number).toBe("10");
    expect(savedInvoice.complement).toBe("Apto 2");
    expect(savedInvoice.city).toBe("São Paulo");
    expect(savedInvoice.state).toBe("SP");
    expect(savedInvoice.zipCode).toBe("01000-000");
    expect(savedInvoice.createdAt).toEqual(createdAt);
    expect(savedInvoice.updatedAt).toEqual(updatedAt);

    const savedItems = await InvoiceItemModel.findAll({
      where: { invoiceId: "invoice-1" },
      order: [["itemOrder", "ASC"]],
    });
    expect(
      savedItems.map((item) => ({
        id: item.id,
        invoiceId: item.invoiceId,
        name: item.name,
        price: item.price,
        itemOrder: item.itemOrder,
      }))
    ).toEqual([
      {
        id: "item-1",
        invoiceId: "invoice-1",
        name: "Produto 1",
        price: 12.5,
        itemOrder: 0,
      },
      {
        id: "item-2",
        invoiceId: "invoice-1",
        name: "Produto 2",
        price: 7.5,
        itemOrder: 1,
      },
    ]);
  });

  it("should find an invoice and its items", async () => {
    const createdAt = new Date("2024-01-02T03:04:05.000Z");
    const updatedAt = new Date("2024-01-03T03:04:05.000Z");
    await InvoiceModel.create({
      id: "invoice-1",
      name: "Ana Silva",
      document: "12345678900",
      street: "Rua das Flores",
      number: "10",
      complement: "Apto 2",
      city: "São Paulo",
      state: "SP",
      zipCode: "01000-000",
      createdAt,
      updatedAt,
    });
    await InvoiceItemModel.create({
      id: "item-2",
      invoiceId: "invoice-1",
      name: "Produto 2",
      price: 7.5,
      itemOrder: 1,
    });
    await InvoiceItemModel.create({
      id: "item-1",
      invoiceId: "invoice-1",
      name: "Produto 1",
      price: 12.5,
      itemOrder: 0,
    });

    const repository = new InvoiceRepository();
    const invoice = await repository.find("invoice-1");

    expect(invoice.id.id).toBe("invoice-1");
    expect(invoice.name).toBe("Ana Silva");
    expect(invoice.document).toBe("12345678900");
    expect(invoice.address).toEqual(
      new Address(
        "Rua das Flores",
        "10",
        "Apto 2",
        "São Paulo",
        "SP",
        "01000-000"
      )
    );
    expect(
      invoice.items.map((item) => ({
        id: item.id.id,
        name: item.name,
        price: item.price,
      }))
    ).toEqual([
      { id: "item-1", name: "Produto 1", price: 12.5 },
      { id: "item-2", name: "Produto 2", price: 7.5 },
    ]);
    expect(invoice.createdAt).toEqual(createdAt);
    expect(invoice.updatedAt).toEqual(updatedAt);
  });
});
