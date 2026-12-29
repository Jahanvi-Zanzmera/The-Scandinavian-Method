import { orNotFound } from "../exceptions/HttpException"
import { ExerciseListItem } from "../interfaces/exerciseList.interface"
import Exercise from "../models/exercise.model"
import ExerciseList from "../models/exerciseList.model"
import { paginate } from "../models/paginate"
import { PageOptions } from "../utils/search"
import { containsText } from "../utils/validation"

type SearchPipeline = Parameters<typeof paginate>[1]

/** Exercise categories (General, Postural) with their tags */
const listCategories = async () => await Exercise.find({})

const getCategory = async (id: string) => orNotFound(await Exercise.findById(id))

const getTagsByTitle = async (title: string) => {
  const { tags } = orNotFound(await Exercise.findOne({ title: containsText(title) }))
  return tags.map((tag) => ({ _id: tag._id, title: tag.title }))
}

const createCategory = async (title: string) => await Exercise.create({ title, tags: [] })

const updateCategory = async (id: string, title: string) =>
  orNotFound(await Exercise.findByIdAndUpdate(id, { title }, { new: true }))

const deleteCategory = async (id: string) => await Exercise.findByIdAndDelete(id)

const addTag = async (categoryId: string, title: string) => {
  const category = orNotFound(await Exercise.findByIdAndUpdate(categoryId, { $push: { tags: { title } } }, { new: true }))
  return category.tags.find((tag) => tag.title === title)
}

const updateTag = async (tagId: string, title: string) =>
  orNotFound(await Exercise.findOneAndUpdate({ "tags._id": tagId }, { "tags.$.title": title }, { new: true }))

const deleteTag = async (categoryId: string, tagId: string) =>
  orNotFound(await Exercise.findByIdAndUpdate(categoryId, { $pull: { tags: { _id: tagId } } }, { new: true }))

/** Single exercises */
const getExercise = async (id: string) => orNotFound(await ExerciseList.findById(id))

const listByTag = async (tagId: string) => await ExerciseList.find({ tagId })

const listDays = async (exerciseParentId: string) => {
  const exercises = await ExerciseList.find({ exerciseParentId })
  return [...new Set(exercises.flatMap((exercise) => exercise.day))]
}

const search = async (pipeline: SearchPipeline, options: PageOptions) => await paginate(ExerciseList, pipeline, options)

const createExercise = async (
  categoryId: string,
  tagId: unknown[],
  input: Partial<Pick<ExerciseListItem, "title" | "description" | "day" | "video">>
) => {
  const category = await getCategory(categoryId)
  const tagIds = tagId.map(String)
  return await ExerciseList.create({
    ...input,
    tagId,
    tag: category.tags.filter((tag) => tagIds.includes(String(tag._id))).map(({ _id, title }) => ({ _id, title })),
    exerciseParentId: categoryId,
    exerciseParentName: category.title
  })
}

const updateExercise = async (id: string, input: Partial<ExerciseListItem>) =>
  orNotFound(await ExerciseList.findByIdAndUpdate(id, input, { new: true }))

const deleteExercise = async (id: string) => await ExerciseList.findByIdAndDelete(id)

export default {
  listCategories,
  getCategory,
  getTagsByTitle,
  createCategory,
  updateCategory,
  deleteCategory,
  addTag,
  updateTag,
  deleteTag,
  getExercise,
  listByTag,
  listDays,
  search,
  createExercise,
  updateExercise,
  deleteExercise
}
