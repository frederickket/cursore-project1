const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config();

const app = express();
const publicDir = path.join(__dirname, "..", "public");
app.use(express.json());

app.use(express.static(publicDir));
app.get("/", (req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

const taskSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    completed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

taskSchema.set("toJSON", {
  versionKey: false,
  transform: (_doc, ret) => {
    delete ret._id;
    return ret;
  },
});

const Task = mongoose.model("Task", taskSchema);

function validateTitle(title) {
  return typeof title === "string" && title.trim().length > 0;
}

app.get("/api/tasks", async (_req, res) => {
  try {
    const tasks = await Task.find().sort({ id: 1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/api/tasks", async (req, res) => {
  const { title, description = "", completed = false } = req.body || {};
  if (!validateTitle(title)) {
    return res.status(400).json({ message: "Title is required." });
  }

  try {
    const lastTask = await Task.findOne().sort({ id: -1 }).select("id");
    const nextId = lastTask ? lastTask.id + 1 : 1;
    const created = await Task.create({
      id: nextId,
      title: title.trim(),
      description: typeof description === "string" ? description : "",
      completed: Boolean(completed),
    });
    return res.status(201).json(created);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

app.put("/api/tasks/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ message: "Invalid task id." });
  }

  const updates = {};
  if (Object.prototype.hasOwnProperty.call(req.body || {}, "title")) {
    if (!validateTitle(req.body.title)) {
      return res.status(400).json({ message: "Title is required." });
    }
    updates.title = req.body.title.trim();
  }
  if (Object.prototype.hasOwnProperty.call(req.body || {}, "description")) {
    updates.description =
      typeof req.body.description === "string" ? req.body.description : "";
  }
  if (Object.prototype.hasOwnProperty.call(req.body || {}, "completed")) {
    updates.completed = Boolean(req.body.completed);
  }

  try {
    const updated = await Task.findOneAndUpdate({ id }, updates, { new: true });
    if (!updated) {
      return res.status(404).json({ message: "Task not found." });
    }
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

app.delete("/api/tasks/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ message: "Invalid task id." });
  }

  try {
    const deleted = await Task.findOneAndDelete({ id });
    if (!deleted) {
      return res.status(404).json({ message: "Task not found." });
    }
    return res.status(204).send();
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

async function start() {
  app.get("/health", (req, res) => {
    res.json({ ok: true, mongo: mongoose.connection.readyState === 1 });
  });

  app.listen(process.env.PORT || 3000, () =>
    console.log(`Server running on port ${process.env.PORT || 3000}`)
  );

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
  }
}

start();