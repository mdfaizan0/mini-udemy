import { useEffect, useState } from "react";
import axios from "../utils/axiosInstance";

export default function QuizPane({ moduleId, mode, attemptData, onClose, onQuizSubmitted }) {
    const [quiz, setQuiz] = useState([]);
    const [answers, setAnswers] = useState({});
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (mode === "result" && attemptData) {
            setResult({
                score: attemptData.score,
                total_questions: attemptData.total_questions,
                result:
                    attemptData.result ||
                    attemptData.responses?.map((r) => ({
                        question_text: "Your selected answer",
                        answer: r.answer
                    }))
            });
            setLoading(false);
        }
    }, [mode, attemptData]);

    useEffect(() => {
        if (mode === "result") return;

        const fetchQuiz = async () => {
            try {
                const token = localStorage.getItem("token");
                const res = await axios.get(`/quiz/${moduleId}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setQuiz(Array.isArray(res.data.quiz) ? res.data.quiz : []);
            } catch (err) {
                console.error("Failed to fetch quiz:", err.response?.data || err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchQuiz();
    }, [moduleId, mode]);

    const handleOptionSelect = (questionId, option) => {
        setAnswers((prev) => ({ ...prev, [questionId]: option }));
    };

    const handleSubmit = async () => {
        setSubmitting(true);
        try {
            const payload = {
                responses: Object.entries(answers).map(([question_id, answer]) => ({
                    question_id,
                    answer
                }))
            };

            const token = localStorage.getItem("token");
            const res = await axios.post(`/quiz/submit/${moduleId}`, payload, {
                headers: { Authorization: `Bearer ${token}` },
            });

            onQuizSubmitted({
                quizAttempt: res.data.quizAttempt
            });

        } catch (err) {
            if (err?.response?.status === 409) {
                onQuizSubmitted({
                    quizAttempt: err.response.data
                });
            } else if (err?.response?.status === 403) {
                if (err?.response?.data?.code === 123) {
                    alert(err?.response?.data?.message)
                }
            }
            console.error("Failed to submit quiz:", err.response?.data || err.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <p className="p-6 text-gray-500">Loading quiz...</p>;
    if (result)
        return (
            <div className="p-6">
                <h2 className="text-2xl font-semibold mb-3 text-green-600">Quiz Completed!</h2>

                <p className="mb-2">
                    Score: <span className="font-bold">{result.score}%</span>
                </p>

                <p>
                    Correct:{" "}
                    <span className="font-semibold">
                        {Math.round((result.score / 100) * result.total_questions)} / {result.total_questions}
                    </span>
                </p>

                {/* Show answers list */}
                <div className="mt-4 bg-gray-50 p-4 rounded">
                    {result.result?.map((r, idx) => (
                        <p key={idx} className="text-gray-700 mb-2">
                            <span className="font-semibold">{idx + 1}. {r.question_text}</span><br />
                            <span className="text-blue-700">Your answer: {r.answer}</span>
                        </p>
                    ))}
                </div>

                <button
                    onClick={onClose}
                    className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                    Back to Course
                </button>
            </div>
        );

    return (
        <div className="p-6 bg-white rounded-lg shadow w-full max-w-3xl">
            <h2 className="text-2xl font-semibold mb-6 text-blue-700">Module Quiz</h2>

            {!Array.isArray(quiz) ? (
                <p className="text-gray-500">No quiz data available.</p>
            ) : quiz.length === 0 ? (
                <p className="text-gray-500">No questions found for this module.</p>
            ) : (
                quiz.map((q, idx) => (
                    <div key={q.id} className="mb-6">
                        <p className="font-medium text-gray-800 mb-2">
                            {idx + 1}. {q.question_text}
                        </p>
                        {Array.isArray(q.options) && q.options.map((opt, i) => (
                            <label key={i} className="block cursor-pointer mb-1">
                                <input
                                    type="radio"
                                    name={q.id}
                                    value={opt}
                                    checked={answers[q.id] === opt}
                                    onChange={() => handleOptionSelect(q.id, opt)}
                                    className="mr-2 accent-blue-600"
                                />
                                {opt}
                            </label>
                        ))}
                    </div>
                ))
            )}

            {quiz.length === 0 ? null : <div className="flex gap-4 mt-6">
                <button
                    disabled={submitting}
                    onClick={handleSubmit}
                    className="bg-green-600 text-white px-5 py-2 rounded-md hover:bg-green-700 disabled:bg-gray-400"
                >
                    {submitting ? "Submitting..." : "Submit Quiz"}
                </button>
                <button
                    onClick={onClose}
                    className="bg-gray-300 px-5 py-2 rounded-md hover:bg-gray-400"
                >
                    Cancel
                </button>
            </div>}
        </div>
    );
}