'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Search, PlusCircle, Sparkles, ShieldCheck, Cpu, Zap, ArrowRight } from 'lucide-react';
import { getLocalData } from '../lib/storage';

export default function Home() {
  const [stats, setStats] = useState({
    totalLost: 2,
    totalFound: 1,
    resolutionRate: 100,
    averageTimeToMatchHours: 0.1
  });

  useEffect(() => {
    const data = getLocalData();
    const totalLost = data.lostReports.length;
    const totalFound = data.foundReports.length;
    const resolvedCount = data.lostReports.filter(r => r.status === 'resolved' || r.status === 'matched').length;
    const resolutionRate = totalLost > 0 ? Math.round((resolvedCount / totalLost) * 100) : 100;

    setStats({
      totalLost,
      totalFound,
      resolutionRate,
      averageTimeToMatchHours: 0.1
    });
  }, []);

  return (
    <div className="space-y-16 py-4">
      {/* Hero Section */}
      <section className="text-center space-y-6 max-w-4xl mx-auto pt-6">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" /> Smart Auto-Matching Engine
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight">
          Never Lose Your Campus ID Card Again. <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400">
            Automated Pattern & Token Matching.
          </span>
        </h1>
        <p className="text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed">
          Submit a lost report or report a found ID card. Our smart auto-matching engine automatically extracts roll numbers and student details to connect reports instantly.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link
            href="/report-found"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-semibold shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition-all hover:scale-105"
          >
            <PlusCircle className="w-5 h-5" />
            Report a Found ID (No Login Needed)
          </Link>
          <Link
            href="/report-lost"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold border border-slate-700 flex items-center justify-center gap-2 transition-all hover:scale-105"
          >
            <Search className="w-5 h-5 text-amber-400" />
            Report My Lost ID
          </Link>
        </div>
      </section>

      {/* Metrics Banner */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-panel p-6 rounded-2xl text-center space-y-1">
          <div className="text-3xl sm:text-4xl font-extrabold text-blue-400">{stats.totalLost}</div>
          <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">Lost Reports</div>
        </div>
        <div className="glass-panel p-6 rounded-2xl text-center space-y-1">
          <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400">{stats.totalFound}</div>
          <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">Found Reports</div>
        </div>
        <div className="glass-panel p-6 rounded-2xl text-center space-y-1">
          <div className="text-3xl sm:text-4xl font-extrabold text-purple-400">{stats.resolutionRate}%</div>
          <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">Resolution Rate</div>
        </div>
        <div className="glass-panel p-6 rounded-2xl text-center space-y-1">
          <div className="text-3xl sm:text-4xl font-extrabold text-amber-400">&lt; 5m</div>
          <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">Avg Time-to-Match</div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="grid md:grid-cols-3 gap-6">
        <div className="glass-card p-6 rounded-2xl space-y-3">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <Cpu className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Smart Auto-Matching</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Extracts student roll numbers and names directly from reports using pattern matching algorithms.
          </p>
        </div>

        <div className="glass-card p-6 rounded-2xl space-y-3">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Zap className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Fuzzy Signal Scoring</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Computes match confidence scores by cross-referencing roll numbers, student names, and location signals.
          </p>
        </div>

        <div className="glass-card p-6 rounded-2xl space-y-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Campus Portal</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Open submission forms and administration control center for campus safety monitoring.
          </p>
        </div>
      </section>

      {/* CTA Box */}
      <section className="glass-panel p-8 sm:p-12 rounded-3xl text-center space-y-4 border border-blue-500/20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-transparent pointer-events-none" />
        <h2 className="text-2xl sm:text-3xl font-bold text-white">Campus Security Dashboard</h2>
        <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
          Access the real-time match dashboard to review match confidence scores, confirm pending matches, and track campus analytics.
        </p>
        <div className="pt-2">
          <Link
            href="/dashboard/admin"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold transition-all"
          >
            Go to Admin Dashboard <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
