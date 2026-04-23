const express = require("express");
const multer = require("multer");
const { convertFile } = require("../utils/converter");

const router = express.Router();

// store uploaded files temporarily
const upload = multer({ dest: "uploads/" });

router.post("/", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const outputPath = await convertFile(req.file);

    // send converted file back to user
    res.download(outputPath);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;