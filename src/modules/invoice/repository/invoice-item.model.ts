import { Column, Model, PrimaryKey, Table } from "sequelize-typescript";

@Table({
  tableName: "invoice_items",
  timestamps: false,
})
export default class InvoiceItemModel extends Model {
  @PrimaryKey
  @Column({ allowNull: false })
  id: string;

  @PrimaryKey
  @Column({ allowNull: false })
  invoiceId: string;

  @Column({ allowNull: false })
  name: string;

  @Column({ allowNull: false, type: "FLOAT" })
  price: number;

  @Column({ allowNull: false })
  itemOrder: number;
}
