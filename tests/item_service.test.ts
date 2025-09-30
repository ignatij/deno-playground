import { assertEquals } from "@std/assert";
import { MemoryItemRepository } from "../src/adapters/memory_item_repository.ts";
import { getOrThrow } from "../src/domain/result.ts";
import { ItemService } from "../src/usecases/item_service.ts";

Deno.test("ItemService basic CRUD", async () => {
  const repo = new MemoryItemRepository();
  const svc = new ItemService(repo);

  // Create
  const a = getOrThrow(await svc.create("one"));
  assertEquals(a.id, 1);
  assertEquals(a.name, "one");

  // List
  const all = getOrThrow(await svc.list());
  assertEquals(all.length, 1);

  // Update
  const updated = getOrThrow(await svc.update(1, "one-updated"));
  assertEquals(updated.name, "one-updated");

  // Get
  const found = getOrThrow(await svc.get(1));
  assertEquals(found.name, "one-updated");

  // Remove
  const removed = getOrThrow(await svc.remove(1));
  assertEquals(removed, true);
});
