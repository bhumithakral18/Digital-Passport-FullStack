const express = require('express');
const { GoogleGenAI } = require('@google/genai');
const Startup = require('../models/Startup');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

function fallbackDiagnose(text) {
  const mechanicalKeywords = ['motor', 'pump', 'bearing', 'gear', 'valve', 'engine', 'lathe', 'vibration', 'hydraulic', 'compressor', 'machine', 'shaft', 'belt', 'mechanical', 'pipe', 'leak'];
  const electricalKeywords = ['circuit', 'wiring', 'inverter', 'voltage', 'transformer', 'mcb', 'short circuit', 'appliance', 'ac', 'refrigerator', 'motor starter', 'panel', 'relay', 'power', 'battery', 'solar', 'electrical', 'spark'];

  if (mechanicalKeywords.some((k) => text.includes(k))) {
    return {
      domain: 'Mechanical',
      deviceDetected: 'Mechanical Assembly / Motor / Pump / Machinery',
      diagnosisSummary: 'Detected possible mechanical wear, misalignment, or pressure/flow irregularity.',
      steps: [
        'Isolate power supply and check mounting bolts, drive couplings, and belt/alignment tension.',
        'Inspect lubrication levels and clear any physical obstruction or debris.',
        'Perform a short test run and listen for unusual bearing noise or casing vibration.'
      ],
      precautions: [
        'Disconnect power completely before inspecting moving parts or rotating shafts.',
        'Allow hot components to cool down before touching.'
      ]
    };
  }

  if (electricalKeywords.some((k) => text.includes(k))) {
    return {
      domain: 'Electrical',
      deviceDetected: 'Electrical Circuit / Power Control / Appliance',
      diagnosisSummary: 'Probable overload trip, loose terminal/connection, or component/voltage fault.',
      steps: [
        'Check the distribution board (MCB/RCCB) for tripped breakers and verify supply voltage stability.',
        'Unplug secondary loads on the same line and test on a known safe outlet.',
        'Inspect visible wiring insulation and plug points for heat marks or loose contacts.'
      ],
      precautions: [
        'Turn off the main power switch before inspecting any switchboard, socket, or wiring.',
        'Do not force-reset a repeatedly tripping breaker without technical inspection.'
      ]
    };
  }

  return {
    domain: 'Digital',
    deviceDetected: 'Computing / Smart / Network Device',
    diagnosisSummary: 'Likely software/OS conflict, thermal throttling, or hardware/connectivity issue.',
    steps: [
      'Perform a full restart / power drain cycle to clear temporary system states.',
      'Check storage/memory usage, background processes, and device temperatures.',
      'Verify recent updates, cables/Wi-Fi connection, and peripheral ports.'
    ],
    precautions: [
      'Back up important data before running system resets or disk repairs.',
      'Avoid opening sealed hardware casings unless qualified.'
    ]
  };
}

router.post('/diagnose', authenticateToken, async (req, res) => {
  try {
    const { problemText, imageNote } = req.body;
    const combinedText = `${problemText || ''} ${imageNote || ''}`.trim();
    const lowerText = combinedText.toLowerCase();

    let resultData = null;
    const apiKey = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;

    if (apiKey && !apiKey.startsWith('your_')) {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const prompt = `
You are an engineering diagnostic assistant for Digital-Passport.
Analyze this user issue and respond ONLY in valid JSON with keys:
- "domain": strictly one of "Mechanical", "Electrical", or "Digital"
- "deviceDetected": short string naming the device/equipment
- "diagnosisSummary": concise 1-2 line root-cause summary
- "steps": array of 3 clear troubleshooting steps
- "precautions": array of 2 safety precautions

User Issue: ${combinedText}
`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents: prompt,
          config: {
            responseMimeType: 'application/json'
          }
        });

        const rawText = response.text || '';
        const parsed = JSON.parse(rawText);
        if (['Mechanical', 'Electrical', 'Digital'].includes(parsed.domain)) {
          resultData = {
            domain: parsed.domain,
            deviceDetected: parsed.deviceDetected || 'Technical Equipment',
            diagnosisSummary: parsed.diagnosisSummary || 'AI diagnostic summary generated.',
            steps: Array.isArray(parsed.steps) && parsed.steps.length ? parsed.steps : fallbackDiagnose(lowerText).steps,
            precautions: Array.isArray(parsed.precautions) && parsed.precautions.length ? parsed.precautions : fallbackDiagnose(lowerText).precautions
          };
        }
      } catch (geminiErr) {
        console.warn('Gemini API fallback triggered:', geminiErr.message);
      }
    }

    if (!resultData) {
      resultData = fallbackDiagnose(lowerText);
    }

    const recommendedStartups = await Startup.find({
      verificationStatus: 'approved',
      domain: resultData.domain
    })
      .sort({ compositeScore: -1, totalCompletedJobs: -1 })
      .limit(5)
      .select('-registrationIdEncrypted -contactPhoneEncrypted');

    res.json({
      ...resultData,
      followUpPrompt:
        'Did these troubleshooting steps resolve your issue? If the problem persists, select a verified startup below for direct repair & technical assistance.',
      recommendedStartups
    });
  } catch (err) {
    res.status(500).json({ message: 'AI Diagnostic Engine error', error: err.message });
  }
});

module.exports = router;