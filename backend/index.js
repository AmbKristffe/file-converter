const express = require("express");
const cors = require("cors");
const multer = require("multer");
const { exec } = require("child_process");
const fs = require("fs");
const path = require("path");

const app = express();

// =======================
// Middleware
// =======================
app.use(cors());
app.use(express.json());

// =======================
// Folders setup
// =======================
const uploadDir = path.join(__dirname, "uploads");
const outputDir = path.join(__dirname, "outputs");

// Ensure folders exist
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir);
}

// =======================
// Multer config
// =======================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

// =======================
// Health check
// =======================
app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

// =======================
// Upload file
// =======================
app.post("/upload", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  res.json({
    message: "File uploaded successfully",
    filePath: req.file.path,
    filename: req.file.filename,
    originalName: req.file.originalname,
  });
});

// =======================
// Convert file (MULTI-FORMAT)
// =======================
app.post("/convert", (req, res) => {
  const { filePath, targetFormat } = req.body;

  if (!filePath || !targetFormat) {
    return res.status(400).json({ error: "Missing filePath or targetFormat" });
  }

  // Safe allowlist (IMPORTANT)
  const allowedFormats = ["pdf", "docx", "odt", "txt"];

  if (!allowedFormats.includes(targetFormat)) {
    return res.status(400).json({ error: "Unsupported format" });
  }

  const command = `soffice --headless --convert-to ${targetFormat} --outdir "${outputDir}" "${filePath}"`;

  exec(command, (error) => {
    if (error) {
      console.error(error);
      return res.status(500).json({ error: "Conversion failed" });
    }

    const fileName =
      path.basename(filePath, path.extname(filePath)) + "." + targetFormat;

    return res.json({
      message: "Conversion successful",
      downloadUrl: `http://localhost:5000/download/${fileName}`,
    });
  });
});

// =======================
// Download file
// =======================
app.get("/download/:file", (req, res) => {
  const filePath = path.join(outputDir, req.params.file);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: "File not found" });
  }

  res.download(filePath);
});

// =======================
// Start server
// =======================
const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});