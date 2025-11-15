import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../utils/axiosInstance";
import DashboardLayout from "../components/DashboardLayout";
import AddModuleModal from "../components/AddModuleModal";
import EditModuleModal from "../components/EditModuleModal";
import ConfirmDeleteModal from "../components/ConfirmDeleteModal";
import AddLessonModal from "../components/AddLessonModal";
import EditLessonModal from "../components/EditLessonModal";
import AddQuizModal from "../components/AddQuizModal";
import EditQuizModal from "../components/EditQuizModal";
import { useAuth } from "../context/AuthContext";

export default function EditCourse() {
    const { courseId } = useParams();
    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [price, setPrice] = useState("");
    const [thumbnailPreview, setThumbnailPreview] = useState(null);
    const [thumbnailFile, setThumbnailFile] = useState(null);
    const [deleteCourseData, setDeleteCourseData] = useState(null);

    const [updating, setUpdating] = useState(false);
    const [loading, setLoading] = useState(true);
    const [lessonLoading, setLessonLoading] = useState(false);
    const [editLessonLoading, setEditLessonLoading] = useState(false);
    const [deleting, setDeleting] = useState(false)

    const [modules, setModules] = useState([]);
    const [showAddModule, setShowAddModule] = useState(false);
    const [editModuleData, setEditModuleData] = useState(null);
    const [deleteModuleData, setDeleteModuleData] = useState(null);

    const [showAddLesson, setShowAddLesson] = useState(null);
    const [editLessonData, setEditLessonData] = useState(null);
    const [deleteLessonData, setDeleteLessonData] = useState(null);

    const [showAddQuiz, setShowAddQuiz] = useState(null);
    const [editQuizData, setEditQuizData] = useState(null);
    const [deleteQuizData, setDeleteQuizData] = useState(null);

    const openEditModule = (mod) => setEditModuleData(mod);
    const openDeleteModule = (mod) => setDeleteModuleData(mod);

    const openAddLesson = (moduleId) => setShowAddLesson(moduleId);
    const openEditLesson = (lesson) => setEditLessonData(lesson);
    const openDeleteLesson = (lesson) => setDeleteLessonData(lesson);

    const openAddQuiz = (moduleId) => setShowAddQuiz(moduleId);
    const openEditQuiz = (quiz) => setEditQuizData(quiz);
    const openDeleteQuiz = (quiz) => setDeleteQuizData(quiz);
    const { user } = useAuth();
    useEffect(() => {
        if (user) {
            if (user.role === "student") navigate("/courses");
        }
    }, [user]);

    const courseDeleteHandler = () => {
        setDeleteCourseData({ id: courseId, title })
    }

    useEffect(() => {
        const fetchCourse = async () => {
            try {
                const res = await axios.get(`/courses/${courseId}`);
                await fetchModules();

                setTitle(res.data.title);
                setDescription(res.data.description);
                setPrice(res.data.price);
                setThumbnailPreview(res.data.thumbnail_signed_url);
            } catch (err) {
                console.error("Error fetching course:", err.response?.data || err.message);
                alert("Failed to load course details.");
            } finally {
                setLoading(false);
            }
        };

        fetchCourse();
    }, [courseId]);

    const handleThumbnailChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setThumbnailFile(file);
        setThumbnailPreview(URL.createObjectURL(file));
    };

    const handleSaveModule = async (data) => {
        try {
            await axios.post(`/modules/${courseId}`, data);
            alert("Module added!");
            setShowAddModule(false);
            fetchModules();
        } catch (err) {
            console.error("Module add failed:", err);
        }
    };

    const handleUpdateModule = async (moduleId, data) => {
        try {
            await axios.put(`/modules/${moduleId}`, data);
            alert("Module updated!");
            setEditModuleData(null);
            fetchModules();
        } catch (err) {
            console.error("Module update failed:", err);
            alert("Failed to update module");
        }
    };

    const handleDeleteModule = async (moduleId) => {
        try {
            await axios.delete(`/modules/${moduleId}`);
            alert("Module deleted!");
            setDeleteModuleData(null);
            fetchModules();
        } catch (err) {
            console.error("Module delete failed:", err);
            alert("Failed to delete module");
        }
    };

    const handleSaveLesson = async (moduleId, data) => {
        try {
            setLessonLoading(true)
            const formData = new FormData();
            formData.append("title", data.title);
            formData.append("description", data.description);
            formData.append("is_free", data.is_free);
            formData.append("file", data.video);
            formData.append("video_duration", data.video_duration);

            await axios.post(`/lessons/${moduleId}`, formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });

            alert("Lesson added!");
            setShowAddLesson(null);
            fetchModules();

        } catch (err) {
            console.error("Lesson add failed:", err);
            alert("Failed to add lesson");
        } finally {
            setLessonLoading(false)
        }
    };

    const handleUpdateLesson = async (lessonId, data) => {
        try {
            setEditLessonLoading(true)
            let payload;

            if (data.video) {
                payload = new FormData();
                payload.append("title", data.title);
                payload.append("description", data.description);
                payload.append("is_free", data.is_free);
                payload.append("file", data.video);
                payload.append("video_duration", data.video_duration);
            } else {
                payload = {
                    title: data.title,
                    description: data.description,
                    is_free: data.is_free
                };
            }

            await axios.put(`/lessons/${lessonId}`, payload, {
                headers: { "Content-Type": "multipart/form-data" }
            });

            alert("Lesson updated!");
            setEditLessonData(null);
            fetchModules();

        } catch (err) {
            console.error("Lesson update failed:", err);
            alert("Failed to update lesson");
        } finally {
            setEditLessonLoading(false)
        }
    };

    const handleDeleteLesson = async (lessonId) => {
        try {
            await axios.delete(`/lessons/${lessonId}`);
            alert("Lesson deleted!");
            setDeleteLessonData(null);
            fetchModules();
        } catch (err) {
            console.error("Lesson delete failed:", err);
            alert("Failed to delete lesson");
        }
    };

    const handleSaveQuiz = async (moduleId, data) => {
        try {
            await axios.post(`/quiz/${moduleId}`, data);
            alert("Quiz created!");
            setShowAddQuiz(null);
            fetchModules(); // refresh
        } catch (err) {
            console.error("Quiz add failed:", err);
            alert("Failed to add quiz");
        }
    };

    const handleUpdateQuiz = async (quizId, data) => {
        try {
            await axios.put(`/quiz/${quizId}`, data);
            alert("Quiz updated!");
            setEditQuizData(null);
            fetchModules();
        } catch (err) {
            console.error("Quiz update failed:", err);
            alert("Failed to update quiz");
        }
    };

    const handleDeleteQuiz = async (quizId) => {
        try {
            await axios.delete(`/quiz/${quizId}`);
            alert("Quiz deleted!");
            setDeleteQuizData(null);
            fetchModules();
        } catch (err) {
            console.error("Quiz delete failed:", err);
            alert("Failed to delete quiz");
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();

        if (!title && !description && !price && !thumbnailFile) {
            alert("Please update at least one field.");
            return;
        }

        let res;
        try {
            setUpdating(true);

            if (thumbnailFile) {
                // Use FormData when uploading file
                const formData = new FormData();
                formData.append("title", title);
                formData.append("description", description);
                formData.append("price", price);
                formData.append("file", thumbnailFile);

                res = await axios.put(`/courses/${courseId}`, formData, {
                    headers: { "Content-Type": "multipart/form-data" }
                });
            } else {
                // JSON body when no file
                res = await axios.put(`/courses/${courseId}`, {
                    title,
                    description,
                    price,
                });
            }

            alert("Course updated successfully!");
            navigate(`/dashboard/instructor`);

        } catch (err) {
            console.error("Course update failed:", err.response?.data || err.message);
            alert(err.response?.data?.message || "Failed to update course");
        } finally {
            setUpdating(false);
        }
    };

    const handleCourseDelete = async (courseId) => {
        try {
            setDeleting(true)
            await axios.delete(`/courses/${courseId}`)
            alert("Course Deleted Successfully!")
            navigate("/dashboard/instructor")
        } catch (err) {
            console.error("Course deletion failed:", err.response?.data || err.message);
            alert(err.response?.data?.message || "Failed to delete course");
        } finally {
            setDeleting(false)
        }
    }

    const fetchModules = async () => {
        try {
            const res = await axios.get(`/modules/${courseId}`);
            const modulesData = res.data.modules;

            const withQuiz = await Promise.all(
                modulesData.map(async (mod) => {
                    try {
                        const quizRes = await axios.get(`/quiz/${mod.id}`);
                        return { ...mod, quiz: quizRes.data.quiz };
                    } catch {
                        return { ...mod, quiz: [] };
                    }
                })
            );

            setModules(withQuiz);
        } catch (err) {
            console.error("Error loading modules:", err.response?.data || err.message);
        }
    };

    if (loading) {
        return (
            <DashboardLayout>
                <p className="text-gray-500 animate-pulse">Loading course data...</p>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-semibold mb-6 text-gray-800">Edit Course</h1>

                <button
                    onClick={() => navigate("/dashboard/instructor")}
                    className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
                >
                    ← Back to Dashboard
                </button>
            </div>

            <form
                onSubmit={handleUpdate}
                className="bg-white p-6 rounded shadow max-w-xl space-y-5"
            >
                <div>
                    <label className="block text-gray-700 font-medium">Title</label>
                    <input
                        type="text"
                        className="w-full border px-3 py-2 rounded"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />
                </div>

                <div>
                    <label className="block text-gray-700 font-medium">Description</label>
                    <textarea
                        className="w-full border px-3 py-2 rounded"
                        rows="4"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                </div>

                <div>
                    <label className="block text-gray-700 font-medium">Price (₹)</label>
                    <input
                        type="number"
                        className="w-full border px-3 py-2 rounded"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                    />
                </div>

                <div>
                    <label className="block text-gray-700 font-medium">Thumbnail</label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleThumbnailChange}
                        className="w-fit p-2 bg-blue-200 rounded"
                    />
                </div>

                {thumbnailPreview && (
                    <img
                        src={thumbnailPreview}
                        alt="Preview"
                        className="w-48 h-auto rounded mt-2 border"
                    />
                )}
                <button
                    disabled={updating}
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
                >
                    {updating ? "Updating..." : "Save Changes"}
                </button>
            </form>
            <button
                disabled={deleting}
                onClick={courseDeleteHandler}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
                {deleting ? "Deleting..." : "Delete Course"}
            </button>
            {/* MODULES SECTION */}
            <div className="mt-10">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Modules</h2>

                <div className="space-y-4">
                    {modules.map((mod) => (
                        <div
                            key={mod?.id}
                            className="bg-white border rounded p-4 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-semibold text-gray-800">
                                        {mod?.order_no}. {mod?.title}
                                    </p>
                                    <p className="text-gray-600 text-sm">{mod?.description}</p>
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => openEditModule(mod)}
                                        className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => openDeleteModule(mod)}
                                        className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                            {/* LESSON LIST */}
                            <div className="mt-4 pl-4 border-l">
                                <h4 className="font-medium text-gray-700 mb-2">Lessons</h4>

                                {mod.videos.map((lesson) => (
                                    <div
                                        key={lesson.id}
                                        className="flex items-center justify-between bg-gray-50 border rounded p-3 mb-2"
                                    >
                                        <div>
                                            <p className="font-semibold text-gray-800">{lesson.title}</p>
                                            <p className="text-sm text-gray-600">{lesson.description}</p>
                                        </div>

                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => openEditLesson(lesson)}
                                                className="px-3 py-1 text-white bg-blue-600 rounded hover:bg-blue-700"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                onClick={() => openDeleteLesson(lesson)}
                                                className="px-3 py-1 text-white bg-red-600 rounded hover:bg-red-700"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}

                                <button
                                    onClick={() => openAddLesson(mod.id)}
                                    className="mt-2 bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                                >
                                    + Add Lesson
                                </button>
                            </div>
                            {/* QUIZ LIST */}
                            <div className="mt-6 pl-4 border-l">
                                <h4 className="font-medium text-gray-700 mb-2">Quiz Questions</h4>

                                {mod.quiz?.length === 0 && (
                                    <p className="text-gray-500 text-sm">No quiz questions yet.</p>
                                )}

                                {(mod.quiz || []).map((q) => (
                                    <div
                                        key={q.id}
                                        className="flex items-center justify-between bg-gray-50 border rounded p-3 mb-2"
                                    >
                                        <div>
                                            <p className="font-semibold text-gray-800">{q.question_text}</p>
                                            <p className="text-sm text-gray-600">
                                                Correct Answer: <span className="font-medium">{q.correct_answer}</span>
                                            </p>
                                        </div>

                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => openEditQuiz(q)}
                                                className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => openDeleteQuiz(q)}
                                                className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}

                                <button
                                    onClick={() => openAddQuiz(mod.id)}
                                    className="mt-2 bg-indigo-600 text-white px-3 py-1 rounded hover:bg-indigo-700 disabled:bg-indigo-300"
                                    disabled={mod.quiz.length >= 5}
                                >
                                    + Add Quiz Question
                                </button>
                                <span style={{ display: mod.quiz.length === 5 ? "block" : "none" }}>Max 5 questions allowed</span>
                            </div>
                        </div>
                    ))}
                </div>

                <button
                    onClick={() => setShowAddModule(true)}
                    className="mt-6 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                    + Add Module
                </button>
            </div>
            {showAddModule && (
                <AddModuleModal
                    onClose={() => setShowAddModule(false)}
                    onSave={handleSaveModule}
                />
            )}
            {editModuleData && (
                <EditModuleModal
                    moduleData={editModuleData}
                    onClose={() => setEditModuleData(null)}
                    onSave={(data) => handleUpdateModule(editModuleData.id, data)}
                />
            )}

            {deleteCourseData && (
                <ConfirmDeleteModal
                    label={`course "${deleteCourseData.title}"`}
                    onClose={() => setDeleteCourseData(null)}
                    onConfirm={() => handleCourseDelete(deleteCourseData.id)}
                />
            )}
            {deleteModuleData && (
                <ConfirmDeleteModal
                    label={`module "${deleteModuleData.title}"`}
                    onClose={() => setDeleteModuleData(null)}
                    onConfirm={() => handleDeleteModule(deleteModuleData.id)}
                />
            )}
            {showAddLesson && (
                <AddLessonModal
                    moduleId={showAddLesson}
                    lessonLoading={lessonLoading}
                    onClose={() => setShowAddLesson(null)}
                    onSave={(data) => handleSaveLesson(showAddLesson, data)}
                />
            )}
            {editLessonData && (
                <EditLessonModal
                    lesson={editLessonData}
                    editLessonLoading={editLessonLoading}
                    onClose={() => setEditLessonData(null)}
                    onSave={(data) => handleUpdateLesson(editLessonData.id, data)}
                />
            )}
            {deleteLessonData && (
                <ConfirmDeleteModal
                    label={`lesson "${deleteLessonData.title}"`}
                    onClose={() => setDeleteLessonData(null)}
                    onConfirm={() => handleDeleteLesson(deleteLessonData.id)}
                />
            )}
            {showAddQuiz && (
                <AddQuizModal
                    moduleId={showAddQuiz}
                    onClose={() => setShowAddQuiz(null)}
                    onSave={(data) => handleSaveQuiz(showAddQuiz, data)}
                />
            )}

            {editQuizData && (
                <EditQuizModal
                    quiz={editQuizData}
                    onClose={() => setEditQuizData(null)}
                    onSave={(data) => handleUpdateQuiz(editQuizData.id, data)}
                />
            )}

            {deleteQuizData && (
                <ConfirmDeleteModal
                    label={`quiz question "${deleteQuizData.question_text}"`}
                    onClose={() => setDeleteQuizData(null)}
                    onConfirm={() => handleDeleteQuiz(deleteQuizData.id)}
                />
            )}
        </DashboardLayout>
    );
}