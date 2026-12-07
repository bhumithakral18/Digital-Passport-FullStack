const mongoose = require('mongoose');

const startupSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  companyName: { type: String, required: true, trim: true },
  tagline: { type: String, required: true },
  domain: {
    type: String,
    enum: ['Mechanical', 'Electrical', 'Digital'],
    required: true
  },
  registrationIdEncrypted: { type: String, required: true },
  registrationIdMasked: { type: String, required: true },
  founderName: { type: String, required: true },
  contactEmail: { type: String, required: true },
  contactPhoneEncrypted: { type: String, required: true },
  city: { type: String, required: true },
  experienceYears: { type: Number, default: 1 },
  servicesOffered: [{ type: String }],
  certifications: { type: String, default: 'DPIIT Recognized' },
  description: { type: String, required: true },
  pricingTier: { type: String, default: '₹499 - ₹2,999' },
  avgResponseMinutes: { type: Number, default: 25 },

  // Admin Verification Workflow
  verificationStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  adminRemarks: { type: String, default: '' },

  // Multi-Criteria Weighted Ranking Algorithm (5 Criteria from PPT)
  metrics: {
    technicalExpertise: { type: Number, default: 0 },
    affordability: { type: Number, default: 0 },
    responseSpeed: { type: Number, default: 0 },
    problemResolution: { type: Number, default: 0 },
    overallSatisfaction: { type: Number, default: 0 }
  },
  compositeScore: { type: Number, default: 0, index: true },
  totalCompletedJobs: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

/**
 * Weighted Ranking Algorithm:
 * Problem Resolution (30%) + Technical Expertise (25%) + Overall Satisfaction (20%)
 * + Response Speed (15%) + Affordability (10%) + Experience & Reliability Bonus (up to +0.25)
 */
startupSchema.methods.recalculateCompositeScore = function () {
  const m = this.metrics;
  const weightedBase =
    m.problemResolution * 0.30 +
    m.technicalExpertise * 0.25 +
    m.overallSatisfaction * 0.20 +
    m.responseSpeed * 0.15 +
    m.affordability * 0.10;

  const reliabilityBonus = Math.min(0.25, this.totalCompletedJobs * 0.015);
  this.compositeScore = Number(Math.min(5.0, weightedBase + reliabilityBonus).toFixed(2));
};

module.exports = mongoose.model('Startup', startupSchema);
