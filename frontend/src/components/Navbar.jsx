'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { CreditCard, Search, UserCheck, LogOut, LayoutDashboard, PlusCircle } from 'lucide-react';

export default function Navbar() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const cachedUser = localStorage.getItem('campus_user');
    if (cachedUser) {
      try {
        setUser(JSON.parse(cachedUser));
      } catch (e) {}
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('campus_user');
    setUser(null);
    window.location.href = '/';
  };

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="p-2 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-xl text-white shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-lg text-white tracking-wide">CampusID</span>
            <span className="text-xs ml-1.5 px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 font-medium">Smart Auto-Matcher</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          <Link href="/report-found" className="hover:text-blue-400 flex items-center gap-1.5 transition-colors">
            <PlusCircle className="w-4 h-4 text-emerald-400" />
            Report Found ID
          </Link>
          <Link href="/report-lost" className="hover:text-blue-400 flex items-center gap-1.5 transition-colors">
            <Search className="w-4 h-4 text-amber-400" />
            Report Lost ID
          </Link>
          <Link href="/dashboard/student" className="hover:text-blue-400 flex items-center gap-1.5 transition-colors">
            <UserCheck className="w-4 h-4 text-blue-400" />
            Student Portal
          </Link>
          <Link href="/dashboard/admin" className="hover:text-blue-400 flex items-center gap-1.5 transition-colors">
            <LayoutDashboard className="w-4 h-4 text-purple-400" />
            Admin Dashboard
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-xs bg-slate-800 text-slate-300 px-3 py-1.5 rounded-lg border border-slate-700 font-mono">
                {user.email} ({user.role})
              </span>
              <button
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/auth/login"
                className="text-sm font-medium text-slate-300 hover:text-white px-3.5 py-1.5 rounded-lg hover:bg-slate-800 transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/auth/signup"
                className="text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-lg shadow-md shadow-blue-600/20 transition-all hover:shadow-blue-500/30"
              >
                Campus Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
