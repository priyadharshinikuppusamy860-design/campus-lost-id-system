'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { UserCheck, Search, Sparkles, CheckCircle2, Clock, MapPin, RefreshCw } from 'lucide-react';
import { getLocalData, updateMatchStatus } from '../../../lib/storage';

export default function StudentDashboard() {
  const [data, setData] = useState({ lostReports: [], foundReports: [], matches: [] });

  const loadData = () => {
    setData(getLocalData());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleClaim = (matchId) => {
    updateMatchStatus(matchId, 'claimed');
    loadData();
  };

  return (
    <div className="space-y-8 py-4">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-white">Student ID Portal</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-mono">
              Demo Student Portal
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Track your lost ID report status and match alerts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link
            href="/report-lost"
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/10"
          >
            <Search className="w-4 h-4" /> Report New Lost ID
          </Link>
        </div>
      </div>

      {/* Match Notifications Section */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-400" /> Active Match Notifications
        </h2>

        {data.matches.filter(m => m.status === 'confirmed' || m.status === 'pending').length === 0 ? (
          <div className="glass-card p-6 rounded-2xl text-center space-y-2 border border-slate-800">
            <Clock className="w-8 h-8 text-slate-500 mx-auto" />
            <div className="text-sm font-semibold text-slate-300">No active matches pending confirmation</div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {data.matches.filter(m => m.status === 'confirmed' || m.status === 'pending').map((m) => {
              const found = data.foundReports.find(f => f.id === m.foundReportId) || {};
              return (
                <div key={m.id} className="glass-panel p-5 rounded-2xl border border-purple-500/30 space-y-3 relative">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 text-xs font-bold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> {m.confidenceScore}% Confidence Match
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">ID: {m.id}</span>
                  </div>

                  <div className="space-y-1 text-xs">
                    <div className="text-slate-300 font-semibold">Matched Signals:</div>
                    <div className="flex flex-wrap gap-1">
                      {m.matchedKeywords?.map((kw, i) => (
                        <span key={i} className="px-2 py-0.5 bg-slate-900 text-slate-300 rounded border border-slate-700 text-[10px]">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1 text-xs">
                    <div className="flex items-center gap-1 text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Location Found: <strong className="text-white">{found.locationFound || 'Central Library'}</strong>
                    </div>
                    <div className="text-slate-400">
                      Reported By: <strong className="text-white">{found.reporterName || 'Campus Samaritan'}</strong>
                    </div>
                  </div>

                  <div className="pt-1 flex items-center justify-between">
                    <span className={`text-xs font-semibold ${m.status === 'confirmed' ? 'text-emerald-400' : 'text-amber-400'}`}>
                      Status: {m.status.toUpperCase()}
                    </span>
                    <button
                      onClick={() => handleClaim(m.id)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Claim My ID
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* My Lost ID Reports List */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Search className="w-5 h-5 text-amber-400" /> Reported Lost IDs
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.lostReports.map((report) => (
            <div key={report.id} className="glass-card p-5 rounded-2xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-bold text-white">{report.rollNumber}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  report.status === 'resolved' || report.status === 'claimed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                  report.status === 'matched' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                  'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                }`}>
                  {report.status}
                </span>
              </div>

              {report.photoUrl && (
                <img src={report.photoUrl} alt="Lost ID" className="h-32 w-full object-cover rounded-xl border border-slate-800" />
              )}

              <div className="text-xs space-y-1 text-slate-400">
                <div>Name: <strong className="text-white">{report.name}</strong></div>
                <div>Last Seen: <strong className="text-white">{report.location}</strong></div>
                <div>Date Lost: <strong className="text-white">{report.dateLost}</strong></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
