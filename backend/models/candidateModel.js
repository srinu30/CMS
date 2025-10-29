const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    position: { type: String, required: true },
    client: { type: String },
    skills: [{ type: String }],
    contact: { type: String },
    email: { type: String, required: true, unique: true },
    recruiter: { type: String },
    status: { type: String, default: 'Submitted' }, 
    remarks: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Candidate', candidateSchema);
