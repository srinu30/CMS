const mongoose = require('mongoose');

const recruiterSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    contact: { type: String, required: true },
    departement: { type: String, required: true },
    schedules: [
        {
            candidateName: { type: String, required: true },
            interviewDate: Date,
            status: { type: String, default: "Scheduled" },
        },
    ],
});

const Recruiter = mongoose.model('Recruiter', recruiterSchema);
module.exports = Recruiter;