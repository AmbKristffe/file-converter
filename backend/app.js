const express = require("express");
const cors = require("cors");

const convertRoute = require("./routes/convert");

const app = express();

app.use(cors());
app.use(express.json());
app.get("/", (req, res) => {
  res.send("File Converter API is running 🚀");
});

// file conversion route
app.use("/convert", convertRoute);

app.listen(3001, () => {
  console.log("Server running on http://localhost:3001");
});