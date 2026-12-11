const Quotation = require('../models/Quotation');

const createQuotation = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      organisation,
      route,
      serviceType,
      projectDescription,
      specifications,
      estimatedBudget,
      deadline,
    } = req.body;

    if (!name || !email || !serviceType || !projectDescription) {
      return res.status(400).json({
        message: 'Name, email, service type and description are required',
      });
    }

    // Parse structured discoveryAnswers cleanly for MongoDB (never uploaded to Cloudinary)
    let discoveryAnswers;
    if (req.body.discoveryAnswers) {
      if (typeof req.body.discoveryAnswers === 'string') {
        try {
          discoveryAnswers = JSON.parse(req.body.discoveryAnswers);
        } catch {
          discoveryAnswers = undefined;
        }
      } else if (typeof req.body.discoveryAnswers === 'object') {
        discoveryAnswers = req.body.discoveryAnswers;
      }
    }

    // Binary file uploads (PDF, DOC, DOCX, images) handled by Cloudinary Multer middleware
    const files = Array.isArray(req.files)
      ? req.files.map((f) => ({
          url: f.path,
          publicId: f.filename,
          originalName: f.originalname,
        }))
      : [];

    const validRoutes = ['know-what-i-need', 'build-my-brief', 'send-my-brief', 'portal', 'legacy'];
    const safeRoute = validRoutes.includes(route) ? route : 'portal';

    const quotation = await Quotation.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      phone: phone ? String(phone).trim() : undefined,
      organisation: organisation ? String(organisation).trim() : undefined,
      route: safeRoute,
      serviceType: String(serviceType).trim(),
      projectDescription: String(projectDescription).trim(),
      discoveryAnswers,
      specifications,
      estimatedBudget,
      deadline: deadline ? new Date(deadline) : undefined,
      customer: req.user ? req.user._id : undefined,
      files,
    });

    res.status(201).json(quotation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMyQuotations = async (req, res) => {
  try {
    const quotations = await Quotation.find({
      $or: [{ customer: req.user._id }, { email: req.user.email }],
    }).sort({ createdAt: -1 });
    res.json(quotations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createQuotation, getMyQuotations };
