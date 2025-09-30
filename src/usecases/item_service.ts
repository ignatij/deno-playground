import type { ItemRepository } from "../ports/item_repository.ts";

export class ItemService {
  constructor(private repo: ItemRepository) {}

  list() {
    return this.repo.findAll();
  }

  get(id: number) {
    return this.repo.findById(id);
  }

  create(name: string) {
    if (!name || typeof name !== "string") throw new Error("Invalid name");
    return this.repo.create(name);
  }

  update(id: number, name: string) {
    if (!name || typeof name !== "string") throw new Error("Invalid name");
    return this.repo.update(id, name);
  }

  remove(id: number) {
    return this.repo.delete(id);
  }
}
