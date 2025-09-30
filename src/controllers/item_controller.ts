import { Context, Router } from "@oak/oak";
import type { ItemService } from "../usecases/item_service.ts";
import { Result } from "../domain/result.ts";
import { ResponseBody } from "@oak/oak/response";

function respond<T extends ResponseBody>(
  ctx: Context,
  result: Result<T>,
  successStatus = 200,
) {
  if (result.type === "ERROR") {
    ctx.response.status = 400; // or 404 depending on the use case
    ctx.response.body = { error: result.reason };
  } else {
    ctx.response.status = successStatus;
    ctx.response.body = result.result;
  }
}

export function createItemRouter(service: ItemService) {
  const router = new Router();

  router
    .get("/items", async (ctx) => {
      respond(ctx, await service.list(), 200);
    })
    .get("/items/:id", async (ctx) => {
      const id = Number(ctx.params.id);
      const item = await service.get(id);
      if (!item) {
        ctx.response.status = 404;
        ctx.response.body = { error: "Item not found" };
        return;
      }
      respond(ctx, item, 200);
    })
    .post("/items", async (ctx) => {
      const body = await ctx.request.body.json();
      const { name } = body;

      if (typeof name !== "string") {
        ctx.response.status = 400;
        ctx.response.body = { error: "Invalid body" };
        return;
      }
      const created = await service.create(name);
      respond(ctx, created, 201);
    })
    .put("/items/:id", async (ctx) => {
      const id = Number(ctx.params.id);
      const body = await ctx.request.body.json();
      const { name } = body;
      if (typeof name !== "string") {
        ctx.response.status = 400;
        ctx.response.body = { error: "Invalid body" };
        return;
      }
      const updated = await service.update(id, body.name);
      if (!updated) {
        ctx.response.status = 404;
        ctx.response.body = { error: "Item not found" };
        return;
      }
      respond(ctx, updated, 200);
    })
    .delete("/items/:id", async (ctx) => {
      const id = Number(ctx.params.id);
      const result = await service.remove(id);
      if (result.type === "ERROR") {
        ctx.response.status = 404;
        ctx.response.body = { error: result.reason };
      } else {
        ctx.response.status = 204;
      }
    });

  return router;
}
