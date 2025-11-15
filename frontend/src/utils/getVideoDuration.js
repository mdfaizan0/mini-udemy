export const getVideoDuration = (file) => {
    return new Promise((resolve, reject) => {
        if (!file.type.startsWith("video/")) {
            return reject(new Error('Invalid file type: File must be a video.'));
        }
        const tempUrl = URL.createObjectURL(file)

        const vidEl = document.createElement("video")
        vidEl.style.display = "none";
        vidEl.preload = "metadata"
        vidEl.src = tempUrl

        vidEl.onloadedmetadata = () => {
            URL.revokeObjectURL(tempUrl)

            resolve(vidEl.duration)
        }

        vidEl.onerror = () => {
            URL.revokeObjectURL(tempUrl)

            reject(new Error("Failed to load video metadata"))
        }

        vidEl.load()
    })
}