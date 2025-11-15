import express from "express"
import { signup, login, getProfile, upgradeRole } from "../controllers/auth.controller.js"
import { verifyUser } from "../middlewares/verifyUser.js"

const authRouter = express.Router()

authRouter.post("/signup", signup)
authRouter.post("/login", login)
authRouter.get("/profile", verifyUser, getProfile)
authRouter.patch("/upgrade-role", verifyUser, upgradeRole)

export default authRouter