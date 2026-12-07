import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logoutSession } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutSession();
    navigate('/');
  };

  const dashboardRoute = user ? `/dashboard/${user.role}` : '/portals';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-terracotta-200">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-terracotta-50 border border-terracotta-200 flex items-center justify-center text-terracotta-500 group-hover:bg-terracotta-500 group-hover:text-white transition">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="font-display font-bold text-xl tracking-tight text-terracotta-700">
              Digital-Passport
            </span>
            <span className="hidden sm:inline-block ml-2.5 text-xs px-2 py-0.5 rounded-full bg-terracotta-50 text-terracotta-500 border border-terracotta-200">
              AES-256 Verified Ecosystem
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-4">
          {!user ? (
            <>
              <Link
                to="/portals"
                className="text-sm font-medium text-terracotta-600 hover:text-terracotta-800 transition"
              >
                Role Portals
              </Link>
              <Link
                to="/portals"
                className="px-4 py-2 rounded-xl bg-terracotta-500 text-white text-sm font-semibold hover:bg-terracotta-600 transition shadow-soft"
              >
                Get Started
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <span className="hidden md:inline text-xs font-medium px-3 py-1.5 rounded-lg bg-terracotta-50 text-terracotta-700 border border-terracotta-200">
                {user.fullName} • <strong className="uppercase">{user.role}</strong>
              </span>
              <Link
                to={dashboardRoute}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-terracotta-50 text-terracotta-700 border border-terracotta-200 text-sm font-semibold hover:bg-terracotta-100 transition"
              >
                <LayoutDashboard className="w-4 h-4 text-terracotta-500" />
                My Portal
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-terracotta-200 text-terracotta-600 hover:bg-terracotta-50 text-sm font-medium transition"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
