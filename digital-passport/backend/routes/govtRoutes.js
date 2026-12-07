const express = require('express');
const GovtTender = require('../models/GovtTender');
const Startup = require('../models/Startup');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Government creates a tender / innovation challenge & invites top + emerging startups
router.post('/tenders', authenticateToken, authorizeRoles('government'), async (req, res) => {
  try {
    const {
      departmentName,
      title,
      domain,
      budgetEstimate,
      deadline,
      description,
      allowNewStartups,
      selectedStartupIds
    } = req.body;

    let invited = [];
    if (Array.isArray(selectedStartupIds) && selectedStartupIds.length > 0) {
      const startups = await Startup.find({ _id: { $in: selectedStartupIds } });
      invited = startups.map(s => ({
        startupId: s._id,
        companyName: s.companyName,
        status: 'Invited'
      }));
    } else if (allowNewStartups) {
      // Automatically include emerging startups in that domain so new startups get fair govt opportunities
      const domainStartups = await Startup.find({ verificationStatus: 'approved', domain }).limit(5);
      invited = domainStartups.map(s => ({
        startupId: s._id,
        companyName: s.companyName,
        status: 'Invited'
      }));
    }

    const tender = await GovtTender.create({
      createdBy: req.user.id,
      departmentName: departmentName || req.user.organization || 'Ministry of Electronics & IT',
      officerName: req.user.fullName,
      title,
      domain,
      budgetEstimate,
      deadline,
      description,
      allowNewStartups: Boolean(allowNewStartups),
      invitedStartups: invited
    });

    res.status(201).json({
      message: 'Government tender published & invitations dispatched to verified startups.',
      tender
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to publish government tender', error: err.message });
  }
});

// List all government tenders (visible to Government, Admin & Approved Startups)
router.get('/tenders', authenticateToken, async (req, res) => {
  try {
    const tenders = await GovtTender.find().sort({ createdAt: -1 }).lean();
    res.json(tenders);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load tenders', error: err.message });
  }
});

// Startup submits a proposal / responds to a government tender
router.post('/tenders/:id/apply', authenticateToken, authorizeRoles('startup'), async (req, res) => {
  try {
    const { startupProposalNote } = req.body;
    const startup = await Startup.findOne({ userId: req.user.id });
    if (!startup || startup.verificationStatus !== 'approved') {
      return res.status(403).json({ message: 'Only Admin-verified startups can respond to government tenders.' });
    }

    const tender = await GovtTender.findById(req.params.id);
    if (!tender) return res.status(404).json({ message: 'Tender not found' });

    const existingIdx = tender.invitedStartups.findIndex(
      item => String(item.startupId) === String(startup._id)
    );

    if (existingIdx >= 0) {
      tender.invitedStartups[existingIdx].status = 'Proposal Submitted';
      tender.invitedStartups[existingIdx].startupProposalNote = startupProposalNote;
    } else {
      tender.invitedStartups.push({
        startupId: startup._id,
        companyName: startup.companyName,
        status: 'Proposal Submitted',
        startupProposalNote
      });
    }

    await tender.save();
    res.json({ message: 'Proposal submitted to Government portal.', tender });
  } catch (err) {
    res.status(500).json({ message: 'Failed to apply to tender', error: err.message });
  }
});

module.exports = router;
