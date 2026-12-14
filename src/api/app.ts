import "reflect-metadata";
import express, { Express, Request, RequestHandler, Response } from "express";
import { v4 as uuid } from "uuid";
import Address from "../modules/@shared/domain/value-object/address";
import CheckoutFacadeFactory from "../modules/checkout/factory/checkout.facade.factory";
import ClientAdmFacadeFactory from "../modules/client-adm/factory/client-adm.facade.factory";
import InvoiceFacadeFactory from "../modules/invoice/factory/invoice.facade.factory";
import PaymentFacadeFactory from "../modules/payment/factory/payment.facade.factory";
import ProductAdmFacadeFactory from "../modules/product-adm/factory/facade.factory";
import StoreCatalogFacadeFactory from "../modules/store-catalog/factory/facade.factory";

type AsyncHandler = (req: Request, res: Response) => Promise<void>;

function asyncHandler(handler: AsyncHandler): RequestHandler {
  return (req, res, next) => {
    handler(req, res).catch(next);
  };
}

function invalidRequest(res: Response, message: string): void {
  res.status(400).json({ error: message });
}

export function createApp(): Express {
  const app = express();
  app.use(express.json());

  const productFacade = ProductAdmFacadeFactory.create();
  const clientFacade = ClientAdmFacadeFactory.create();
  const catalogFacade = StoreCatalogFacadeFactory.create();
  const checkoutFacade = CheckoutFacadeFactory.create();
  const paymentFacade = PaymentFacadeFactory.create();
  const invoiceFacade = InvoiceFacadeFactory.create();

  app.post(
    "/products",
    asyncHandler(async (req, res) => {
      const input = req.body;
      if (
        !input.name ||
        !input.description ||
        !Number.isFinite(input.purchasePrice) ||
        !Number.isFinite(input.stock) ||
        (input.salesPrice !== undefined && !Number.isFinite(input.salesPrice))
      ) {
        invalidRequest(res, "Invalid product data");
        return;
      }

      const product = {
        id: input.id || uuid(),
        name: input.name,
        description: input.description,
        purchasePrice: input.purchasePrice,
        salesPrice: input.salesPrice ?? input.purchasePrice,
        stock: input.stock,
      };
      await productFacade.addProduct(product);
      res.status(201).json(product);
    })
  );

  app.post(
    "/clients",
    asyncHandler(async (req, res) => {
      const input = req.body;
      const address = input.address;
      if (
        !input.name ||
        !input.email ||
        !input.document ||
        !address ||
        !address.street ||
        !address.number ||
        !address.city ||
        !address.state ||
        !address.zipCode
      ) {
        invalidRequest(res, "Invalid client data");
        return;
      }

      const client = {
        id: input.id || uuid(),
        name: input.name,
        email: input.email,
        document: input.document,
        address: new Address(
          address.street,
          address.number,
          address.complement || "",
          address.city,
          address.state,
          address.zipCode
        ),
      };
      await clientFacade.add(client);
      res.status(201).json({
        id: client.id,
        name: client.name,
        email: client.email,
        document: client.document,
        address: {
          street: client.address.street,
          number: client.address.number,
          complement: client.address.complement,
          city: client.address.city,
          state: client.address.state,
          zipCode: client.address.zipCode,
        },
      });
    })
  );

  app.post(
    "/checkout",
    asyncHandler(async (req, res) => {
      const input = req.body;
      if (
        !input.clientId ||
        !Array.isArray(input.products) ||
        input.products.length === 0 ||
        input.products.some((product: { productId?: string }) => !product.productId)
      ) {
        invalidRequest(res, "Invalid checkout data");
        return;
      }

      const order = await checkoutFacade.placeOrder(input);
      const [client, products] = await Promise.all([
        clientFacade.find({ id: input.clientId }),
        Promise.all(
          input.products.map((product: { productId: string }) =>
            catalogFacade.find({ id: product.productId })
          )
        ),
      ]);

      const payment = await paymentFacade.process({
        orderId: order.id,
        amount: order.total,
      });
      const invoice = await invoiceFacade.generate({
        name: client.name,
        document: client.document,
        street: client.address.street,
        number: client.address.number,
        complement: client.address.complement || "",
        city: client.address.city,
        state: client.address.state,
        zipCode: client.address.zipCode,
        items: products.map((product) => ({
          id: uuid(),
          name: product.name,
          price: product.salesPrice,
        })),
      });

      res.status(201).json({
        ...order,
        payment,
        invoiceId: invoice.id,
      });
    })
  );

  app.get(
    "/invoice/:id",
    asyncHandler(async (req, res) => {
      const invoice = await invoiceFacade.find({ id: req.params.id });
      res.status(200).json(invoice);
    })
  );

  app.use(
    (error: Error, _req: Request, res: Response, _next: (error?: Error) => void) => {
      res.status(500).json({ error: error.message || "Internal server error" });
    }
  );

  return app;
}
