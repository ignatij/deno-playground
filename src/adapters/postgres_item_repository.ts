import { query } from "../../db.ts";
import type { Item } from "../domain/item.ts";
import { error, Result, success } from "../domain/result.ts";
import type { ItemRepository } from "../ports/item_repository.ts";

export class PgItemRepository implements ItemRepository {
  async findAll(): Promise<Result<Item[]>> {
    const items = await query<Item>("SELECT id, name FROM items ORDER BY id");
    return success(items);
  }

  async findById(id: number): Promise<Result<Item>> {
    const rows = await query<Item>("SELECT id, name FROM items WHERE id = $1", [
      id,
    ]);
    return success(rows[0]) ?? error("not found");
  }

  async create(name: string): Promise<Result<Item>> {
    const rows = await query<Item>(
      "INSERT INTO items (name) VALUES ($1) RETURNING id, name",
      [name],
    );
    return success(rows[0]);
  }

  async update(id: number, name: string): Promise<Result<Item>> {
    const rows = await query<Item>(
      "UPDATE items SET name = $1 WHERE id = $2 RETURNING id, name",
      [name, id],
    );
    return success(rows[0]) ?? error("unsuccessful update");
  }

  async delete(id: number): Promise<Result<boolean>> {
    const rows = await query("DELETE FROM items WHERE id = $1 RETURNING id", [
      id,
    ]);
    return success(rows.length > 0);
  }
}
