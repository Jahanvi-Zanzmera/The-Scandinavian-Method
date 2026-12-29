import mongoose from "mongoose"

const TWELVE_HOURS_IN_SECONDS = 43200

export interface VerificationTokenDocument extends mongoose.Document {
  userId: mongoose.Types.ObjectId
  token: string
}

/** Email verification tokens. Only the hash is stored, and MongoDB deletes expired documents. */
const tokenSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "User" },
    token: { type: String, required: true },
    createdAt: { type: Date, required: true, default: Date.now, expires: TWELVE_HOURS_IN_SECONDS }
  },
  { timestamps: true }
)

export default mongoose.model<VerificationTokenDocument>("Token", tokenSchema)
