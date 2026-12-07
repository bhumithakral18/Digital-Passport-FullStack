import React, { useState, useEffect } from 'react';
import {
  Bot,
  Send,
  AlertTriangle,
  CheckCircle,
  Phone,
  Mail,
  Star,
  Award,
  Wrench,
  Filter
} from 'lucide-react';
import api from '../api';

export default function UserDashboard() {
  const [activeTab, setActiveTab] = useState('assistant'); // 'assistant' | 'leaderboard' | 'requests'
  const [problemText, setProblemText] = useState('');
  const [imageNote, setImageNote] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [diagnosis, setDiagnosis] = useState(null);
  const [aiSolved, setAiSolved] = useState(null); // null | true | false

  // Ranked Startups Directory
  const [domainFilter, setDomainFilter] = useState('All');
  const [rankedStartups, setRankedStartups] = useState([]);

  // Service Request Modal State
  const [selectedStartup, setSelectedStartup] = useState(null);
  const [requestForm, setRequestForm] = useState({
    deviceOrAsset: '',
    problemSummary: '',
    urgency: 'Normal',
    preferredContactMode: 'Phone Call'
  });
  const [requestFeedback, setRequestFeedback] = useState('');

  // My Requests & Multi-Criteria Rating Modal
  const [myRequests, setMyRequests] = useState([]);
  const [ratingTarget, setRatingTarget] = useState(null);
  const [ratings, setRatings] = useState({
    technicalExpertise: 5,
    affordability: 5,
    responseSpeed: 5,
    problemResolution: 5,
    overallSatisfaction: 5,
    reviewComment: ''
  });

  const loadData = async () => {
    try {
      const [startupsRes, reqRes] = await Promise.all([
        api.get('/startups/ranked', {
          params: domainFilter !== 'All' ? { domain: domainFilter } : {}
        }),
        api.get('/requests/my')
      ]);
      setRankedStartups(startupsRes.data);
      setMyRequests(reqRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, [domainFilter]);

  const handleDiagnose = async (e) => {
    e.preventDefault();
    if (!problemText.trim()) return;
    setAiLoading(true);
    setAiSolved(null);
    try {
      const res = await api.post('/ai/diagnose', { problemText, imageNote });
      setDiagnosis(res.data);
      setRequestForm((prev) => ({
        ...prev,
        deviceOrAsset: res.data.deviceDetected,
        problemSummary: problemText
      }));
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleDispatchRequest = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/requests', {
        startupId: selectedStartup._id,
        ...requestForm,
        aiDiagnosisNotes: diagnosis ? diagnosis.diagnosisSummary : ''
      });
      setRequestFeedback(res.data.message);
      setSelectedStartup(null);
      setActiveTab('requests');
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error sending request');
    }
  };

  const handleSubmitRating = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/requests/${ratingTarget._id}/rate`, ratings);
      setRatingTarget(null);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record rating');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 bg-white">
      {/* Top Navigation Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-terracotta-200">
        <div>
          <h1 className="font-display text-3xl font-bold text-terracotta-700">
            User Diagnostic & Service Hub
          </h1>
          <p className="text-sm text-terracotta-600 mt-1">
            Start with AI troubleshooting; escalate unresolved issues to verified, top-ranked startups.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('assistant')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
              activeTab === 'assistant'
                ? 'bg-terracotta-500 text-white shadow-soft'
                : 'bg-terracotta-50 text-terracotta-700 border border-terracotta-200'
            }`}
          >
            1. AI Problem Assistant
          </button>
          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
              activeTab === 'leaderboard'
                ? 'bg-terracotta-500 text-white shadow-soft'
                : 'bg-terracotta-50 text-terracotta-700 border border-terracotta-200'
            }`}
          >
            2. Ranked Startups ({rankedStartups.length})
          </button>
          <button
            onClick={() => setActiveTab('requests')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
              activeTab === 'requests'
                ? 'bg-terracotta-500 text-white shadow-soft'
                : 'bg-terracotta-50 text-terracotta-700 border border-terracotta-200'
            }`}
          >
            3. My Requests & Ratings ({myRequests.length})
          </button>
        </div>
      </div>

      {requestFeedback && (
        <div className="mt-6 p-4 rounded-2xl bg-terracotta-50 border border-terracotta-300 text-terracotta-800 text-sm flex items-center justify-between">
          <span>{requestFeedback}</span>
          <button onClick={() => setRequestFeedback('')} className="text-xs font-bold underline">
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: AI CHATBOT DIAGNOSTIC FLOW */}
      {activeTab === 'assistant' && (
        <div className="mt-8 grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white border border-terracotta-200 p-6 shadow-card">
              <div className="flex items-center gap-2.5 text-terracotta-700 font-bold text-lg">
                <Bot className="w-6 h-6 text-terracotta-500" />
                Describe Your Technical Issue
              </div>
              <p className="mt-1.5 text-xs text-terracotta-600 leading-relaxed">
                Enter symptoms for any laptop, appliance, inverter, industrial motor, or pump. Our AI
                classifies the domain (Mechanical, Electrical, or Digital) and guides safe resolution.
              </p>

              <form onSubmit={handleDiagnose} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                    Problem Description *
                  </label>
                  <textarea
                    rows="4"
                    required
                    value={problemText}
                    onChange={(e) => setProblemText(e.target.value)}
                    placeholder="e.g., Our 3-phase centrifugal water pump motor is overheating and tripping the MCB within 2 minutes of startup..."
                    className="w-full p-3.5 rounded-xl border border-terracotta-200 text-terracotta-800 text-sm focus:outline-none focus:border-terracotta-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                    Visual / Error Code Observation (Optional)
                  </label>
                  <input
                    type="text"
                    value={imageNote}
                    onChange={(e) => setImageNote(e.target.value)}
                    placeholder="e.g., Burning smell near terminal box, Error E04 on display"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-terracotta-200 text-terracotta-800 text-sm focus:outline-none focus:border-terracotta-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={aiLoading}
                  className="w-full py-3 rounded-xl bg-terracotta-500 text-white font-semibold text-sm hover:bg-terracotta-600 transition flex items-center justify-center gap-2 shadow-soft"
                >
                  <Send className="w-4 h-4" />
                  {aiLoading ? 'Analyzing Symptoms...' : 'Run AI Diagnosis'}
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-7">
            {!diagnosis ? (
              <div className="h-full min-h-[320px] rounded-2xl border border-dashed border-terracotta-300 bg-terracotta-50/30 p-8 flex flex-col items-center justify-center text-center">
                <Bot className="w-10 h-10 text-terracotta-400 mb-3" />
                <h3 className="font-bold text-terracotta-700">AI Diagnostic Console Ready</h3>
                <p className="mt-1 text-sm text-terracotta-600 max-w-md">
                  Submit a device or equipment symptom on the left to receive step-by-step troubleshooting
                  and matched domain startups.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl bg-white border border-terracotta-200 p-6 shadow-card space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-terracotta-100">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-terracotta-500">
                      Classified Domain: {diagnosis.domain}
                    </span>
                    <h3 className="font-bold text-lg text-terracotta-700">{diagnosis.deviceDetected}</h3>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-terracotta-50 border border-terracotta-200 text-xs font-semibold text-terracotta-600">
                    {diagnosis.domain} Specialist Match
                  </span>
                </div>

                <p className="text-sm text-terracotta-700 bg-terracotta-50/70 p-3.5 rounded-xl border border-terracotta-200">
                  <strong>Root-Cause Assessment:</strong> {diagnosis.diagnosisSummary}
                </p>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-terracotta-700 mb-2">
                    Recommended Self-Troubleshooting Steps
                  </h4>
                  <ol className="space-y-2 text-sm text-terracotta-700 list-decimal list-inside">
                    {diagnosis.steps.map((st, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {st}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Mandatory Safety Precautions
                  </div>
                  {diagnosis.precautions.map((p, i) => (
                    <p key={i}>• {p}</p>
                  ))}
                </div>

                {/* Resolution Check Prompt */}
                <div className="pt-4 border-t border-terracotta-200">
                  <p className="text-sm font-semibold text-terracotta-700">{diagnosis.followUpPrompt}</p>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <button
                      onClick={() => setAiSolved(true)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 ${
                        aiSolved === true
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white text-terracotta-700 border-terracotta-300 hover:bg-terracotta-50'
                      }`}
                    >
                      <CheckCircle className="w-4 h-4" />
                      Yes, AI Steps Solved My Issue
                    </button>
                    <button
                      onClick={() => setAiSolved(false)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
                        aiSolved === false
                          ? 'bg-terracotta-600 text-white'
                          : 'bg-terracotta-500 text-white hover:bg-terracotta-600'
                      }`}
                    >
                      <Wrench className="w-4 h-4" />
                      Not Solved — Recommend Verified {diagnosis.domain} Startups
                    </button>
                  </div>
                </div>

                {aiSolved === true && (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
                    Glad the guided troubleshooting resolved your issue safely!
                  </div>
                )}

                {/* Recommended Onboarded Startups (Sorted Descending by Score) */}
                {aiSolved === false && (
                  <div className="pt-4 space-y-3">
                    <h4 className="font-bold text-terracotta-700 text-base">
                      Top-Ranked Verified Startups in {diagnosis.domain} Domain
                    </h4>
                    {diagnosis.recommendedStartups.map((st, idx) => (
                      <div
                        key={st._id}
                        className="p-4 rounded-xl border border-terracotta-200 bg-terracotta-50/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-terracotta-500 text-white text-xs font-bold">
                              #{idx + 1}
                            </span>
                            <h5 className="font-bold text-terracotta-800">{st.companyName}</h5>
                            <span className="text-xs font-semibold text-terracotta-600">
                              ★ {st.compositeScore.toFixed(2)} / 5.0
                            </span>
                          </div>
                          <p className="text-xs text-terracotta-600 mt-1">{st.tagline}</p>
                          <p className="text-xs text-terracotta-500 mt-1">
                            {st.city} • {st.pricingTier} • {st.totalCompletedJobs} verified jobs
                          </p>
                        </div>

                        <button
                          onClick={() => setSelectedStartup(st)}
                          className="px-4 py-2.5 rounded-xl bg-terracotta-500 text-white text-xs font-semibold hover:bg-terracotta-600 transition shrink-0"
                        >
                          Send Repair Request
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: FULL LEADERBOARD BY CATEGORY */}
      {activeTab === 'leaderboard' && (
        <div className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2 text-sm text-terracotta-700 font-semibold">
              <Filter className="w-4 h-4 text-terracotta-500" />
              Filter by Domain:
              {['All', 'Mechanical', 'Electrical', 'Digital'].map((dom) => (
                <button
                  key={dom}
                  onClick={() => setDomainFilter(dom)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                    domainFilter === dom
                      ? 'bg-terracotta-500 text-white'
                      : 'bg-terracotta-50 text-terracotta-700 border border-terracotta-200'
                  }`}
                >
                  {dom}
                </button>
              ))}
            </div>
            <span className="text-xs text-terracotta-600">
              Ranked dynamically in descending order of weighted multi-criteria score
            </span>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {rankedStartups.map((st) => (
              <div
                key={st._id}
                className="rounded-2xl bg-white border border-terracotta-200 p-6 shadow-card flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-lg bg-terracotta-500 text-white text-xs font-bold">
                          Rank #{st.rankPosition}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-lg bg-terracotta-50 border border-terracotta-200 text-terracotta-600 text-xs font-semibold">
                          {st.domain}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-xl font-bold text-terracotta-700">
                        {st.companyName}
                      </h3>
                      <p className="text-xs text-terracotta-500 mt-0.5">{st.tagline}</p>
                    </div>

                    <div className="text-right shrink-0 bg-terracotta-50 px-3 py-2 rounded-xl border border-terracotta-200">
                      <div className="text-lg font-bold text-terracotta-700">
                        {st.compositeScore.toFixed(2)}
                      </div>
                      <div className="text-[11px] text-terracotta-500">
                        {st.totalReviews} verified reviews
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-sm text-terracotta-600 leading-relaxed">{st.description}</p>

                  {/* 5-Criteria Breakdown Bar */}
                  <div className="mt-4 grid grid-cols-5 gap-1.5 text-center bg-terracotta-50/60 p-2.5 rounded-xl border border-terracotta-100 text-[11px]">
                    <div>
                      <div className="font-bold text-terracotta-700">{st.metrics?.technicalExpertise || 0}</div>
                      <div className="text-terracotta-500">Expertise</div>
                    </div>
                    <div>
                      <div className="font-bold text-terracotta-700">{st.metrics?.affordability || 0}</div>
                      <div className="text-terracotta-500">Affordability</div>
                    </div>
                    <div>
                      <div className="font-bold text-terracotta-700">{st.metrics?.responseSpeed || 0}</div>
                      <div className="text-terracotta-500">Speed</div>
                    </div>
                    <div>
                      <div className="font-bold text-terracotta-700">{st.metrics?.problemResolution || 0}</div>
                      <div className="text-terracotta-500">Resolution</div>
                    </div>
                    <div>
                      <div className="font-bold text-terracotta-700">{st.metrics?.overallSatisfaction || 0}</div>
                      <div className="text-terracotta-500">Satisfaction</div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-terracotta-100 flex items-center justify-between gap-3">
                  <div className="text-xs text-terracotta-600 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-terracotta-500" /> {st.contactPhone}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-terracotta-500" /> {st.contactEmail}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedStartup(st);
                      setRequestForm({
                        deviceOrAsset: `${st.domain} Equipment`,
                        problemSummary: '',
                        urgency: 'Normal',
                        preferredContactMode: 'Phone Call'
                      });
                    }}
                    className="px-4 py-2.5 rounded-xl bg-terracotta-500 text-white text-xs font-semibold hover:bg-terracotta-600 transition"
                  >
                    Request Assistance
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: MY SERVICE REQUESTS & MULTI-CRITERIA RATING */}
      {activeTab === 'requests' && (
        <div className="mt-8 space-y-5">
          {myRequests.length === 0 ? (
            <div className="p-10 rounded-2xl border border-terracotta-200 text-center text-terracotta-600 text-sm">
              No service requests raised yet. Use the AI Problem Assistant or Ranked Startups directory to connect with a startup.
            </div>
          ) : (
            myRequests.map((req) => (
              <div
                key={req._id}
                className="rounded-2xl bg-white border border-terracotta-200 p-6 shadow-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-terracotta-100">
                  <div>
                    <span className="text-xs font-semibold text-terracotta-500 uppercase">
                      {req.domain} • {req.startupName}
                    </span>
                    <h3 className="font-bold text-lg text-terracotta-700">{req.deviceOrAsset}</h3>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-terracotta-50 border border-terracotta-200 text-xs font-bold text-terracotta-700">
                    Status: {req.status}
                  </span>
                </div>

                <p className="mt-3 text-sm text-terracotta-700">{req.problemSummary}</p>

                {req.startupResolutionNotes && (
                  <div className="mt-3 p-3.5 rounded-xl bg-terracotta-50 border border-terracotta-200 text-xs text-terracotta-800">
                    <strong>Startup Assistance & Resolution Log:</strong> {req.startupResolutionNotes}
                  </div>
                )}

                {/* Communication Log */}
                <div className="mt-3 space-y-1.5">
                  {req.messages?.map((m, idx) => (
                    <div key={idx} className="text-xs text-terracotta-600 bg-white border border-terracotta-100 px-3 py-2 rounded-lg">
                      <strong className="text-terracotta-700">{m.senderName}</strong> ({m.contactChannel}): {m.text}
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-3 border-t border-terracotta-100 flex items-center justify-between">
                  <span className="text-xs text-terracotta-500">
                    Preferred Contact: {req.preferredContactMode}
                  </span>

                  {!req.isRated ? (
                    <button
                      onClick={() => setRatingTarget(req)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-terracotta-500 text-white text-xs font-semibold hover:bg-terracotta-600 transition"
                    >
                      <Award className="w-4 h-4" />
                      Rate Startup Performance (5 Criteria)
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <Star className="w-4 h-4 fill-emerald-600 text-emerald-600" />
                      Verified Multi-Criteria Rating Submitted
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* MODAL: DISPATCH REPAIR REQUEST */}
      {selectedStartup && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-terracotta-200 max-w-lg w-full p-7 shadow-xl">
            <h3 className="font-display text-2xl font-bold text-terracotta-700">
              Request Assistance from {selectedStartup.companyName}
            </h3>
            <p className="text-xs text-terracotta-600 mt-1">
              Your encrypted contact details will be shared with this verified startup so they can reach out via phone or email.
            </p>

            <form onSubmit={handleDispatchRequest} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                  Device / Equipment Name *
                </label>
                <input
                  type="text"
                  required
                  value={requestForm.deviceOrAsset}
                  onChange={(e) => setRequestForm({ ...requestForm, deviceOrAsset: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-terracotta-200 text-sm text-terracotta-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                  Detailed Fault & Assistance Needed *
                </label>
                <textarea
                  rows="3"
                  required
                  value={requestForm.problemSummary}
                  onChange={(e) => setRequestForm({ ...requestForm, problemSummary: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-terracotta-200 text-sm text-terracotta-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                    Preferred Contact Channel
                  </label>
                  <select
                    value={requestForm.preferredContactMode}
                    onChange={(e) =>
                      setRequestForm({ ...requestForm, preferredContactMode: e.target.value })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-terracotta-200 text-sm bg-white text-terracotta-800"
                  >
                    <option value="Phone Call">Phone Call</option>
                    <option value="Email">Email</option>
                    <option value="On-Site Visit">On-Site Repair Visit</option>
                    <option value="Portal Chat">Portal Chat</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                    Urgency Level
                  </label>
                  <select
                    value={requestForm.urgency}
                    onChange={(e) => setRequestForm({ ...requestForm, urgency: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-terracotta-200 text-sm bg-white text-terracotta-800"
                  >
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedStartup(null)}
                  className="px-4 py-2 rounded-xl border border-terracotta-200 text-xs font-semibold text-terracotta-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-terracotta-500 text-white text-xs font-semibold hover:bg-terracotta-600"
                >
                  Send Request Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: MULTI-CRITERIA STARTUP RANKING FORM */}
      {ratingTarget && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-terracotta-200 max-w-lg w-full p-7 shadow-xl">
            <h3 className="font-display text-2xl font-bold text-terracotta-700">
              Evaluate {ratingTarget.startupName}
            </h3>
            <p className="text-xs text-terracotta-600 mt-1">
              Your multi-criteria evaluation directly updates their weighted score across User & Government leaderboards.
            </p>

            <form onSubmit={handleSubmitRating} className="mt-5 space-y-3.5">
              {[
                { key: 'technicalExpertise', label: 'Technical Expertise & Diagnostic Accuracy (25% weight)' },
                { key: 'problemResolution', label: 'Actual Problem Resolution & Repair Quality (30% weight)' },
                { key: 'responseSpeed', label: 'Response Speed & Outreach Punctuality (15% weight)' },
                { key: 'affordability', label: 'Pricing Transparency & Affordability (10% weight)' },
                { key: 'overallSatisfaction', label: 'Overall Support & Assistance Satisfaction (20% weight)' }
              ].map((criterion) => (
                <div key={criterion.key} className="flex items-center justify-between gap-4 bg-terracotta-50/50 px-3.5 py-2 rounded-xl border border-terracotta-100">
                  <span className="text-xs font-semibold text-terracotta-700">{criterion.label}</span>
                  <select
                    value={ratings[criterion.key]}
                    onChange={(e) =>
                      setRatings({ ...ratings, [criterion.key]: Number(e.target.value) })
                    }
                    className="px-2.5 py-1 rounded-lg border border-terracotta-200 bg-white text-xs font-bold text-terracotta-700"
                  >
                    {[5, 4, 3, 2, 1].map((v) => (
                      <option key={v} value={v}>
                        {v} / 5
                      </option>
                    ))}
                  </select>
                </div>
              ))}

              <div>
                <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                  Verified Service Review Note
                </label>
                <textarea
                  rows="2"
                  value={ratings.reviewComment}
                  onChange={(e) => setRatings({ ...ratings, reviewComment: e.target.value })}
                  placeholder="Share how the startup assisted or repaired your equipment..."
                  className="w-full px-3.5 py-2 rounded-xl border border-terracotta-200 text-xs text-terracotta-800"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRatingTarget(null)}
                  className="px-4 py-2 rounded-xl border border-terracotta-200 text-xs font-semibold text-terracotta-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-terracotta-500 text-white text-xs font-semibold hover:bg-terracotta-600"
                >
                  Submit & Recalculate Ranking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
