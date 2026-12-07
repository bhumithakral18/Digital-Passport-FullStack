const express = require('express');
const Startup = require('../models/Startup');
const User = require('../models/User');
const ServiceRequest = require('../models/ServiceRequest');
const GovtTender = require('../models/GovtTender');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { decryptText } = require('../utils/encryption');

const router = express.Router();

// Admin Full Ecosystem Monitoring Overview
router.get('/overview', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const [allStartups, totalUsers, totalRequests, totalTenders] = await Promise.all([
      Startup.find().sort({ createdAt: -1 }).lean(),
      User.countDocuments({ role: 'user' }),
      ServiceRequest.find().sort({ createdAt: -1 }).limit(20).lean(),
      GovtTender.countDocuments()
    ]);

    const enrichedStartups = allStartups.map(s => ({
      ...s,
      registrationIdDecrypted: decryptText(s.registrationIdEncrypted),
      contactPhone: decryptText(s.contactPhoneEncrypted)
    }));

    res.json({
      stats: {
        totalUsers,
        totalStartups: allStartups.length,
        pendingApprovals: allStartups.filter(s => s.verificationStatus === 'pending').length,
        approvedStartups: allStartups.filter(s => s.verificationStatus === 'approved').length,
        totalServiceRequests: totalRequests.length,
        activeGovtTenders: totalTenders
      },
      startups: enrichedStartups,
      recentRequests: totalRequests
    });
  } catch (err) {
    res.status(500).json({ message: 'Admin overview error', error: err.message });
  }
});

// Admin approves or rejects startup onboarding application
router.patch('/startups/:id/verify', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { verificationStatus, adminRemarks } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(verificationStatus)) {
      return res.status(400).json({ message: 'Invalid verification status.' });
    }

    const startup = await Startup.findById(req.params.id);
    if (!startup) return res.status(404).json({ message: 'Startup application not found.' });

    startup.verificationStatus = verificationStatus;
    startup.adminRemarks = adminRemarks || (verificationStatus === 'approved' ? 'Verified & Onboarded by Platform Admin' : 'Requires additional compliance documents');

    // Give newly verified startups a fair baseline discovery score so new startups get visibility
    if (verificationStatus === 'approved' && startup.compositeScore === 0) {
      startup.metrics = {
        technicalExpertise: 4.0,
        affordability: 4.0,
        responseSpeed: 4.0,
        problemResolution: 4.0,
        overallSatisfaction: 4.0
      };
      startup.compositeScore = 4.0;
    }

    await startup.save();
    res.json({
      message: `Startup ${startup.companyName} marked as ${verificationStatus.toUpperCase()}.`,
      startup
    });
  } catch (err) {
    res.status(500).json({ message: 'Verification update failed', error: err.message });
  }
});

module.exports = router;
