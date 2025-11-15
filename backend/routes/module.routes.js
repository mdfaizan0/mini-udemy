import express from "express"
import { verifyUser } from "../middlewares/verifyUser.js"
import { requireAdmin } from "../middlewares/requireAdmin.js"
import { createModule, deleteModule, getModules, updateModule } from "../controllers/module.controller.js"

const moduleRouter = express.Router()

moduleRouter.get("/:courseId", verifyUser, getModules)
moduleRouter.post("/:courseId", verifyUser, requireAdmin, createModule)
moduleRouter.put("/:moduleId", verifyUser, requireAdmin, updateModule)
moduleRouter.delete("/:moduleId", verifyUser, requireAdmin, deleteModule)

export default moduleRouter