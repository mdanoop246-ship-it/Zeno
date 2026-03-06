const mongoose = require('mongoose');

const SubmissionSchema = new mongoose.Schema({
  assignment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  content: { type: String },
  submittedAt: { type: Date, default: Date.now },
  late: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Submission', SubmissionSchema);
