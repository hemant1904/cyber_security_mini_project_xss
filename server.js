const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

let comments = [];
let secureMode = false;

// Serve main page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Get comments + mode
app.get("/api/comments", (req, res) => {
    res.json({ comments, secureMode });
});

// Post a comment
app.post("/api/comment", (req, res) => {
    const comment = req.body.comment;
    if (comment && comment.trim()) {
        comments.push({ text: comment, timestamp: new Date().toISOString() });
    }
    res.json({ success: true, comments, secureMode });
});

// Toggle secure mode
app.post("/api/toggle-secure", (req, res) => {
    secureMode = !secureMode;
    res.json({ secureMode });
});

// Clear comments
app.post("/api/clear", (req, res) => {
    comments = [];
    res.json({ success: true, comments });
});

// Use process.env.PORT for Vercel / cloud deployment
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});