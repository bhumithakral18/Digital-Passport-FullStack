import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Lock, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const ROLE_LABELS = {
  user: 'Device & Service User',
  startup: 'Startup Partner',
  admin: 'Platform Administrator',
  government: 'Government Official'
};

export default function AuthPage() {
  const { role } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loginSession } = useAuth();

  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState(initialMode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    organization: '',
    designation: '',
    // Startup onboarding fields
    companyName: '',
    tagline: '',
    domain: 'Digital',
    registrationId: '',
    city: '',
    experienceYears: '2',
    servicesOffered: '',
    certifications: 'DPIIT Startup India Recognized',
    description: '',
    pricingTier: '₹499 - ₹2,999'
  });

  useEffect(() => {
    setMode(searchParams.get('mode') === 'register' ? 'register' : 'login');
    setError('');
  }, [role, searchParams]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (mode === 'login') {
        const res = await api.post('/auth/login', {
          email: form.email,
          password: form.password,
          expectedRole: role
        });
        loginSession(res.data.token, res.data.user, res.data.startupProfile);
        navigate(`/dashboard/${res.data.user.role}`);
      } else {
        const res = await api.post('/auth/register', {
          ...form,
          role
        });
        loginSession(res.data.token, res.data.user, res.data.startupProfile);
        navigate(`/dashboard/${res.data.user.role}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    const demoEmails = {
      user: 'user@digitalpassport.in',
      startup: 'contact@circuitforge.in',
      admin: 'admin@digitalpassport.in',
      government: 'govt@digitalpassport.in'
    };
    setMode('login');
    setForm({ ...form, email: demoEmails[role] || 'user@digitalpassport.in', password: 'Pass@1234' });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-white py-12 px-6">
      <div className="max-w-2xl mx-auto">
        <Link
          to="/portals"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-terracotta-500 hover:text-terracotta-700 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Role Portals
        </Link>

        <div className="rounded-3xl bg-white border border-terracotta-200 p-8 sm:p-10 shadow-soft">
          {/* Header + Mode Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-terracotta-100">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-terracotta-500">
                {ROLE_LABELS[role] || 'Portal Access'}
              </span>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-terracotta-700">
                {mode === 'login' ? 'Sign In to Portal' : `Register as ${ROLE_LABELS[role]}`}
              </h1>
            </div>

            <div className="inline-flex rounded-xl bg-terracotta-50 p-1 border border-terracotta-200 self-start">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                  mode === 'login'
                    ? 'bg-terracotta-500 text-white shadow-sm'
                    : 'text-terracotta-600 hover:text-terracotta-800'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                  mode === 'register'
                    ? 'bg-terracotta-500 text-white shadow-sm'
                    : 'text-terracotta-600 hover:text-terracotta-800'
                }`}
              >
                Sign Up
              </button>
            </div>
          </div>

          {/* Quick Demo Helper */}
          <div className="mt-4 flex items-center justify-between px-4 py-2.5 rounded-xl bg-terracotta-50/70 border border-terracotta-200 text-xs text-terracotta-700">
            <span>Testing the seeded database? Auto-fill verified demo login:</span>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="font-semibold text-terracotta-500 underline hover:text-terracotta-700"
            >
              Use Demo Account
            </button>
          </div>

          {error && (
            <div className="mt-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                    {role === 'startup' ? 'Founder / Lead Engineer Name *' : 'Full Name *'}
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="e.g., Riya Maheshwari"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-terracotta-200 text-terracotta-800 text-sm focus:outline-none focus:border-terracotta-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                    Direct Contact Number (AES-256 Encrypted) *
                  </label>
                  <input
                    type="text"
                    name="phone"
                    required
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-terracotta-200 text-terracotta-800 text-sm focus:outline-none focus:border-terracotta-500"
                  />
                </div>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                  Official Email Address *
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="name@organization.in"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-terracotta-200 text-terracotta-800 text-sm focus:outline-none focus:border-terracotta-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                  Password *
                </label>
                <input
                  type="password"
                  name="password"
                  required
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-terracotta-200 text-terracotta-800 text-sm focus:outline-none focus:border-terracotta-500"
                />
              </div>
            </div>

            {/* Government / Admin Extra Context */}
            {mode === 'register' && (role === 'government' || role === 'admin') && (
              <div className="grid sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                    {role === 'government' ? 'Ministry / Department Name *' : 'Governance Cell / Unit *'}
                  </label>
                  <input
                    type="text"
                    name="organization"
                    required
                    value={form.organization}
                    onChange={handleChange}
                    placeholder="e.g., Ministry of MSME / Smart City Cell"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-terracotta-200 text-terracotta-800 text-sm focus:outline-none focus:border-terracotta-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                    Official Designation *
                  </label>
                  <input
                    type="text"
                    name="designation"
                    required
                    value={form.designation}
                    onChange={handleChange}
                    placeholder="e.g., Nodal Procurement Officer"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-terracotta-200 text-terracotta-800 text-sm focus:outline-none focus:border-terracotta-500"
                  />
                </div>
              </div>
            )}

            {/* Complete Startup Onboarding Form (Sent to Admin for Verification) */}
            {mode === 'register' && role === 'startup' && (
              <div className="pt-4 mt-4 border-t border-terracotta-200 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-terracotta-700">
                    Startup Onboarding & Admin Verification Dossier
                  </h3>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-terracotta-50 text-terracotta-600 border border-terracotta-200">
                    Reviewed by Admin
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                      Registered Startup Name *
                    </label>
                    <input
                      type="text"
                      name="companyName"
                      required
                      value={form.companyName}
                      onChange={handleChange}
                      placeholder="e.g., CircuitForge Systems Pvt Ltd"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-terracotta-200 text-terracotta-800 text-sm focus:outline-none focus:border-terracotta-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                      Primary Engineering Domain *
                    </label>
                    <select
                      name="domain"
                      value={form.domain}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-terracotta-200 text-terracotta-800 text-sm bg-white focus:outline-none focus:border-terracotta-500"
                    >
                      <option value="Mechanical">Mechanical (Motors, Pumps, Machinery)</option>
                      <option value="Electrical">Electrical (Circuits, Power, Appliances)</option>
                      <option value="Digital">Digital (Laptops, Networking, Embedded)</option>
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                      CIN / DPIIT / GST ID *
                    </label>
                    <input
                      type="text"
                      name="registrationId"
                      required
                      value={form.registrationId}
                      onChange={handleChange}
                      placeholder="U31909UP2026PTC..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-terracotta-200 text-terracotta-800 text-sm focus:outline-none focus:border-terracotta-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                      Operations City *
                    </label>
                    <input
                      type="text"
                      name="city"
                      required
                      value={form.city}
                      onChange={handleChange}
                      placeholder="Greater Noida"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-terracotta-200 text-terracotta-800 text-sm focus:outline-none focus:border-terracotta-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                      Typical Service Fee Range
                    </label>
                    <input
                      type="text"
                      name="pricingTier"
                      value={form.pricingTier}
                      onChange={handleChange}
                      placeholder="₹499 - ₹2,999"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-terracotta-200 text-terracotta-800 text-sm focus:outline-none focus:border-terracotta-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                    Core Services & Repair Capabilities (comma-separated) *
                  </label>
                  <input
                    type="text"
                    name="servicesOffered"
                    required
                    value={form.servicesOffered}
                    onChange={handleChange}
                    placeholder="Motor Rewinding, Pump Overhaul, On-Site Vibration Testing"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-terracotta-200 text-terracotta-800 text-sm focus:outline-none focus:border-terracotta-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-terracotta-700 mb-1">
                    Technical Profile, Certifications & Past Projects *
                  </label>
                  <textarea
                    name="description"
                    rows="3"
                    required
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe your engineering team, lab equipment, certifications, and turnaround commitments..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-terracotta-200 text-terracotta-800 text-sm focus:outline-none focus:border-terracotta-500"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-terracotta-500 text-white font-semibold text-sm hover:bg-terracotta-600 transition shadow-soft flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              {loading
                ? 'Encrypting & Authenticating...'
                : mode === 'login'
                ? 'Sign In Securely'
                : role === 'startup'
                ? 'Submit Startup Application for Admin Verification'
                : 'Create Encrypted Account'}
            </button>

            <p className="text-center text-xs text-terracotta-600 pt-2">
              {mode === 'login' ? (
                <>
                  New to Digital-Passport?{' '}
                  <button
                    type="button"
                    onClick={() => setMode('register')}
                    className="font-semibold text-terracotta-500 underline"
                  >
                    Create an account here
                  </button>
                </>
              ) : (
                <>
                  Already registered on Digital-Passport?{' '}
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="font-semibold text-terracotta-500 underline"
                  >
                    Log in directly
                  </button>
                </>
              )}
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
