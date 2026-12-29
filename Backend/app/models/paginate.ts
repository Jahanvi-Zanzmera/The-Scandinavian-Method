import mongoose, { PipelineStage } from "mongoose"

import { PageOptions, PageResult } from "../utils/search"

interface PaginatedModel {
  aggregatePaginate: (aggregate: mongoose.Aggregate<unknown[]>, options: PageOptions) => Promise<PageResult>
}

/** Runs a pipeline with the aggregate-paginate plugin, whose method is missing from the Mongoose types. */
export const paginate = async <T>(model: mongoose.Model<T>, pipeline: PipelineStage[], options: PageOptions): Promise<PageResult> => {
  const { docs, totalPages, totalDocs } = await (model as unknown as PaginatedModel).aggregatePaginate(model.aggregate(pipeline), options)
  return { docs, totalPages, totalDocs }
}
