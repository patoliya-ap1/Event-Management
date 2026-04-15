import { v2 as cloudinary } from "cloudinary";
import multer from "multer";
import { Request, Response, Router } from "express";
import { asyncHandler } from "./asyncHandler";
import { success } from "./apiResponse";
import path from "path";

// ── Configure Cloudinary ─────────────────────────────────────
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ── Multer — store in memory before streaming to Cloudinary ──
const storage = multer.memoryStorage();
const upload  = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
  fileFilter: (_req, file, cb) => {
    const allowed = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) return cb(null, true);
    cb(new Error("Only image files are allowed (jpg, png, webp, gif)"));
  },
});

// ── Upload controller ─────────────────────────────────────────
const uploadImage = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "No file uploaded" });
  }

  // Wrap cloudinary upload_stream in a Promise
  const uploaded = await new Promise<any>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "eventhub/events", resource_type: "image" },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(req.file!.buffer);
  });

  return res.status(200).json(
    success({ url: uploaded.secure_url, publicId: uploaded.public_id }, "Image uploaded successfully")
  );
});

// ── Router ────────────────────────────────────────────────────
const router = Router();
router.post("/", upload.single("image"), uploadImage);

export { upload };
export default router;
