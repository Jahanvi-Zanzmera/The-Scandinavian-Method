import mongoose from "mongoose"
import aggregatePaginate from "mongoose-aggregate-paginate-v2"
import autoIncrement from "mongoose-sequence"

import { QuestionnaireDocument } from "../interfaces/questionnaire.interface"

const AutoIncrement = autoIncrement(mongoose)

/**
 * QuestionnaireSchema for the database
 */
const questionnaireSchema = new mongoose.Schema(
    {
        sectionName: {
            type: String,
            required: true
        },
        questionNumber: {
            type: Number,
            default: 0
        },
        questionType: {
            type: String,
            required: false
        },
        title: {
            type: String,
            required: true
        },
        description: {
            type: String,
            required: false
        },
        options: {
            type: Array,
            required: false
        },
        imageRequired: {
            type: Boolean,
            required: false,
            default: false
        },
        queryBlock: {
            type: Array,
            required: false
        },
        imageUrl: {
            type: [String],
            required: false
        },
        previousQuestion: {
            type: String,
            default: null,
            required: false
        },
        selectedExercise: {
            type: String
        }
    },
    {
        timestamps: true
    }
)

questionnaireSchema.plugin(AutoIncrement, {inc_field: "questionNumber"})

questionnaireSchema.index({
    sectionName: "text",
    title: "text"
})

questionnaireSchema.plugin(aggregatePaginate)

export default mongoose.model<QuestionnaireDocument>("Questionnaire", questionnaireSchema)
