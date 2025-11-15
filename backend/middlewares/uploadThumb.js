import multer from "multer"

const storage = multer.memoryStorage()

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("image/")) cb(null, true)
        else cb(new Error("Only Image files are allowed"))
    },
    filename: (req, file, cb) => {
        const suffix = Date.now()
        cb(null, `${suffix}-${file.originalname}`)
    }
})

export const uploadThumb = upload.single("file")