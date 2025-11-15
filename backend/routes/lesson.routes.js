import express from "express"
import { verifyUser } from "../middlewares/verifyUser.js"
import { requireAdmin } from "../middlewares/requireAdmin.js"
import { createLesson, deleteLesson, getAllLessons, streamLesson, updateLesson } from "../controllers/lesson.controller.js"
import { uploadVideo } from "../middlewares/uploadVideo.js"

const lessonRouter = express.Router()

lessonRouter.get("/:moduleId", getAllLessons)
lessonRouter.get("/stream/:lessonId", streamLesson)
lessonRouter.post("/:moduleId", verifyUser, requireAdmin, uploadVideo, createLesson);
lessonRouter.put("/:lessonId", verifyUser, requireAdmin, uploadVideo, updateLesson)
lessonRouter.delete("/:lessonId", verifyUser, requireAdmin, deleteLesson)

export default lessonRouter