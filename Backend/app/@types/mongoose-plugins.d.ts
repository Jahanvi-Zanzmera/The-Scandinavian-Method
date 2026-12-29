declare module "mongoose-aggregate-paginate-v2" {
  import { Schema } from "mongoose"

  const aggregatePaginate: (schema: Schema) => void
  export default aggregatePaginate
}

declare module "mongoose-sequence" {
  import { Mongoose, Schema } from "mongoose"

  const createPlugin: (mongoose: Mongoose) => (schema: Schema, options: { inc_field: string }) => void
  export default createPlugin
}
