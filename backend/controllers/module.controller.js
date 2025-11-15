import { supabaseAdmin } from "../supabase/supabaseAdmin.js";
import { supabase } from "../supabase/supabaseClient.js";
import { getUserClient } from "../supabase/supabaseHelpers.js";

export async function createModule(req, res) {
    const { courseId } = req.params
    const { title, description } = req.body
    if (!title) {
        return res.status(400).json({ message: "Title of the module is required." })
    }
    try {
        const userClient = getUserClient(req)
        const { count, error: countError } = await userClient
            .from("modules")
            .select(undefined, { count: "exact", head: true })
            .eq("course_id", courseId);

        if (countError) {
            console.error("Count fetch error:", countError);
            return res.status(500).json({ message: "Error determining module order" });
        }

        const nextOrder = (count || 0) + 1;

        const { data, error } = await userClient
            .from("modules")
            .insert([{ title, description, order_no: nextOrder, course_id: courseId }])
            .select("*")
            .single()

        if (error) {
            console.error("DB Error (createModule):", error)
            return res.status(500).json({ message: "Error creating module.", error: error.code })
        }

        return res.status(201).json({ message: "Module created successfully.", module: data })
    } catch (error) {
        console.error("Unexpected error:", error.message);
        return res.status(500).json({ message: "Server error creating module" });
    }
}

export async function getModules(req, res) {
    const { courseId } = req.params
    try {
        const client = req.headers.authorization ? getUserClient(req) : supabase
        const { data, error } = await client
            .from("modules")
            .select(`id, course_id, title, description, order_no, created_at, 
                videos(id, title, description, is_free, created_at)`)
            .eq("course_id", courseId)
            .order("order_no", { ascending: true })

        if (error) {
            console.error("DB Error (getModules):", error)
            return res.status(500).json({ message: "Error fetching modules.", error: error.code })
        }

        if (!data || data.length === 0) {
            return res.status(404).json({ message: "No modules found or access restricted." })
        }

        return res.status(200).json({ message: "Fetched modules successfully.", modules: data })
    } catch (error) {
        console.error("Unexpected error:", error.message);
        return res.status(500).json({ message: "Server error fetching modules" });
    }
}

export async function updateModule(req, res) {
    const { moduleId } = req.params
    const { title, description, order_no } = req.body
    if (!title && !description && !order_no) {
        return res.status(400).json({ message: "Title or description is required to update the module." })
    }
    try {
        const userClient = getUserClient(req)
        const updates = {}
        if (title) updates.title = title
        if (description) updates.description = description
        if (order_no) updates.order_no = order_no

        const { data, error } = await userClient
            .from("modules")
            .update(updates)
            .eq("id", moduleId)
            .select("*")
            .single()

        if (error) {
            console.error("DB Error (updateModule):", error)
            return res.status(500).json({ message: "Error updating module.", error: error.code })
        }

        return res.status(200).json({ message: "Module updated successfully.", module: data })
    } catch (error) {
        console.error("Unexpected error:", error.message);
        return res.status(500).json({ message: "Server error updating module" });
    }
}

export async function deleteModule(req, res) {
    const { moduleId } = req.params
    try {
        const userClient = getUserClient(req)
        const { data: videos, error: videosError } = await userClient
            .from("videos")
            .select("storage_path")
            .in("module_id", [moduleId])

        if (videosError) {
            console.error("Error fetching videos for module:", videosError)
            return res.status(500).json({ message: "Error fetching related videos." });
        }

        if (videos && videos.length > 0) {
            const paths = videos.map(v => v.storage_path)
            const { error: storageError } = await supabaseAdmin.storage
                .from("lesson-videos")
                .remove(paths)
            if (storageError) {
                console.error("Error deleting videos from storage:", storageError)
            }
        }

        const { data: deleted, error } = await userClient
            .from("modules")
            .delete()
            .eq("id", moduleId)
            .select("id")

        if (error) {
            console.error("DB Error (deleteModule):", error)
            return res.status(500).json({ message: "Error deleting module.", error: error.code })
        }

        if (!deleted?.length) {
            return res.status(404).json({ message: "No module found or access restricted." })
        }

        return res.status(200).json({ message: "Module deleted successfully" });
    } catch (error) {
        console.error("Unexpected error:", error.message);
        return res.status(500).json({ message: "Server error deleting module" });
    }
}