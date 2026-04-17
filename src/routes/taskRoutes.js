const express = require("express");
const {
  getAllTasks,
  getTask,
  createTask,
  editTask,
  removeTask,
} = require("../controllers/taskController");

const router = express.Router();

router.get("/", getAllTasks);
router.get("/:id", getTask);
router.post("/", createTask);
router.put("/:id", editTask);
router.delete("/:id", removeTask);

module.exports = router;
