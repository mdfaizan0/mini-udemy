import express from "express"
import { updateProgress, getVideoProgress, getStudentsProgressByCourse } from "../controllers/progress.controller.js"
import { verifyUser } from "../middlewares/verifyUser.js"
import { requireAdmin } from "../middlewares/requireAdmin.js"

const progressRouter = express.Router()

progressRouter.post("/update/:courseId", verifyUser, updateProgress)
progressRouter.get("/video/:videoId", verifyUser, getVideoProgress)
progressRouter.get("/course-progress/:courseId", verifyUser, requireAdmin, getStudentsProgressByCourse)

export default progressRouter