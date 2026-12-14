import { Column, Model, PrimaryKey, Table } from "sequelize-typescript";

@Table({ tableName: "order_items", timestamps: false })
export default class OrderItemModel extends Model {
  @PrimaryKey
  @Column({ allowNull: false })
  id: string;

  @Column({ allowNull: false })
  orderId: string;

  @Column({ allowNull: false })
  productId: string;

  @Column({ allowNull: false })
  name: string;

  @Column({ allowNull: false })
  description: string;

  @Column({ allowNull: false })
  salesPrice: number;

  @Column({ allowNull: false })
  itemOrder: number;
}
