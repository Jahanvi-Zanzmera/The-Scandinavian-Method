import mongoose from "mongoose"

import { WEEKDAYS } from "../interfaces/program.interface"

/** Shared by the general and the postural program, which live in separate collections. */
export const createWeeklyProgramSchema = () =>
  new mongoose.Schema(
    {
      templates: [
        {
          week: { type: Number, required: true },
          days: Object.fromEntries(WEEKDAYS.map((day) => [day, []]))
        }
      ],
      userId: { type: String, required: true, index: true }
    },
    { timestamps: true }
  )
