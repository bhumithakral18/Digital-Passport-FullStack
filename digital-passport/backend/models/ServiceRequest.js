const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  senderRole: { type: String, enum: ['user', 'startup', 'admin'], required: true },
  senderName: { type: String, required: true },
  text: { type: String, required: true },
  contactChannel: { type: String, default: 'In-App Portal' },
  timestamp: { type: Date, default: Date.now }
});

const serviceRequestSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: { type: String, required: true },
  userEmail: { type: String, required: true },
  userPhoneEncrypted: { type: String, required: true },

  startupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Startup', required: true },
  startupName: { type: String, required: true },
  domain: { type: String, enum: ['Mechanical', 'Electrical', 'Digital'], required: true },

  deviceOrAsset: { type: String, required: true },
  problemSummary: { type: String, required: true },
  aiDiagnosisNotes: { type: String, default: '' },
  urgency: { type: String, enum: ['Normal', 'High', 'Critical'], default: 'Normal' },
  preferredContactMode: { type: String, enum: ['Phone Call', 'Email', 'On-Site Visit', 'Portal Chat'], default: 'Phone Call' },

  status: {
    type: String,
    enum: ['Requested', 'Contacted', 'Repair In Progress', 'Resolved & Completed'],
    default: 'Requested'
  },
  startupResolutionNotes: { type: String, default: '' },
  messages: [messageSchema],

  // Verified Multi-Criteria Rating (Unlocked only after Startup resolves request)
  isRated: { type: Boolean, default: false },
  ratingBreakdown: {
    technicalExpertise: Number,
    affordability: Number,
    responseSpeed: Number,
    problemResolution: Number,
    overallSatisfaction: Number,
    reviewComment: String
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ServiceRequest', serviceRequestSchema);
