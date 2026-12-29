import mongoose from "mongoose"

import { ProgramDocument } from "../interfaces/program.interface"

import { createWeeklyProgramSchema } from "./weeklyProgram.schema"

export default mongoose.model<ProgramDocument>("Programforposturalexercises", createWeeklyProgramSchema())
