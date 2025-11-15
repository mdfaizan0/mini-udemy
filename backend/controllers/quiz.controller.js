import { supabaseAdmin } from "../supabase/supabaseAdmin.js"
import { getUserClient } from "../supabase/supabaseHelpers.js"

export async function createQuiz(req, res) {
    const { moduleId } = req.params
    const { question_text, options, correct_answer } = req.body
    if (!question_text || options.length !== 4 || !correct_answer) {
        return res.status(400).json({ message: "Please fill Question, all four Options and the Correct Answer." })
    }
    try {
        const userClient = getUserClient(req)

        const { data: countData } = await userClient
            .from("quiz_questions")
            .select("id", { count: "exact" })
            .eq("module_id", moduleId);

        if (countData.length >= 5) {
            return res.status(400).json({ message: "Maximum 5 quiz questions allowed per module" });
        }

        const { data: newQuiz, error: newQuizError } = await userClient
            .from("quiz_questions")
            .insert([
                {
                    module_id: moduleId,
                    question_text,
                    options,
                    correct_answer: String(correct_answer)
                }
            ])
            .select("*")
            .single()
        if (newQuizError) {
            console.error("DB Error (createQuiz):", newQuizError)
            return res.status(500).json({ message: "Error creating quiz.", error: newQuizError.code })
        }

        return res.status(201).json({ message: "Quiz created successfully.", quiz: newQuiz })
    } catch (error) {
        console.error("Unexpected error:", error.message);
        return res.status(500).json({ message: "Server error creating quiz" });
    }
}

export async function updateQuiz(req, res) {
    const { quizId } = req.params
    const { question_text, options, correct_answer } = req.body
    if (!question_text && !options && !correct_answer) {
        return res.status(400).json({ message: "Nothing to update in quiz." })
    }

    const updates = {}
    try {
        if (question_text) updates.question_text = question_text
        if (options) updates.options = options
        if (correct_answer) updates.correct_answer = String(correct_answer)

        const userClient = getUserClient(req)
        const { data: updatedQuiz, error: updatedQuizError } = await userClient
            .from("quiz_questions")
            .update(updates)
            .eq("id", quizId)
            .select("*")
            .single()

        if (updatedQuizError) {
            console.error("DB Error (updateQuiz):", updatedQuizError)
            return res.status(500).json({ message: "Error updating quiz.", error: updatedQuizError.code })
        }

        return res.status(200).json({ message: "Quiz updated successfully", quiz: updatedQuiz })
    } catch (error) {
        console.error("Unexpected error:", error.message);
        return res.status(500).json({ message: "Server error updating quiz" });
    }
}

export async function deleteQuiz(req, res) {
    const { quizId } = req.params
    try {
        const userClient = getUserClient(req)
        const { data: deleted, error } = await userClient
            .from("quiz_questions")
            .delete()
            .eq("id", quizId)
            .select("id")

        if (error) {
            console.error("DB Error (deleteQuiz):", error)
            return res.status(500).json({ message: "Error deleting quiz.", error: error.code })
        }

        if (!deleted?.length) {
            return res.status(404).json({ message: "No quiz found or access restricted." })
        }

        return res.status(200).json({ message: "Quiz deleted successfully" });
    } catch (error) {
        console.error("Unexpected error:", error.message);
        return res.status(500).json({ message: "Server error deleting quiz" });
    }
}

export async function getQuiz(req, res) {
    const { moduleId } = req.params
    try {
        const userClient = getUserClient(req)
        const { data: quizData, error: quizDataError } = await userClient
            .from("quiz_questions")
            .select(`id, module_id, question_text, options, created_at ${req.userData.role === "instructor" ? ",correct_answer" : ""}`)
            .eq("module_id", moduleId)
        if (quizDataError) {
            console.error("DB Error (getQuiz):", quizDataError)
            return res.status(500).json({ message: "Error fetching quiz.", error: quizDataError.code })
        }

        if (quizData.length === 0) return res.status(403).json({ message: "No quiz found or access restricted." })

        return res.status(200).json({ message: "Quiz fetched successfully.", quiz: quizData })
    } catch (error) {
        console.error("Unexpected error:", error.message);
        return res.status(500).json({ message: "Server error fetching quiz" });
    }
}

