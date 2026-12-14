import { createApp } from "./api/app";
import createDatabase from "./infrastructure/database/sequelize";
import createMigrator from "./infrastructure/database/migrations";

async function start(): Promise<void> {
  const sequelize = createDatabase();
  await createMigrator(sequelize).up();
  const port = Number(process.env.PORT) || 3000;
  createApp().listen(port, () => {
    console.log(`API listening on port ${port}`);
  });
}

start().catch((error: Error) => {
  console.error(error);
  process.exitCode = 1;
});
