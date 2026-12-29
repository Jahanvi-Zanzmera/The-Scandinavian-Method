import mongoose from "mongoose"

/** A single rich-text page, such as the nutrition or exercise information page. */
export interface InformationDocument extends mongoose.Document {
  information: string
}
