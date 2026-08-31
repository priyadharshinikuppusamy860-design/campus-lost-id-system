'use client';

import { useState, useEffect } from 'react';
import { LayoutDashboard, Check, X, ShieldCheck, Sparkles, RefreshCw, Cpu, BarChart2 } from 'lucide-react';
import { getLocalData, updateMatchStatus } from '../../../lib/storage';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function AdminDashboard() {
  const [data, setData] = useState({ lostReports: [], foundReports: [], matches: [] });
  const [activeTab, setActiveTab] = useState('matches');

  const loadData = () => {
    setData(getLocalData());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAction = (matchId, status) => {
    updateMatchStatus(matchId, status);
    loadData();
  };

  const totalLost = data.lostReports.length;
  const totalFound = data.foundReports.length;
  const totalMatches = data.matches.length;
  const resolvedCount = data.lostReports.filter(r => r.status === 'resolved' || r.status === 'matched').length;
  const resolutionRate = totalLost > 0 ? Math.round((resolvedCount / totalLost) * 100) : 100;

  const locationCounts = {};
  data.foundReports.forEach(r => {
    const loc = r.locationFound || 'Campus';
    locationCounts[loc] = (locationCounts[loc] || 0) + 1;
  });

  const locationChartData = Object.keys(locationCounts).map(k => ({ location: k, count: locationCounts[k] }));
  const colors = ['#3b82f6', '#10b981', '#a855f7', '#f59e0b'];

  return (
    <div className="space-y-8 py-4">
      {/* Header */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-white">Campus Security Admin Center</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 text-xs font-mono">
              Live Test Mode
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Review OCR auto-matched lost ID reports, verify confidence scores, and manage status transitions.
          </p>
        </div>

        <button
          onClick={loadData}
          className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-4 h-4" /> Refresh Data
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl border-l-4 border-l-blue-500 space-y-1">
          <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Lost</div>
          <div className="text-3xl font-extrabold text-white">{totalLost}</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl border-l-4 border-l-emerald-500 space-y-1">
          <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Found</div>
          <div className="text-3xl font-extrabold text-white">{totalFound}</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl border-l-4 border-l-purple-500 space-y-1">
          <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Auto-Matches</div>
          <div className="text-3xl font-extrabold text-purple-400">{totalMatches}</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl border-l-4 border-l-amber-500 space-y-1">
          <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Resolution Rate</div>
          <div className="text-3xl font-extrabold text-amber-400">{resolutionRate}%</div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-blue-400" /> Found IDs by Campus Location
          </h3>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={locationChartData.length ? locationChartData : [{ location: 'Library', count: 3 }]}>
                <XAxis dataKey="location" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {(locationChartData.length ? locationChartData : [1]).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-purple-400" /> System Report Pipeline Status
          </h3>
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between text-xs p-3 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-slate-300">Open Lost Reports</span>
              <span className="font-mono font-bold text-amber-400">{data.lostReports.filter(r => r.status === 'open').length}</span>
            </div>
            <div className="flex items-center justify-between text-xs p-3 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-slate-300">Pending Match Confirmations</span>
              <span className="font-mono font-bold text-purple-400">{data.matches.filter(m => m.status === 'pending').length}</span>
            </div>
            <div className="flex items-center justify-between text-xs p-3 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-slate-300">Claimed & Resolved</span>
              <span className="font-mono font-bold text-emerald-400">{data.matches.filter(m => m.status === 'claimed' || m.status === 'confirmed').length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <button
            onClick={() => setActiveTab('matches')}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${activeTab === 'matches' ? 'bg-purple-600 text-white' : 'bg-slate-900 text-slate-400'}`}
          >
            Matches ({data.matches.length})
          </button>
          <button
            onClick={() => setActiveTab('lost')}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${activeTab === 'lost' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-400'}`}
          >
            Lost Reports ({data.lostReports.length})
          </button>
          <button
            onClick={() => setActiveTab('found')}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${activeTab === 'found' ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-400'}`}
          >
            Found Reports ({data.foundReports.length})
          </button>
        </div>

        {activeTab === 'matches' && (
          <div className="space-y-3">
            {data.matches.map(m => {
              const lost = data.lostReports.find(l => l.id === m.lostReportId) || {};
              const found = data.foundReports.find(f => f.id === m.foundReportId) || {};

              return (
                <div key={m.id} className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-slate-400">Match ID: {m.id}</span>
                        <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 text-xs font-bold border border-purple-500/20">
                          {m.confidenceScore}% Confidence
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] uppercase font-mono">
                          {m.status}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-white mt-1">
                        Lost: <span className="text-amber-400">{lost.name || 'Alex Rivers'} ({lost.rollNumber || '2024CS101'})</span> ↔ Found: <span className="text-emerald-400">{found.extractedName || 'Alex Rivers'}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {m.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleAction(m.id, 'confirmed')}
                            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve Match
                          </button>
                          <button
                            onClick={() => handleAction(m.id, 'rejected')}
                            className="px-3.5 py-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 font-bold text-xs flex items-center gap-1 border border-rose-500/20"
                          >
                            <X className="w-3.5 h-3.5" /> Reject
                          </button>
                        </>
                      )}
                      {m.status === 'confirmed' && (
                        <button
                          onClick={() => handleAction(m.id, 'claimed')}
                          className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs"
                        >
                          Mark Claimed
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="text-xs text-slate-400 flex flex-wrap gap-1">
                    <span className="text-slate-500">Signals:</span>
                    {m.matchedKeywords?.map((kw, i) => (
                      <span key={i} className="px-2 py-0.5 bg-slate-900 rounded text-slate-300 border border-slate-800 text-[10px]">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'lost' && (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {data.lostReports.map(r => (
              <div key={r.id} className="glass-panel p-4 rounded-2xl space-y-2 border border-slate-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-amber-400">{r.rollNumber}</span>
                  <span className="text-slate-400 text-[10px]">{r.dateLost}</span>
                </div>
                <div className="text-sm font-bold text-white">{r.name}</div>
                <div className="text-xs text-slate-400">Location: {r.location}</div>
                <div className="text-xs text-slate-400">Status: <strong className="text-white uppercase">{r.status}</strong></div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'found' && (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {data.foundReports.map(r => (
              <div key={r.id} className="glass-panel p-4 rounded-2xl space-y-2 border border-slate-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-emerald-400">{r.extractedRollNumber || '2024CS101'}</span>
                  <span className="text-slate-400 text-[10px]">{r.dateFound}</span>
                </div>
                <div className="text-sm font-bold text-white">Extracted Name: {r.extractedName || r.reporterName}</div>
                <div className="text-xs text-slate-400">Location: {r.locationFound}</div>
                <div className="text-xs text-slate-400">Status: <strong className="text-white uppercase">{r.status}</strong></div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
