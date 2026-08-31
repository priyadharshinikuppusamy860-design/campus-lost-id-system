const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const admin = require('firebase-admin');
const vision = require('@google-cloud/vision');
const sgMail = require('@sendgrid/mail');
const stringSimilarity = require('string-similarity');

if (admin.apps.length === 0) {
  admin.initializeApp();
}

const db = admin.firestore();
const visionClient = new vision.ImageAnnotatorClient();

if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

/**
 * Cloud Function triggered on new foundReports document creation
 */
exports.onFoundReportCreated = onDocumentCreated('foundReports/{reportId}', async (event) => {
  const snapshot = event.data;
  if (!snapshot) {
    console.log('No data associated with event');
    return;
  }

  const foundData = snapshot.data();
  const foundReportId = event.params.reportId;

  console.log(`Cloud Function triggered for FoundReport: ${foundReportId}`);

  let ocrText = '';
  let extractedRollNumber = foundData.extractedRollNumber || '';
  let extractedName = foundData.extractedName || '';

  // 1. Run Cloud Vision API Text Detection if photoUrl is a GCS bucket path or valid HTTP image
  if (foundData.photoUrl && foundData.photoUrl.startsWith('gs://')) {
    try {
      const [result] = await visionClient.textDetection(foundData.photoUrl);
      const detections = result.textAnnotations;
      if (detections && detections.length > 0) {
        ocrText = detections[0].description;
      }
    } catch (err) {
      console.error('Cloud Vision OCR Error:', err.message);
    }
  }

  // Parse roll number from OCR text if not present
  if (!extractedRollNumber && ocrText) {
    const match = ocrText.match(/\b([A-Z0-9]{3,6}[-/\s]?[0-9]{3,6}|[0-9]{6,10})\b/i);
    if (match) extractedRollNumber = match[0].toUpperCase();
  }

  // 2. Fetch Open Lost Reports from Firestore
  const lostReportsSnap = await db.collection('lostReports').where('status', '==', 'open').get();
  if (lostReportsSnap.empty) {
    console.log('No open lost reports to match.');
    return;
  }

  for (const doc of lostReportsSnap.docs) {
    const lostData = doc.data();
    const lostReportId = doc.id;

    let score = 0;
    const matchedKeywords = [];

    const lostRoll = (lostData.rollNumber || '').toUpperCase();
    const lostName = (lostData.name || '').toLowerCase();

    // Check roll number match
    if (extractedRollNumber && lostRoll && extractedRollNumber === lostRoll) {
      score += 65;
      matchedKeywords.push(`Exact Roll Number Match (${lostRoll})`);
    }

    // Check name similarity match
    if (extractedName && lostName) {
      const sim = stringSimilarity.compareTwoStrings(extractedName.toLowerCase(), lostName);
      if (sim > 0.7) {
        score += 25;
        matchedKeywords.push(`Name Match (${lostData.name})`);
      }
    }

    // High confidence threshold for creating a match record
    if (score >= 50) {
      const matchRecord = {
        foundReportId,
        lostReportId,
        confidenceScore: Math.min(score, 100),
        matchedKeywords,
        status: 'pending',
        createdAt: new Date().toISOString()
      };

      const matchRef = await db.collection('matches').add(matchRecord);
      console.log(`Cloud Function created Match ${matchRef.id} with confidence ${score}%`);

      // 3. Send Email Notification via SendGrid
      const studentEmail = lostData.email || 'student@campus.edu';
      if (process.env.SENDGRID_API_KEY) {
        try {
          await sgMail.send({
            to: studentEmail,
            from: process.env.SENDGRID_FROM_EMAIL || 'security@campus.edu',
            subject: `[Campus Lost-ID Alert] Found ID Match Detected (${score}% Confidence)`,
            html: `<p>Hello <strong>${lostData.name}</strong>,</p>
                   <p>A found ID card matching your lost report (<strong>${lostData.rollNumber}</strong>) has been reported on campus!</p>
                   <p>Confidence: <strong>${score}%</strong></p>
                   <p>Please log in to your Student Portal to confirm and claim your ID.</p>`
          });
          console.log(`SendGrid match email sent to ${studentEmail}`);
        } catch (mailErr) {
          console.error('SendGrid Email Error:', mailErr.message);
        }
      }
    }
  }
});
