import type { ItemRepository } from "../ports/item_repository.ts";
import type { Item } from "../domain/item.ts";
import * as R from "ramda";
import { error, Result, success } from "../domain/result.ts";

const idEq = (id: number) => R.propEq(id, "id");
const findById = (id: number) => R.find(idEq(id));

export class MemoryItemRepository implements ItemRepository {
  private items: Item[] = [];
  private next = 1;

  findAll(): Promise<Result<Item[]>> {
    return new Promise((resolve) => resolve(success([...this.items])));
  }

  findById(id: number): Promise<Result<Item>> {
    const item = findById(id)(this.items) ?? null;
    return new Promise((resolve) => resolve(success(item)));
  }

  create(name: string): Promise<Result<Item>> {
    const item = { id: this.next++, name };
    this.items.push(item);
    return new Promise((resolve) => resolve(success(item)));
  }

  update(id: number, name: string): Promise<Result<Item>> {
    const idx = R.findIndex(idEq(id), this.items);
    if (idx === -1) return new Promise((resolve) => resolve(error("null")));
    this.items[idx] = { ...this.items[idx], name };
    return new Promise((resolve) => resolve(success(this.items[idx])));
  }

  delete(id: number): Promise<Result<boolean>> {
    const idx = R.findIndex(idEq(id), this.items);
    if (idx === -1) return new Promise((resolve) => resolve(success(false)));
    this.items.splice(idx, 1);
    return new Promise((resolve) => resolve(success(true)));
  }

  // helper for tests
  reset() {
    this.items = [];
    this.next = 1;
  }
}
