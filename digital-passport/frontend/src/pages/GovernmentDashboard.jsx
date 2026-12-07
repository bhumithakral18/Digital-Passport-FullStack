import React, { useState, useEffect } from 'react';
import { Landmark, Award, PlusCircle, CheckCircle2 } from 'lucide-react';
import api from '../api';

export default function GovernmentDashboard() {
  const [startups, setStartups] = useState([]);
  const [tenders, setTenders] = useState([]);
  const [domainFilter, setDomainFilter] = useState('All');

  const [tenderForm, setTenderForm] = useState({
    departmentName: 'Ministry of Electronics & IT / Smart Infrastructure',
    title: '',
    domain: 'Electrical',
    budgetEstimate: '₹12,00,000',
    deadline: '2026-12-31',
    description: '',
    allowNewStartups: true
  });

  const loadGovtData = async () => {
    try {
      const [stRes, tenRes] = await Promise.all([
        api.get('/startups/ranked', {
          params: domainFilter !== 'All' ? { domain: domainFilter } : {}
        }),
        api.get('/govt/tenders')
      ]);
      setStartups(stRes.data);
      setTenders(tenRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadGovtData();
  }, [domainFilter]);

  const handlePublishTender = async (e) => {
    e.preventDefault();
    try {
      await api.post('/govt/tenders', tenderForm);
      setTenderForm({
        ...tenderForm,
        title: '',
        description: ''
      });
      loadGovtData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to publish tender');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 bg-white">
      <div className="pb-6 border-b border-terracotta-200">
        <span className="text-xs font-bold uppercase tracking-wider text-terracotta-500">
          Public Procurement & Startup Intelligence Portal
        </span>
        <h1 className="mt-1 font-display text-3xl font-bold text-terracotta-700">
          Government Startup Performance & Tender Console
        </h1>
        <p className="text-sm text-terracotta-600 mt-1">
          Evaluate verified startups ranked by live field performance and float tenders open to both established leaders and emerging startups.
        </p>
      </div>

      <div className="mt-8 grid lg:grid-cols-12 gap-8">
        {/* Left: Publish Government Tender / Innovation Challenge */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl bg-white border border-terracotta-200 p-6 shadow-card">
            <h2 className="font-display text-xl font-bold text-terracotta-700 flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-terracotta-500" />
              Float New Tender / Service Requirement
            </h2>

            <form onSubmit={handlePublishTender} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                  Department / PSU Name *
                </label>
                <input
                  type="text"
                  required
                  value={tenderForm.departmentName}
                  onChange={(e) => setTenderForm({ ...tenderForm, departmentName: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-terracotta-200 text-xs text-terracotta-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                  Tender / Project Title *
                </label>
                <input
                  type="text"
                  required
                  value={tenderForm.title}
                  onChange={(e) => setTenderForm({ ...tenderForm, title: e.target.value })}
                  placeholder="e.g., Municipal Water Pump Telemetry & Preventive Maintenance"
                  className="w-full px-3.5 py-2 rounded-xl border border-terracotta-200 text-xs text-terracotta-800"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-terracotta-700 mb-1">Domain</label>
                  <select
                    value={tenderForm.domain}
                    onChange={(e) => setTenderForm({ ...tenderForm, domain: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl border border-terracotta-200 text-xs bg-white text-terracotta-800"
                  >
                    <option value="Mechanical">Mechanical</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Digital">Digital</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-terracotta-700 mb-1">Est. Budget</label>
                  <input
                    type="text"
                    value={tenderForm.budgetEstimate}
                    onChange={(e) => setTenderForm({ ...tenderForm, budgetEstimate: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl border border-terracotta-200 text-xs text-terracotta-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-terracotta-700 mb-1">Deadline</label>
                  <input
                    type="date"
                    value={tenderForm.deadline}
                    onChange={(e) => setTenderForm({ ...tenderForm, deadline: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl border border-terracotta-200 text-xs text-terracotta-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                  Scope of Work & Technical Specifications *
                </label>
                <textarea
                  rows="3"
                  required
                  value={tenderForm.description}
                  onChange={(e) => setTenderForm({ ...tenderForm, description: e.target.value })}
                  placeholder="Specify deliverable milestones, SLA timelines, and inspection standards..."
                  className="w-full px-3.5 py-2 rounded-xl border border-terracotta-200 text-xs text-terracotta-800"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-terracotta-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={tenderForm.allowNewStartups}
                  onChange={(e) =>
                    setTenderForm({ ...tenderForm, allowNewStartups: e.target.checked })
                  }
                  className="accent-terracotta-500"
                />
                Include newly onboarded startups (DPIIT Innovation Quota)
              </label>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-terracotta-500 text-white text-xs font-semibold hover:bg-terracotta-600 transition shadow-soft"
              >
                Publish Tender & Invite Verified Startups
              </button>
            </form>
          </div>
        </div>

        {/* Right: Performance-Ranked Startup Analytics & Active Tenders */}
        <div className="lg:col-span-7 space-y-8">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="font-display text-xl font-bold text-terracotta-700 flex items-center gap-2">
                <Award className="w-5 h-5 text-terracotta-500" />
                Verified Startup Performance Index (Descending)
              </h2>

              <div className="flex gap-1.5">
                {['All', 'Mechanical', 'Electrical', 'Digital'].map((d) => (
                  <button
                    key={d}
                    onClick={() => setDomainFilter(d)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                      domainFilter === d
                        ? 'bg-terracotta-500 text-white'
                        : 'bg-terracotta-50 text-terracotta-700 border border-terracotta-200'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {startups.map((st) => (
                <div
                  key={st._id}
                  className="p-4 rounded-2xl bg-white border border-terracotta-200 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-terracotta-500 text-white text-xs font-bold">
                        #{st.rankPosition}
                      </span>
                      <span className="font-bold text-terracotta-700">{st.companyName}</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-terracotta-50 text-terracotta-600 border border-terracotta-200">
                        {st.domain}
                      </span>
                    </div>
                    <p className="text-xs text-terracotta-600 mt-1">
                      {st.city} • {st.certifications} • {st.totalCompletedJobs} Completed Services
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="text-lg font-bold text-terracotta-700">
                      {st.compositeScore.toFixed(2)} / 5.0
                    </div>
                    <div className="text-[11px] text-terracotta-500">Composite Score</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Published Tenders & Startup Proposals */}
          <div>
            <h2 className="font-display text-xl font-bold text-terracotta-700 mb-3 flex items-center gap-2">
              <Landmark className="w-5 h-5 text-terracotta-500" />
              Active Government Tenders & Startup Responses ({tenders.length})
            </h2>
            <div className="space-y-3">
              {tenders.map((t) => (
                <div key={t._id} className="p-5 rounded-2xl bg-terracotta-50/40 border border-terracotta-200">
                  <div className="flex justify-between text-xs font-semibold text-terracotta-500">
                    <span>{t.departmentName}</span>
                    <span>Budget: {t.budgetEstimate}</span>
                  </div>
                  <h3 className="font-bold text-terracotta-700 mt-1">{t.title}</h3>
                  <div className="mt-3 space-y-1.5">
                    {t.invitedStartups?.map((inv, idx) => (
                      <div
                        key={idx}
                        className="text-xs bg-white px-3 py-2 rounded-xl border border-terracotta-100 flex items-center justify-between"
                      >
                        <span className="font-semibold text-terracotta-700">{inv.companyName}</span>
                        <span className="inline-flex items-center gap-1 text-terracotta-600">
                          <CheckCircle2 className="w-3.5 h-3.5 text-terracotta-500" />
                          {inv.status}
                          {inv.startupProposalNote ? ` — "${inv.startupProposalNote}"` : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
