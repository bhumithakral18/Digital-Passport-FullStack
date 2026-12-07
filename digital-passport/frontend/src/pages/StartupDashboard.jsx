import React, { useState, useEffect } from 'react';
import {
  PhoneCall,
  Mail,
  CheckCircle2,
  Clock,
  Landmark,
  Award,
  Send
} from 'lucide-react';
import api from '../api';

export default function StartupDashboard() {
  const [profile, setProfile] = useState(null);
  const [requests, setRequests] = useState([]);
  const [tenders, setTenders] = useState([]);
  const [responseForms, setResponseForms] = useState({});
  const [proposalNotes, setProposalNotes] = useState({});

  const loadStartupData = async () => {
    try {
      const [meRes, reqRes, tenderRes] = await Promise.all([
        api.get('/startups/me'),
        api.get('/requests/my'),
        api.get('/govt/tenders')
      ]);
      setProfile(meRes.data);
      setRequests(reqRes.data);
      setTenders(tenderRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadStartupData();
  }, []);

  const handleRequestAction = async (reqId) => {
    const form = responseForms[reqId] || {};
    try {
      await api.patch(`/requests/${reqId}/respond`, {
        status: form.status || 'Contacted',
        contactChannel: form.contactChannel || 'Phone Call',
        messageText: form.messageText || 'Reached out to user via phone/email with diagnostic plan.',
        startupResolutionNotes: form.startupResolutionNotes || ''
      });
      loadStartupData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update request');
    }
  };

  const handleApplyTender = async (tenderId) => {
    const note = proposalNotes[tenderId];
    if (!note) return alert('Please write a brief technical proposal note.');
    try {
      await api.post(`/govt/tenders/${tenderId}/apply`, { startupProposalNote: note });
      loadStartupData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit proposal');
    }
  };

  if (!profile) {
    return <div className="p-12 text-center text-terracotta-600">Loading Startup Workspace...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 bg-white">
      {/* Startup Header & Verification Banner */}
      <div className="rounded-2xl bg-terracotta-50/70 border border-terracotta-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="px-3 py-0.5 rounded-full bg-white border border-terracotta-200 text-xs font-bold text-terracotta-600">
              {profile.domain} Domain
            </span>
            {profile.verificationStatus === 'approved' ? (
              <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Admin Verified & Live on Leaderboard
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
                <Clock className="w-3.5 h-3.5" /> Pending Admin Verification ({profile.verificationStatus})
              </span>
            )}
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold text-terracotta-700">
            {profile.companyName}
          </h1>
          <p className="text-sm text-terracotta-600 mt-0.5">{profile.tagline}</p>
        </div>

        <div className="bg-white rounded-2xl border border-terracotta-200 px-5 py-3.5 text-right shrink-0">
          <div className="text-xs text-terracotta-500 font-semibold uppercase">Composite Merit Score</div>
          <div className="text-3xl font-bold text-terracotta-700 flex items-center justify-end gap-1.5">
            <Award className="w-6 h-6 text-terracotta-500" />
            {profile.compositeScore.toFixed(2)} <span className="text-sm font-normal">/ 5.0</span>
          </div>
          <div className="text-xs text-terracotta-600 mt-0.5">
            {profile.totalCompletedJobs} Completed Jobs • {profile.totalReviews} Ratings
          </div>
        </div>
      </div>

      {/* Incoming User Repair & Assistance Requests */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-terracotta-700 mb-4">
          Incoming User Service & Repair Requests ({requests.length})
        </h2>

        {requests.length === 0 ? (
          <div className="p-8 rounded-2xl border border-terracotta-200 text-sm text-terracotta-600 text-center">
            No user requests assigned yet. Once verified by Admin, users experiencing {profile.domain} issues will appear here.
          </div>
        ) : (
          <div className="space-y-5">
            {requests.map((req) => {
              const currentForm = responseForms[req._id] || {
                status: req.status,
                contactChannel: 'Phone Call',
                messageText: '',
                startupResolutionNotes: req.startupResolutionNotes || ''
              };

              return (
                <div
                  key={req._id}
                  className="rounded-2xl bg-white border border-terracotta-200 p-6 shadow-card"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-terracotta-100">
                    <div>
                      <span className="text-xs font-bold uppercase text-terracotta-500">
                        Urgency: {req.urgency} • Preferred: {req.preferredContactMode}
                      </span>
                      <h3 className="font-bold text-lg text-terracotta-700 mt-0.5">
                        {req.deviceOrAsset} — Raised by {req.userName}
                      </h3>
                      <p className="text-sm text-terracotta-700 mt-1">{req.problemSummary}</p>
                    </div>

                    {/* Direct User Outreach Credentials */}
                    <div className="bg-terracotta-50/70 border border-terracotta-200 rounded-xl p-3 text-xs space-y-1">
                      <div className="font-bold text-terracotta-700">Direct User Outreach:</div>
                      <a
                        href={`tel:${req.userPhone}`}
                        className="flex items-center gap-1.5 text-terracotta-600 hover:text-terracotta-800 font-medium"
                      >
                        <PhoneCall className="w-3.5 h-3.5 text-terracotta-500" /> {req.userPhone}
                      </a>
                      <a
                        href={`mailto:${req.userEmail}`}
                        className="flex items-center gap-1.5 text-terracotta-600 hover:text-terracotta-800 font-medium"
                      >
                        <Mail className="w-3.5 h-3.5 text-terracotta-500" /> {req.userEmail}
                      </a>
                    </div>
                  </div>

                  {/* Startup Action Controls */}
                  <div className="mt-4 grid md:grid-cols-12 gap-4 items-end">
                    <div className="md:col-span-3">
                      <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                        Update Repair Stage
                      </label>
                      <select
                        value={currentForm.status}
                        onChange={(e) =>
                          setResponseForms({
                            ...responseForms,
                            [req._id]: { ...currentForm, status: e.target.value }
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-terracotta-200 text-xs bg-white text-terracotta-800 font-semibold"
                      >
                        <option value="Requested">Requested</option>
                        <option value="Contacted">Contacted User (Call/Mail)</option>
                        <option value="Repair In Progress">On-Site / Lab Repair In Progress</option>
                        <option value="Resolved & Completed">Resolved & Completed</option>
                      </select>
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                        Outreach Channel Used
                      </label>
                      <select
                        value={currentForm.contactChannel}
                        onChange={(e) =>
                          setResponseForms({
                            ...responseForms,
                            [req._id]: { ...currentForm, contactChannel: e.target.value }
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-terracotta-200 text-xs bg-white text-terracotta-800"
                      >
                        <option value="Phone Call">Phone Call</option>
                        <option value="Email">Email</option>
                        <option value="On-Site Engineer Dispatch">On-Site Engineer Dispatch</option>
                      </select>
                    </div>

                    <div className="md:col-span-4">
                      <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                        Technical Solution / Repair Assistance Log
                      </label>
                      <input
                        type="text"
                        value={currentForm.startupResolutionNotes}
                        onChange={(e) =>
                          setResponseForms({
                            ...responseForms,
                            [req._id]: { ...currentForm, startupResolutionNotes: e.target.value }
                          })
                        }
                        placeholder="e.g., Called user, replaced burnt relay & tested load..."
                        className="w-full px-3 py-2 rounded-xl border border-terracotta-200 text-xs text-terracotta-800"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <button
                        onClick={() => handleRequestAction(req._id)}
                        className="w-full py-2 px-3 rounded-xl bg-terracotta-500 text-white text-xs font-semibold hover:bg-terracotta-600 transition"
                      >
                        Update & Notify
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Government Tenders & Opportunities */}
      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold text-terracotta-700 mb-4 flex items-center gap-2">
          <Landmark className="w-6 h-6 text-terracotta-500" />
          Government Tenders & Innovation Opportunities
        </h2>

        <div className="grid md:grid-cols-2 gap-6">
          {tenders.map((t) => (
            <div key={t._id} className="rounded-2xl bg-white border border-terracotta-200 p-6 shadow-card">
              <div className="flex items-center justify-between text-xs font-semibold text-terracotta-500">
                <span>{t.departmentName}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-terracotta-50 border border-terracotta-200">
                  {t.domain} • Est. {t.budgetEstimate}
                </span>
              </div>
              <h3 className="mt-2 font-bold text-lg text-terracotta-700">{t.title}</h3>
              <p className="mt-2 text-xs text-terracotta-600 leading-relaxed">{t.description}</p>
              <p className="mt-2 text-xs font-semibold text-terracotta-500">Deadline: {t.deadline}</p>

              <div className="mt-4 pt-3 border-t border-terracotta-100 flex gap-2">
                <input
                  type="text"
                  value={proposalNotes[t._id] || ''}
                  onChange={(e) => setProposalNotes({ ...proposalNotes, [t._id]: e.target.value })}
                  placeholder="Enter technical capability & turnaround pitch..."
                  className="flex-1 px-3 py-2 rounded-xl border border-terracotta-200 text-xs text-terracotta-800"
                />
                <button
                  onClick={() => handleApplyTender(t._id)}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-terracotta-500 text-white text-xs font-semibold hover:bg-terracotta-600"
                >
                  <Send className="w-3.5 h-3.5" /> Submit Bid
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