export async function submitQuiz(req, res) {
    const { responses } = req.body
    const user_id = req.userData.id
    const { moduleId } = req.params

    if (responses.length === 0) {
        return res.status(400).json({ message: "No response received." })
    }

    try {
        const userClient = getUserClient(req)
        const { data: moduleExist, error: moduleExistError } = await supabaseAdmin
            .from("modules")
            .select("id, courses!inner(instructor_id)")
            .eq("id", moduleId)

        if (moduleExistError) {
            console.error("DB Error (submitQuiz):", moduleExistError)
            return res.status(500).json({ message: "Error while checking if module exist", error: moduleExistError.code })
        }

        if (moduleExist.length === 0) {
            return res.status(400).json({ message: "Module not found or access restricted" })
        } else {
            if (String(moduleExist[0]?.courses.instructor_id) === req.userData.id)
                return res.status(403).json({ message: "Please create quiz, don't submit them, let students have some fun 👀", code: 123 })
        }

        const { data: attemptExist, error: attemptExistError } = await userClient
            .from("quiz_attempts")
            .select("*")
            .eq("user_id", user_id)
            .eq("module_id", moduleId)

        if (attemptExistError) {
            console.error("DB Error (submitQuiz):", attemptExistError)
            return res.status(500).json({ message: "Error while checking for an attempt", error: attemptExistError.code })
        }

        if (attemptExist.length !== 0) return res.status(409).json({ message: "User has already attempted the quiz" })

        const { data: quizQuestions, error: quizQuestionsError } = await userClient
            .from("quiz_questions")
            .select("*")
            .eq("module_id", moduleId)

        if (quizQuestionsError) {
            console.error("DB Error (submitQuiz):", quizQuestionsError)
            return res.status(500).json({ message: "Error fetching quiz questions", error: quizQuestionsError.code })
        }

        if (quizQuestions.length === 0) return res.status(403).json({ message: "No quiz found or access restricted" })

        let count = 0
        responses.forEach(resp => {
            const question = quizQuestions.find(q => q.id === resp?.question_id)
            if (question.correct_answer === resp?.answer) {
                count++
            }
        })

        const { data: quizAttempt, error: quizAttemptError } = await userClient
            .from("quiz_attempts")
            .insert([{ module_id: moduleId, user_id, score: (count / quizQuestions.length) * 100, responses, total_questions: quizQuestions.length }])
            .select("*")
            .single()
        if (quizAttemptError) {
            console.error("DB Error (submitQuiz):", quizAttemptError)
            return res.status(500).json({ message: "Error adding attempt of quiz.", error: quizAttemptError.code })
        }

        return res.status(201).json({ message: "Quiz submitted successfuly", quizAttempt })
    } catch (error) {
        console.error("Unexpected error:", error.message);
        return res.status(500).json({ message: "Server error submitting quiz" });
    }
}

export async function checkAttempt(req, res) {
    const { moduleId } = req.params
    try {
        const userClient = getUserClient(req)
        const { data, error } = await userClient
            .from("quiz_attempts")
            .select("id, module_id, user_id, score, responses, total_questions")
            .eq("module_id", moduleId)
            .eq("user_id", req.userData.id)

        if (error) {
            console.error("DB Error (checkAttempt):", error)
            return res.status(500).json({ message: "Error checking attempt of quiz.", error: error.code })
        }

        if (data.length === 0) {
            return res.status(200).json({ message: `No quiz attempts for Module ID: ${moduleId}` })
        }

        const questionIds = data[0].responses.map(r => r.question_id);
        const { data: qTexts, error: qTextsError } = await userClient
            .from("quiz_questions")
            .select("id, question_text")
            .in("id", questionIds);

        if (qTextsError) {
            console.error("DB Error (checkAttempt):", qTextsError)
            return res.status(500).json({ message: "Error fetching questions while checking attempt of quiz.", error: qTextsError.code })
        }

        const questionMap = new Map()
        for (const q of qTexts) {
            questionMap.set(q.id, q.question_text)
        }

        const result = data[0]?.responses?.map(r => {
            const question_text = questionMap.get(r.question_id) || "Question deleted"
            return { ...r, question_text }
        })
        return res.status(409).json({
            message: "User already appeared for the quiz, cannot attempt again.",
            result,
            id: data[0].id,
            module_id: data[0].module_id,
            user_id: req.userData.id,
            score: data[0].score,
            total_questions: data[0].total_questions
        })
    } catch (error) {
        console.error("Unexpected error:", error.message);
        return res.status(500).json({ message: "Server error while checking quiz attempt" });
    }
}