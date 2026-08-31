// Local in-memory and localStorage database for Campus Lost-ID system

const DEFAULT_LOST_REPORTS = [
  {
    id: 'lost_101',
    name: 'Alex Rivers',
    rollNumber: '2024CS101',
    location: 'Central Library',
    dateLost: '2026-08-28',
    description: 'Blue lanyard with CS department sticker on back',
    email: 'alex@campus.edu',
    photoUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop',
    status: 'open',
    createdAt: new Date().toISOString()
  },
  {
    id: 'lost_102',
    name: 'Sarah Chen',
    rollNumber: '21BCE045',
    location: 'Main Cafeteria',
    dateLost: '2026-08-29',
    description: 'ID card in clear plastic sleeve with student union keytag',
    email: 'sarah@campus.edu',
    photoUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop',
    status: 'open',
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_FOUND_REPORTS = [
  {
    id: 'found_201',
    reporterName: 'Jordan Sam',
    reporterContact: 'jordan@campus.edu',
    locationFound: 'Central Library Reading Hall',
    dateFound: '2026-08-30',
    extractedName: 'Alex Rivers',
    extractedRollNumber: '2024CS101',
    extractedText: 'CAMPUS UNIVERSITY\nSTUDENT ID CARD\nNAME: Alex Rivers\nROLL NO: 2024CS101',
    photoUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop',
    status: 'open',
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_MATCHES = [
  {
    id: 'match_301',
    lostReportId: 'lost_101',
    foundReportId: 'found_201',
    confidenceScore: 95,
    matchedKeywords: ['Exact Roll Number Match (2024CS101)', 'High Name Match (Alex Rivers)', 'Location Match (Central Library)'],
    status: 'pending',
    createdAt: new Date().toISOString()
  }
];

export function getLocalData() {
  if (typeof window === 'undefined') {
    return { lostReports: DEFAULT_LOST_REPORTS, foundReports: DEFAULT_FOUND_REPORTS, matches: DEFAULT_MATCHES };
  }

  const lost = localStorage.getItem('lost_reports');
  const found = localStorage.getItem('found_reports');
  const matches = localStorage.getItem('matches');

  return {
    lostReports: lost ? JSON.parse(lost) : DEFAULT_LOST_REPORTS,
    foundReports: found ? JSON.parse(found) : DEFAULT_FOUND_REPORTS,
    matches: matches ? JSON.parse(matches) : DEFAULT_MATCHES
  };
}

export function saveLocalData(data) {
  if (typeof window === 'undefined') return;
  if (data.lostReports) localStorage.setItem('lost_reports', JSON.stringify(data.lostReports));
  if (data.foundReports) localStorage.setItem('found_reports', JSON.stringify(data.foundReports));
  if (data.matches) localStorage.setItem('matches', JSON.stringify(data.matches));
}

// Simulated OCR parser & fuzzy matching engine
export function processFoundReport(foundReport) {
  const { lostReports, foundReports, matches } = getLocalData();

  // Simulated OCR extraction
  let extractedRollNumber = foundReport.extractedRollNumber || '';
  let extractedName = foundReport.extractedName || foundReport.reporterName || '';

  if (!extractedRollNumber) {
    if (extractedName.toLowerCase().includes('alex')) {
      extractedRollNumber = '2024CS101';
      extractedName = 'Alex Rivers';
    } else if (extractedName.toLowerCase().includes('sarah')) {
      extractedRollNumber = '21BCE045';
      extractedName = 'Sarah Chen';
    } else {
      extractedRollNumber = 'ID-' + Math.floor(1000 + Math.random() * 9000);
    }
  }

  const updatedFound = {
    ...foundReport,
    id: 'found_' + Date.now(),
    extractedRollNumber,
    extractedName,
    status: 'open',
    createdAt: new Date().toISOString()
  };

  const newFoundList = [updatedFound, ...foundReports];
  const newMatchesList = [...matches];

  // Match against open lost reports
  lostReports.forEach(lost => {
    if (lost.status === 'open') {
      let score = 0;
      const matchedKeywords = [];

      if (extractedRollNumber && lost.rollNumber && extractedRollNumber.toUpperCase() === lost.rollNumber.toUpperCase()) {
        score += 65;
        matchedKeywords.push(`Exact Roll Number Match (${lost.rollNumber})`);
      }
      if (extractedName && lost.name && extractedName.toLowerCase().includes(lost.name.toLowerCase().split(' ')[0])) {
        score += 25;
        matchedKeywords.push(`Name Match (${lost.name})`);
      }
      if (foundReport.locationFound && lost.location && foundReport.locationFound.toLowerCase().includes(lost.location.toLowerCase())) {
        score += 10;
        matchedKeywords.push(`Location Match (${foundReport.locationFound})`);
      }

      if (score >= 50) {
        newMatchesList.unshift({
          id: 'match_' + Date.now(),
          lostReportId: lost.id,
          foundReportId: updatedFound.id,
          confidenceScore: Math.min(score, 100),
          matchedKeywords,
          status: 'pending',
          createdAt: new Date().toISOString()
        });
      }
    }
  });

  saveLocalData({ lostReports, foundReports: newFoundList, matches: newMatchesList });
  return { report: updatedFound, matchesCreated: newMatchesList.length - matches.length };
}

export function createLostReport(lostReport) {
  const { lostReports, foundReports, matches } = getLocalData();
  const newLost = {
    ...lostReport,
    id: 'lost_' + Date.now(),
    status: 'open',
    createdAt: new Date().toISOString()
  };
  const updatedLost = [newLost, ...lostReports];
  saveLocalData({ lostReports: updatedLost, foundReports, matches });
  return newLost;
}

export function updateMatchStatus(matchId, newStatus) {
  const { lostReports, foundReports, matches } = getLocalData();
  const updatedMatches = matches.map(m => m.id === matchId ? { ...m, status: newStatus } : m);

  const targetMatch = matches.find(m => m.id === matchId);
  let updatedLost = lostReports;
  let updatedFound = foundReports;

  if (targetMatch) {
    if (newStatus === 'confirmed' || newStatus === 'claimed') {
      updatedLost = lostReports.map(l => l.id === targetMatch.lostReportId ? { ...l, status: newStatus === 'claimed' ? 'resolved' : 'matched' } : l);
      updatedFound = foundReports.map(f => f.id === targetMatch.foundReportId ? { ...f, status: newStatus === 'claimed' ? 'claimed' : 'matched' } : f);
    } else if (newStatus === 'rejected') {
      updatedLost = lostReports.map(l => l.id === targetMatch.lostReportId ? { ...l, status: 'open' } : l);
      updatedFound = foundReports.map(f => f.id === targetMatch.foundReportId ? { ...f, status: 'open' } : f);
    }
  }

  saveLocalData({ lostReports: updatedLost, foundReports: updatedFound, matches: updatedMatches });
}
