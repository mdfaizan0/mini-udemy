import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../utils/axiosInstance";
import DashboardLayout from "../components/DashboardLayout";
import BarChart from "../components/BarChart";
import StudentProgressTable from "../components/StudentProgressTable";
import { useAuth } from "../context/AuthContext";

export default function CourseAnalytics() {
    const { courseId } = useParams();
    const navigate = useNavigate();

    const [stats, setStats] = useState(null);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    useEffect(() => {
        if (user) {
            if (user.role === "student") navigate("/courses");
        }
    }, [user]);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const analytics = await axios.get(`/courses/analytics/${courseId}`);
                const progress = await axios.get(`/progress/course-progress/${courseId}`);

                setStats({
                    studentCount: analytics.data.studentCount,
                    revenue: analytics.data.revenue,
                    overallCompletion: progress.data.overallCompletionPercent
                });

                setStudents(progress.data.students);
            } catch (err) {
                console.error("Analytics fetch failed:", err?.response?.data);
            } finally {
                setLoading(false);
            }
        };

        fetchAnalytics();
    }, [courseId]);

    if (loading) {
        return (
            <DashboardLayout>
                <p className="text-gray-500 animate-pulse">Loading analytics...</p>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-semibold text-gray-800">Course Analytics</h1>

                <button
                    onClick={() => navigate("/dashboard/instructor")}
                    className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
                >
                    ← Back to Dashboard
                </button>
            </div>


            {students?.length === 0 ? <>
                <div className="p-6 text-center text-gray-600">
                    <h2 className="text-xl font-semibold">No Progress Yet</h2>
                    <p className="mt-2">No one has watched your lessons yet.</p>
                </div>
            </> :
                <>
                    <div className="mb-8 bg-white p-6 rounded shadow">
                        <p className="text-lg">
                            <span className="font-semibold">Students Enrolled:</span> {stats?.studentCount}
                        </p>
                        <p className="text-lg">
                            <span className="font-semibold">Revenue:</span> ₹{stats?.revenue}
                        </p>
                        <p className="text-lg">
                            <span className="font-semibold">Avg Progress:</span>{" "}
                            {Math.round(stats?.overallCompletion)}%
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                        <div className="p-4 bg-white rounded shadow">
                            <h3 className="text-lg font-semibold mb-2">Enrolled Students</h3>
                            <BarChart labels={["Students"]} values={[stats?.studentCount]} />
                        </div>

                        <div className="p-4 bg-white rounded shadow">
                            <h3 className="text-lg font-semibold mb-2">Revenue</h3>
                            <BarChart labels={["Revenue"]} values={[stats?.revenue]} />
                        </div>
                    </div>

                    <StudentProgressTable students={students} />
                </>
            }
        </DashboardLayout>
    );
}