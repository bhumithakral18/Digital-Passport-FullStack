const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Startup = require('../models/Startup');
const { encryptText } = require('../utils/encryption');
const { JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// Register User / Startup / Admin / Government
router.post('/register', async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      password,
      role,
      organization,
      designation,
      // Startup onboarding fields
      companyName,
      tagline,
      domain,
      registrationId,
      city,
      experienceYears,
      servicesOffered,
      certifications,
      description,
      pricingTier
    } = req.body;

    if (!fullName || !email || !password || !role) {
      return res.status(400).json({ message: 'Please fill all mandatory registration fields.' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists. Please log in.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const phoneEncrypted = encryptText(phone || 'Not Provided');

    const user = await User.create({
      fullName,
      email: email.toLowerCase(),
      phoneEncrypted,
      passwordHash,
      role,
      organization: organization || companyName || '',
      designation: designation || ''
    });

    let startupProfile = null;
    if (role === 'startup') {
      if (!companyName || !domain || !registrationId || !city || !description) {
        return res.status(400).json({ message: 'Complete startup onboarding form is required for verification.' });
      }
      const masked = registrationId.length > 4
        ? `${'*'.repeat(registrationId.length - 4)}${registrationId.slice(-4)}`
        : '****';

      startupProfile = await Startup.create({
        userId: user._id,
        companyName,
        tagline: tagline || `Verified ${domain} Solutions Partner`,
        domain,
        registrationIdEncrypted: encryptText(registrationId),
        registrationIdMasked: masked,
        founderName: fullName,
        contactEmail: email.toLowerCase(),
        contactPhoneEncrypted: phoneEncrypted,
        city,
        experienceYears: Number(experienceYears) || 1,
        servicesOffered: Array.isArray(servicesOffered)
          ? servicesOffered
          : String(servicesOffered || '').split(',').map(s => s.trim()).filter(Boolean),
        certifications: certifications || 'DPIIT Startup India Registered',
        description,
        pricingTier: pricingTier || '₹500 - ₹3,000',
        verificationStatus: 'pending'
      });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email, fullName: user.fullName },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: role === 'startup'
        ? 'Startup onboarding application submitted! Awaiting Admin verification.'
        : 'Account created successfully.',
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        organization: user.organization
      },
      startupProfile
    });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
});

// Unified Login for all 4 Portals
router.post('/login', async (req, res) => {
  try {
    const { email, password, expectedRole } = req.body;
    const user = await User.findOne({ email: String(email || '').toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials. Account not found.' });
    }

    const validPass = await bcrypt.compare(password, user.passwordHash);
    if (!validPass) {
      return res.status(401).json({ message: 'Invalid password. Please try again.' });
    }

    if (expectedRole && user.role !== expectedRole) {
      return res.status(403).json({
        message: `This account is registered under the "${user.role.toUpperCase()}" portal. Please use that portal to sign in.`
      });
    }

    let startupProfile = null;
    if (user.role === 'startup') {
      startupProfile = await Startup.findOne({ userId: user._id });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email, fullName: user.fullName },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Authenticated successfully',
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        organization: user.organization,
        designation: user.designation
      },
      startupProfile
    });
  } catch (err) {
    res.status(500).json({ message: 'Login error', error: err.message });
  }
});

module.exports = router;
