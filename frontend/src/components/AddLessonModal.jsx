import { useRef } from "react";
import { useState } from "react";
import { getVideoDuration } from "../utils/getVideoDuration";

const maxLessonSize = 50 * 1024 * 1024;
export default function AddLessonModal({ onClose, onSave, lessonLoading }) {
    const lessonRef = useRef()
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [video, setVideo] = useState(null);
    const [isFree, setIsFree] = useState(false);
    const [videoDuration, setVideoDuration] = useState(null)

    const handleSubmit = () => {
        if (!title.trim() || !video) {
            alert("Title and video are required");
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
                <h3 className="text-xl font-semibold mb-4">Add Lesson</h3>

                <input
                    className="w-full border px-3 py-2 rounded mb-3"
                    placeholder="Lesson title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />

                <textarea
                    className="w-full border px-3 py-2 rounded mb-3"
                    rows="3"
                    placeholder="Description"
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

                <input
                    type="file"
                    accept="video/*"
                    onChange={handleLessonVideo}
                    className="mb-3"
                    ref={lessonRef}
                />
                <p>Max file size: <span className="font-semibold">{maxLessonSize/1024/1024}MB</span></p>

                <div className="flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        className="px-4 py-2 bg-green-600 text-white rounded"
                    >
                        {lessonLoading ? "Saving..." : "Save Lesson"}
                    </button>
                </div>
            </div>
        </div>
    );
}