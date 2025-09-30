import { Router } from "@oak/oak";
import { query } from "./db.ts";

export const router = new Router();

router
  .get("/items", async (ctx) => {
    const items = await query<{ id: number; name: string }>(
      "SELECT * FROM items ORDER BY id"
    );
    ctx.response.body = items;
  })
  .get("/items/:id", async (ctx) => {
    const id = parseInt(ctx.params.id || "");
    const items = await query<{ id: number; name: string }>(
      "SELECT * FROM items WHERE id = $1",
      [id]
    );
    if (items.length > 0) {
      ctx.response.body = items[0];
    } else {
      ctx.response.status = 404;
      ctx.response.body = { error: "Item not found" };
    }
  })
  .post("/items", async (ctx) => {
    const body = await ctx.request.body.json();
    const { name } = body;
    const items = await query<{ id: number; name: string }>(
      "INSERT INTO items (name) VALUES ($1) RETURNING *",
      [name]
    );
    ctx.response.status = 201;
    ctx.response.body = items[0];
  })
  .put("/items/:id", async (ctx) => {
    const id = parseInt(ctx.params.id || "");
    const body = await ctx.request.body.json();
    const { name } = body;
    const items = await query<{ id: number; name: string }>(
      "UPDATE items SET name = $1 WHERE id = $2 RETURNING *",
      [name, id]
    );
    if (items.length > 0) {
      ctx.response.body = items[0];
    } else {
      ctx.response.status = 404;
      ctx.response.body = { error: "Item not found" };
    }
  })
  .delete("/items/:id", async (ctx) => {
    const id = parseInt(ctx.params.id || "");
    const items = await query("DELETE FROM items WHERE id = $1 RETURNING *", [
      id,
    ]);
    if (items.length > 0) {
      ctx.response.status = 204;
    } else {
      ctx.response.status = 404;
      ctx.response.body = { error: "Item not found" };
    }
  });
