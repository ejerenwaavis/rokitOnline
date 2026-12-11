const mongoose = require('mongoose');
const Portfolio = require('../models/Portfolio');
const Project = require('../models/Project');
const { syncProjectToPortfolio } = require('../utils/portfolioSync');

const getPortfolio = async (req, res) => {
  try {
    // Auto-sync any finalized projects with uploaded media from the Media Bridge
    try {
      const projectsWithMedia = await Project.find({
        mediaCount: { $gt: 0 },
        status: { $in: ['ready_for_review', 'published'] },
      });
      for (const proj of projectsWithMedia) {
        await syncProjectToPortfolio(proj);
      }
    } catch (syncErr) {
      console.error('Error auto-syncing projects to portfolio:', syncErr);
    }

    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.discipline) filter.discipline = req.query.discipline;
    if (req.query.homepage === 'true') {
      filter.$or = [{ showOnHomepage: true }, { featured: true }];
    }
    const items = await Portfolio.find(filter).sort({ displayOrder: 1, createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getFeatured = async (req, res) => {
  try {
    const items = await Portfolio.find({
      $or: [{ showOnHomepage: true }, { featured: true }],
    })
      .limit(6)
      .sort({ displayOrder: 1, createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getPortfolioById = async (req, res) => {
  try {
    const idOrSlug = req.params.id;
    let item = null;
    if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
      item = await Portfolio.findById(idOrSlug);
    }
    if (!item) {
      item = await Portfolio.findOne({ slug: idOrSlug });
    }
    if (!item) return res.status(404).json({ message: 'Portfolio item not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createPortfolioItem = async (req, res) => {
  try {
    const data = { ...req.body };
    if (typeof data.tags === 'string') {
      data.tags = data.tags.split(',').map((t) => t.trim()).filter(Boolean);
    }
    if (data.featured !== undefined) {
      data.featured = data.featured === 'true' || data.featured === true;
    }
    if (data.showOnHomepage !== undefined) {
      data.showOnHomepage = data.showOnHomepage === 'true' || data.showOnHomepage === true;
    }
    if (typeof data.milestones === 'string') {
      try { data.milestones = JSON.parse(data.milestones); } catch { data.milestones = []; }
    }
    if (typeof data.obstacles === 'string') {
      try { data.obstacles = JSON.parse(data.obstacles); } catch { data.obstacles = []; }
    }
    if (req.files && req.files.length > 0) {
      data.images = req.files.map((f, i) => ({
        url: f.path,
        publicId: f.filename,
        isCover: i === 0,
        type: f.mimetype.startsWith('video/') ? 'video' : 'image',
      }));
    }
    const item = await Portfolio.create(data);
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const updatePortfolioItem = async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.featured !== undefined) {
      data.featured = data.featured === 'true' || data.featured === true;
    }
    if (data.showOnHomepage !== undefined) {
      data.showOnHomepage = data.showOnHomepage === 'true' || data.showOnHomepage === true;
    }
    if (typeof data.milestones === 'string') {
      try { data.milestones = JSON.parse(data.milestones); } catch { data.milestones = []; }
    }
    if (typeof data.obstacles === 'string') {
      try { data.obstacles = JSON.parse(data.obstacles); } catch { data.obstacles = []; }
    }
    const item = await Portfolio.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!item) return res.status(404).json({ message: 'Portfolio item not found' });
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const deletePortfolioItem = async (req, res) => {
  try {
    await Portfolio.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const uploadStepImage = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    res.json({ url: req.file.path, publicId: req.file.filename });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getPortfolio,
  getFeatured,
  getPortfolioById,
  createPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem,
  uploadStepImage,
};
