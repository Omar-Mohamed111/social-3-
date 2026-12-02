import { Model, QueryFilter, QueryOptions, UpdateQuery } from "mongoose";

export abstract class AbstractRepository<T> {
  constructor(private readonly model: Model<T>) {}

  async create(data: Partial<T>) {
    return this.model.create(data);
  }

  async update(
    filter: QueryFilter<T>,
    newData: UpdateQuery<T>,
    options: QueryOptions<T> = {},
  ) {
    return this.model.findOneAndUpdate(filter, newData, {
      ...options,
      returnDocument: "after",
    });
  }

  async delete(filter: QueryFilter<T>) {
    return this.model.deleteOne(filter);
  }

  async getOne(filter: QueryFilter<T>) {
    return this.model.findOne(filter);
  }
}
