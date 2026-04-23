const { exec } = require("child_process");
const path = require("path");

exports.convertFile = (file) => {
  return new Promise((resolve, reject) => {
    const ext = path.extname(file.originalname).toLowerCase();

    const outputDir = "outputs/";

    // 🧾 OFFICE FILES → PDF
    if (
      [".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx"].includes(ext)
    ) {
      const cmd = `soffice --headless --convert-to pdf --outdir ${outputDir} ${file.path}`;

      exec(cmd, (err) => {
        if (err) return reject(err);

        const outputFile =
          outputDir + file.filename + ".pdf";

        resolve(outputFile);
      });
    }

    // 🖼️ IMAGES → PNG/JPG/WEBP
    else if ([".png", ".jpg", ".jpeg", ".webp"].includes(ext)) {
      const outputFile = outputDir + file.filename + ".png";

      const cmd = `magick ${file.path} ${outputFile}`;

      exec(cmd, (err) => {
        if (err) return reject(err);
        resolve(outputFile);
      });
    }

    else {
      reject(new Error("Unsupported file type"));
    }
  });
};