require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const connectDB = require("./config/database");
const cloudinary = require("./config/cloudinary");

const authRoutes = require("./routes/authRoutes");
const fileRoutes = require("./routes/fileRoutes");
const authMiddleware = require("./middleware/authMiddleware");

const app = express();

/* =========================
   DATABASE
========================= */

// Khi có MongoDB Atlas thì bỏ comment
// connectDB();

/* =========================
   MIDDLEWARE
========================= */

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({
    extended: true
}));

/* =========================
   STATIC FILES
========================= */

app.use(express.static("public"));

// Serve simple demo views (works without MongoDB)
app.get("/dashboard", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "dashboard.html"));
});

app.get("/upload", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "upload.html"));
});

/* =========================
   ROUTES
========================= */

// Trang chủ

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "home.html"));
});

/* =========================
   AUTH ROUTES
========================= */

app.use("/api/auth", authRoutes);
app.use("/api/files", fileRoutes);

/* =========================
   TEST ROUTES
========================= */

// Test Server

app.get("/api/test", (req, res) => {
    res.json({
        success: true,
        message: "Server hoạt động bình thường"
    });
});

// Test Cloudinary

app.get("/api/cloudinary-test", async (req, res) => {
    try {

        const result = await cloudinary.api.ping();

        res.json({
            success: true,
            message: "Cloudinary Connected",
            result
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
});

// Test JWT

app.get(
    "/api/protected",
    authMiddleware,
    (req, res) => {

        res.json({
            success: true,
            message: "Đã truy cập route bảo vệ",
            user: req.user
        });

    }
);

/* =========================
   VIEWS (serve HTML files in /views for local UI preview)
========================= */

app.get("/login", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "login.html"));
});

app.get("/register", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "register.html"));
});

/* =========================
   404
========================= */

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route không tồn tại"
    });
});

/* =========================
   SERVER
========================= */

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
});