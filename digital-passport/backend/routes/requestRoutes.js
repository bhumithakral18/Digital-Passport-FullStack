const express = require('express');
const ServiceRequest = require('../models/ServiceRequest');
const Startup = require('../models/Startup');
const User = require('../models/User');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { decryptText } = require('../utils/encryption');

const router = express.Router();

// User creates a service/repair request to a recommended startup
router.post('/', authenticateToken, authorizeRoles('user'), async (req, res) => {
  try {
    const {
      startupId,
      deviceOrAsset,
      problemSummary,
      aiDiagnosisNotes,
      urgency,
      preferredContactMode
    } = req.body;

    const user = await User.findById(req.user.id);
    const startup = await Startup.findById(startupId);

    if (!startup || startup.verificationStatus !== 'approved') {
      return res.status(404).json({ message: 'Selected startup is not verified or unavailable.' });
    }

    const newRequest = await ServiceRequest.create({
      userId: user._id,
      userName: user.fullName,
      userEmail: user.email,
      userPhoneEncrypted: user.phoneEncrypted,
      startupId: startup._id,
      startupName: startup.companyName,
      domain: startup.domain,
      deviceOrAsset,
      problemSummary,
      aiDiagnosisNotes: aiDiagnosisNotes || '',
      urgency: urgency || 'Normal',
      preferredContactMode: preferredContactMode || 'Phone Call',
      messages: [
        {
          senderRole: 'user',
          senderName: user.fullName,
          text: `Service request raised for ${deviceOrAsset}: ${problemSummary}`,
          contactChannel: preferredContactMode || 'Portal Chat'
        }
      ]
    });

    if (req.io) {
      req.io.emit('request_updated', { type: 'NEW_REQUEST', startupId: startup._id });
    }

    res.status(201).json({
      message: `Request dispatched to ${startup.companyName}. They will contact you via ${preferredContactMode || 'Phone/Email'}.`,
      request: newRequest
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to submit service request', error: err.message });
  }
});

// Get requests for current User or Startup (or all for Admin)
router.get('/my', authenticateToken, async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'user') {
      filter = { userId: req.user.id };
    } else if (req.user.role === 'startup') {
      const startup = await Startup.findOne({ userId: req.user.id });
      if (!startup) return res.json([]);
      filter = { startupId: startup._id };
    }

    const requests = await ServiceRequest.find(filter).sort({ createdAt: -1 }).lean();
    const enriched = requests.map(r => ({
      ...r,
      userPhone: decryptText(r.userPhoneEncrypted),
      userPhoneEncrypted: undefined
    }));

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching requests', error: err.message });
  }
});

// Startup updates status, logs phone/email outreach, or provides repair assistance
router.patch('/:id/respond', authenticateToken, authorizeRoles('startup'), async (req, res) => {
  try {
    const { status, messageText, contactChannel, startupResolutionNotes } = req.body;
    const serviceReq = await ServiceRequest.findById(req.params.id);
    if (!serviceReq) return res.status(404).json({ message: 'Request not found' });

    if (status) serviceReq.status = status;
    if (startupResolutionNotes) serviceReq.startupResolutionNotes = startupResolutionNotes;

    if (messageText) {
      serviceReq.messages.push({
        senderRole: 'startup',
        senderName: serviceReq.startupName,
        text: messageText,
        contactChannel: contactChannel || 'Phone Call / Email'
      });
    }

    await serviceReq.save();
    if (req.io) {
      req.io.emit('request_updated', { type: 'STATUS_CHANGE', requestId: serviceReq._id });
    }
    res.json({ message: 'Request updated and user notified.', request: serviceReq });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update request', error: err.message });
  }
});

// User submits multi-criteria rating -> Recalculates Startup Composite Score & Live Leaderboard Rank
router.post('/:id/rate', authenticateToken, authorizeRoles('user'), async (req, res) => {
  try {
    const {
      technicalExpertise,
      affordability,
      responseSpeed,
      problemResolution,
      overallSatisfaction,
      reviewComment
    } = req.body;

    const serviceReq = await ServiceRequest.findById(req.params.id);
    if (!serviceReq || String(serviceReq.userId) !== req.user.id) {
      return res.status(404).json({ message: 'Verified service request not found.' });
    }
    if (serviceReq.isRated) {
      return res.status(400).json({ message: 'Feedback has already been recorded for this service.' });
    }

    const scores = {
      technicalExpertise: Number(technicalExpertise),
      affordability: Number(affordability),
      responseSpeed: Number(responseSpeed),
      problemResolution: Number(problemResolution),
      overallSatisfaction: Number(overallSatisfaction)
    };

    serviceReq.isRated = true;
    serviceReq.status = 'Resolved & Completed';
    serviceReq.ratingBreakdown = { ...scores, reviewComment: reviewComment || '' };
    await serviceReq.save();

    // Update rolling averages on Startup model
    const startup = await Startup.findById(serviceReq.startupId);
    if (startup) {
      const n = startup.totalReviews;
      startup.metrics.technicalExpertise = Number(((startup.metrics.technicalExpertise * n + scores.technicalExpertise) / (n + 1)).toFixed(2));
      startup.metrics.affordability = Number(((startup.metrics.affordability * n + scores.affordability) / (n + 1)).toFixed(2));
      startup.metrics.responseSpeed = Number(((startup.metrics.responseSpeed * n + scores.responseSpeed) / (n + 1)).toFixed(2));
      startup.metrics.problemResolution = Number(((startup.metrics.problemResolution * n + scores.problemResolution) / (n + 1)).toFixed(2));
      startup.metrics.overallSatisfaction = Number(((startup.metrics.overallSatisfaction * n + scores.overallSatisfaction) / (n + 1)).toFixed(2));

      startup.totalReviews = n + 1;
      startup.totalCompletedJobs += 1;
      startup.recalculateCompositeScore();
      await startup.save();
    }

    if (req.io) {
      req.io.emit('leaderboard_updated', { startupId: startup._id, newScore: startup.compositeScore });
    }

    res.json({
      message: 'Thank you! Multi-criteria rating recorded and startup leaderboard rankings updated.',
      updatedCompositeScore: startup ? startup.compositeScore : null
    });
  } catch (err) {
    res.status(500).json({ message: 'Rating submission failed', error: err.message });
  }
});

module.exports = router;
