import { useState, useRef } from "react";
import { getVideoDuration } from "../utils/getVideoDuration";

const maxLessonSizeinMB = 50
const maxLessonSize = maxLessonSizeinMB * 1024 * 1024;
export default function EditLessonModal({ lesson, onClose, onSave, editLessonLoading }) {
    const lessonRef = useRef()
    const [title, setTitle] = useState(lesson.title);
    const [description, setDescription] = useState(lesson.description);
    const [isFree, setIsFree] = useState(lesson.is_free);
    const [video, setVideo] = useState(null);
    const [videoDuration, setVideoDuration] = useState(null)

    const handleSubmit = () => {
        if (!title.trim()) {
            alert("Title is required");
            return;
        }
        onSave({ title, description, is_free: isFree, video, video_duration: videoDuration });
    };

    const handleLessonVideo = async (e) => {
        const file = e.target.files[0]

        if (file.size > maxLessonSize) {
            lessonRef.current.value = null
            console.log("lessonRef.current.value", lessonRef.current.value)
            return alert("File size must be below 50MB")
        }
        const duration = await getVideoDuration(file)
        setVideoDuration(duration)
        setVideo(file)
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
            <div className="bg-white p-6 rounded shadow-md w-96">
                <h3 className="text-xl font-semibold mb-4">Edit Lesson</h3>

                <input
                    className="w-full border px-3 py-2 rounded mb-3"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />

                <textarea
                    className="w-full border px-3 py-2 rounded mb-3"
                    rows="3"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />

                <label className="flex items-center gap-2 mb-3">
                    <input
                        type="checkbox"
                        checked={isFree}
                        onChange={(e) => setIsFree(e.target.checked)}
                    />
                    <span>Is this lesson free?</span>
                </label>

                <p className="text-sm text-gray-500 mb-2">
                    Uploading a new video replaces the old one (optional)
                </p>

                <input
                    type="file"
                    accept="video/*"
                    onChange={handleLessonVideo}
                    className="mb-3"
                    ref={lessonRef}
                />
                <p>Max file size: <span className="font-semibold">{maxLessonSizeinMB}MB</span></p>

                <div className="flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        className="px-4 py-2 bg-blue-600 text-white rounded"
                    >
                        {editLessonLoading ? "Saving..." : "Save Lesson"}
                    </button>
                </div>
            </div>
        </div>
    );
}