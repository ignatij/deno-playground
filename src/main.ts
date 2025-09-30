import { Application } from "@oak/oak";
import { PgItemRepository } from "./adapters/postgres_item_repository.ts";
import { ItemService } from "./usecases/item_service.ts";
import { createItemRouter } from "./controllers/item_controller.ts";
import { query } from "../db.ts";

async function ensureSchema() {
  await query(`
    CREATE TABLE IF NOT EXISTS items (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL
    )
  `);
}

await ensureSchema();

const repo = new PgItemRepository();
const service = new ItemService(repo);
const router = createItemRouter(service);

const app = new Application();
app.use(router.routes());
app.use(router.allowedMethods());

if (import.meta.main) {
  console.log("Server listening on http://localhost:8000");
  await app.listen({ port: 8000 });
}

// export app for tests that might need it
export { app, createItemRouter, ItemService };
