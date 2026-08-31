const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase');

/**
 * GET /api/matches
 * Fetch all match records with detailed lost & found report data
 */
router.get('/', async (req, res) => {
  try {
    const matchesSnapshot = await db.collection('matches').get();
    const matches = [];

    for (const doc of matchesSnapshot.docs) {
      const matchData = { id: doc.id, ...doc.data() };

      // Fetch details of associated lost and found reports
      if (matchData.lostReportId) {
        const lostDoc = await db.collection('lostReports').doc(matchData.lostReportId).get();
        matchData.lostReport = lostDoc.exists ? { id: lostDoc.id, ...lostDoc.data() } : null;
      }

      if (matchData.foundReportId) {
        const foundDoc = await db.collection('foundReports').doc(matchData.foundReportId).get();
        matchData.foundReport = foundDoc.exists ? { id: foundDoc.id, ...foundDoc.data() } : null;
      }

      matches.push(matchData);
    }

    res.json(matches);
  } catch (err) {
    console.error('Error fetching matches:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/matches/:id/confirm
 * Admin confirms a match record
 */
router.post('/:id/confirm', async (req, res) => {
  try {
    const matchId = req.params.id;
    const matchRef = db.collection('matches').doc(matchId);
    const matchDoc = await matchRef.get();

    if (!matchDoc.exists) {
      return res.status(404).json({ error: 'Match record not found' });
    }

    const matchData = matchDoc.data();

    // Update Match status to confirmed
    await matchRef.update({ status: 'confirmed' });

    // Update lost and found report statuses to 'matched'
    if (matchData.lostReportId) {
      await db.collection('lostReports').doc(matchData.lostReportId).update({ status: 'matched' });
    }
    if (matchData.foundReportId) {
      await db.collection('foundReports').doc(matchData.foundReportId).update({ status: 'matched' });
    }

    res.json({ message: 'Match successfully confirmed by admin', matchId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/matches/:id/reject
 * Admin rejects a false match
 */
router.post('/:id/reject', async (req, res) => {
  try {
    const matchId = req.params.id;
    const matchRef = db.collection('matches').doc(matchId);
    const matchDoc = await matchRef.get();

    if (!matchDoc.exists) {
      return res.status(404).json({ error: 'Match record not found' });
    }

    const matchData = matchDoc.data();

    await matchRef.update({ status: 'rejected' });

    // Reopen reports if they were marked as matched
    if (matchData.lostReportId) {
      await db.collection('lostReports').doc(matchData.lostReportId).update({ status: 'open' });
    }
    if (matchData.foundReportId) {
      await db.collection('foundReports').doc(matchData.foundReportId).update({ status: 'open' });
    }

    res.json({ message: 'Match rejected and reports reopened', matchId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/matches/:id/claim
 * Mark ID card as claimed/resolved by student
 */
router.post('/:id/claim', async (req, res) => {
  try {
    const matchId = req.params.id;
    const matchRef = db.collection('matches').doc(matchId);
    const matchDoc = await matchRef.get();

    if (!matchDoc.exists) {
      return res.status(404).json({ error: 'Match record not found' });
    }

    const matchData = matchDoc.data();

    await matchRef.update({ status: 'claimed' });

    if (matchData.lostReportId) {
      await db.collection('lostReports').doc(matchData.lostReportId).update({ status: 'resolved' });
    }
    if (matchData.foundReportId) {
      await db.collection('foundReports').doc(matchData.foundReportId).update({ status: 'claimed' });
    }

    res.json({ message: 'ID Card marked as claimed & resolved', matchId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
