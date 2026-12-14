import { Sequelize } from "sequelize-typescript";
import { ClientModel } from "../../modules/client-adm/repository/client.model";
import { ProductModel as ProductAdmModel } from "../../modules/product-adm/repository/product.model";
import OrderItemModel from "../../modules/checkout/repository/order-item.model";
import OrderModel from "../../modules/checkout/repository/order.model";
import InvoiceItemModel from "../../modules/invoice/repository/invoice-item.model";
import InvoiceModel from "../../modules/invoice/repository/invoice.model";
import TransactionModel from "../../modules/payment/repository/transaction.model";
import CatalogProductModel from "../../modules/store-catalog/repository/product.model";

export function registerModels(sequelize: Sequelize): void {
  sequelize.addModels([
    ClientModel,
    ProductAdmModel,
    CatalogProductModel,
    OrderModel,
    OrderItemModel,
    InvoiceModel,
    InvoiceItemModel,
    TransactionModel,
  ]);
}
