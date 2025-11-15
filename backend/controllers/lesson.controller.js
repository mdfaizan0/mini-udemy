import { supabaseAdmin } from "../supabase/supabaseAdmin.js";
import { supabase } from "../supabase/supabaseClient.js";
import { getUserClient } from "../supabase/supabaseHelpers.js";

export async function createLesson(req, res) {
    const { title, description, is_free, video_duration } = req.body
    const is_free_value = String(is_free).toLowerCase() === "true";
    const file = req.file
    const { moduleId } = req.params
    const instructor_id = req.userData.id
    if (!title || !description || is_free === undefined || !file || !video_duration) {
        return res.status(403).json({ message: "Please enter the required fields to add a lesson." })
    }
    try {
        const timestamp = Date.now()
        const safeFilename = file.originalname.replace(/\s+/g, "_")
        const storagePath = `${instructor_id}/${moduleId}/${timestamp}-${safeFilename}`

        const { error: uploadError } = await supabaseAdmin.storage
            .from("lesson-videos")
            .upload(storagePath, file.buffer, {
                contentType: file.mimetype,
                upsert: false
            })

        if (uploadError) {
            console.error("Supabase upload error:", uploadError);
            return res.status(500).json({ message: "Error uploading video to storage." });
        }

        const userClient = getUserClient(req)
        const { data: newLesson, error: newLessonError } = await userClient
            .from("videos")
            .insert([
                {
                    module_id: moduleId,
                    title,
                    description,
                    is_free: is_free_value,
                    storage_path: storagePath,
                    video_duration: Number(video_duration)
                }
            ])
            .select("*")
            .single();
        if (newLessonError) {
            console.error("DB insert error:", newLessonError);
            await supabaseAdmin.storage.from("lesson-videos").remove([storagePath])
            return res.status(newLessonError.code ? 400 : 500).json({ message: "Error saving lesson metadata" });
        }

        return res.status(201).json({ message: "Lesson added successfully", lesson: newLesson })
    } catch (error) {
        console.error("Unexpected Error:", error.message)
        return res.status(500).json({ message: "Error creating lesson" })
    }
}

export async function streamLesson(req, res) {
    try {
        const client = req.headers.authorization ? getUserClient(req) : supabase
        const { data: findLesson, error: findLessonError } = await client
            .from("videos")
            .select("id, title, description, storage_path, is_free, created_at")
            .eq("id", req.params.lessonId)
            .single()

        if (findLessonError) {
            console.error("Supabase error (streamLesson):", findLessonError);
            return res.status(findLessonError.code ? 400 : 500).json({
                message: findLessonError.code === "PGRST116" ? "Unauthorized or lesson not found" : "Database error while fetching lesson",
                code: findLessonError.code || "unknown_error",
            });
        }

        const { data: streamData, error: streamDataError } = await supabaseAdmin.storage
            .from("lesson-videos")
            .createSignedUrl(findLesson.storage_path, 3600)

        if (streamDataError) {
            console.error("Supabase error (streamLesson):", streamDataError);
            return res.status(streamDataError.code ? 400 : 500).json({
                message: streamDataError.code === "PGRST116" ? "Unauthorized or lesson not found" : "Database error while fetching lesson",
                code: streamDataError.code || "unknown_error",
            });
        }

        return res.status(200).json({
            message: "Lesson found successfully.",
            lesson: {
                ...findLesson,
                signedUrl: streamData.signedUrl,
            },
        });
    } catch (error) {
        console.error("Error fetching a lesson:", error.message)
        return res.status(500).json({ message: "Error fetching a lesson" })
    }
}

export async function getAllLessons(req, res) {
    try {
        const client = req.headers.authorization ? getUserClient(req) : supabase
        const { data: lessons, error } = await client
            .from("videos")
            .select("id, title, description, is_free, created_at")
            .eq("module_id", req.params.moduleId)

        if (error) {
            console.error("All lessons error:", error)
            return res.status(400).json({ message: "DB error: fetching lessons.", code: error.code })
        }

        if (!lessons?.length) {
            return res.status(404).json({
                message: "No lessons found or access restricted by RLS",
            });
        }
        return res.status(200).json({ lessons })
    } catch (error) {
        console.error("Error fetching lessons:", error.message)
        return res.status(500).json({ message: "Error fetching lessons" })
    }
}

