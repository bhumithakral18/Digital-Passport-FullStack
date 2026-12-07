require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Startup = require('./models/Startup');
const GovtTender = require('./models/GovtTender');
const { encryptText } = require('./utils/encryption');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/digital_passport';

async function seedDatabase() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB for seeding...');

  await Promise.all([
    User.deleteMany({}),
    Startup.deleteMany({}),
    GovtTender.deleteMany({})
  ]);

  const commonPass = await bcrypt.hash('Pass@1234', 12);

  // 1. Seed Admin, User & Government Demo Accounts
  const adminUser = await User.create({
    fullName: 'Bhoomi Thakral (Platform Admin)',
    email: 'admin@digitalpassport.in',
    phoneEncrypted: encryptText('+91 98110 11223'),
    passwordHash: commonPass,
    role: 'admin',
    organization: 'Digital-Passport Governance Cell'
  });

  await User.create({
    fullName: 'Aarav Sharma',
    email: 'user@digitalpassport.in',
    phoneEncrypted: encryptText('+91 98765 43210'),
    passwordHash: commonPass,
    role: 'user',
    organization: 'MSME Workshop, Greater Noida'
  });

  const govtUser = await User.create({
    fullName: 'Dr. Vikramaditya Rao',
    email: 'govt@digitalpassport.in',
    phoneEncrypted: encryptText('+91 11 2306 1890'),
    passwordHash: commonPass,
    role: 'government',
    organization: 'Department of Science & Industrial Innovation',
    designation: 'Director - Startup Procurement'
  });

  // 2. Seed Verified Startups across Digital, Mechanical & Electrical + 1 Pending Startup for Admin demo
  const startupSeeds = [
    {
      founder: 'Rohan Kulkarni',
      email: 'contact@circuitforge.in',
      phone: '+91 98201 44556',
      companyName: 'CircuitForge Systems Pvt Ltd',
      tagline: 'Precision PCB Diagnostics, Industrial Inverters & Smart Grid Repair',
      domain: 'Electrical',
      regId: 'U31909UP2023PTC184920',
      city: 'Greater Noida',
      exp: 4,
      services: ['Industrial Inverter Repair', 'MCB & Panel Diagnostics', 'Solar Controller Calibration'],
      certs: 'DPIIT Recognized • BIS Certified',
      desc: 'Specializes in rapid root-cause diagnostics and component-level restoration for commercial electrical panels, UPS arrays, and heavy appliances.',
      pricing: '₹699 - ₹3,500',
      status: 'approved',
      metrics: { technicalExpertise: 4.9, affordability: 4.6, responseSpeed: 4.8, problemResolution: 4.9, overallSatisfaction: 4.8 },
      jobs: 42,
      reviews: 38
    },
    {
      founder: 'Meera Nair',
      email: 'hello@mechpulse.in',
      phone: '+91 98450 77889',
      companyName: 'MechPulse Dynamics',
      tagline: 'On-Site Motor Rewinding, Hydraulic Pump Servicing & CNC Alignment',
      domain: 'Mechanical',
      regId: 'U29100KA2022PTC162301',
      city: 'Bengaluru',
      exp: 5,
      services: ['Three-Phase Motor Overhaul', 'Hydraulic & Submersible Pumps', 'Bearing & Shaft Balancing'],
      certs: 'ISO 9001:2015 • MSME ZED Bronze',
      desc: 'Field-ready mechanical engineering startup delivering vibration analysis, pump sealing, and precision motor restoration within 4 hours.',
      pricing: '₹850 - ₹4,500',
      status: 'approved',
      metrics: { technicalExpertise: 4.8, affordability: 4.5, responseSpeed: 4.7, problemResolution: 4.8, overallSatisfaction: 4.7 },
      jobs: 36,
      reviews: 31
    },
    {
      founder: 'Kabir Malhotra',
      email: 'support@nexabyte.in',
      phone: '+91 99102 33445',
      companyName: 'NexaByte Hardware & Cloud Labs',
      tagline: 'Chip-Level Laptop Recovery, Enterprise Networking & Embedded Firmware',
      domain: 'Digital',
      regId: 'U72900DL2024PTC419088',
      city: 'New Delhi',
      exp: 3,
      services: ['Motherboard Micro-Soldering', 'Server & Router Hardening', 'Data Recovery & OS Repair'],
      certs: 'DPIIT Startup India • CERT-In Empanelled Partner',
      desc: 'End-to-end hardware diagnostics, workstation thermal restoration, and secure office network deployment for individuals and startups.',
      pricing: '₹499 - ₹2,499',
      status: 'approved',
      metrics: { technicalExpertise: 4.95, affordability: 4.8, responseSpeed: 4.9, problemResolution: 4.9, overallSatisfaction: 4.9 },
      jobs: 54,
      reviews: 49
    },
    {
      founder: 'Ananya Deshmukh',
      email: 'team@voltgrid.in',
      phone: '+91 97654 22110',
      companyName: 'VoltGrid Micro-Power Solutions',
      tagline: 'EV Charger Maintenance & Smart Relay Automation',
      domain: 'Electrical',
      regId: 'U31100MH2025PTC398112',
      city: 'Pune',
      exp: 2,
      services: ['EV Charger Troubleshooting', 'Smart Relay Panels', 'Voltage Stabilizer Repair'],
      certs: 'DPIIT Recognized',
      desc: 'Emerging electrical engineering team focused on clean energy controllers and residential/commercial power fault resolution.',
      pricing: '₹599 - ₹2,800',
      status: 'approved',
      metrics: { technicalExpertise: 4.4, affordability: 4.7, responseSpeed: 4.5, problemResolution: 4.5, overallSatisfaction: 4.5 },
      jobs: 14,
      reviews: 12
    },
    {
      founder: 'Siddharth Verma',
      email: 'apply@torquezen.in',
      phone: '+91 98188 99001',
      companyName: 'TorqueZen Robotics & Valves',
      tagline: 'Pneumatic Actuators & Precision Valve Retrofitting',
      domain: 'Mechanical',
      regId: 'U29309UP2026PTC201455',
      city: 'Noida',
      exp: 1,
      services: ['Pneumatic Valve Repair', 'Custom Gear Fabrication'],
      certs: 'Incubated at KCC ITM Innovation Hub',
      desc: 'Newly incorporated mechanical startup applying for Admin verification to serve local industrial units.',
      pricing: '₹700 - ₹3,200',
      status: 'pending',
      metrics: { technicalExpertise: 0, affordability: 0, responseSpeed: 0, problemResolution: 0, overallSatisfaction: 0 },
      jobs: 0,
      reviews: 0
    }
  ];

  const createdStartups = [];
  for (const item of startupSeeds) {
    const u = await User.create({
      fullName: item.founder,
      email: item.email,
      phoneEncrypted: encryptText(item.phone),
      passwordHash: commonPass,
      role: 'startup',
      organization: item.companyName
    });

    const st = new Startup({
      userId: u._id,
      companyName: item.companyName,
      tagline: item.tagline,
      domain: item.domain,
      registrationIdEncrypted: encryptText(item.regId),
      registrationIdMasked: `************${item.regId.slice(-4)}`,
      founderName: item.founder,
      contactEmail: item.email,
      contactPhoneEncrypted: encryptText(item.phone),
      city: item.city,
      experienceYears: item.exp,
      servicesOffered: item.services,
      certifications: item.certs,
      description: item.desc,
      pricingTier: item.pricing,
      verificationStatus: item.status,
      metrics: item.metrics,
      totalCompletedJobs: item.jobs,
      totalReviews: item.reviews
    });
    if (item.status === 'approved') {
      st.recalculateCompositeScore();
    }
    await st.save();
    createdStartups.push(st);
  }

  // 3. Seed Government Tender
  await GovtTender.create({
    createdBy: govtUser._id,
    departmentName: 'State Industrial Development & Smart Infrastructure Authority',
    officerName: govtUser.fullName,
    title: 'Smart Substation Predictive Fault Diagnostics & Field Maintenance',
    domain: 'Electrical',
    budgetEstimate: '₹18,50,000',
    deadline: '2026-12-20',
    description: 'Seeking verified Electrical domain startups to deploy IoT relay health monitoring and rapid on-ground repair support across 25 municipal feeders.',
    allowNewStartups: true,
    invitedStartups: [
      { startupId: createdStartups[0]._id, companyName: createdStartups[0].companyName, status: 'Invited' },
      { startupId: createdStartups[3]._id, companyName: createdStartups[3].companyName, status: 'Invited' }
    ]
  });

  console.log('Seed completed! Demo password for all accounts: Pass@1234');
  process.exit(0);
}

seedDatabase();
