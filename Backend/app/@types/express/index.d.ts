import { UserDocument } from "../../interfaces/user.interface"

declare global {
  namespace Express {
    // Merges with the empty interface of @types/passport
    interface User extends UserDocument {}
  }
}
