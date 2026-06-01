const express = require("express");
const multer = require("multer");

const {
    CloudinaryStorage
} = require("multer-storage-cloudinary");

const cloudinary = require("../config/cloudinary");

const File = require("../models/File");

const authMiddleware =
    require("../middleware/authMiddleware");

const router = express.Router();

/* =========================
   CLOUDINARY STORAGE
========================= */

const storage = new CloudinaryStorage({
    cloudinary: cloudinary,

    params: async (req, file) => {
        return {
            folder: "hoc_file",
            resource_type: "auto"
        };
    }
});

/* =========================
   MULTER
========================= */

const upload = multer({
    storage,

    limits: {
        fileSize: 100 * 1024 * 1024
    }
});

/* =========================
   GET USER FILES
========================= */

router.get(
    "/",
    authMiddleware,
    async (req, res) => {

        try {

            const files =
                await File.find({
                    userId: req.user.id
                });

            res.json({
                success: true,
                files
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: error.message
            });

        }

    }
);

/* =========================
   DOWNLOAD FILE
========================= */

router.get(
    "/:id/download",
    async (req, res) => {
        try {
            const file = await File.findById(req.params.id);
            if (!file) return res.status(404).json({ success: false, message: 'File không tồn tại' });
            if (!file.url) return res.status(400).json({ success: false, message: 'Không có URL tải xuống' });

            // Public download route for demo - redirects to stored URL
            return res.redirect(file.url);
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
);

module.exports = router;

/* =========================
   UPLOAD
========================= */

router.post(
    "/",
    authMiddleware,
    upload.single("file"),
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: "Không có file được upload"
                });
            }

            const f = req.file;

            // multer-storage-cloudinary typically provides `path` (url) and `filename` (public_id)
            const url = f.path || f.secure_url || f.url || null;
            const public_id = f.filename || f.public_id || null;

            const newFile = await File.create({
                filename: f.originalname || f.originalName || public_id,
                url,
                public_id,
                size: f.size,
                userId: req.user.id
            });

            res.status(201).json({
                success: true,
                file: newFile
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
);

/* =========================
   DELETE FILE
========================= */

router.delete(
    "/:id",
    authMiddleware,
    async (req, res) => {
        try {
            const file = await File.findById(req.params.id);

            if (!file) return res.status(404).json({ success: false, message: 'File không tồn tại' });

            // xóa trên cloudinary nếu có public_id
            if (file.public_id) {
                try {
                    await cloudinary.uploader.destroy(file.public_id, { resource_type: 'auto' });
                } catch (err) {
                    // log nhưng không block
                    console.error('Cloudinary delete error', err.message);
                }
            }

            // delete from store
            await File.deleteById(req.params.id);

            res.json({ success: true, message: 'Xóa thành công' });

        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
);
