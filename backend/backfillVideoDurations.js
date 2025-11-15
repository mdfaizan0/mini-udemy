import { supabaseAdmin } from "./supabase/supabaseAdmin.js";
import { getVideoDurationInSeconds } from "get-video-duration";

const BUCKET = "lesson-videos";

(async () => {
    try {
        console.log("Fetching videos with NULL duration...");

        const { data: videos, error: fetchError } = await supabaseAdmin
            .from("videos")
            .select("id, storage_path")
            .is("video_duration", null);

        if (fetchError) throw fetchError;
        if (!videos?.length) {
            console.log("✅ No videos found with NULL duration.");
            return;
        }

        console.log(`Found ${videos.length} videos to update.`);

        for (const video of videos) {
            try {
                console.log(`\nProcessing video ID: ${video.id}`);

                const { data: signedData, error: signedError } = await supabaseAdmin
                    .storage
                    .from(BUCKET)
                    .createSignedUrl(video.storage_path, 120);

                if (signedError) throw signedError;

                const signedUrl = signedData.signedUrl;

                const duration = await getVideoDurationInSeconds(signedUrl);

                const { error: updateError } = await supabaseAdmin
                    .from("videos")
                    .update({ video_duration: duration })
                    .eq("id", video.id);

                if (updateError) throw updateError;

                console.log(`✅ Updated video ${video.id} with duration: ${duration.toFixed(2)}s`);
            } catch (innerErr) {
                console.error(`❌ Error processing video ${video.id}:`, innerErr.message);
            }
        }

        console.log("\n🎉 Backfill complete.");
    } catch (error) {
        console.error("Fatal Error:", error.message);
    }
})();