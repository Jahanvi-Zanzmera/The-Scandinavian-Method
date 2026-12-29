import { orNotFound } from "../exceptions/HttpException"
import { Questionnaire as QuestionnaireFields } from "../interfaces/questionnaire.interface"
import { paginate } from "../models/paginate"
import Questionnaire from "../models/questionnaire.model"
import { PageOptions } from "../utils/search"

type SearchPipeline = Parameters<typeof paginate>[1]

export type QuestionnaireInput = Partial<Omit<QuestionnaireFields, "questionNumber">>

const create = async (input: QuestionnaireInput) => await Questionnaire.create(input)

const retrieve = async (id: string) => orNotFound(await Questionnaire.findById(id))

const listTitles = async () => await Questionnaire.find({}).select("title")

const search = async (pipeline: SearchPipeline, options: PageOptions) => await paginate(Questionnaire, pipeline, options)

const update = async (id: string, input: QuestionnaireInput) =>
  orNotFound(await Questionnaire.findByIdAndUpdate(id, input, { new: true }))

const remove = async (id: string) => await Questionnaire.findByIdAndDelete(id)

export default { create, retrieve, listTitles, search, update, remove }
