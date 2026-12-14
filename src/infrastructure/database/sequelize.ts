import "reflect-metadata";
import { Sequelize } from "sequelize-typescript";
import { registerModels } from "./models";

export default function createDatabase(): Sequelize {
  const sequelize = new Sequelize({
    dialect: "sqlite",
    storage: process.env.DATABASE_STORAGE || "database.sqlite",
    logging: false,
  });
  registerModels(sequelize);
  return sequelize;
}
