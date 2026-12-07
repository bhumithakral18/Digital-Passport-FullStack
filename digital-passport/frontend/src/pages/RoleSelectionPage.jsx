import React from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCheck, Rocket, ShieldAlert, Landmark, ArrowUpRight } from 'lucide-react';

const ROLES = [
  {
    role: 'user',
    title: 'Login as User',
    defaultMode: 'login',
    subtitle: 'Individuals, Homes & MSMEs',
    description:
      'Describe your technical issue to our AI Diagnostic Assistant, follow guided troubleshooting, or connect with top-ranked startups for hands-on repair.',
    cta: 'Continue to User Portal',
    icon: UserCheck
  },
  {
    role: 'startup',
    title: 'Sign Up as Startup',
    defaultMode: 'register',
    subtitle: 'Mechanical, Electrical & Digital Ventures',
    description:
      'Submit your company onboarding dossier for Admin verification, receive live user repair requests, respond to govt tenders, and build verified rankings.',
    cta: 'Onboard Startup / Login',
    icon: Rocket
  },
  {
    role: 'admin',
    title: 'Sign Up as Admin',
    defaultMode: 'register',
    subtitle: 'Platform Governance & Verification',
    description:
      'Review startup registration documents, approve legitimate service providers, audit service escalations, and monitor ecosystem integrity.',
    cta: 'Open Admin Access',
    icon: ShieldAlert
  },
  {
    role: 'government',
    title: 'Register as Government',
    defaultMode: 'register',
    subtitle: 'Ministries, PSUs & Public Bodies',
    description:
      'Track domain-wise startup performance analytics, publish public tenders or R&D challenges, and invite both top-ranked and emerging startups.',
    cta: 'Enter Government Portal',
    icon: Landmark
  }
];

export default function RoleSelectionPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-white py-14 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-semibold uppercase tracking-wider text-terracotta-500">
            Role-Based Access Control (RBAC)
          </span>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-terracotta-700">
            Select Your Ecosystem Portal
          </h1>
          <p className="mt-3 text-sm sm:text-base text-terracotta-600">
            Choose your role below. Every registration screen also includes an instant sign-in switch if you already hold an account.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {ROLES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.role}
                onClick={() => navigate(`/auth/${item.role}?mode=${item.defaultMode}`)}
                className="group cursor-pointer rounded-2xl bg-white border border-terracotta-200 p-7 shadow-card hover:border-terracotta-500 hover:bg-terracotta-50/30 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-xl bg-terracotta-50 border border-terracotta-200 flex items-center justify-center text-terracotta-500 group-hover:bg-terracotta-500 group-hover:text-white transition">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-medium px-3 py-1 rounded-full bg-terracotta-50 text-terracotta-600 border border-terracotta-200">
                      {item.subtitle}
                    </span>
                  </div>

                  <h2 className="mt-5 font-display text-2xl font-bold text-terracotta-700 group-hover:text-terracotta-800">
                    {item.title}
                  </h2>

                  <p className="mt-2.5 text-sm text-terracotta-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-terracotta-100 flex items-center justify-between text-sm font-semibold text-terracotta-500 group-hover:text-terracotta-700">
                  <span>{item.cta}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
