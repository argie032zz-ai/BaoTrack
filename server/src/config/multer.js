import multer from "multer";
import path from "path";
import { config } from "./env.js";

const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const allowedExtensions = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
];

// Validate uploaded image type.
const fileFilter = (req, file, callback) => {
  const extension = path.extname(file.originalname).toLowerCase();

  const isAllowed =
    allowedMimeTypes.includes(file.mimetype) &&
    allowedExtensions.includes(extension);

  if (!isAllowed) {
    const error = new Error(
      "Invalid file type. Only JPG, JPEG, PNG, and WebP images are allowed."
    );

    error.statusCode = 400;
    return callback(error);
  }

  callback(null, true);
};

// Keep the uploaded image in memory.
// The controller will upload its buffer to Cloudinary.
const storage = multer.memoryStorage();

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.uploads.maxFileSize,
    files: 1,
  },
});

// Use this middleware for dispute photo uploads.
export const uploadDisputePhoto = upload.single("photo");

export default upload;
