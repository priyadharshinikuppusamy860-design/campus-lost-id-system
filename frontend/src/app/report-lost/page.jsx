'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Upload, Calendar, MapPin, Hash, CheckCircle2, AlertCircle } from 'lucide-react';
import { createLostReport } from '../../lib/storage';

export default function ReportLostPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [location, setLocation] = useState('Central Library');
  const [dateLost, setDateLost] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [email, setEmail] = useState('');
  const [photoPreview, setPhotoPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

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
      createLostReport({
        name,
        rollNumber: rollNumber.toUpperCase(),
        location,
        dateLost,
        description,
        email: email || 'student@campus.edu',
        photoUrl: photoPreview || 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop'
      });
      setLoading(false);
      setSuccess(true);
      setTimeout(() => {
        router.push('/dashboard/student');
      }, 1500);
    }, 400);
  };

  return (
    <div className="max-w-2xl mx-auto py-6 space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex p-3 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-1">
          <Search className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-extrabold text-white">Report Lost ID Card</h1>
        <p className="text-sm text-slate-400">
          Enter your ID card details. The system will auto-match against found reports.
        </p>
      </div>

      {success && (
        <div className="glass-panel p-6 rounded-2xl border-emerald-500/30 text-emerald-400 text-center space-y-2">
          <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-400" />
          <h3 className="text-lg font-bold text-white">Lost Report Filed Successfully!</h3>
          <p className="text-xs text-slate-300">Redirecting to Student Dashboard...</p>
        </div>
      )}

      {!success && (
        <form onSubmit={handleSubmit} className="glass-panel p-8 rounded-3xl space-y-5 border border-slate-800">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Student Full Name
              </label>
              <input
                type="text"
                required
                placeholder="Alex Rivers"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Roll / ID Number
              </label>
              <div className="relative">
                <Hash className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  placeholder="2024CS101"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value.toUpperCase())}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-sm font-mono focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Campus Email
              </label>
              <input
                type="email"
                required
                placeholder="alex@campus.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Location Last Seen
              </label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
              >
                <option value="Central Library">Central Library</option>
                <option value="Main Cafeteria">Main Cafeteria</option>
                <option value="Science Block Auditorium">Science Block Auditorium</option>
                <option value="Sports Complex">Sports Complex</option>
                <option value="Computer Science Lab">Computer Science Lab</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Date Lost
              </label>
              <input
                type="date"
                required
                value={dateLost}
                onChange={(e) => setDateLost(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Optional Description
              </label>
              <input
                type="text"
                placeholder="Blue lanyard attached"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              ID Card Sample Photo (Local Preview)
            </label>
            <div className="border-2 border-dashed border-slate-700 hover:border-amber-500/50 rounded-2xl p-6 text-center cursor-pointer relative bg-slate-900/40">
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              {photoPreview ? (
                <img src={photoPreview} alt="ID Preview" className="h-36 mx-auto object-cover rounded-xl border border-slate-700" />
              ) : (
                <div className="space-y-1">
                  <Upload className="w-6 h-6 text-amber-400 mx-auto" />
                  <div className="text-xs text-slate-300">Click to select photo for preview</div>
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
          >
            {loading ? 'Filing Report...' : 'Submit Lost ID Report'}
          </button>
        </form>
      )}
    </div>
  );
}
