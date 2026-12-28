const router = require("express").Router();
const Student = require("../models/Student");

const handle = (res, err) => {
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return res.status(409).json({ message: `This ${field} already exists` });
  }
  res.status(err.name === "ValidationError" ? 400 : 500).json({ message: err.message });
};

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// List + search
router.get("/", async (req, res) => {
  try {
    const { q } = req.query;
    const filter = q
      ? { $or: ["name", "rollNo", "email", "className"].map((f) => ({ [f]: new RegExp(escape(q), "i") })) }
      : {};
    res.json(await Student.find(filter).sort({ createdAt: -1 }));
  } catch (e) { handle(res, e); }
});

// Dashboard stats
router.get("/stats", async (_req, res) => {
  try {
    const [total, active, avg] = await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ status: "Active" }),
      Student.aggregate([{ $group: { _id: null, avg: { $avg: "$gpa" } } }]),
    ]);
    res.json({ total, active, inactive: total - active, avgGpa: avg[0] ? avg[0].avg.toFixed(2) : "0.00" });
  } catch (e) { handle(res, e); }
});

router.post("/", async (req, res) => {
  try { res.status(201).json(await Student.create(req.body)); } catch (e) { handle(res, e); }
});

router.put("/:id", async (req, res) => {
  try {
    const s = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    s ? res.json(s) : res.status(404).json({ message: "Student not found" });
  } catch (e) { handle(res, e); }
});

router.delete("/:id", async (req, res) => {
  try {
    const s = await Student.findByIdAndDelete(req.params.id);
    s ? res.json({ message: "Deleted" }) : res.status(404).json({ message: "Student not found" });
  } catch (e) { handle(res, e); }
});

module.exports = router;
