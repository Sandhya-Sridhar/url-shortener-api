const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const { nanoid } = require("nanoid");
require('dotenv').config();
const app = express();
app.use(express.json());
app.use(cors());

// Connect MongoDB (use MongoDB Atlas for cloud)
mongoose.connect(process.env.MONGO_URI, {
  tls: true
})
.then(() => console.log("✅ MongoDB connected"))
.catch((err) => {
  console.error("❌ MongoDB connection error:", err.message);
  process.exit(1); // stop server if DB not connected
});

// Schema
const urlSchema = new mongoose.Schema({
  shortId: { type: String, unique: true },
  originalUrl: String,
  createdAt: { type: Date, default: Date.now }
});

const Url = mongoose.model("Url", urlSchema);

// Shorten endpoint
app.post("/shorten", async (req, res) => {
  const { originalUrl } = req.body;
  if (!originalUrl) return res.status(400).json({ error: "URL is required" });

  const shortId = nanoid(8);
  const newUrl = await Url.create({ shortId, originalUrl });

  const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get("host")}`;
  res.json({ shortUrl: `${baseUrl}/${shortId}`, originalUrl: newUrl.originalUrl });
});

// Redirect endpoint
app.get("/:shortId", async (req, res) => {
  const url = await Url.findOne({ shortId: req.params.shortId });
  if (url) return res.redirect(url.originalUrl);
  res.status(404).json({ error: "Not found" });
});

// Health check
app.get("/", (req, res) => res.json({ message: "API is running 🚀" }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));

