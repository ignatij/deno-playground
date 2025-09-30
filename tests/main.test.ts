import { assertEquals } from "@std/assert";
import { app } from "../src/main.ts";
import { query } from "../db.ts";

const PORT = 8001; // test runs on separate port
const BASE_URL = `http://localhost:${PORT}`;

let controller: AbortController;

const truncate = async () => {
  await query(`
    DELETE FROM items RETURNING *
    `);
};

Deno.test.beforeEach(async () => {
  await truncate();
});

Deno.test({
  name: "CRUD API E2E",
  sanitizeResources: false,
  sanitizeOps: false,
  async fn(t) {
    // Start server in background
    controller = new AbortController();
    app.listen({ port: PORT, signal: controller.signal });

    // small delay to ensure server is up
    await new Promise((r) => setTimeout(r, 100));

    // --- CREATE ---
    await t.step("Create item", async () => {
      const res = await fetch(`${BASE_URL}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Test Item" }),
      });
      assertEquals(res.status, 201);
      const json = await res.json();
      assertEquals(json.name, "Test Item");
    });

    // --- READ ---
    await t.step("Get all items", async () => {
      // need to manually remove it as there's no before each
      await truncate();
      await fetch(`${BASE_URL}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Test Item" }),
      });
      const res = await fetch(`${BASE_URL}/items`);
      const json = await res.json();
      assertEquals(Array.isArray(json), true);
      assertEquals(json.length, 1);
    });

    await t.step("Get item by id", async () => {
      const response = await fetch(`${BASE_URL}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Test Item" }),
      });
      const createdItem = await response.json();
      const res = await fetch(`${BASE_URL}/items/${createdItem.id}`);
      const json = await res.json();
      assertEquals(json.name, "Test Item");
    });

    // --- UPDATE ---
    await t.step("Update item", async () => {
      const response = await fetch(`${BASE_URL}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Test Item" }),
      });
      const createdItem = await response.json();
      const res = await fetch(`${BASE_URL}/items/${createdItem.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Updated Item" }),
      });
      const json = await res.json();
      assertEquals(json.name, "Updated Item");
    });

    // --- DELETE ---
    await t.step("Delete item", async () => {
      const response = await fetch(`${BASE_URL}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Test Item" }),
      });
      const createdItem = await response.json();
      const res = await fetch(`${BASE_URL}/items/${createdItem.id}`, {
        method: "DELETE",
      });
      assertEquals(res.status, 204);
    });

    // stop server
    controller.abort();
  },
});
