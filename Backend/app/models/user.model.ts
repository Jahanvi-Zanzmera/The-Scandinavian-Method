import bcrypt from "bcryptjs"
import mongoose from "mongoose"

import { UserDocument } from "../interfaces/user.interface"

const SALT_ROUNDS = 10

/** Never leaves the API: credentials, one-time tokens and raw questionnaire answers. */
const PRIVATE_FIELDS = [
  "password",
  "loginSecure",
  "loginSecureExpires",
  "resetPasswordToken",
  "resetPasswordExpires",
  "google",
  "facebook",
  "questionnaireAnswers",
  "questionnaireAnswersAfter30Days",
  "questionnaireAnswersAfter60Days",
  "questionnaireAnswersAfter90Days"
]

const userSchema = new mongoose.Schema(
  {
    email: { type: String, unique: true, required: true },
    password: { type: String },
    firstName: { type: String },
    lastName: { type: String },
    age: { type: Number },
    bmiData: { type: Object },
    bmiAfter30Data: { type: Object },
    bmiAfter60Data: { type: Object },
    bmiAfter90Data: { type: Object },
    google: { id: { type: String } },
    facebook: { id: { type: String } },
    method: { type: String, enum: ["email", "facebook", "google", "apple"] },
    isActive: { type: Boolean },
    isPaid: { type: Boolean },
    exerciseStartDate: { type: Date },
    isVerified: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
    loginSecure: { type: String },
    loginSecureExpires: { type: Date },
    role: { type: String, enum: ["admin", "patient"] },
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },
    reportBlock: {},
    questionnaireAnswers: {},
    reportBlockAfter30Days: {},
    questionnaireAnswersAfter30Days: {},
    reportBlockAfter60Days: {},
    questionnaireAnswersAfter60Days: {},
    reportBlockAfter90Days: {},
    questionnaireAnswersAfter90Days: {},
    stripeCustomerId: { type: String }
  },
  { timestamps: true }
)

userSchema.pre("save", async function () {
  if (this.isModified("password") && this.password) {
    this.password = await bcrypt.hash(this.password, SALT_ROUNDS)
  }
})

userSchema.methods.comparePassword = async function (this: UserDocument, password: string) {
  return this.password ? await bcrypt.compare(password, this.password) : false
}

userSchema.set("toJSON", {
  transform: (_doc, ret) => {
    for (const field of PRIVATE_FIELDS) delete ret[field]
    return ret
  }
})

export default mongoose.model<UserDocument>("User", userSchema)
