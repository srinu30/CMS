const mongoose = require("mongoose");

const scheduleSchema = new mongoose.Schema({
  recruiter: { type: String, required: true },
  candidate: { type: String, required: true },
  interviewDate: { type: Date, required: true },
  status: { type: String, default: "Interview" },
});

module.exports = mongoose.model("Schedule", scheduleSchema);
