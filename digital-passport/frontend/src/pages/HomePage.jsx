import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Cpu, Cog, Zap, Shield, Award, Building2 } from 'lucide-react';

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-white">
      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-terracotta-50 border border-terracotta-200 text-terracotta-600 text-xs font-semibold tracking-wide uppercase mb-6">
          <Shield className="w-3.5 h-3.5 text-terracotta-500" />
          Verified Technical Resolution & Startup Discovery Platform
        </div>

        <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold text-terracotta-700 tracking-tight leading-tight">
          Digital-Passport
        </h1>

        <p className="mt-5 text-xl sm:text-2xl font-medium text-terracotta-500 max-w-3xl mx-auto">
          AI-powered bridge between users, startups & government.
        </p>

        <p className="mt-4 text-base text-terracotta-700/85 max-w-2xl mx-auto leading-relaxed">
          Diagnose hardware, electrical, or mechanical issues instantly with guided AI troubleshooting.
          When hands-on engineering is needed, connect directly with Admin-verified startups ranked by
          transparent multi-criteria performance scores.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => navigate('/portals')}
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-terracotta-500 text-white font-semibold text-base hover:bg-terracotta-600 transition shadow-soft"
          >
            Get Started
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* Three Core Engineering Domains */}
      <section className="max-w-6xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-terracotta-700">
            Three Specialized Engineering Domains
          </h2>
          <p className="mt-2 text-sm text-terracotta-600">
            Every verified startup is categorized and benchmarked across core technical verticals
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-7 rounded-2xl bg-white border border-terracotta-200 shadow-card hover:border-terracotta-400 transition">
            <div className="w-11 h-11 rounded-xl bg-terracotta-50 text-terracotta-500 flex items-center justify-center mb-4">
              <Cog className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-terracotta-700">Mechanical Domain</h3>
            <p className="mt-2 text-sm text-terracotta-600 leading-relaxed">
              Industrial motors, submersible & hydraulic pumps, CNC assemblies, valves, bearings, and heavy workshop machinery repair.
            </p>
          </div>

          <div className="p-7 rounded-2xl bg-white border border-terracotta-200 shadow-card hover:border-terracotta-400 transition">
            <div className="w-11 h-11 rounded-xl bg-terracotta-50 text-terracotta-500 flex items-center justify-center mb-4">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-terracotta-700">Electrical Domain</h3>
            <p className="mt-2 text-sm text-terracotta-600 leading-relaxed">
              Power distribution panels, MCB/relay faults, commercial inverters, solar controllers, EV chargers, and heavy appliances.
            </p>
          </div>

          <div className="p-7 rounded-2xl bg-white border border-terracotta-200 shadow-card hover:border-terracotta-400 transition">
            <div className="w-11 h-11 rounded-xl bg-terracotta-50 text-terracotta-500 flex items-center justify-center mb-4">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-terracotta-700">Digital Domain</h3>
            <p className="mt-2 text-sm text-terracotta-600 leading-relaxed">
              Workstations, laptops, chip-level motherboard diagnostics, enterprise routers, printers, and embedded smart devices.
            </p>
          </div>
        </div>
      </section>

      {/* How the Ecosystem Works */}
      <section className="max-w-6xl mx-auto px-6 py-12 mb-12">
        <div className="rounded-3xl bg-terracotta-50/60 border border-terracotta-200 p-8 sm:p-10 grid md:grid-cols-3 gap-8">
          <div className="flex items-start gap-3.5">
            <Shield className="w-6 h-6 text-terracotta-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-terracotta-700">Admin-Verified Onboarding</h4>
              <p className="mt-1 text-sm text-terracotta-600">
                Startups submit CIN/DPIIT credentials for manual Admin approval before appearing in public search.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <Award className="w-6 h-6 text-terracotta-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-terracotta-700">5-Metric Merit Ranking</h4>
              <p className="mt-1 text-sm text-terracotta-600">
                Post-service ratings across expertise, affordability, speed, resolution & satisfaction drive live descending rankings.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <Building2 className="w-6 h-6 text-terracotta-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-terracotta-700">Government Tender Access</h4>
              <p className="mt-1 text-sm text-terracotta-600">
                Public departments audit startup track records and float direct innovation tenders to top & emerging startups.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