export async function updateLesson(req, res) {
    const { lessonId } = req.params
    const { title, description, is_free } = req.body
    const file = req.file
    if (!title && !description && is_free === undefined && !file) {
        return res.status(400).json({ message: "Please enter anyone of the field to update in Video section" })
    }

    const updates = {}

    try {
        const userClient = getUserClient(req)
        if (title) updates.title = title
        if (description) updates.description = description
        if (is_free !== undefined) updates.is_free = String(is_free).toLowerCase() === "true";
        if (file) {
            const { data: modules, error: moduleError } = await userClient
                .from("videos")
                .select("module_id")
                .eq("id", lessonId)
                .single()

            if (moduleError) {
                console.error("Error while finding moduleId for updating video.", moduleError)
                return res.status(500).json({ message: "Error while finding moduleId for updating video." });
            }
            console.log(modules)
            const instructor_id = req.userData.id
            const timestamp = Date.now()
            const safeFilename = file.originalname.replace(/\s+/g, "_")
            const storagePath = `${instructor_id}/${modules.module_id}/${timestamp}-${safeFilename}`

            const { data: oldVideo, error: oldVideoError } = await userClient
                .from("videos")
                .select("storage_path")
                .eq("id", lessonId)
                .single()

            if (oldVideoError) {
                console.error("Error while finding path of old video.", oldThumbError)
                return res.status(500).json({ message: "Error while finding path of old video." });
            }

            if (oldVideo?.storage_path) {
                const { error: oldVideoRemoveError } = await supabaseAdmin.storage
                    .from("lesson-videos")
                    .remove([oldVideo.storage_path])

                if (oldVideoRemoveError) {
                    console.error("Error while deleting old video.", oldVideoRemoveError)
                    return res.status(500).json({ message: "Error while deleting old video." });
                }
            }

            const { error: newVideoError } = await supabaseAdmin.storage
                .from("lesson-videos")
                .upload(storagePath, file.buffer, {
                    contentType: file.mimetype,
                    upsert: false
                })
            if (newVideoError) {
                console.error("Error while updating video.", newThumbError)
                return res.status(500).json({ message: "Error while updating video." });
            } else {
                updates.storage_path = storagePath
            }
        }

        const { data: videoData, error } = await userClient
            .from("videos")
            .update({ ...updates })
            .eq("id", lessonId)
            .select("*")
        if (error) {
            console.error("Video update error:", error)
            return res.status(400).json({ message: "DB error: updating video.", code: error.code })
        }

        if (!videoData?.length) return res.status(404).json({ message: "Unauthorized or video not found" });
        return res.status(200).json({ message: "Video updated successfully", video: videoData[0] })
    } catch (error) {
        console.error("Error updating video:", error.message)
        return res.status(500).json({ message: "Error updating video" })
    }
}

export async function deleteLesson(req, res) {
    const { lessonId } = req.params

    try {
        const userClient = getUserClient(req)
        const { data: deleted, error: deleteError } = await userClient
            .from("videos")
            .delete()
            .select("id, storage_path")
            .eq("id", lessonId)
        if (deleteError) {
            console.error("Video deletion error:", deleteError)
            return res.status(400).json({ message: "DB error: deleting video.", code: deleteError.code })
        }

        const { error: deleteStorageError } = await supabaseAdmin.storage.from("lesson-videos").remove([deleted[0].storage_path]);
        if (deleteStorageError) {
            console.error("Video deletion from storage error:", deleteStorageError)
            return res.status(400).json({ message: "DB error: deleting video from storage.", code: deleteStorageError.code })
        }

        if (!deleted || deleted.length === 0) return res.status(403).json({ message: "Unauthorized or video not found" })

        return res.status(200).json({ message: "Video deleted successfully" })
    } catch (error) {
        console.error("Error deleting video:", error.message)
        return res.status(500).json({ message: "Error deleting video" })
    }
}