import { getUserClient } from "../supabase/supabaseHelpers.js"
import { supabaseAdmin } from "../supabase/supabaseAdmin.js"

export async function updateProgress(req, res) {
    const { courseId } = req.params
    let { video_id, watched_duration, completed } = req.body
    const user_id = req.userData.id
    try {
        const userClient = getUserClient(req)
        const { data: video, error: videoError } = await supabaseAdmin
            .from("videos")
            .select("id, module_id, video_duration, modules!inner(course_id)")
            .eq("id", video_id)
            .single();

        if (videoError || !video) {
            console.error("DB Error (updateProgress):", videoError)
            return res.status(500).json({ message: "Error finding video data while updating progress.", error: videoError.code })
        }
        if (!video || String(video.modules.course_id) !== String(courseId)) return res.status(403).json({ message: "Invalid video or access restricted." });

        completed = completed || watched_duration >= (video.video_duration * 0.9)
        watched_duration = Number(watched_duration) || 0;

        const { data: progressData, error: progressDataError } = await userClient
            .from("progress")
            .upsert({
                user_id,
                course_id: courseId,
                module_id: video.module_id,
                video_id,
                watched_duration,
                completed,
            }, { onConflict: "user_id, video_id" })
            .select("*")
            .single()

        if (progressDataError) {
            console.error("DB Error (updateProgress):", progressDataError)
            return res.status(500).json({ message: "Error updating progress.", error: progressDataError.code })
        }
        const status = progressData.created_at === progressData.updated_at ? 201 : 200;
        return res.status(status).json({ message: "Progress updated successfully.", progress: progressData })
    } catch (error) {
        console.error("Unexpected error:", error.message);
        return res.status(500).json({ message: "Server error updating progress." });
    }
}

export async function getVideoProgress(req, res) {
    const { videoId } = req.params
    try {
        const userClient = getUserClient(req)
        const { data, error } = await userClient
            .from("progress")
            .select("watched_duration, completed")
            .eq("video_id", videoId)
            .eq("user_id", req.userData.id)
            .single()

        if (error?.code === "PGRST116") {
            return res.status(200).json({ message: "User has not watched the lesson yet." })
        }

        if (error) {
            console.error("DB Error (getVideoProgress):", error)
            return res.status(500).json({ message: "Error fetching video progress.", error: error.code })
        }

        if (!data) return res.status(404).json({ message: "No progress record found for this video." });

        return res.status(200).json({ message: "Video progress fetched successfully.", progress: data })
    } catch (error) {
        console.error("Unexpected error:", error.message);
        return res.status(500).json({ message: "Server error fetching video progress." });
    }
}

export async function getStudentsProgressByCourse(req, res) {
    const { courseId } = req.params
    try {
        const { data: modules, error: modulesError } = await supabaseAdmin
            .from("modules")
            .select("id")
            .eq("course_id", courseId)

        if (modulesError) {
            console.error("DB Error (getStudentsProgressByCourse):", studentsProgressError)
            return res.status(500).json({ message: "Error fetching module IDs.", error: studentsProgressError.code })
        }

        const moduleIds = modules.map(m => m.id)
        const { data: videos, error: videosError } = await supabaseAdmin
            .from("videos")
            .select("video_duration")
            .in("module_id", moduleIds)

        if (videosError) {
            console.error("DB Error (getStudentsProgressByCourse):", studentsProgressError)
            return res.status(500).json({ message: "Error fetching videos duration.", error: studentsProgressError.code })
        }

        const { data: studentsProgress, error: studentsProgressError } = await supabaseAdmin
            .from("progress")
            .select("completed, watched_duration, users!inner(id, name), videos!inner(video_duration)")
            .eq("course_id", courseId)

        if (studentsProgressError) {
            console.error("DB Error (getStudentsProgressByCourse):", studentsProgressError)
            return res.status(500).json({ message: "Error fetching course progress.", error: studentsProgressError.code })
        }
        if (studentsProgress.length === 0) return res.status(200).json({ message: "No progress records yet.", students: [], overallCompletionPercent: 0 });

        const totalWatched = studentsProgress.reduce((a, v) => a + (v.watched_duration || 0), 0);
        const totalDuration = videos.reduce((a, v) => a + (v.video_duration || 0), 0);
        const overallCompletionPercent = totalDuration ? (totalWatched / totalDuration) * 100 : 0;

        const grouped = {}
        studentsProgress.forEach(row => {
            const userId = row.users.id
            if (!grouped[userId]) {
                grouped[userId] = {
                    user_id: userId,
                    name: row.users.name,
                    totalWatched: 0,
                    totalDuration: totalDuration
                }
            }

            grouped[userId].totalWatched += row.watched_duration || 0
        })

        const result = Object.values(grouped).map(s => ({
            user_id: s.user_id,
            name: s.name,
            totalWatched: s.totalWatched,
            totalDuration: s.totalDuration,
            progressPercent: s.totalDuration ? Math.round((s.totalWatched / s.totalDuration) * 100) : 0
        }))

        return res.status(200).json({ message: "Student progress fetched successfully.", students: result, overallCompletionPercent })
    } catch (error) {
        console.error("Unexpected error:", error.message);
        return res.status(500).json({ message: "Server error fetching student's course progress." });
    }
}