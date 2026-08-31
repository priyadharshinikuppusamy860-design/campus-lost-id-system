const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api';

export async function fetchHealth() {
  const res = await fetch(`${API_BASE}/health`);
  return res.json();
}

export async function submitLostReport(formData) {
  const res = await fetch(`${API_BASE}/reports/lost`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to submit lost report');
  }
  return res.json();
}

export async function submitFoundReport(formData) {
  const res = await fetch(`${API_BASE}/reports/found`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to submit found report');
  }
  return res.json();
}

export async function getLostReports() {
  const res = await fetch(`${API_BASE}/reports/lost`);
  return res.json();
}

export async function getFoundReports() {
  const res = await fetch(`${API_BASE}/reports/found`);
  return res.json();
}

export async function getMyLostReports(userId) {
  const res = await fetch(`${API_BASE}/reports/my-lost?userId=${encodeURIComponent(userId)}`);
  return res.json();
}

export async function getMatches() {
  const res = await fetch(`${API_BASE}/matches`);
  return res.json();
}

export async function confirmMatch(matchId) {
  const res = await fetch(`${API_BASE}/matches/${matchId}/confirm`, { method: 'POST' });
  return res.json();
}

export async function rejectMatch(matchId) {
  const res = await fetch(`${API_BASE}/matches/${matchId}/reject`, { method: 'POST' });
  return res.json();
}

export async function claimMatch(matchId) {
  const res = await fetch(`${API_BASE}/matches/${matchId}/claim`, { method: 'POST' });
  return res.json();
}

export async function getAnalytics() {
  const res = await fetch(`${API_BASE}/analytics`);
  return res.json();
}
