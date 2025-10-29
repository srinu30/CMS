const express = require("express");
const router = express.Router();
const Schedule = require("../models/scheduleModel");

router.get("/", async (req, res) => {
  try {
    const schedules = await Schedule.find();
    res.json(schedules);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
});

router.get("/recruiter/:name", async (req, res) => {
  try {
    const recruiterName = req.params.name;
    const schedules = await Schedule.find({ recruiter: recruiterName });
    res.json(schedules);
  } catch (error) {
    res.status(500).json({ message: "Error fetching schedules", error: error.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { recruiter, candidate, status, interviewDate } = req.body;

    const newSchedule = new Schedule({
      recruiter,
      candidate,
      status,
      interviewDate,
    });

    const savedSchedule = await newSchedule.save();
    res.status(201).json(savedSchedule);
  } catch (error) {
    res.status(400).json({ message: "Error creating schedule", error: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const updatedSchedule = await Schedule.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    if (!updatedSchedule)
      return res.status(404).json({ message: "Schedule not found" });

    res.json(updatedSchedule);
  } catch (error) {
    res.status(400).json({ message: "Error updating schedule", error: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deletedSchedule = await Schedule.findByIdAndDelete(req.params.id);

    if (!deletedSchedule)
      return res.status(404).json({ message: "Schedule not found" });

    res.json({ message: "Schedule deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting schedule", error: error.message });
  }
});

module.exports = router;
