const mongoose = require('mongoose');

const govtTenderSchema = new mongoose.Schema({
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  departmentName: { type: String, required: true },
  officerName: { type: String, required: true },
  title: { type: String, required: true },
  domain: { type: String, enum: ['Mechanical', 'Electrical', 'Digital'], required: true },
  budgetEstimate: { type: String, required: true },
  deadline: { type: String, required: true },
  description: { type: String, required: true },
  allowNewStartups: { type: Boolean, default: true },
  invitedStartups: [{
    startupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Startup' },
    companyName: String,
    status: { type: String, enum: ['Invited', 'Proposal Submitted', 'Shortlisted'], default: 'Invited' },
    startupProposalNote: { type: String, default: '' }
  }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('GovtTender', govtTenderSchema);
