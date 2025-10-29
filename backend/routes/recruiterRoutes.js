const express = require("express");
const router = express.Router();
const Recruiter = require("../models/recruiterModel");

// ✅ GET all recruiters
router.get("/", async (req, res) => {
  try {
    const recruiters = await Recruiter.find();
    res.json(recruiters);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
});

// ✅ POST - Add a new recruiter
router.post("/", async (req, res) => {
  try {
    const newRecruiter = new Recruiter({
      name: req.body.name,
      email: req.body.email,
      department: req.body.department,
      contact: req.body.contact,
    });

    const savedRecruiter = await newRecruiter.save();
    res.status(201).json(savedRecruiter);
  } catch (error) {
    res.status(400).json({ message: "Error creating recruiter", error: error.message });
  }
});

// ✅ PUT - Update recruiter by ID
router.put("/:id", async (req, res) => {
  try {
    const updatedRecruiter = await Recruiter.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updatedRecruiter)
      return res.status(404).json({ message: "Recruiter not found" });

    res.json(updatedRecruiter);
  } catch (error) {
    res.status(400).json({ message: "Error updating recruiter", error: error.message });
  }
});

// ✅ DELETE - Remove recruiter by ID
router.delete("/:id", async (req, res) => {
  try {
    const deletedRecruiter = await Recruiter.findByIdAndDelete(req.params.id);
    if (!deletedRecruiter)
      return res.status(404).json({ message: "Recruiter not found" });

    res.json({ message: "Recruiter deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting recruiter", error: error.message });
  }
});

module.exports = router;
