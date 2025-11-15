import { useEffect, useState } from "react";
import axios from "../utils/axiosInstance";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";

export default function CreateCourse() {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [price, setPrice] = useState("");
    const [thumbnail, setThumbnail] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { user } = useAuth();
    useEffect(() => {
        if (user) {
            if (user.role === "student") navigate("/courses");
        }
    }, [user]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!title || !description || !price || !thumbnail) {
            alert("Please fill out all fields, including thumbnail.");
            return;
        }

        try {
            setLoading(true);

            const formData = new FormData();
            formData.append("title", title);
            formData.append("description", description);
            formData.append("price", price);
            formData.append("file", thumbnail);

            await axios.post("/courses", formData, {
                headers: {
                    "Content-Type": "multipart/form-data"
                }
            });

            alert("Course created successfully!");
            navigate("/dashboard/instructor");
        } catch (err) {
            console.error("Course creation failed:", err.response?.data || err.message);
            alert(err.response?.data?.message || "Failed to create course");
        } finally {
            setLoading(false);
        }
    };

    return (
        <DashboardLayout>
            <h1 className="text-2xl font-semibold mb-6 text-gray-800">Create New Course</h1>

            <form
                onSubmit={handleSubmit}
                className="bg-white p-6 rounded shadow max-w-xl space-y-5"
            >
                <div>
                    <label className="block text-gray-700 font-medium">Title</label>
                    <input
                        type="text"
                        className="w-full border px-3 py-2 rounded"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Course title"
                    />
                </div>

                <div>
                    <label className="block text-gray-700 font-medium">Description</label>
                    <textarea
                        className="w-full border px-3 py-2 rounded"
                        rows="4"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Short course description"
                    />
                </div>

                <div>
                    <label className="block text-gray-700 font-medium">Price (₹)</label>
                    <input
                        type="number"
                        className="w-full border px-3 py-2 rounded"
                        value={price}
                        min={0}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="Set price (0 for free)"
                    />
                </div>

                <div>
                    <label className="block text-gray-700 font-medium">Thumbnail</label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setThumbnail(e.target.files[0])}
                        className="w-fit p-2 bg-blue-200 rounded"
                    />
                </div>

                <button
                    disabled={loading}
                    type="submit"
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-gray-400"
                >
                    {loading ? "Creating..." : "Create Course"}
                </button>
            </form>
        </DashboardLayout>
    );
}