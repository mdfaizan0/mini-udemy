import express from "express"
import { verifyUser } from "../middlewares/verifyUser.js"
import { requireAdmin } from "../middlewares/requireAdmin.js"
import { checkAttempt, createQuiz, deleteQuiz, getQuiz, submitQuiz, updateQuiz } from "../controllers/quiz.controller.js"

const quizRouter = express.Router()

quizRouter.get("/:moduleId", verifyUser, getQuiz)
quizRouter.get("/attempt/:moduleId", verifyUser, checkAttempt)
quizRouter.post("/submit/:moduleId", verifyUser, submitQuiz)
quizRouter.post("/:moduleId", verifyUser, requireAdmin, createQuiz)
quizRouter.put("/:quizId", verifyUser, requireAdmin, updateQuiz)
quizRouter.delete("/:quizId", verifyUser, requireAdmin, deleteQuiz)

export default quizRouter