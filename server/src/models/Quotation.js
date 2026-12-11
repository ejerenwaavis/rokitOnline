const mongoose = require('mongoose');

const quotationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, trim: true },
  organisation: { type: String, trim: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // optional — for logged-in users
  route: {
    type: String,
    enum: ['know-what-i-need', 'build-my-brief', 'send-my-brief', 'portal', 'legacy'],
    default: 'portal',
  },
  serviceType: {
    type: String,
    required: true,
    trim: true,
  },
  projectDescription: { type: String, required: true },
  discoveryAnswers: {
    problem: { type: String, trim: true },
    people: { type: String, trim: true },
    change: { type: String, trim: true },
    existing: { type: String, trim: true },
    timing: { type: String, trim: true },
  },
  specifications: { type: String },
  estimatedBudget: { type: String },
  deadline: { type: Date },
  files: [{ url: String, publicId: String, originalName: String }],
  status: {
    type: String,
    enum: ['new', 'pending', 'reviewing', 'reviewed', 'quoted', 'accepted', 'declined'],
    default: 'pending',
  },
  adminResponse: { type: String },
  quotedAmount: { type: Number },
}, { timestamps: true });

module.exports = mongoose.model('Quotation', quotationSchema);
