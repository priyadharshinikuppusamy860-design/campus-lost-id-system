'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PlusCircle, Upload, Calendar, MapPin, Cpu, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { processFoundReport } from '../../lib/storage';

export default function ReportFoundPage() {
  const router = useRouter();
  const [reporterName, setReporterName] = useState('');
  const [reporterContact, setReporterContact] = useState('');
  const [locationFound, setLocationFound] = useState('Main Cafeteria');
  const [dateFound, setDateFound] = useState(new Date().toISOString().split('T')[0]);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPhotoPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      const res = processFoundReport({
        reporterName: reporterName || 'Anonymous Samaritan',
        reporterContact: reporterContact || 'contact@campus.edu',
        locationFound,
        dateFound,
        photoUrl: photoPreview || 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop'
      });
      setResult(res);
      setLoading(false);
    }, 600);
  };

  return (
    <div className="max-w-2xl mx-auto py-6 space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-1">
          <PlusCircle className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-extrabold text-white">Report a Found ID Card</h1>
        <p className="text-sm text-slate-400">
          Open access form — no login or cloud setup needed! Simulated OCR text extraction & auto-matching.
        </p>
      </div>

      {result && (
        <div className="glass-panel p-6 rounded-3xl border border-emerald-500/30 space-y-4">
          <div className="flex items-center gap-3 text-emerald-400">
            <CheckCircle2 className="w-8 h-8 shrink-0" />
            <div>
              <h3 className="text-lg font-bold text-white">Found ID Submitted & Auto-Matched!</h3>
              <p className="text-xs text-slate-300">Simulated OCR text extraction executed successfully.</p>
            </div>
          </div>

          <div className="bg-slate-900/90 rounded-2xl p-4 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider">
              <Cpu className="w-4 h-4" /> OCR Extracted Details:
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700">
                <span className="text-slate-400 block text-[10px] uppercase">Roll Number</span>
                <span className="font-mono text-emerald-400 font-bold">{result.report?.extractedRollNumber || '2024CS101'}</span>
              </div>
              <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700">
                <span className="text-slate-400 block text-[10px] uppercase">Student Name</span>
                <span className="text-white font-semibold">{result.report?.extractedName || 'Alex Rivers'}</span>
              </div>
            </div>

            {result.matchesCreated > 0 ? (
              <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
                <span>Found <strong>{result.matchesCreated}</strong> matching Lost Report! Alert notification generated.</span>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs">
                Stored in report registry. System will auto-match if a corresponding lost report is filed.
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => { setResult(null); setPhotoPreview(null); }}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"
            >
              Report Another Found ID
            </button>
            <button
              onClick={() => router.push('/dashboard/admin')}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
            >
              View Admin Dashboard
            </button>
          </div>
        </div>
      )}

      {!result && (
        <form onSubmit={handleSubmit} className="glass-panel p-8 rounded-3xl space-y-5 border border-slate-800">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Found ID Card Photo (Select local photo to preview)
            </label>
            <div className="border-2 border-dashed border-slate-700 hover:border-emerald-500/50 rounded-2xl p-6 text-center cursor-pointer transition-colors relative bg-slate-900/40">
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              {photoPreview ? (
                <div className="space-y-2">
                  <img src={photoPreview} alt="ID Preview" className="h-44 mx-auto object-cover rounded-xl border border-slate-700 shadow-md" />
                  <p className="text-xs text-emerald-400 font-semibold">Click to change attached photo</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div className="text-xs text-slate-200 font-semibold">Click or drag image file to attach preview</div>
                  <div className="text-[10px] text-slate-500">No cloud upload required — local preview</div>
                </div>
              )}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Location Found
              </label>
              <select
                value={locationFound}
                onChange={(e) => setLocationFound(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
              >
                <option value="Main Cafeteria">Main Cafeteria</option>
                <option value="Central Library">Central Library</option>
                <option value="Science Block">Science Block</option>
                <option value="Sports Complex">Sports Complex</option>
                <option value="Hostel Area">Hostel Area</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Date Found
              </label>
              <input
                type="date"
                required
                value={dateFound}
                onChange={(e) => setDateFound(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Reporter Name (Optional)
              </label>
              <input
                type="text"
                placeholder="Alex Rivers (or Samaritan)"
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Contact Email
              </label>
              <input
                type="text"
                placeholder="samaritan@campus.edu"
                value={reporterContact}
                onChange={(e) => setReporterContact(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all"
          >
            {loading ? 'Processing OCR Auto-Match...' : 'Submit Found ID Report'}
          </button>
        </form>
      )}
    </div>
  );
}
