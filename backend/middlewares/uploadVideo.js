import multer from "multer"

const storage = multer.memoryStorage()

const upload = multer({
    storage,
    limits: { fileSize: 50 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("video/")) cb(null, true)
        else cb(new Error("Only Video files are allowed"))
    },
    filename: (req, file, cb) => {
        const suffix = Date.now()
        cb(null, `${suffix}-${file.originalname}`)
    }
})

export const uploadVideo = upload.single("file")