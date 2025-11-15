import express from "express"
import { createCourse, deleteCourse, getAllCourses, getCourse, getCourseAnalytics, getCourseProgress, getDashboard, updateCourse } from "../controllers/course.controller.js"
import { verifyUser } from "../middlewares/verifyUser.js"
import { requireAdmin } from "../middlewares/requireAdmin.js"
import { uploadThumb } from "../middlewares/uploadThumb.js"

const courseRouter = express.Router()

courseRouter.get("/", getAllCourses)
courseRouter.get("/:courseId", getCourse)
courseRouter.get("/getdb/dbtype", verifyUser, getDashboard)
courseRouter.post("/", verifyUser, requireAdmin, uploadThumb, createCourse)
courseRouter.put("/:courseId", verifyUser, requireAdmin, uploadThumb, updateCourse)
courseRouter.delete("/:courseId", verifyUser, requireAdmin, deleteCourse)
courseRouter.get("/course/:courseId", verifyUser, getCourseProgress)
courseRouter.get("/analytics/:courseId", verifyUser, requireAdmin, getCourseAnalytics)

export default courseRouter