const path = require('path');
const fs = require('fs');

// Simple seed runner connecting to Express Backend local endpoints or database
async function runSeed() {
  console.log('===========================================================');
  console.log('🌱 Seeding Campus Lost-ID System with Sample Demo Data...');
  console.log('===========================================================');

  const API_BASE = 'http://localhost:8080/api';

  try {
    // 1. Seed Lost Reports
    const sampleLostReports = [
      {
        name: 'Alex Rivers',
        rollNumber: '2024CS101',
        location: 'Central Library',
        dateLost: '2026-08-28',
        description: 'Blue lanyard with CS department sticker on back',
        email: 'alex@campus.edu',
        userId: 'student_alex_101'
      },
      {
        name: 'Sarah Chen',
        rollNumber: '21BCE045',
        location: 'Main Cafeteria',
        dateLost: '2026-08-29',
        description: 'ID card in clear plastic sleeve with student union keytag',
        email: 'sarah@campus.edu',
        userId: 'student_sarah_045'
      },
      {
        name: 'David Miller',
        rollNumber: '22ME890',
        location: 'Sports Complex',
        dateLost: '2026-08-30',
        description: 'Lost near basketball court seating area',
        email: 'david@campus.edu',
        userId: 'student_david_890'
      }
    ];

    console.log('\nSubmitting sample Lost Reports...');
    for (const report of sampleLostReports) {
      const res = await fetch(`${API_BASE}/reports/lost`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(report)
      });
      const data = await res.json();
      console.log(`  [+] Created Lost Report ID: ${data.id} (${report.name} - ${report.rollNumber})`);
    }

    // 2. Seed Found Reports (Triggers Vision OCR & Auto-Matching)
    const sampleFoundReports = [
      {
        reporterName: 'Jordan Sam',
        reporterContact: 'jordan@campus.edu',
        locationFound: 'Central Library Reading Hall',
        dateFound: '2026-08-30',
        photoUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop'
      },
      {
        reporterName: 'Campus Security Desk',
        reporterContact: 'security@campus.edu',
        locationFound: 'Main Cafeteria Counter',
        dateFound: '2026-08-31',
        photoUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop'
      }
    ];

    console.log('\nSubmitting sample Found Reports (Triggering OCR + Matcher)...');
    for (const found of sampleFoundReports) {
      const res = await fetch(`${API_BASE}/reports/found`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(found)
      });
      const data = await res.json();
      console.log(`  [+] Created Found Report ID: ${data.id} -> Matches Found: ${data.matchesFound}`);
    }

    console.log('\n✅ Database seeding completed successfully!');
    console.log('===========================================================');
  } catch (err) {
    console.error('Seed execution note:', err.message);
  }
}

runSeed();
