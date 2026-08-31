const stringSimilarity = require('string-similarity');
const { db } = require('../config/firebase');
const { sendMatchNotification } = require('./emailService');

/**
 * Calculates a match confidence score (0 - 100%) between a FoundReport and a LostReport
 */
function calculateMatchScore(foundData, lostData) {
  let score = 0;
  const matchedKeywords = [];

  const foundRoll = (foundData.extractedRollNumber || '').toUpperCase().trim();
  const lostRoll = (lostData.rollNumber || '').toUpperCase().trim();

  // 1. Roll Number Match (Highest Weight: 65%)
  if (foundRoll && lostRoll) {
    if (foundRoll === lostRoll) {
      score += 65;
      matchedKeywords.push(`Exact Roll Number Match (${lostRoll})`);
    } else if (foundRoll.includes(lostRoll) || lostRoll.includes(foundRoll)) {
      score += 50;
      matchedKeywords.push(`Partial Roll Number Match (${foundRoll} ~ ${lostRoll})`);
    }
  }

  // 2. Name Similarity Match (Weight: 25%)
  const foundName = (foundData.extractedName || '').toLowerCase().trim();
  const lostName = (lostData.name || '').toLowerCase().trim();

  if (foundName && lostName) {
    const similarity = stringSimilarity.compareTwoStrings(foundName, lostName);
    if (similarity > 0.8) {
      score += 25;
      matchedKeywords.push(`High Name Match (${lostData.name})`);
    } else if (similarity > 0.5) {
      score += 15;
      matchedKeywords.push(`Moderate Name Match (${lostData.name})`);
    }
  }

  // 3. Location Similarity (Weight: 10%)
  const foundLoc = (foundData.locationFound || '').toLowerCase();
  const lostLoc = (lostData.location || '').toLowerCase();
  if (foundLoc && lostLoc) {
    const locSim = stringSimilarity.compareTwoStrings(foundLoc, lostLoc);
    if (locSim > 0.4 || foundLoc.includes(lostLoc) || lostLoc.includes(foundLoc)) {
      score += 10;
      matchedKeywords.push(`Location Match (${foundData.locationFound})`);
    }
  }

  // 4. Raw Text Fallback Search in Full OCR Output
  const ocrText = (foundData.extractedText || '').toLowerCase();
  if (lostRoll && ocrText.includes(lostRoll.toLowerCase())) {
    if (!matchedKeywords.some(k => k.includes('Roll'))) {
      score += 45;
      matchedKeywords.push(`Roll Number Found in OCR Text (${lostRoll})`);
    }
  }
  if (lostName && ocrText.includes(lostName.toLowerCase())) {
    if (!matchedKeywords.some(k => k.includes('Name'))) {
      score += 20;
      matchedKeywords.push(`Name Found in OCR Text (${lostData.name})`);
    }
  }

  return {
    confidenceScore: Math.min(score, 100),
    matchedKeywords
  };
}

/**
 * Searches all open lost reports and auto-creates matches if score >= threshold
 */
async function processFoundReportMatching(foundReportId, foundData) {
  try {
    const lostReportsSnapshot = await db.collection('lostReports').where('status', '==', 'open').get();
    
    if (lostReportsSnapshot.empty) {
      console.log(`No open lost reports to match for found report ${foundReportId}`);
      return [];
    }

    const createdMatches = [];

    for (const doc of lostReportsSnapshot.docs) {
      const lostData = doc.data();
      const lostReportId = doc.id;

      const { confidenceScore, matchedKeywords } = calculateMatchScore(foundData, lostData);

      // Threshold for creating a pending match record: 50%
      if (confidenceScore >= 50) {
        const matchData = {
          foundReportId,
          lostReportId,
          confidenceScore,
          matchedKeywords,
          status: 'pending',
          createdAt: new Date().toISOString()
        };

        const matchRef = await db.collection('matches').add(matchData);
        const createdMatch = { id: matchRef.id, ...matchData };

        // Update report statuses to 'matched' if high confidence
        if (confidenceScore >= 75) {
          await db.collection('foundReports').doc(foundReportId).update({ status: 'matched' });
          await db.collection('lostReports').doc(lostReportId).update({ status: 'matched' });
        }

        // Send Email Notification
        await sendMatchNotification(lostData, foundData, createdMatch);

        createdMatches.push(createdMatch);
        console.log(`Match created (${matchRef.id}) with score ${confidenceScore}% between lost:${lostReportId} and found:${foundReportId}`);
      }
    }

    return createdMatches;
  } catch (err) {
    console.error('Error during found report matching process:', err);
    return [];
  }
}

module.exports = { calculateMatchScore, processFoundReportMatching };
