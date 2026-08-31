import './globals.css';
import Navbar from '../components/Navbar';

export const metadata = {
  title: 'Campus Lost-ID System | Cloud Vision OCR Auto-Matching',
  description: 'Full-stack Cloud-Based Campus Lost-ID Reporting & AI Matching System powered by GCP Cloud Vision & Firestore',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-slate-950 text-slate-100 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
        <footer className="border-t border-slate-800 bg-slate-900/50 py-6 text-center text-xs text-slate-500">
          <p>© 2026 Campus Lost-ID System — GCP Cloud Run, Cloud Vision API & Firestore</p>
        </footer>
      </body>
    </html>
  );
}
