const express = require('express');
const Startup = require('../models/Startup');
const { authenticateToken } = require('../middleware/auth');
const { decryptText } = require('../utils/encryption');

const router = express.Router();

// Get all approved startups sorted strictly by compositeScore DESCENDING (supports domain filter)
router.get('/ranked', authenticateToken, async (req, res) => {
  try {
    const { domain, search } = req.query;
    const query = { verificationStatus: 'approved' };

    if (domain && ['Mechanical', 'Electrical', 'Digital'].includes(domain)) {
      query.domain = domain;
    }
    if (search) {
      query.$or = [
        { companyName: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const startups = await Startup.find(query)
      .sort({ compositeScore: -1, totalReviews: -1, createdAt: -1 })
      .lean();

    // Expose decrypted direct contact only to authenticated portals so users/govt can call or email
    const formatted = startups.map((s, index) => ({
      ...s,
      rankPosition: index + 1,
      contactPhone: decryptText(s.contactPhoneEncrypted),
      registrationIdEncrypted: undefined,
      contactPhoneEncrypted: undefined
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch ranked startups', error: err.message });
  }
});

// Get logged-in startup's own profile
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const startup = await Startup.findOne({ userId: req.user.id }).lean();
    if (!startup) {
      return res.status(404).json({ message: 'Startup profile not found' });
    }
    res.json({
      ...startup,
      contactPhone: decryptText(startup.contactPhoneEncrypted)
    });
  } catch (err) {
    res.status(500).json({ message: 'Error loading startup profile', error: err.message });
  }
});

module.exports = router;
