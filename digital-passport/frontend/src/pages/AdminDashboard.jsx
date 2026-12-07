import React, { useState, useEffect } from 'react';
import { ShieldCheck, Check, X, Users, Rocket, Activity, Landmark } from 'lucide-react';
import api from '../api';

export default function AdminDashboard() {
  const [data, setData] = useState(null);

  const loadAdminOverview = async () => {
    try {
      const res = await api.get('/admin/overview');
      setData(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadAdminOverview();
  }, []);

  const handleVerify = async (startupId, verificationStatus) => {
    try {
      await api.patch(`/admin/startups/${startupId}/verify`, {
        verificationStatus,
        adminRemarks:
          verificationStatus === 'approved'
            ? 'KYC, Registration & Domain Credentials Verified by Admin.'
            : 'Incomplete compliance documentation.'
      });
      loadAdminOverview();
    } catch (err) {
      alert(err.response?.data?.message || 'Verification action failed');
    }
  };

  if (!data) {
    return <div className="p-12 text-center text-terracotta-600">Loading Admin Governance Console...</div>;
  }

  const { stats, startups, recentRequests } = data;

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 bg-white">
      <div className="pb-6 border-b border-terracotta-200">
        <span className="text-xs font-bold uppercase tracking-wider text-terracotta-500">
          Platform Governance & Compliance Control
        </span>
        <h1 className="mt-1 font-display text-3xl font-bold text-terracotta-700">
          Admin Ecosystem Monitor & Verification Queue
        </h1>
      </div>

      {/* KPI Metrics */}
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-terracotta-50/70 border border-terracotta-200">
          <Users className="w-5 h-5 text-terracotta-500 mb-2" />
          <div className="text-2xl font-bold text-terracotta-700">{stats.totalUsers}</div>
          <div className="text-xs text-terracotta-600">Registered Device Users</div>
        </div>
        <div className="p-5 rounded-2xl bg-terracotta-50/70 border border-terracotta-200">
          <Rocket className="w-5 h-5 text-terracotta-500 mb-2" />
          <div className="text-2xl font-bold text-terracotta-700">
            {stats.approvedStartups} / {stats.totalStartups}
          </div>
          <div className="text-xs text-terracotta-600">Verified / Total Startups</div>
        </div>
        <div className="p-5 rounded-2xl bg-terracotta-50/70 border border-terracotta-200">
          <Activity className="w-5 h-5 text-terracotta-500 mb-2" />
          <div className="text-2xl font-bold text-terracotta-700">{stats.totalServiceRequests}</div>
          <div className="text-xs text-terracotta-600">Active Service Tickets</div>
        </div>
        <div className="p-5 rounded-2xl bg-terracotta-50/70 border border-terracotta-200">
          <Landmark className="w-5 h-5 text-terracotta-500 mb-2" />
          <div className="text-2xl font-bold text-terracotta-700">{stats.activeGovtTenders}</div>
          <div className="text-xs text-terracotta-600">Published Govt Tenders</div>
        </div>
      </div>

      {/* Startup Onboarding Verification Table */}
      <section className="mt-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-2xl font-bold text-terracotta-700 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-terracotta-500" />
            Startup Onboarding Applications ({stats.pendingApprovals} Pending)
          </h2>
        </div>

        <div className="space-y-4">
          {startups.map((st) => (
            <div
              key={st._id}
              className="rounded-2xl bg-white border border-terracotta-200 p-6 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-6"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-lg text-terracotta-700">{st.companyName}</h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-terracotta-50 border border-terracotta-200 text-xs font-semibold text-terracotta-600">
                    {st.domain}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                      st.verificationStatus === 'approved'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : st.verificationStatus === 'rejected'
                        ? 'bg-red-50 text-red-700 border border-red-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {st.verificationStatus}
                  </span>
                </div>

                <p className="text-xs text-terracotta-600">
                  <strong>Founder:</strong> {st.founderName} • <strong>City:</strong> {st.city} •{' '}
                  <strong>Decrypted CIN/GST ID:</strong> {st.registrationIdDecrypted} •{' '}
                  <strong>Phone:</strong> {st.contactPhone}
                </p>
                <p className="text-sm text-terracotta-700">{st.description}</p>
                <p className="text-xs text-terracotta-500">
                  Certifications: {st.certifications} • Merit Score: {st.compositeScore.toFixed(2)}
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => handleVerify(st._id, 'approved')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
                >
                  <Check className="w-4 h-4" /> Approve & Onboard
                </button>
                <button
                  onClick={() => handleVerify(st._id, 'rejected')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold transition"
                >
                  <X className="w-4 h-4" /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Live Service Activity Audit */}
      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold text-terracotta-700 mb-4">
          Live User–Startup Resolution Log
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-terracotta-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-terracotta-50 text-terracotta-700 uppercase">
              <tr>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Assigned Startup</th>
                <th className="py-3 px-4">Domain</th>
                <th className="py-3 px-4">Equipment / Issue</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-terracotta-100 text-terracotta-700">
              {recentRequests.map((r) => (
                <tr key={r._id}>
                  <td className="py-3 px-4 font-semibold">{r.userName}</td>
                  <td className="py-3 px-4">{r.startupName}</td>
                  <td className="py-3 px-4">{r.domain}</td>
                  <td className="py-3 px-4">{r.deviceOrAsset}</td>
                  <td className="py-3 px-4 font-bold text-terracotta-600">{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
