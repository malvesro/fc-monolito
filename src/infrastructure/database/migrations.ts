import { DataTypes, Sequelize } from "sequelize";
import { SequelizeStorage, Umzug } from "umzug";

export default function createMigrator(sequelize: Sequelize) {
  return new Umzug<Sequelize>({
    migrations: [
      {
        name: "create-monolith-schema",
        up: async ({ context }) => {
          const query = context.getQueryInterface();

          await query.createTable("products", {
            id: { type: DataTypes.STRING, primaryKey: true, allowNull: false },
            name: { type: DataTypes.STRING, allowNull: false },
            description: { type: DataTypes.STRING, allowNull: false },
            purchasePrice: { type: DataTypes.FLOAT, allowNull: true },
            salesPrice: { type: DataTypes.FLOAT, allowNull: true },
            stock: { type: DataTypes.INTEGER, allowNull: true },
            createdAt: { type: DataTypes.DATE, allowNull: true },
            updatedAt: { type: DataTypes.DATE, allowNull: true },
          });

          await query.createTable("client", {
            id: { type: DataTypes.STRING, primaryKey: true, allowNull: false },
            name: { type: DataTypes.STRING, allowNull: false },
            email: { type: DataTypes.STRING, allowNull: false },
            document: { type: DataTypes.STRING, allowNull: false },
            street: { type: DataTypes.STRING, allowNull: false },
            number: { type: DataTypes.STRING, allowNull: false },
            complement: { type: DataTypes.STRING, allowNull: true },
            city: { type: DataTypes.STRING, allowNull: false },
            state: { type: DataTypes.STRING, allowNull: false },
            zipcode: { type: DataTypes.STRING, allowNull: false },
            createdAt: { type: DataTypes.DATE, allowNull: false },
            updatedAt: { type: DataTypes.DATE, allowNull: false },
          });

          await query.createTable("orders", {
            id: { type: DataTypes.STRING, primaryKey: true, allowNull: false },
            clientId: { type: DataTypes.STRING, allowNull: false },
            clientName: { type: DataTypes.STRING, allowNull: false },
            clientEmail: { type: DataTypes.STRING, allowNull: false },
            street: { type: DataTypes.STRING, allowNull: false },
            number: { type: DataTypes.STRING, allowNull: false },
            complement: { type: DataTypes.STRING, allowNull: true },
            city: { type: DataTypes.STRING, allowNull: false },
            state: { type: DataTypes.STRING, allowNull: false },
            zipCode: { type: DataTypes.STRING, allowNull: false },
            total: { type: DataTypes.FLOAT, allowNull: false },
            status: { type: DataTypes.STRING, allowNull: false },
          });

          await query.createTable("order_items", {
            id: { type: DataTypes.STRING, primaryKey: true, allowNull: false },
            orderId: { type: DataTypes.STRING, allowNull: false },
            productId: { type: DataTypes.STRING, allowNull: false },
            name: { type: DataTypes.STRING, allowNull: false },
            description: { type: DataTypes.STRING, allowNull: false },
            salesPrice: { type: DataTypes.FLOAT, allowNull: false },
            itemOrder: { type: DataTypes.INTEGER, allowNull: false },
          });

          await query.createTable("invoices", {
            id: { type: DataTypes.STRING, primaryKey: true, allowNull: false },
            name: { type: DataTypes.STRING, allowNull: false },
            document: { type: DataTypes.STRING, allowNull: false },
            street: { type: DataTypes.STRING, allowNull: false },
            number: { type: DataTypes.STRING, allowNull: false },
            complement: { type: DataTypes.STRING, allowNull: false },
            city: { type: DataTypes.STRING, allowNull: false },
            state: { type: DataTypes.STRING, allowNull: false },
            zipCode: { type: DataTypes.STRING, allowNull: false },
            createdAt: { type: DataTypes.DATE, allowNull: false },
            updatedAt: { type: DataTypes.DATE, allowNull: false },
          });

          await query.createTable("invoice_items", {
            id: { type: DataTypes.STRING, primaryKey: true, allowNull: false },
            invoiceId: {
              type: DataTypes.STRING,
              primaryKey: true,
              allowNull: false,
            },
            name: { type: DataTypes.STRING, allowNull: false },
            price: { type: DataTypes.FLOAT, allowNull: false },
            itemOrder: { type: DataTypes.INTEGER, allowNull: false },
          });

          await query.createTable("transactions", {
            id: { type: DataTypes.STRING, primaryKey: true, allowNull: false },
            order_id: { type: DataTypes.STRING, allowNull: false },
            amount: { type: DataTypes.FLOAT, allowNull: false },
            status: { type: DataTypes.STRING, allowNull: false },
            created_at: { type: DataTypes.DATE, allowNull: false },
            updated_at: { type: DataTypes.DATE, allowNull: false },
          });
        },
        down: async ({ context }) => {
          const query = context.getQueryInterface();
          await query.dropTable("transactions");
          await query.dropTable("invoice_items");
          await query.dropTable("invoices");
          await query.dropTable("order_items");
          await query.dropTable("orders");
          await query.dropTable("client");
          await query.dropTable("products");
        },
      },
    ],
    context: sequelize,
    storage: new SequelizeStorage({ sequelize }),
    logger: undefined,
  });
}
