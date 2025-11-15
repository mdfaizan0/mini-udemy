import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import { supabase } from "./supabase/supabaseClient.js"
import { verifyUser } from "./middlewares/verifyUser.js"
import courseRouter from "./routes/course.routes.js"
import lessonRouter from "./routes/lesson.routes.js"
import authRouter from "./routes/auth.routes.js"
import quizRouter from "./routes/quiz.routes.js"
import moduleRouter from "./routes/module.routes.js"
import progressRouter from "./routes/progress.routes.js"
import paymentRouter from "./routes/payment.routes.js"

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

app.use("/api/auth", authRouter)
app.use("/api/courses", courseRouter)
app.use("/api/lessons", lessonRouter)
app.use("/api/modules", moduleRouter)
app.use("/api/quiz", quizRouter)
app.use("/api/progress", progressRouter)
app.use("/api/payments", paymentRouter)

app.get("/", (req, res) => {
    res.send("Server running successfully!")
})

app.get("/test-db", async (req, res) => {
    const { data, error } = await supabase.from("users").select("*")
    if (error) return res.status(500).json({ error: error.message })
    res.json({ data })
})
console.log("Connected to Supabase:", process.env.SUPABASE_URL);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`App running on ${PORT}`))

app.get("/verify-token", verifyUser, async (req, res) => {
    try {
        return res.status(200).json({ message: "Token verified successfully", user: req.user })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ message: "Server error" })
    }
})