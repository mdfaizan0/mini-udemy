import { useEffect, useState } from "react";
import axios from "../utils/axiosInstance";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import DashboardCard from "../components/DashboardCard";
import { useAuth } from "../context/AuthContext";

export default function InstructorDashboard() {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { user } = useAuth();
    useEffect(() => {
        if (user) {
            if (user.role === "student") navigate("/courses");
        }
    }, [user]);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                // get instructor's created courses
                const res = await axios.get("/courses/getdb/dbtype?role=instructor");
                const instructorCourses = res.data;

                // fetch analytics for each course
                const enriched = await Promise.all(
                    instructorCourses.map(async (course) => {
                        try {
                            const analytics = await axios.get(`/courses/analytics/${course.id}`);

                            return {
                                ...course,
                                studentCount: analytics.data.studentCount ?? 0,
                                revenue: analytics.data.revenue ?? 0
                            };
                        } catch {
                            return {
                                ...course,
                                studentCount: 0,
                                revenue: 0
                            };
                        }
                    })
                );

                setCourses(enriched);
            } catch (err) {
                console.error("Instructor dashboard fetch failed:", err.response?.data || err.message);
                setCourses([]);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    if (loading) {
        return (
            <DashboardLayout>
                <p className="text-gray-500 animate-pulse">Loading your instructor dashboard...</p>
            </DashboardLayout>
        );
    }
    return (
        <DashboardLayout>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-semibold text-gray-800">Instructor Dashboard</h1>

                <button
                    onClick={() => navigate("/course/create")}
                    className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
                >
                    + Add Course
                </button>
            </div>

            {!courses || courses.length === 0 ?
                <div className="p-6 text-center text-gray-600">
                    <h2 className="text-xl font-semibold">No Courses Yet</h2>
                    <p className="mt-2">Create your first course to see analytics here.</p>
                </div> : <div className="space-y-6">
                    {courses.map((course) => (
                        <DashboardCard
                            key={course.id}
                            title={course.title}
                            thumb={course.thumbnail_signed_url}
                            purchaseDate={course.created_at}
                            students={course.studentCount}
                            revenue={course.revenue}
                            price={course.price}
                            onClick={() => navigate(`/dashboard/instructor/analytics/${course.id}`)}
                            footerElement={
                                <div className="mt-3 flex gap-3">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            navigate(`/dashboard/instructor/analytics/${course.id}`);
                                        }}
                                        className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
                                    >
                                        View Analytics
                                    </button>

                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            navigate(`/course/edit/${course.id}`);
                                        }}
                                        className="bg-gray-300 px-4 py-2 rounded-md hover:bg-gray-400"
                                    >
                                        Edit Course
                                    </button>
                                </div>
                            }
                        />
                    ))}
                </div>}
        </DashboardLayout>
    );
}