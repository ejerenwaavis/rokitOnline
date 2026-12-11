const mongoose = require('mongoose');
const slugify = require('../utils/slugify');

const portfolioSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, unique: true, sparse: true, trim: true },
  subtitle: { type: String, trim: true },
  summary: { type: String, trim: true },
  discipline: { type: String, trim: true },
  outcome: { type: String, trim: true },
  year: { type: String, trim: true },
  showOnHomepage: { type: Boolean, default: false },
  category: {
    type: String,
    required: true,
    trim: true,
  },
  description: { type: String },
  projectCode: { type: String, index: true },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  images: [{
    url: { type: String, required: true },
    publicId: String,
    isCover: { type: Boolean, default: false },
    type: { type: String, enum: ['image', 'video'], default: 'image' },
  }],
  tags: [String],
  client: { type: String },
  completedDate: { type: Date },
  featured: { type: Boolean, default: false },
  displayOrder: { type: Number, default: 0 },
  milestones: [{
    title: { type: String },
    description: { type: String },
    order: { type: Number, default: 0 },
    image: { url: String, publicId: String },
  }],
  obstacles: [{
    challenge: { type: String },
    solution: { type: String },
    image: { url: String, publicId: String },
  }],
}, { timestamps: true });

portfolioSchema.pre('save', function (next) {
  if (!this.slug && this.title) {
    this.slug = slugify(this.title) + '-' + String(this._id).slice(-5);
  }
  next();
});

module.exports = mongoose.model('Portfolio', portfolioSchema);
