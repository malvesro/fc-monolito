import { Sequelize } from "sequelize-typescript";
import request from "supertest";
import { createApp } from "./app";
import createMigrator from "../infrastructure/database/migrations";
import { registerModels } from "../infrastructure/database/models";

describe("Monolith API (E2E)", () => {
  let sequelize: Sequelize;
  let migration: ReturnType<typeof createMigrator>;
  let app: ReturnType<typeof createApp>;

  const product = {
    id: "product-e2e-1",
    name: "Full Cycle Book",
    description: "A book about software architecture",
    purchasePrice: 50,
    salesPrice: 100,
    stock: 5,
  };

  const client = {
    id: "client-e2e-1",
    name: "Ada Lovelace",
    email: "ada@example.com",
    document: "12345678900",
    address: {
      street: "Main Street",
      number: "42",
      complement: "Apt 1",
      city: "London",
      state: "London",
      zipCode: "SW1A 1AA",
    },
  };

  beforeEach(async () => {
    sequelize = new Sequelize({
      dialect: "sqlite",
      storage: ":memory:",
      logging: false,
    });
    registerModels(sequelize);
    migration = createMigrator(sequelize);
    await migration.up();
    app = createApp();
  });

  afterEach(async () => {
    await migration.down();
    await sequelize.close();
  });

  it("creates a product", async () => {
    const response = await request(app).post("/products").send(product);

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject(product);
  });

  it("creates a client", async () => {
    const response = await request(app).post("/clients").send(client);

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject(client);
  });

  it("processes a checkout and returns the generated invoice id", async () => {
    await request(app).post("/products").send(product).expect(201);
    await request(app).post("/clients").send(client).expect(201);

    const response = await request(app)
      .post("/checkout")
      .send({ clientId: client.id, products: [{ productId: product.id }] });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      total: product.salesPrice,
      products: [{ productId: product.id }],
      payment: {
        orderId: expect.any(String),
        amount: product.salesPrice,
        status: expect.any(String),
      },
      invoiceId: expect.any(String),
    });
  });

  it("retrieves the invoice created during checkout", async () => {
    await request(app).post("/products").send(product).expect(201);
    await request(app).post("/clients").send(client).expect(201);
    const checkout = await request(app)
      .post("/checkout")
      .send({ clientId: client.id, products: [{ productId: product.id }] })
      .expect(201);

    const response = await request(app).get(`/invoice/${checkout.body.invoiceId}`);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      id: checkout.body.invoiceId,
      name: client.name,
      document: client.document,
      address: client.address,
      items: [{ name: product.name, price: product.salesPrice }],
      total: product.salesPrice,
    });
  });
});
