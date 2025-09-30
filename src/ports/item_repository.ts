import type { Item } from "../domain/item.ts";
import { Result } from "../domain/result.ts";

export interface ItemRepository {
  findAll(): Promise<Result<Item[]>>;
  findById(id: number): Promise<Result<Item>>;
  create(name: string): Promise<Result<Item>>;
  update(id: number, name: string): Promise<Result<Item>>;
  delete(id: number): Promise<Result<boolean>>;
}
