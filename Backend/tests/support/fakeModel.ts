import { get, isPlainObject, set } from "lodash"

/**
 * Minimal in-memory stand-in for a Mongoose model.
 * Supports only the operators the application uses.
 */
type Doc = Record<string, any>

const text = (value: unknown) => (value === undefined || value === null ? value : String(value))

const values = (doc: Doc, path: string): unknown[] => {
  const [head, ...rest] = path.split(".")
  if (Array.isArray(doc[head]) && rest.length > 0) {
    return doc[head].flatMap((item: Doc) => values(item, rest.join(".")))
  }
  return [get(doc, path)]
}

const matchesCondition = (value: unknown, condition: any): boolean => {
  if (condition instanceof RegExp) return condition.test(String(value))
  if (isPlainObject(condition) && Object.keys(condition).some((key) => key.startsWith("$"))) {
    return Object.entries(condition).every(([operator, operand]: [string, any]) => {
      switch (operator) {
        case "$regex": return new RegExp(operand, condition.$options).test(String(value))
        case "$options": return true
        case "$exists": return (value !== undefined) === operand
        case "$in": return operand.map(text).includes(text(value))
        case "$gt": return (value as number) > operand
        case "$lt": return new Date(value as string) < new Date(operand)
        case "$nin": return !operand.map(text).includes(text(value))
        case "$ne": return text(value) !== text(operand)
        default: throw new Error(`fakeModel does not support ${operator}`)
      }
    })
  }
  return text(value) === text(condition)
}

const matches = (doc: Doc, filter: Doc = {}) =>
  Object.entries(filter).every(([path, condition]) =>
    values(doc, path).some((value) => matchesCondition(value, condition))
  )

const query = (run: () => any) => {
  const operations: Array<(result: any) => any> = []
  const chain: any = {
    exec: async () => operations.reduce((result, operation) => operation(result), run()),
    select: () => chain,
    lean: () => chain,
    limit: (count?: number) => {
      operations.push((rows) => (count ? rows.slice(0, count) : rows))
      return chain
    },
    sort: (order: Record<string, 1 | -1>) => {
      const [field, direction] = Object.entries(order)[0]
      operations.push((rows) => [...rows].sort((a, b) => (a[field] > b[field] ? 1 : -1) * direction))
      return chain
    },
    then: (resolve: any, reject: any) => chain.exec().then(resolve, reject)
  }
  return chain
}

export const fakeModel = () => {
  const store: Doc[] = []

  const hydrate = (doc: Doc): Doc => {
    if (!doc.toObject) {
      const hidden = (name: string, value: unknown) =>
        Object.defineProperty(doc, name, { value, enumerable: false, configurable: true })
      hidden("toObject", () => JSON.parse(JSON.stringify(doc)))
      hidden("id", text(doc._id))
      hidden("save", async () => doc)
    }
    return doc
  }

  const apply = (doc: Doc, filter: Doc, update: Doc) => {
    const changes = { ...update, ...update.$set }
    delete changes.$set
    for (const path of Object.keys(changes.$unset ?? {})) delete doc[path]
    delete changes.$unset
    for (const [path, value] of Object.entries(changes)) {
      if (path.includes(".$.")) {
        const [array, field] = path.split(".$.")
        const row = doc[array].find((item: Doc) => text(item._id) === text(filter[`${array}._id`]))
        set(row, field, value)
      } else {
        set(doc, path, value)
      }
    }
    return doc
  }

  const findOneAndUpdate = (filter: Doc, update: Doc, options: Doc = {}) =>
    query(() => {
      let doc = store.find((item) => matches(item, filter))
      if (!doc && options.upsert) {
        doc = hydrate({ _id: `generated-${store.length + 1}` })
        store.push(doc)
      }
      return doc ? apply(doc, filter, update) : null
    })

  return {
    store,
    seed: (...docs: Doc[]) => {
      store.length = 0
      store.push(...docs.map(hydrate))
    },
    create: jest.fn(async (doc: Doc) => {
      const created = hydrate({ _id: `generated-${store.length + 1}`, ...doc })
      store.push(created)
      return created
    }),
    find: jest.fn((filter: Doc = {}) => query(() => store.filter((doc) => matches(doc, filter)))),
    findOne: jest.fn((filter: Doc = {}) => query(() => store.find((doc) => matches(doc, filter)) ?? null)),
    findById: jest.fn((id: unknown) => query(() => store.find((doc) => text(doc._id) === text(id)) ?? null)),
    exists: jest.fn((filter: Doc) => query(() => store.find((doc) => matches(doc, filter)) ?? null)),
    findOneAndUpdate: jest.fn(findOneAndUpdate),
    findByIdAndUpdate: jest.fn((id: unknown, update: Doc) => findOneAndUpdate({ _id: id }, update)),
    findOneAndDelete: jest.fn((filter: Doc) => query(() => {
      const index = store.findIndex((doc) => matches(doc, filter))
      return index < 0 ? null : store.splice(index, 1)[0]
    })),
    findByIdAndDelete: jest.fn((id: unknown) => query(() => {
      const index = store.findIndex((doc) => text(doc._id) === text(id))
      return index < 0 ? null : store.splice(index, 1)[0]
    })),
    countDocuments: jest.fn((filter: Doc = {}) => query(() => store.filter((doc) => matches(doc, filter)).length))
  }
}

export type FakeModel = ReturnType<typeof fakeModel>
