const mongoose = require('mongoose');

const STATUSES = ['Applied', 'Interview', 'Selected', 'Rejected'];

const applicationSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    salary: { type: Number, required: true, min: 0 },
    applicationDate: { type: Date, required: true },
    jobLink: { type: String, required: true, trim: true },
    status: { type: String, enum: STATUSES, default: 'Applied' },
    notes: { type: String, trim: true, default: '' }
  },
  { timestamps: true }
);

applicationSchema.index({ status: 1, createdAt: -1 });
applicationSchema.index({ company: 1, role: 1 });

const Application = mongoose.model('Application', applicationSchema);
Application.STATUSES = STATUSES;

module.exports = Application;
