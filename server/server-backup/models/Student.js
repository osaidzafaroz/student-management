const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true },
    rollNo: { type: String, required: [true, "Roll number is required"], unique: true, trim: true },
    email: { type: String, required: [true, "Email is required"], unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    className: { type: String, required: [true, "Class is required"], trim: true },
    gpa: { type: Number, min: 0, max: 4, default: 0 },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Student", studentSchema);
