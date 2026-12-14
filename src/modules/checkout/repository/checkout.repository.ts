import Address from "../../@shared/domain/value-object/address";
import Id from "../../@shared/domain/value-object/id.value-object";
import Client from "../domain/client.entity";
import Order from "../domain/order.entity";
import Product from "../domain/product.entity";
import CheckoutGateway from "../gateway/checkout.gateway";
import OrderItemModel from "./order-item.model";
import OrderModel from "./order.model";

export default class CheckoutRepository implements CheckoutGateway {
  async addOrder(order: Order): Promise<void> {
    const sequelize = OrderModel.sequelize;
    if (!sequelize) {
      throw new Error("Checkout models are not connected to a database");
    }

    await sequelize.transaction(async (transaction) => {
      await OrderModel.create(
        {
          id: order.id.id,
          clientId: order.client.id.id,
          clientName: order.client.name,
          clientEmail: order.client.email,
          street: order.client.address.street,
          number: order.client.address.number,
          complement: order.client.address.complement,
          city: order.client.address.city,
          state: order.client.address.state,
          zipCode: order.client.address.zipCode,
          total: order.total,
          status: order.status,
        },
        { transaction }
      );

      await Promise.all(
        order.products.map((product, itemOrder) =>
          OrderItemModel.create(
            {
              id: new Id().id,
              orderId: order.id.id,
              productId: product.id.id,
              name: product.name,
              description: product.description,
              salesPrice: product.salesPrice,
              itemOrder,
            },
            { transaction }
          )
        )
      );
    });
  }

  async findOrder(id: string): Promise<Order | null> {
    const order = await OrderModel.findOne({ where: { id } });
    if (!order) {
      return null;
    }

    const items = await OrderItemModel.findAll({
      where: { orderId: id },
      order: [["itemOrder", "ASC"]],
    });

    return new Order({
      id: new Id(order.id),
      client: new Client({
        id: new Id(order.clientId),
        name: order.clientName,
        email: order.clientEmail,
        address: new Address(
          order.street,
          order.number,
          order.complement,
          order.city,
          order.state,
          order.zipCode
        ),
      }),
      products: items.map(
        (item) =>
          new Product({
            id: new Id(item.productId),
            name: item.name,
            description: item.description,
            salesPrice: item.salesPrice,
          })
      ),
      status: order.status,
    });
  }
}
