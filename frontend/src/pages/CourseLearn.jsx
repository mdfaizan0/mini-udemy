import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "../utils/axiosInstance";
import { ChevronDown, ChevronUp, Play } from "lucide-react";
import QuizPane from "../components/QuizPane";
import CustomVideoPlayer from "../components/CustomVideoPlayer.jsx";

export default function CourseLearn() {
    const { id: courseId } = useParams();
    const playerRef = useRef(null);
    const [progressData, setProgressData] = useState({ watched_duration: 0, completed: false });
    const [modules, setModules] = useState([]);
    const [expanded, setExpanded] = useState(null);
    const [currentLesson, setCurrentLesson] = useState(null);
    const [signedUrl, setSignedUrl] = useState("");
    const [loading, setLoading] = useState(false);
    const [selectedQuiz, setSelectedQuiz] = useState(null);

    useEffect(() => {
        const fetchModules = async () => {
            try {
                const res = await axios.get(`/modules/${courseId}`);
                if (Array.isArray(res.data.modules)) setModules(res.data.modules);
            } catch (err) {
                console.error("Error fetching modules:", err.response?.data || err.message);
            }
        };
        fetchModules();
    }, [courseId]);

    const toggleModule = (moduleId) => {
        setExpanded((prev) => (prev === moduleId ? null : moduleId));
    };

    const handleLessonSelect = async (lessonId, title) => {
        try {
            setLoading(true);
            setSelectedQuiz(null)
            const res = await axios.get(`/lessons/stream/${lessonId}`);
            try {
                const progRes = await axios.get(`/progress/video/${lessonId}`);
                if (progRes.data?.progress) {
                    setProgressData(progRes.data.progress);
                } else {
                    setProgressData({ watched_duration: 0, completed: false });
                }
            } catch {
                setProgressData({ watched_duration: 0, completed: false });
            }
            setSignedUrl(res.data.lesson.signedUrl);
            setCurrentLesson({
                id: lessonId,
                title,
                description: res.data.lesson.description
            });
        } catch (err) {
            console.error("Error fetching lesson:", err.response?.data || err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleProgress = async (state) => {
        if (!state.playedSeconds) return;

        if (Math.abs(state.playedSeconds - progressData.watched_duration) < 10) return;

        setProgressData((prev) => ({ ...prev, watched_duration: state.playedSeconds }));

        try {
            await axios.post(`/progress/update/${courseId}`, {
                video_id: currentLesson.id,
                module_id: modules.find((m) =>
                    m.videos.some((v) => v.id === currentLesson.id)
                )?.id,
                watched_duration: Math.floor(state.playedSeconds),
                completed: false
            });
        } catch (err) {
            console.error("Progress update failed:", err.response?.data || err.message);
        }
    };

    const handleVideoEnd = async () => {
        try {
            await axios.post(`/progress/update/${courseId}`, {
                video_id: currentLesson.id,
                module_id: modules.find((m) =>
                    m.videos.some((v) => v.id === currentLesson.id)
                )?.id,
                watched_duration: progressData.watched_duration,
                completed: true
            });
            setProgressData((prev) => ({ ...prev, completed: true }));
        } catch (err) {
            console.error("Completion update failed:", err.response?.data || err.message);
        }
    };

    const handleQuizAttempt = async (moduleId) => {
        try {
            const res = await axios.get(`/quiz/attempt/${moduleId}`);
            if (res.status === 200) {
                setSelectedQuiz({ moduleId, mode: "take", resultData: null });
            }
        } catch (err) {
            if (err?.response?.status === 409) {
                setSelectedQuiz({
                    moduleId,
                    mode: "result",
                    resultData: err.response.data
                });
            } else {
                console.error("Error checking attempt:", err.response?.data || err.message);
            }
        }
    };


    return (
        <div className="flex h-screen bg-gray-50">
            {/* Sidebar */}
            <aside className="w-80 bg-white border-r overflow-y-auto">
                <div className="p-4 border-b text-xl font-semibold text-gray-800">
                    Course Content
                </div>

                <div className="divide-y">
                    {modules.map((mod) => (
                        <div key={mod.id}>
                            <button
                                onClick={() => toggleModule(mod.id)}
                                className="w-full flex justify-between items-center px-4 py-3 text-left hover:bg-gray-100 font-medium text-gray-800"
                            >
                                <span>
                                    {mod.order_no}. {mod.title}
                                </span>
                                {expanded === mod.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                            </button>

                            {expanded === mod.id && (
                                <div className="pl-6 bg-gray-50">
                                    {mod.videos?.map((vid) => (
                                        <button
                                            key={vid.id}
                                            onClick={() => handleLessonSelect(vid.id, vid.title)}
                                            className={`w-full flex items-center gap-2 py-2 px-2 text-left text-gray-700 hover:bg-blue-50 hover:text-blue-600 ${currentLesson?.id === vid.id ? "bg-blue-100 text-blue-700 font-semibold" : ""
                                                }`}
                                        >
                                            <Play size={14} /> {vid.title}
                                        </button>
                                    ))}

                                    {/* placeholder quiz button */}
                                    <button
                                        onClick={() => handleQuizAttempt(mod.id)}
                                        className={`w-full text-left px-2 py-2 text-sm border-t transition ${selectedQuiz?.moduleId === mod.id
                                            ? "bg-indigo-100 text-indigo-700 font-semibold"
                                            : "text-indigo-600 hover:bg-indigo-50"
                                            }`}
                                    >
                                        🧩 Take Quiz
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </aside>

            {/* Player Section */}
            <main className="flex-1 flex flex-col">
                <div className="p-4 border-b bg-white flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-gray-800">
                        {currentLesson ? currentLesson.title : "Select a lesson to start learning"}
                    </h2>
                </div>

                <div className="flex-1 flex items-center justify-center bg-black/5 p-4">
                    {selectedQuiz ? (
                        <QuizPane
                            moduleId={selectedQuiz.moduleId}
                            mode={selectedQuiz.mode}
                            attemptData={selectedQuiz.resultData}
                            onClose={() => setSelectedQuiz(null)}
                            onQuizSubmitted={(payload) =>
                                setSelectedQuiz({
                                    moduleId: selectedQuiz.moduleId,
                                    mode: "result",
                                    resultData: payload.quizAttempt
                                })
                            }

                        />
                    ) : loading ? (
                        <p className="text-gray-500 animate-pulse">Loading video...</p>
                    ) : signedUrl ? (
                        <CustomVideoPlayer
                            ref={playerRef}
                            url={signedUrl}
                            onProgress={(currentTime) => {
                                if (Math.abs(currentTime - progressData.watched_duration) > 10) {
                                    handleProgress({ playedSeconds: currentTime });
                                }
                            }}
                            onEnded={handleVideoEnd}
                            onReady={() => {
                                if (progressData.watched_duration > 5 && playerRef.current) {
                                    playerRef.current.currentTime = progressData.watched_duration;
                                }
                            }}
                        />
                    ) : (
                        <p className="text-gray-400">Select a lesson or take a quiz to start</p>
                    )}
                </div>
            </main>
        </div>
    );
}